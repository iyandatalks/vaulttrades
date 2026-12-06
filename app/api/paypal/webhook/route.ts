import { NextResponse } from "next/server";
import { createAdminClient } from "../../../../lib/supabase/admin";
import { paypalRequest } from "../../../../lib/paypal";
import { getPayPalProductByPlanId, getPayPalReferralProductByPlanId } from "../../../../lib/paypal-products";
import { sendCopyActivationEmail } from "../../../../lib/copy-email";
import { activateVerifiedMembership } from "../../../../lib/membership-payment";

const SUBSCRIPTION_EVENTS: Record<string, string> = {
  "BILLING.SUBSCRIPTION.ACTIVATED": "active",
  "BILLING.SUBSCRIPTION.UPDATED": "active",
  "BILLING.SUBSCRIPTION.SUSPENDED": "suspended",
  "BILLING.SUBSCRIPTION.CANCELLED": "cancelled",
  "BILLING.SUBSCRIPTION.EXPIRED": "expired",
  "PAYMENT.SALE.COMPLETED": "active",
  "PAYMENT.SALE.DENIED": "past_due",
  "BILLING.SUBSCRIPTION.PAYMENT.FAILED": "past_due",
};

async function alignInitialPartnerServicePeriod(admin: any, authUserId: string) {
  const { data: rows, error } = await admin.from("partner_service_entitlements")
    .select("service_code,status,start_at,end_at")
    .eq("auth_user_id", authUserId);
  if (error) throw new Error("Unable to verify both annual partner services.");
  const domain = (rows ?? []).find((row: any) => row.service_code === "domain_setup");
  const website = (rows ?? []).find((row: any) => row.service_code === "website_setup");
  const now = Date.now();
  const isActive = (row: any) => {
    const start = row?.start_at ? new Date(row.start_at).getTime() : 0;
    const end = row?.end_at ? new Date(row.end_at).getTime() : 0;
    return row?.status === "active" && start <= now && end > now;
  };
  if (!isActive(domain) || !isActive(website)) return;
  const domainStart = new Date(domain.start_at).getTime();
  const websiteStart = new Date(website.start_at).getTime();
  // On first activation (or after an expired period), both annual terms begin
  // when the second service is paid. For early renewals, the existing shared
  // start date is retained and each service must still be renewed separately.
  if (domainStart === websiteStart) return;
  const commonStart = new Date(Math.max(domainStart, websiteStart)).toISOString();
  const commonEnd = new Date(Math.max(new Date(domain.end_at).getTime(), new Date(website.end_at).getTime())).toISOString();
  const { error: alignmentError } = await admin.from("partner_service_entitlements")
    .update({ start_at: commonStart, end_at: commonEnd, updated_at: new Date().toISOString() })
    .eq("auth_user_id", authUserId)
    .in("service_code", ["domain_setup", "website_setup"]);
  if (alignmentError) throw new Error("Unable to align the annual partner service period.");
}

