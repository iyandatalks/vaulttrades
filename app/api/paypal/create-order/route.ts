import { NextResponse } from "next/server";
import { createClient } from "../../../../lib/supabase/server";
import { createAdminClient } from "../../../../lib/supabase/admin";
import { paypalRequest } from "../../../../lib/paypal";
import { getPayPalProduct } from "../../../../lib/paypal-products";

const BASE_URL = "https://vaulttradesve.com";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "You must be logged in before starting payment." }, { status: 401 });

    const body = await request.json().catch(() => ({}));

    if (body?.orderType === "membership") {
      const planCode = String(body.planCode ?? "").trim().toLowerCase();
      const plans: Record<string, { name: string; amount: number }> = {
        nexus: { name: "VaultTrades Nexus", amount: 120 },
        nexus_plus: { name: "VaultTrades Nexus Plus", amount: 220 },
        vortex: { name: "VaultTrades Vortex", amount: 520 },\n        global: { name: "VaultTrades Global Master Reseller Opportunity", amount: 1200 },
      };
      const plan = plans[planCode];
      if (!plan) return NextResponse.json({ error: "Choose a valid VaultTrades digital-product offer." }, { status: 400 });

      const admin = createAdminClient();
      const { data: profile, error: profileError } = await admin
        .from("users").select("id,email,role,referred_by").eq("auth_user_id", user.id).maybeSingle();
      if (profileError || !profile) return NextResponse.json({ error: "VaultTrades profile was not found." }, { status: 400 });

      const referralCode = String(profile.referred_by ?? body.referralCode ?? "").trim().toUpperCase();
      let referrer: { id: string; referral_code: string } | null = null;
      if (referralCode) {
        if (!/^[A-Z0-9-]{4,32}$/.test(referralCode)) {
          return NextResponse.json({ error: "The referral code is invalid. Reopen the original partner link." }, { status: 400 });
        }
        const { data: matchedReferrer, error: referrerError } = await admin
          .from("users").select("id,referral_code,role,is_active").eq("referral_code", referralCode).maybeSingle();
        if (referrerError || !matchedReferrer || matchedReferrer.is_active === false) {
          return NextResponse.json({ error: "The referral code could not be verified." }, { status: 400 });
        }
        if (matchedReferrer.id !== profile.id) referrer = { id: matchedReferrer.id, referral_code: matchedReferrer.referral_code };
      }

      const paypalOrder = await paypalRequest("/v2/checkout/orders", {
        method: "POST",
        headers: { "PayPal-Request-Id": `vt-purchase-${user.id}-${planCode}-${Date.now()}` },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [{
            reference_id: `VT-PURCHASE-${planCode}`,
            custom_id: user.id,
            invoice_id: `VT-${planCode.toUpperCase()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`,
            description: `${plan.name} · one-time digital-product purchase`,
            amount: { currency_code: "USD", value: plan.amount.toFixed(2) },
          }],
          application_context: {
            brand_name: "VaultTrades",
            user_action: "PAY_NOW",
            shipping_preference: "NO_SHIPPING",
            return_url: `${BASE_URL}/membership/checkout?plan=${encodeURIComponent(planCode)}${referralCode ? `&ref=${encodeURIComponent(referralCode)}` : ""}`,
            cancel_url: `${BASE_URL}/membership/checkout?plan=${encodeURIComponent(planCode)}${referralCode ? `&ref=${encodeURIComponent(referralCode)}` : ""}&payment=cancelled`,
          },
        }),
      });
      const approveUrl = paypalOrder.links?.find((link: any) => link.rel === "approve" || link.rel === "payer-action")?.href;
      if (!approveUrl || !paypalOrder.id) return NextResponse.json({ error: "PayPal did not return a valid checkout approval URL." }, { status: 502 });

      const { error: transactionError } = await admin.from("payment_transactions").insert({
        auth_user_id: user.id,
        user_id: profile.id,
        provider: "paypal",
        provider_order_id: String(paypalOrder.id),
        amount: plan.amount,
        currency: "USD",
        status: "created",
        payment_method: "paypal_membership_once_off",
        membership_months: 0,
        raw_event: {
          order_type: "membership_purchase",
          plan_code: planCode,
          referral_code: referrer?.referral_code ?? null,
          referrer_user_id: referrer?.id ?? null,
          payer_email: String(user.email || profile.email || "").trim().toLowerCase(),
        },
      });
      if (transactionError) {
        console.error("Unable to record PayPal membership order", transactionError);
        return NextResponse.json({ error: "Unable to prepare your secure checkout. Please try again." }, { status: 500 });
      }

      return NextResponse.json({ orderId: paypalOrder.id, approveUrl, amount: plan.amount, currency: "USD", planCode });
    }

    if (body?.orderType === "reseller_setup") {
      return NextResponse.json({
        error: "Membership setup payments are now separate services in your VaultTrades profile. Use the Domain Setup and Website Setup payment options shown there.",
      }, { status: 410 });
    }

    const productCode = String(body?.productCode || "analyzer_monthly");
    const product = getPayPalProduct(productCode);
    if (!product) return NextResponse.json({ error: "Invalid VaultTrades product." }, { status: 400 });
    if (product.billingMode === "once_off") {
      return NextResponse.json({ error: "This product uses its PayPal one-off payment link." }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: profile, error: profileError } = await admin.from("users").select("id,email").eq("auth_user_id", user.id).maybeSingle();
    if (profileError || !profile) return NextResponse.json({ error: "VaultTrades profile was not found." }, { status: 400 });

    const result = await paypalRequest("/v1/billing/subscriptions", {
      method: "POST",
      headers: { "PayPal-Request-Id": `vaulttrades-${product.code}-${user.id}-${Date.now()}` },
      body: JSON.stringify({
        plan_id: product.planId,
        custom_id: user.id,
        application_context: {
          brand_name: "VaultTrades",
          user_action: "SUBSCRIBE_NOW",
          return_url: `${BASE_URL}${product.returnPath}`,
          cancel_url: `${BASE_URL}/subscription?product=${encodeURIComponent(product.code)}&payment=cancelled`,
        },
      }),
    });

    const approve = result.links?.find((link: any) => link.rel === "approve")?.href;
    if (!approve) return NextResponse.json({ error: "PayPal did not return an approval URL." }, { status: 502 });

    const now = new Date();
    const end = new Date(now);
    end.setMonth(end.getMonth() + 1);
    const { error: licenseError } = await admin.from("product_licenses").upsert({
      user_id: profile.id,
      email: profile.email,
      purchased_product_code: product.code,
      entitlement_code: product.entitlement,
      status: "pending",
      payment_reference: String(result.id),
      start_at: now.toISOString(),
      end_at: end.toISOString(),
      platform: product.entitlement === "copy_trading" ? "mt5" : "web",
      source_payment_snapshot: { provider: "paypal", plan_id: product.planId, subscription_id: String(result.id), product_code: product.code, amount: product.price, currency: "USD" },
      updated_at: now.toISOString(),
    }, { onConflict: "payment_reference,entitlement_code" });
    if (licenseError) {
      console.error("Unable to create pending VaultTrades product license", licenseError);
      return NextResponse.json({ error: "Unable to prepare your VaultTrades subscription." }, { status: 500 });
    }

    return NextResponse.json({ subscriptionId: result.id, approveUrl: approve, product: { code: product.code, name: product.name, price: product.price, entitlement: product.entitlement } });
  } catch (error) {
    console.error("PayPal create-subscription error", error);
    return NextResponse.json({ error: "Unable to start PayPal subscription." }, { status: 500 });
  }
}
