import { NextResponse } from "next/server";
import { createClient } from "../../../../lib/supabase/server";
import { createAdminClient } from "../../../../lib/supabase/admin";
import { getProductAccess } from "../../../../lib/product-access";

const FEATURES = [
  "analyzer", "copy", "ai_coach", "journal",
  "funded_account_wealth_builder", "founders_mentorship", "risk_manager",
] as const;
const emptyAccess = () => Object.fromEntries(FEATURES.map(feature => [feature, false]));

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ authenticated: false, access: {} }, { status: 401 });

    const hasServiceRole = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
    const db = hasServiceRole ? createAdminClient() : supabase;
    const { data: profile } = await db.from("users")
      .select("id,role,referral_code,whatsapp,first_name,last_name,referred_by")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!profile) return NextResponse.json({ authenticated: true, access: {} });
    let priorityContact: { name: string; whatsapp: string } | null = null;
    const { data: referralRelationship } = await db.from("referral_relationships")
      .select("referrer_id,registered_at")
      .eq("referred_user_id", profile.id)
      .order("registered_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    let referrerProfile: any = null;
    if (referralRelationship?.referrer_id) {
      const { data } = await db.from("users").select("first_name,last_name,whatsapp").eq("id", referralRelationship.referrer_id).maybeSingle();
      referrerProfile = data;
    } else if (profile.referred_by) {
      const { data } = await db.from("users").select("first_name,last_name,whatsapp").ilike("referral_code", String(profile.referred_by)).maybeSingle();
      referrerProfile = data;
    }
    const contactProfile = referrerProfile || profile;
    const contactName = [contactProfile.first_name, contactProfile.last_name].filter(Boolean).join(" ").trim();
    if (contactProfile.whatsapp) priorityContact = { name: contactName || (referrerProfile ? "Your referring partner" : "Your own contact"), whatsapp: contactProfile.whatsapp };

    if (profile.role === "admin") {
      let code = profile.referral_code ?? null;
      if (!code) {
        code = "VT-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
        await db.from("users").update({ referral_code: code }).eq("id", profile.id);
      }
      return NextResponse.json({
        authenticated: true,
        partnerDisplayName: [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() || user.email || "",
        admin: true,
        supportWhatsApp: true,
        priorityContact,
        access: Object.fromEntries(FEATURES.map(feature => [feature, true])),
        referral: { enabled: true, code, url: code ? "https://vaulttradesve.com/ref/" + code : null },
        reseller: { enabled: true, plan: "vortex" },
        membershipSetup: null,
        partnerServices: null,
      });
    }

    const isPartnerRole = profile.role === "partner" || profile.role === "reseller";
    let partnerReferralCode: string | null = profile.referral_code ?? null;
    if (isPartnerRole && hasServiceRole && !partnerReferralCode) {
      partnerReferralCode = "VT-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
      await db.from("users").update({ referral_code: partnerReferralCode }).eq("id", profile.id);
    }
    const partnerReferral = isPartnerRole && partnerReferralCode
      ? { code: partnerReferralCode, url: "https://vaulttradesve.com/global-founders?ref=" + encodeURIComponent(partnerReferralCode) }
      : null;

    if (!hasServiceRole) {
      return NextResponse.json({
        authenticated: true,
        admin: false,
        supportWhatsApp: false,
        priorityContact,
        access: emptyAccess(),
        referral: { enabled: false, code: null, url: null },
        partnerReferral,
        reseller: { enabled: false, plan: null },
        membershipSetup: null,
        partnerServices: null,
      });
    }

    const admin = createAdminClient();
    const productAccess = await getProductAccess(user.id);
    const membershipCodes = [
      "nexus", "vaulttrades_nexus", "nexus_plus",
      "vaulttrades_nexus_plus", "vortex", "vaulttrades_vortex", "global_master_reseller",
    ];
    const { data: membershipLicenses } = await admin.from("product_licenses")
      .select("entitlement_code,status,start_at,end_at")
      .eq("user_id", profile.id)
      .in("entitlement_code", membershipCodes)
      .eq("status", "active");

    const now = Date.now();
    const activeMemberships = (membershipLicenses ?? []).filter(license => {
      const start = license.start_at ? new Date(license.start_at).getTime() : 0;
      const end = license.end_at ? new Date(license.end_at).getTime() : Number.POSITIVE_INFINITY;
      return Number.isFinite(start) && start <= now && end > now;
    });
    const codes = new Set(activeMemberships.map(license => String(license.entitlement_code).toLowerCase()));
    const resellerPlan = codes.has("vortex") || codes.has("vaulttrades_vortex") ? "vortex"
      : codes.has("nexus_plus") || codes.has("vaulttrades_nexus_plus") ? "nexus_plus"
      : codes.has("nexus") || codes.has("vaulttrades_nexus") ? "nexus"
      : null;
    const globalMasterReseller = (membershipLicenses ?? []).some(license =>
      String(license.entitlement_code || "").toLowerCase() === "global_master_reseller" &&
      license.status === "active" &&
      (!license.start_at || new Date(license.start_at).getTime() <= now) &&
      (!license.end_at || new Date(license.end_at).getTime() > now)
    );
    const reseller = { enabled: Boolean(resellerPlan) || globalMasterReseller, plan: resellerPlan || (globalMasterReseller ? "global_master_reseller" : null) };
    const { data: portalOverride } = isPartnerRole
      ? await admin.from("partner_portal_access_overrides").select("decision,reason,updated_at").eq("auth_user_id", user.id).maybeSingle()
      : { data: null };
    // Partner Portal access requires both annual website and domain services.
    const { data: partnerServiceRows, error: partnerServiceError } = isPartnerRole
      ? await admin.from("partner_service_entitlements")
          .select("service_code,status,start_at,end_at,grandfathered")
          .eq("auth_user_id", user.id)
      : { data: [], error: null };
    const nowIso = Date.now();
    const partnerServices = Object.fromEntries(["domain_setup", "website_setup"].map(serviceCode => {
      const row = (partnerServiceRows ?? []).find((item: any) => item.service_code === serviceCode);
      const start = row?.start_at ? new Date(row.start_at).getTime() : 0;
      const end = row?.end_at ? new Date(row.end_at).getTime() : 0;
      const active = !partnerServiceError && row?.status === "active" && start <= nowIso && end > nowIso;
      return [serviceCode, {
        active,
        startAt: row?.start_at ?? null,
        renewalAt: row?.end_at ?? null,
        grandfathered: row?.grandfathered === true,
      }];
    }));
    const partnerServicesActive = Boolean(partnerServices.domain_setup?.active && partnerServices.website_setup?.active);
    const partnerPortalApproved = isPartnerRole && portalOverride?.decision !== "revoke" && (globalMasterReseller || partnerServicesActive);
    const partnerPortal = {
      isPartner: isPartnerRole,
      status: !isPartnerRole ? "not_partner" : portalOverride?.decision === "revoke" ? "revoked" : partnerPortalApproved ? "approved" : "pending",
      access: partnerPortalApproved,
      accessSource: globalMasterReseller ? "global_master_reseller" : partnerPortalApproved ? "annual_services" : "awaiting_services",
      reason: portalOverride?.reason ?? null,
    };

    const { data: latestMembershipPayment } = await admin.from("payment_transactions")
      .select("provider_capture_id,raw_event,verified_at")
      .eq("auth_user_id", user.id)
      .eq("provider", "paypal")
      .eq("payment_method", "paypal_membership_once_off")
      .eq("status", "verified")
      .order("verified_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const membershipPaymentReference = String(latestMembershipPayment?.provider_capture_id ?? "");
    const { data: setupPayments } = await admin.from("payment_transactions")
      .select("payment_method,raw_event")
      .eq("auth_user_id", user.id)
      .eq("provider", "paypal")
      .eq("status", "verified")
      .in("payment_method", ["paypal_membership_domain_setup", "paypal_membership_website_setup"]);

    const matchingSetupPayments = (setupPayments ?? []).filter((payment: any) =>
      String(payment.raw_event?.membership_payment_reference ?? "") === membershipPaymentReference && membershipPaymentReference
    );
    const domainSetupPaid = matchingSetupPayments.some((payment: any) => payment.payment_method === "paypal_membership_domain_setup");
    const websiteSetupPaid = matchingSetupPayments.some((payment: any) => payment.payment_method === "paypal_membership_website_setup");

    const { data: pendingOrder } = await admin.from("reseller_purchase_orders")
      .select("id,plan_code,reseller_payment_status,vaulttrades_payment_status")
      .eq("customer_auth_user_id", user.id)
      .eq("vaulttrades_payment_status", "verified")
      .eq("reseller_payment_status", "awaiting_reseller_confirmation")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const membershipSetup = resellerPlan ? {
      active: true,
      plan: resellerPlan,
      partnerConfirmationPending: false,
      domainSetupPaid,
      websiteSetupPaid,
    } : pendingOrder ? {
      active: true,
      plan: pendingOrder.plan_code,
      partnerConfirmationPending: true,
      domainSetupPaid: false,
      websiteSetupPaid: false,
    } : null;

    const access: Record<string, boolean> = {
      analyzer: productAccess.analyzer,
      copy: productAccess.copy,
      founders_mentorship: productAccess.foundersMentorship,
      ai_coach: productAccess.anyPaidProduct,
      journal: productAccess.tools,
      funded_account_wealth_builder: productAccess.anyPaidProduct,
      risk_manager: productAccess.riskManager,
    };

    let referral: { enabled: boolean; code: string | null; url: string | null } = {
      enabled: productAccess.anyPaidProduct, code: null, url: null,
    };
    if (productAccess.anyPaidProduct && productAccess.userId) {
      const { data: referralProfile } = await admin.from("users")
        .select("referral_code").eq("id", productAccess.userId).maybeSingle();
      let code = referralProfile?.referral_code ?? null;
      if (!code) {
        code = "VT-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
        await admin.from("users").update({ referral_code: code }).eq("id", productAccess.userId);
      }
      referral = { enabled: true, code, url: "https://vaulttradesve.com/ref/" + code };
    }

    return NextResponse.json({
      authenticated: true,
      admin: false,
      supportWhatsApp: productAccess.anyPaidProduct === true,
      priorityContact,
      access,
      referral,
      partnerReferral,
      reseller,
      globalMasterReseller,
      partnerPortal,
      partnerServices: isPartnerRole ? partnerServices : null,
      membershipSetup,
    });
  } catch (error) {
    console.error("Dashboard access error", error);
    return NextResponse.json({ error: "Unable to load dashboard access." }, { status: 500 });
  }
}