async function grantFeature(admin: any, userId: string, feature: string, start: string, end: string | null, status: string) {
  const { data: existing } = await admin.from("user_feature_access").select("id").eq("user_id", userId).eq("feature_code", feature).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (status === "active") {
    if (existing) await admin.from("user_feature_access").update({ start_at: start, end_at: end, updated_at: new Date().toISOString(), grant_reason: "PayPal subscription active" }).eq("id", existing.id);
    else await admin.from("user_feature_access").insert({ user_id: userId, feature_code: feature, status: "active", start_at: start, end_at: end, granted_by: "paypal_webhook", grant_reason: "PayPal subscription active" });
  } else if (existing) {
    await admin.from("user_feature_access").update({ end_at: end || new Date().toISOString(), updated_at: new Date().toISOString(), grant_reason: `PayPal subscription ${status}` }).eq("id", existing.id);
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (!rawBody) return NextResponse.json({ error: "Empty webhook body" }, { status: 400 });
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    if (!webhookId) return NextResponse.json({ error: "PayPal webhook is not configured." }, { status: 500 });

    const event = JSON.parse(rawBody);
    const h = request.headers;
    const verification = await paypalRequest("/v1/notifications/verify-webhook-signature", {
      method: "POST",
      body: JSON.stringify({ auth_algo: h.get("paypal-auth-algo"), cert_url: h.get("paypal-cert-url"), transmission_id: h.get("paypal-transmission-id"), transmission_sig: h.get("paypal-transmission-sig"), transmission_time: h.get("paypal-transmission-time"), webhook_id: webhookId, webhook_event: event }),
    });
    if (verification.verification_status !== "SUCCESS") return NextResponse.json({ error: "Invalid PayPal webhook signature." }, { status: 401 });

    const eventType = String(event.event_type || "");
    const admin = createAdminClient();
    const resource = event.resource || {};

    if (eventType === "PAYMENT.CAPTURE.COMPLETED") {
      const orderId = String(resource.supplementary_data?.related_ids?.order_id || "");
      const captureId = String(resource.id || "");
      if (!orderId || !captureId) return NextResponse.json({ received: true, ignored: true, reason: "Capture is missing its order reference" }, { status: 200 });

      const { data: duplicateCapture } = await admin.from("payment_transactions")
        .select("id,auth_user_id,payment_method,raw_event,verified_at")
        .eq("provider", "paypal")
        .eq("provider_capture_id", captureId)
        .maybeSingle();
      if (duplicateCapture) {
        // If a verified partner payment was recorded but the entitlement write failed,
        // safely complete that write on PayPal's webhook retry without extending twice.
        if (duplicateCapture.raw_event?.order_type === "partner_annual_service") {
          const serviceCode = String(duplicateCapture.raw_event?.service_code || "");
          if ((serviceCode === "domain_setup" || serviceCode === "website_setup") && duplicateCapture.auth_user_id) {
            const { data: currentService } = await admin.from("partner_service_entitlements")
              .select("status,start_at,end_at,last_payment_transaction_id")
              .eq("auth_user_id", duplicateCapture.auth_user_id)
              .eq("service_code", serviceCode)
              .maybeSingle();
            if (currentService?.last_payment_transaction_id !== duplicateCapture.id) {
              const verifiedAt = duplicateCapture.verified_at || new Date().toISOString();
              const currentEnd = currentService?.end_at ? new Date(currentService.end_at) : null;
              const canExtend = currentService?.status === "active" && currentEnd && currentEnd.getTime() > Date.now();
              const startAt = canExtend && currentService?.start_at ? new Date(currentService.start_at) : new Date(verifiedAt);
              const renewalBase = canExtend ? currentEnd! : new Date(verifiedAt);
              const endAt = new Date(renewalBase);
              endAt.setUTCFullYear(endAt.getUTCFullYear() + 1);
              const { error: retryEntitlementError } = await admin.from("partner_service_entitlements").upsert({
                auth_user_id: duplicateCapture.auth_user_id,
                service_code: serviceCode,
                status: "active",
                start_at: startAt.toISOString(),
                end_at: endAt.toISOString(),
                grandfathered: false,
                last_payment_transaction_id: duplicateCapture.id,
                updated_at: new Date().toISOString(),
              }, { onConflict: "auth_user_id,service_code" });
              if (retryEntitlementError) {
                console.error("Unable to recover annual partner service activation on webhook retry", retryEntitlementError);
                return NextResponse.json({ error: "Unable to complete partner service activation." }, { status: 500 });
              }
            }
            try {
              await alignInitialPartnerServicePeriod(admin, duplicateCapture.auth_user_id);
            } catch (alignmentError) {
              console.error("Unable to align partner service periods on webhook retry", alignmentError);
              return NextResponse.json({ error: "Unable to complete partner service activation." }, { status: 500 });
            }
          }
        }
        if (duplicateCapture.raw_event?.order_type === "community_join_once_off" && duplicateCapture.auth_user_id) {
          const intentId = String(duplicateCapture.raw_event?.community_join_intent_id || "");
          const { data: retryIntent } = intentId
            ? await admin.from("community_join_intents").select("id,user_id,auth_user_id,email,referral_code,referrer_user_id,display_name,username,avatar_url").eq("id", intentId).maybeSingle()
            : { data: null };
          const { data: retryCustomer } = await admin.from("users").select("id,auth_user_id,email").eq("auth_user_id", duplicateCapture.auth_user_id).maybeSingle();
          if (retryIntent && retryCustomer) {
            const retryVerifiedAt = duplicateCapture.verified_at || new Date().toISOString();
            const { error: retryLicenseError } = await admin.from("product_licenses").upsert({
              user_id: retryCustomer.id, email: retryCustomer.email, purchased_product_code: "skool_once",
              entitlement_code: "community", status: "active", payment_reference: String(duplicateCapture.raw_event?.paypal_event?.resource?.id || ""),
              approved_at: retryVerifiedAt, start_at: retryVerifiedAt, end_at: null, platform: "web",
              source_payment_snapshot: { provider: "paypal", payment_method: "paypal_community_once_off", amount: 10, currency: "USD", lifetime: true },
              updated_at: retryVerifiedAt,
            }, { onConflict: "payment_reference,entitlement_code" });
            if (retryLicenseError) return NextResponse.json({ error: "Community payment was recorded, but access recovery failed." }, { status: 500 });
            const { error: retryMemberError } = await admin.from("community_member_names").upsert({
              auth_user_id: retryCustomer.auth_user_id,
              display_name: retryIntent.display_name || `Community Member ${retryCustomer.auth_user_id.slice(0, 6)}`,
              username: retryIntent.username || null, avatar_url: retryIntent.avatar_url || null,
              is_approved: true, updated_at: retryVerifiedAt,
            }, { onConflict: "auth_user_id" });
            if (retryMemberError) return NextResponse.json({ error: "Community payment was recorded, but profile recovery failed." }, { status: 500 });
            await admin.from("community_join_intents").update({ status: "paid", provider_capture_id: String(duplicateCapture.raw_event?.paypal_event?.resource?.id || ""), paid_at: retryVerifiedAt, updated_at: retryVerifiedAt }).eq("id", retryIntent.id);
          }
        }
        return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
      }

      const captureAmount = Number(resource.amount?.value);
      const captureCurrency = String(resource.amount?.currency_code || "");
      if (String(resource.status || "") !== "COMPLETED" || captureCurrency !== "USD" || !Number.isFinite(captureAmount)) {
        return NextResponse.json({ error: "Capture status, amount or currency is invalid." }, { status: 400 });
      }

      const { data: transaction } = await admin.from("payment_transactions")
        .select("id,provider_order_id,amount,currency,status,payment_method,raw_event,auth_user_id,user_id")
        .eq("provider", "paypal")
        .eq("provider_order_id", orderId)
        .maybeSingle();

      if (transaction && transaction.payment_method === "paypal_membership_once_off" && transaction.raw_event?.order_type === "membership_purchase") {
        if (captureCurrency !== transaction.currency || captureAmount !== Number(transaction.amount)) {
          return NextResponse.json({ error: "Membership capture amount or currency does not match the recorded checkout order." }, { status: 400 });
        }
        if (transaction.status === "verified") return NextResponse.json({ received: true, duplicate: true }, { status: 200 });

        const verifiedAt = new Date().toISOString();
        try {
          await activateVerifiedMembership(admin, transaction, captureId, verifiedAt);
        } catch (activationError) {
          console.error("PayPal membership activation failed", activationError);
          return NextResponse.json({ error: activationError instanceof Error ? activationError.message : "Unable to activate the verified membership." }, { status: 500 });
        }

        const { error: transactionUpdateError } = await admin.from("payment_transactions").update({
          status: "verified",
          provider_capture_id: captureId,
          raw_event: { ...transaction.raw_event, paypal_capture: resource, webhook_event_id: event.id || null },
          verified_at: verifiedAt,
        }).eq("id", transaction.id);
        if (transactionUpdateError) return NextResponse.json({ error: "Membership was activated, but the payment record could not be finalized." }, { status: 500 });

        return NextResponse.json({
          received: true,
          verified: true,
          membershipActive: true,
          planCode: transaction.raw_event.plan_code,
          referralAttributed: Boolean(transaction.raw_event.referrer_user_id),
        }, { status: 200 });
      }

      // Legacy VaultTrades checkout orders remain supported.
      if (transaction && (transaction.payment_method === "paypal_reseller_setup" || transaction.raw_event?.order_type === "reseller_setup")) {
        if (captureCurrency !== transaction.currency || captureAmount !== Number(transaction.amount)) {
          return NextResponse.json({ error: "Capture amount or currency does not match the recorded VaultTrades order." }, { status: 400 });
        }
        if (transaction.status === "verified") return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
        const verifiedAt = new Date().toISOString();
        const { error: transactionUpdateError } = await admin.from("payment_transactions").update({
          status: "verified", provider_capture_id: captureId, raw_event: event, verified_at: verifiedAt,
        }).eq("id", transaction.id);
        if (transactionUpdateError) return NextResponse.json({ error: "Unable to record verified VaultTrades capture." }, { status: 500 });
        const declarationId = String(transaction.raw_event?.declaration_id || "");
        if (!declarationId) return NextResponse.json({ error: "The reseller setup order has no declaration reference." }, { status: 500 });
        const { error: declarationUpdateError } = await admin.from("reseller_purchase_orders").update({
          vaulttrades_payment_status: "verified", vaulttrades_payment_transaction_id: transaction.id, updated_at: verifiedAt,
        }).eq("id", declarationId);
        if (declarationUpdateError) return NextResponse.json({ error: "Unable to update the reseller purchase declaration." }, { status: 500 });
        return NextResponse.json({ received: true, verified: true, awaitingResellerConfirmation: true }, { status: 200 });
      }

      // Hosted VaultTrades PayPal links do not create a checkout order in our database.
      // Resolve the payer and the pending order before recording a component payment.
      let hostedOrder: any = null;
      try { hostedOrder = await paypalRequest(`/v2/checkout/orders/${encodeURIComponent(orderId)}`); }
      catch (error) { console.error("Unable to retrieve hosted PayPal order", error); }
      const payerEmail = String(
        resource.payer?.email_address ||
        hostedOrder?.payer?.email_address ||
        hostedOrder?.payment_source?.paypal?.email_address ||
        ""
      ).trim().toLowerCase();
      if (!payerEmail) {
        return NextResponse.json({ received: true, ignored: true, reason: "Hosted PayPal capture has no payer email for order matching" }, { status: 200 });
      }

      const legacyEaPlanByAmount: Record<number, string> = { 50: "nexus_plus", 110: "vortex" };
      const component = captureAmount === 10 ? "community_join" : captureAmount === 30 ? "domain_setup" : captureAmount === 39 ? "website_setup" : captureAmount === 950 || captureAmount === 1200 ? "womens_founders" : legacyEaPlanByAmount[captureAmount] ? "ea_setup" : null;
      if (!component) return NextResponse.json({ received: true, ignored: true, reason: "Capture amount is not a configured VaultTrades payment" }, { status: 200 });

      // Women's founding applicants do not create VaultTrades member profiles.
      // Match the verified hosted-link capture to one pending lead by payer email and exact amount.
      if (component === "womens_founders") {
        const { data: alreadyCapturedLead, error: capturedLookupError } = await admin.from("womens_provincial_founders_leads")
          .select("id,referrer_user_id,contribution_amount,payment_status,payment_reference")
          .eq("payment_reference", captureId)
          .eq("payment_status", "paid")
          .maybeSingle();
        if (capturedLookupError) return NextResponse.json({ error: "Unable to check the previous Women's Founding payment match." }, { status: 500 });

        let lead: any = alreadyCapturedLead;
        if (!lead) {
          const { data: matchingLeads, error: leadMatchError } = await admin.from("womens_provincial_founders_leads")
            .select("id,referrer_user_id,contribution_amount,payment_status,payment_reference")
            .ilike("email", payerEmail)
            .eq("contribution_amount", captureAmount)
            .eq("payment_status", "pending")
            .order("created_at", { ascending: false })
            .limit(2);
          if (leadMatchError) return NextResponse.json({ error: "Unable to match the Women's Founding payment to its application." }, { status: 500 });
          if (!matchingLeads || matchingLeads.length !== 1) {
            return NextResponse.json({ received: true, ignored: true, reason: matchingLeads?.length ? "Multiple Women's Founding applications match this payer and amount; admin reconciliation required" : "No pending Women's Founding application matches this payer and amount" }, { status: 200 });
          }
          lead = matchingLeads[0];
        }
        const verifiedAt = new Date().toISOString();
        if (lead.payment_status === "pending") {
          const { error: leadUpdateError } = await admin.from("womens_provincial_founders_leads")
            .update({ payment_status: "paid", payment_reference: captureId, payment_provider: "paypal", payment_confirmed_at: verifiedAt })
            .eq("id", lead.id).eq("payment_status", "pending");
          if (leadUpdateError) return NextResponse.json({ error: "PayPal payment was received, but the Women's Founding application could not be updated." }, { status: 500 });
        }

        if (lead.referrer_user_id) {
          const commissionReference = `womens-founders:${lead.id}`;
          const { data: existingCommission, error: commissionLookupError } = await admin.from("referral_commissions")
            .select("id").eq("subscription_id", commissionReference).maybeSingle();
          if (commissionLookupError) return NextResponse.json({ error: "Payment was verified, but partner commission lookup failed." }, { status: 500 });
          if (!existingCommission) {
            const commissionAmount = Number((captureAmount * 0.2).toFixed(2));
            const { error: commissionError } = await admin.from("referral_commissions").insert({
              referrer_id: lead.referrer_user_id,
              referral_id: null,
              subscription_id: commissionReference,
              subscription_amount_usd: captureAmount,
              commission_rate: 20,
              commission_amount_usd: commissionAmount,
              status: "pending",
            });
            if (commissionError) return NextResponse.json({ error: "Payment was verified, but partner commission needs admin reconciliation." }, { status: 500 });
          }
        }
        return NextResponse.json({ received: true, verified: true, product: "womens_provincial_founders", commissionUsd: lead.referrer_user_id ? Number((captureAmount * 0.2).toFixed(2)) : 0 }, { status: 200 });
      }

      const { data: customer } = await admin.from("users")
        .select("id,auth_user_id,email,referred_by,role")
        .ilike("email", payerEmail)
        .maybeSingle();
      if (!customer?.id || !customer.auth_user_id) {
        return NextResponse.json({ received: true, ignored: true, reason: "PayPal payer does not match a registered VaultTrades profile" }, { status: 200 });
      }

      if (component === "community_join") {
        const { data: intent, error: intentError } = await admin.from("community_join_intents")
          .select("id,user_id,auth_user_id,email,referral_code,referrer_user_id,status,display_name,username,avatar_url")
          .eq("user_id", customer.id).eq("auth_user_id", customer.auth_user_id)
          .eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle();
        if (intentError) return NextResponse.json({ error: "Unable to match Community payment to its pending join request." }, { status: 500 });
        if (!intent) return NextResponse.json({ received: true, ignored: true, reason: "No pending Community payment intent matched this PayPal payer. Admin review required." }, { status: 200 });

        const verifiedAt = new Date().toISOString();
        const { data: recorded, error: recordError } = await admin.from("payment_transactions").insert({
          auth_user_id: customer.auth_user_id, user_id: customer.id, provider: "paypal",
          provider_order_id: orderId, provider_capture_id: captureId, amount: 10, currency: "USD",
          status: "verified", payment_method: "paypal_community_once_off", membership_months: 0,
          raw_event: { order_type: "community_join_once_off", community_join_intent_id: intent.id, referral_code: intent.referral_code, referrer_user_id: intent.referrer_user_id, payer_email: payerEmail, webhook_event_id: event.id || null, paypal_event: event },
          verified_at: verifiedAt,
        }).select("id").single();
        if (recordError || !recorded) {
          console.error("Unable to record verified Community joining payment", recordError);
          return NextResponse.json({ error: "Unable to record the verified Community payment." }, { status: 500 });
        }

        const { error: licenseError } = await admin.from("product_licenses").upsert({
          user_id: customer.id, email: customer.email, purchased_product_code: "skool_once",
          entitlement_code: "community", status: "active", payment_reference: captureId,
          approved_at: verifiedAt, start_at: verifiedAt, end_at: null, platform: "web",
          source_payment_snapshot: { provider: "paypal", payment_method: "paypal_community_once_off", capture_id: captureId, amount: 10, currency: "USD", lifetime: true },
          updated_at: verifiedAt,
        }, { onConflict: "payment_reference,entitlement_code" });
        if (licenseError) return NextResponse.json({ error: "Payment was verified, but Community membership entitlement could not be recorded." }, { status: 500 });

        const { error: memberUpsertError } = await admin.from("community_member_names").upsert({
          auth_user_id: customer.auth_user_id,
          display_name: intent.display_name || `Community Member ${customer.auth_user_id.slice(0, 6)}`,
          username: intent.username || null,
          avatar_url: intent.avatar_url || null,
          is_approved: true,
          updated_at: verifiedAt,
        }, { onConflict: "auth_user_id" });
        if (memberUpsertError) return NextResponse.json({ error: "Payment was verified, but the Community member profile could not be activated." }, { status: 500 });

        const { error: intentUpdateError } = await admin.from("community_join_intents").update({
          status: "paid", provider_order_id: orderId, provider_capture_id: captureId,
          payment_transaction_id: recorded.id, paid_at: verifiedAt, updated_at: verifiedAt,
        }).eq("id", intent.id).eq("status", "pending");
        if (intentUpdateError) return NextResponse.json({ error: "Payment was verified, but the Community payment record could not be updated." }, { status: 500 });

        if (intent.referrer_user_id) {
          const commissionReference = `community:${captureId}`;
          const { data: existingCommission } = await admin.from("referral_commissions")
            .select("id").eq("subscription_id", commissionReference).maybeSingle();
          if (!existingCommission) {
            const { error: commissionError } = await admin.from("referral_commissions").insert({
              referrer_id: intent.referrer_user_id, referral_id: null, subscription_id: commissionReference,
              subscription_amount_usd: 10, commission_rate: 20, commission_amount_usd: 2, status: "pending",
            });
            if (commissionError) return NextResponse.json({ error: "Payment and membership were recorded, but partner commission needs admin reconciliation." }, { status: 500 });
          }
        }
        return NextResponse.json({ received: true, verified: true, product: "community_once_off", access: "active", commissionUsd: intent.referrer_user_id ? 2 : 0 }, { status: 200 });
      }

      if ((component === "domain_setup" || component === "website_setup") && (customer.role === "partner" || customer.role === "reseller")) {
        const verifiedAt = new Date().toISOString();
        const serviceCode = component;
        const paymentMethod = component === "domain_setup" ? "paypal_membership_domain_setup" : "paypal_membership_website_setup";
        const { data: recorded, error: recordError } = await admin.from("payment_transactions").insert({
          auth_user_id: customer.auth_user_id,
          user_id: customer.id,
          provider: "paypal",
          provider_order_id: orderId,
          provider_capture_id: captureId,
          amount: captureAmount,
          currency: "USD",
          status: "verified",
          payment_method: paymentMethod,
          membership_months: 12,
          raw_event: {
            order_type: "partner_annual_service",
            component,
            service_code: serviceCode,
            payer_email: payerEmail,
            annual_term_months: 12,
            webhook_event_id: event.id || null,
          },
          verified_at: verifiedAt,
        }).select("id").single();
        if (recordError || !recorded) {
          console.error("Unable to record annual partner service payment", recordError);
          return NextResponse.json({ error: "Unable to record the verified partner service payment." }, { status: 500 });
        }

        const { data: currentService } = await admin.from("partner_service_entitlements")
          .select("status,start_at,end_at")
          .eq("auth_user_id", customer.auth_user_id)
          .eq("service_code", serviceCode)
          .maybeSingle();
        const currentEnd = currentService?.end_at ? new Date(currentService.end_at) : null;
        const renewalBase = currentService?.status === "active" && currentEnd && currentEnd.getTime() > Date.now()
          ? currentEnd
          : new Date(verifiedAt);
        const startAt = currentService?.status === "active" && currentService.start_at && currentEnd && currentEnd.getTime() > Date.now()
          ? new Date(currentService.start_at)
          : new Date(verifiedAt);
        const endAt = new Date(renewalBase);
        endAt.setUTCFullYear(endAt.getUTCFullYear() + 1);
        const { error: entitlementError } = await admin.from("partner_service_entitlements").upsert({
          auth_user_id: customer.auth_user_id,
          service_code: serviceCode,
          status: "active",
          start_at: startAt.toISOString(),
          end_at: endAt.toISOString(),
          grandfathered: false,
          last_payment_transaction_id: recorded.id,
          updated_at: verifiedAt,
        }, { onConflict: "auth_user_id,service_code" });
        if (entitlementError) {
          console.error("Unable to activate annual partner service", entitlementError);
          return NextResponse.json({ error: "Payment was recorded, but the annual service could not be activated." }, { status: 500 });
        }
        try {
          await alignInitialPartnerServicePeriod(admin, customer.auth_user_id);
        } catch (alignmentError) {
          console.error("Unable to align annual partner service periods", alignmentError);
          return NextResponse.json({ error: "Payments were recorded, but partner access could not be finalized." }, { status: 500 });
        }

        return NextResponse.json({
          received: true,
          verified: true,
          component,
          annualServiceActive: true,
          renewalAt: endAt.toISOString(),
        }, { status: 200 });
      }

      if (component === "domain_setup" || component === "website_setup") {
        const { data: membershipOrders, error: membershipLookupError } = await admin.from("payment_transactions")
          .select("id,provider_capture_id,raw_event,verified_at")
          .eq("auth_user_id", customer.auth_user_id)
          .eq("provider", "paypal")
          .eq("payment_method", "paypal_membership_once_off")
          .eq("status", "verified")
          .order("verified_at", { ascending: false })
          .limit(20);
        if (membershipLookupError) return NextResponse.json({ error: "Unable to match the setup payment to a verified membership." }, { status: 500 });

        let matchedMembership: any = null;
        for (const membershipOrder of membershipOrders || []) {
          const membershipCaptureId = String(membershipOrder.provider_capture_id || "");
          if (!membershipCaptureId) continue;
          const { data: alreadyPaid } = await admin.from("payment_transactions")
            .select("id")
            .eq("auth_user_id", customer.auth_user_id)
            .eq("provider", "paypal")
            .eq("status", "verified")
            .eq("payment_method", component === "domain_setup" ? "paypal_membership_domain_setup" : "paypal_membership_website_setup")
            .contains("raw_event", { membership_payment_reference: membershipCaptureId })
            .maybeSingle();
          if (!alreadyPaid) {
            matchedMembership = membershipOrder;
            break;
          }
        }

        if (!matchedMembership) {
          return NextResponse.json({ received: true, ignored: true, reason: "No unpaid setup step is associated with a verified membership for this customer." }, { status: 200 });
        }

        const membershipPaymentReference = String(matchedMembership.provider_capture_id);
        const setupPaymentMethod = component === "domain_setup" ? "paypal_membership_domain_setup" : "paypal_membership_website_setup";
        const setupPaymentRecord = await admin.from("payment_transactions").insert({
          auth_user_id: customer.auth_user_id,
          user_id: customer.id,
          provider: "paypal",
          provider_order_id: orderId,
          provider_capture_id: captureId,
          amount: captureAmount,
          currency: "USD",
          status: "verified",
          payment_method: setupPaymentMethod,
          membership_months: 0,
          raw_event: {
            order_type: "membership_setup_component",
            component,
            membership_payment_reference: membershipPaymentReference,
            plan_code: matchedMembership.raw_event?.plan_code ?? null,
            payer_email: payerEmail,
            webhook_event_id: event.id || null,
          },
          verified_at: new Date().toISOString(),
        });
        if (setupPaymentRecord.error) {
          console.error("Unable to record membership setup payment", setupPaymentRecord.error);
          return NextResponse.json({ error: "PayPal received the setup payment, but VaultTrades could not record it." }, { status: 500 });
        }
        return NextResponse.json({
          received: true,
          verified: true,
          component,
          membershipPaymentReference,
        }, { status: 200 });
      }

      let candidatesQuery = admin.from("reseller_purchase_orders")
        .select("id,customer_user_id,customer_auth_user_id,customer_email,plan_code,reseller_code,vaulttrades_payment_status,created_at")
        .eq("customer_auth_user_id", customer.auth_user_id)
        .eq("vaulttrades_payment_status", "pending")
        .order("created_at", { ascending: false })
        .limit(10);
      const { data: candidates, error: candidatesError } = await candidatesQuery;
      if (candidatesError) return NextResponse.json({ error: "Unable to match hosted PayPal payment to a customer order." }, { status: 500 });

      const eligible = (candidates || []).filter((row: any) => row.plan_code === legacyEaPlanByAmount[captureAmount]);
      if (eligible.length !== 1) {
        return NextResponse.json({ received: true, ignored: true, reason: eligible.length ? "More than one pending order matches this customer and payment; manual review required" : "No matching pending VaultTrades order was found" }, { status: 200 });
      }
      const matchedOrder = eligible[0];
      const now = new Date().toISOString();
      const paymentMethod = "paypal_reseller_ea_setup";
      const { data: recorded, error: recordError } = await admin.from("payment_transactions").insert({
        auth_user_id: customer.auth_user_id,
        user_id: customer.id,
        provider: "paypal",
        provider_order_id: orderId,
        provider_capture_id: captureId,
        amount: captureAmount,
        currency: "USD",
        status: "verified",
        payment_method: paymentMethod,
        membership_months: 1,
        raw_event: { order_type: "reseller_setup_component", component, declaration_id: matchedOrder.id, plan_code: matchedOrder.plan_code, payer_email: payerEmail, webhook_event_id: event.id || null, paypal_event: event },
        verified_at: now,
      }).select("id").single();
      if (recordError || !recorded) {
        console.error("Unable to record hosted VaultTrades PayPal payment", recordError);
        return NextResponse.json({ error: "Unable to record the verified VaultTrades payment." }, { status: 500 });
      }

      const { data: componentPayments, error: componentError } = await admin.from("payment_transactions")
        .select("id,payment_method,status,raw_event")
        .eq("provider", "paypal")
        .eq("status", "verified")
        .contains("raw_event", { declaration_id: matchedOrder.id, order_type: "reseller_setup_component" });
      if (componentError) return NextResponse.json({ error: "Payment was recorded, but the order status could not be refreshed." }, { status: 500 });

      const hasEa = (componentPayments || []).some((row: any) => row.payment_method === "paypal_reseller_ea_setup");
      const hasWebsite = (componentPayments || []).some((row: any) => row.payment_method === "paypal_reseller_website_setup");
      if (hasEa && hasWebsite) {
        const { error: orderUpdateError } = await admin.from("reseller_purchase_orders").update({
          vaulttrades_payment_status: "verified",
          vaulttrades_payment_transaction_id: recorded.id,
          updated_at: now,
        }).eq("id", matchedOrder.id).eq("vaulttrades_payment_status", "pending");
        if (orderUpdateError) return NextResponse.json({ error: "Both payments were recorded, but the order status could not be updated." }, { status: 500 });
      }
      return NextResponse.json({
        received: true,
        verified: true,
        component,
        declarationId: matchedOrder.id,
        vaultTradesSetupComplete: hasEa && hasWebsite,
      }, { status: 200 });
    }

    if (!SUBSCRIPTION_EVENTS[eventType]) return NextResponse.json({ received: true, ignored: true }, { status: 200 });

    const subscriptionId = String(resource.supplementary_data?.related_ids?.subscription_id || resource.billing_agreement_id || resource.id || "");
    if (!subscriptionId) return NextResponse.json({ received: true, ignored: true, reason: "No subscription reference" }, { status: 200 });

    if (event.id) {
      const { data: duplicate } = await admin.from("automated_trader_events").select("id").eq("provider", "paypal").eq("provider_event_id", String(event.id)).maybeSingle();
      if (duplicate) return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }

    let providerSubscription: any;
    try { providerSubscription = await paypalRequest(`/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`); }
    catch (error) { console.error("Unable to refresh PayPal subscription", error); return NextResponse.json({ error: "Unable to verify PayPal subscription." }, { status: 502 }); }

    const planId = String(resource.plan_id || providerSubscription?.plan_id || "");
    const product = getPayPalProductByPlanId(planId);
    const referralProduct = getPayPalReferralProductByPlanId(planId);
    if (!product) return NextResponse.json({ received: true, ignored: true, reason: "Unknown VaultTrades PayPal plan" }, { status: 200 });

    let authUserId = String(resource.custom_id || providerSubscription?.custom_id || "");
    let profile: any = null;
    if (authUserId) {
      const { data } = await admin.from("users").select("id,auth_user_id,email,referred_by").eq("auth_user_id", authUserId).maybeSingle();
      profile = data;
    }
    const subscriberEmail = String(resource.subscriber?.email_address || providerSubscription?.subscriber?.email_address || "").trim().toLowerCase();
    if (!profile && subscriberEmail) {
      const { data } = await admin.from("users").select("id,auth_user_id,email,referred_by").ilike("email", subscriberEmail).maybeSingle();
      profile = data;
      authUserId = String(profile?.auth_user_id || "");
    }
    if (!profile || !authUserId) return NextResponse.json({ received: true, ignored: true, reason: "VaultTrades customer could not be matched" }, { status: 200 });

    if (referralProduct) {
      const cutoff = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
      const { data: pendingRedemption } = await admin
        .from("referral_discount_redemptions")
        .select("id,discounted_price,discount_percent,discount_cycles,original_price")
        .eq("customer_user_id", profile.id)
        .eq("product_code", referralProduct.code)
        .eq("status", "pending")
        .gte("created_at", cutoff)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!pendingRedemption) {
        return NextResponse.json({
          received: true,
          ignored: true,
          reason: "Discounted PayPal subscription has no recent authorized VAULT50 application"
        }, { status: 200 });
      }
    }

    const status = SUBSCRIPTION_EVENTS[eventType];

    if (referralProduct && status === "active") {
      const cutoff = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
      const { data: pendingRedemption } = await admin
        .from("referral_discount_redemptions")
        .select("id")
        .eq("customer_user_id", profile.id)
        .eq("product_code", referralProduct.code)
        .eq("status", "pending")
        .gte("created_at", cutoff)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pendingRedemption?.id) {
        await admin.from("referral_discount_redemptions").update({
          paypal_subscription_id: subscriptionId,
          status: "active",
          updated_at: new Date().toISOString(),
        }).eq("id", pendingRedemption.id);
      }
    }
    const isLifetimeMentorship = product.code === "founders_mentorship_once";
    const existingLicense = await admin
      .from("product_licenses")
      .select("start_at,end_at,status,mt_login")
      .eq("user_id", profile.id)
      .eq("entitlement_code", product.entitlement)
      .eq("payment_reference", subscriptionId)
      .maybeSingle();

    const copyWasActive = existingLicense.data?.status === "active" && !!existingLicense.data?.end_at && new Date(existingLicense.data.end_at).getTime() > Date.now();

    let registeredMtLogin: string | null = existingLicense.data?.mt_login || null;
    if (product.entitlement === "copy_trading" && !registeredMtLogin) {
      const { data: registration } = await admin
        .from("copy_customer_registrations")
        .select("mt5_login")
        .eq("auth_user_id", authUserId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      registeredMtLogin = registration?.mt5_login ? String(registration.mt5_login) : null;
    }

    const eventIssueTime = eventType === "PAYMENT.SALE.COMPLETED"
      ? (resource.create_time || event.create_time)
      : null;
    const start = existingLicense.data?.start_at && status === "active" &&
      eventType !== "PAYMENT.SALE.COMPLETED" &&
      eventType !== "BILLING.SUBSCRIPTION.ACTIVATED"
      ? new Date(existingLicense.data.start_at).toISOString()
      : (eventIssueTime
          ? new Date(eventIssueTime).toISOString()
          : (providerSubscription?.start_time
              ? new Date(providerSubscription.start_time).toISOString()
              : new Date().toISOString()));

    const exactThirtyDayEnd = new Date(new Date(start).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const nextBillingTime = product.billingMode === "monthly"
      ? providerSubscription?.billing_info?.next_billing_time
      : null;
    const parsedNextBillingTime = nextBillingTime ? new Date(nextBillingTime).getTime() : NaN;
    const subscriptionPeriodEnd = Number.isFinite(parsedNextBillingTime) && parsedNextBillingTime > new Date(start).getTime()
      ? new Date(parsedNextBillingTime).toISOString()
      : exactThirtyDayEnd;

    if (isLifetimeMentorship && status !== "active") {
      const { data: existingLifetime } = await admin
        .from("product_licenses")
        .select("id")
        .eq("user_id", profile.id)
        .eq("entitlement_code", "founders_mentorship")
        .eq("status", "active")
        .maybeSingle();

      if (existingLifetime) {
        return NextResponse.json({
          received: true,
          product: product.code,
          entitlement: product.entitlement,
          status: "active",
          lifetime: true,
          subscriptionId,
        }, { status: 200 });
      }
    }

    const accessEnd = isLifetimeMentorship && status === "active"
      ? null
      : status === "active"
        ? subscriptionPeriodEnd
        : new Date().toISOString();

    const licenseStatus = status === "active" ? "active" : "revoked";
    const { error: licenseUpdateError } = await admin.from("product_licenses").upsert({
      user_id: profile.id,
      email: profile.email,
      purchased_product_code: product.code,
      entitlement_code: product.entitlement,
      status: licenseStatus,
      payment_reference: subscriptionId,
      approved_at: status === "active" ? new Date().toISOString() : null,
      start_at: start,
      end_at: accessEnd,
      mt_login: product.entitlement === "copy_trading" ? registeredMtLogin : null,
      platform: product.entitlement === "copy_trading" ? "mt5" : "web",
      source_payment_snapshot: {
        provider: "paypal",
        plan_id: planId,
        subscription_id: subscriptionId,
        product_code: product.code,
        amount: product.price,
        currency: "USD",
        event_type: eventType,
      },
      updated_at: new Date().toISOString(),
    }, { onConflict: "payment_reference,entitlement_code" });
    if (licenseUpdateError) {
      console.error("Unable to reconcile PayPal subscription licence", licenseUpdateError);
      return NextResponse.json({ error: "PayPal status was received, but membership access could not be reconciled." }, { status: 500 });
    }


    // Standard 20% referral commission on each verified recurring product payment.
    if (eventType === "PAYMENT.SALE.COMPLETED") {
      const saleAmount = Number(resource.amount?.total ?? resource.amount?.value ?? resource.amount?.gross_amount?.value);
      const saleCurrency = String(resource.amount?.currency || resource.amount?.currency_code || "USD");
      const referralCode = String(profile.referred_by || "").trim().toUpperCase();
      if (Number.isFinite(saleAmount) && saleAmount > 0 && saleCurrency === "USD" && referralCode) {
        const { data: referrer } = await admin.from("users").select("id").eq("referral_code", referralCode).maybeSingle();
        if (referrer?.id && referrer.id !== profile.id) {
          const commissionReference = `paypal-subscription:${subscriptionId}:${String(event.id || resource.id || event.create_time || "sale")}`;
          const { data: existingCommission } = await admin.from("referral_commissions").select("id").eq("subscription_id", commissionReference).maybeSingle();
          if (!existingCommission) {
            const commissionAmount = Number((saleAmount * 0.2).toFixed(2));
            const { error: commissionError } = await admin.from("referral_commissions").insert({
              referrer_id: referrer.id,
              referral_id: profile.id,
              subscription_id: commissionReference,
              subscription_amount_usd: saleAmount,
              commission_rate: 20,
              commission_amount_usd: commissionAmount,
              status: "pending",
            });
            if (commissionError) console.error("Unable to record 20% product referral commission", commissionError);
          }
        }
      }
    }

    await grantFeature(admin, profile.id, product.entitlement, start, accessEnd, status);

    if (product.entitlement === "copy_trading") {
      const { data: existingAuto } = await admin.from("automated_trader_subscriptions").select("id").eq("provider", "paypal").eq("provider_subscription_id", subscriptionId).maybeSingle();
      const autoRow = {
        auth_user_id: authUserId,
        product_code: product.code,
        status,
        provider: "paypal",
        provider_subscription_id: subscriptionId,
        current_period_start: start,
        current_period_end: accessEnd,
        cancel_at_period_end: eventType === "BILLING.SUBSCRIPTION.CANCELLED",
        last_provider_event: eventType,
        updated_at: new Date().toISOString(),
      };
      if (existingAuto) await admin.from("automated_trader_subscriptions").update(autoRow).eq("id", existingAuto.id);
      else await admin.from("automated_trader_subscriptions").insert(autoRow);
      if (status === "active" && !copyWasActive && profile.email) {
        await sendCopyActivationEmail({
          to: String(profile.email),
          mt5Login: registeredMtLogin,
          accessUntil: accessEnd,
        });
      }
      await admin.from("automated_trader_events").insert({
        auth_user_id: authUserId,
        event_type: eventType,
        provider: "paypal",
        provider_event_id: event.id ? String(event.id) : null,
        payload: event,
      });
    }

    return NextResponse.json({ received: true, product: product.code, entitlement: product.entitlement, status, subscriptionId }, { status: 200 });
  } catch (error) {
    console.error("PayPal webhook error", error);
    return NextResponse.json({ error: "PayPal webhook processing failed." }, { status: 500 });
  }
}

export async function GET() { return NextResponse.json({ service: "VaultTrades PayPal webhook", status: "configured" }); }
