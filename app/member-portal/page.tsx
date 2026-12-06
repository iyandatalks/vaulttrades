import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import MemberPortalClient from "./MemberPortalClient";
import PartnerPortalClient from "./PartnerPortalClient";
import AdminPartnerPortalClient from "./AdminPartnerPortalClient";
import "./member-portal.css";

export const metadata = {
  title: "Member Knowledge Base | VaultTrades",
  description: "Your VaultTrades member onboarding and learning workspace.",
};

const MEMBERSHIP_CODES = new Set([
  "nexus", "vaulttrades_nexus",
  "nexus_plus", "vaulttrades_nexus_plus",
  "vortex", "vaulttrades_vortex",
]);

function isCurrent(startAt: string | null, endAt: string | null) {
  const now = Date.now();
  const start = startAt ? new Date(startAt).getTime() : 0;
  const end = endAt ? new Date(endAt).getTime() : Number.POSITIVE_INFINITY;
  return Number.isFinite(start) && start <= now && end > now;
}

function isPlanCode(value: string): value is "nexus" | "nexus_plus" | "vortex" {
  return value === "nexus" || value === "nexus_plus" || value === "vortex";
}

export default async function MemberPortalPage() {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) redirect("/auth/login?next=/member-portal");

  const requestActionsAvailable = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const db = requestActionsAvailable ? createAdminClient() : auth;
  const { data: profile } = await db.from("users")
    .select("id,email,role,referral_code,first_name,last_name")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!profile) {
    return <main className="vt-member-shell"><section className="vt-member-empty">
      <span className="vt-member-kicker">VAULTTRADES MEMBER ACCESS</span>
      <h1>Your member profile is not ready yet.</h1>
      <p>Please contact VaultTrades support so your account can be checked.</p>
      <Link href="/profile" className="vt-member-button">Open profile</Link>
    </section></main>;
  }

  const { data: licenses } = await db.from("product_licenses")
    .select("entitlement_code,status,start_at,end_at")
    .eq("user_id", profile.id)
    .eq("status", "active");

  const memberships = (licenses ?? []).filter((license: any) =>
    MEMBERSHIP_CODES.has(String(license.entitlement_code || "").toLowerCase()) &&
    isCurrent(license.start_at, license.end_at)
  );
  const hasGlobalMasterResellerAccess = (licenses ?? []).some((license: any) =>
    String(license.entitlement_code || "").toLowerCase() === "global_master_reseller" &&
    isCurrent(license.start_at, license.end_at)
  );
  const hasJournalToolsAccess = (licenses ?? []).some((license: any) =>
    String(license.entitlement_code || "").toLowerCase() === "journal_tools" &&
    isCurrent(license.start_at, license.end_at)
  );
  const hasRiskManagerLicense = (licenses ?? []).some((license: any) =>
    String(license.entitlement_code || "").toLowerCase() === "risk_manager" &&
    isCurrent(license.start_at, license.end_at)
  );
  const isAdmin = profile.role === "admin";
  const membershipCodes = new Set(memberships.map((license: any) => String(license.entitlement_code).toLowerCase()));
  const activePlan = isAdmin || membershipCodes.has("vortex") || membershipCodes.has("vaulttrades_vortex")
    ? "vortex"
    : membershipCodes.has("nexus_plus") || membershipCodes.has("vaulttrades_nexus_plus")
      ? "nexus_plus"
      : membershipCodes.has("nexus") || membershipCodes.has("vaulttrades_nexus")
        ? "nexus"
        : null;

  const { data: pendingOrder } = !isAdmin
    ? await db.from("reseller_purchase_orders")
        .select("id,plan_code,reseller_payment_status,vaulttrades_payment_status")
        .eq("customer_auth_user_id", user.id)
        .eq("vaulttrades_payment_status", "verified")
        .eq("reseller_payment_status", "awaiting_reseller_confirmation")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };

  const pendingPlanCode = String(pendingOrder?.plan_code ?? "");
  const pendingPlan = pendingOrder && isPlanCode(pendingPlanCode) ? pendingPlanCode : null;
  const plan = activePlan || pendingPlan;
  const isPartnerRole = profile.role === "partner" || profile.role === "reseller";
  const { data: partnerPortalOverride } = isPartnerRole
    ? await db.from("partner_portal_access_overrides").select("decision").eq("auth_user_id", user.id).maybeSingle()
    : { data: null };
  const { data: partnerServiceRows } = isPartnerRole
    ? await db.from("partner_service_entitlements").select("service_code,status,start_at,end_at").eq("auth_user_id", user.id)
    : { data: [] };
  const nowForPartnerServices = Date.now();
  const partnerServiceActive = (code: string) => (partnerServiceRows ?? []).some((row: any) => {
    const start = row.start_at ? new Date(row.start_at).getTime() : 0;
    const end = row.end_at ? new Date(row.end_at).getTime() : 0;
    return row.service_code === code && row.status === "active" && start <= nowForPartnerServices && end > nowForPartnerServices;
  });
  const partnerPortalAllowed = isPartnerRole &&
    partnerPortalOverride?.decision !== "revoke" &&
    (hasGlobalMasterResellerAccess || (partnerServiceActive("domain_setup") && partnerServiceActive("website_setup")));
  const partnerAccessOnly = partnerPortalAllowed && !activePlan;

  let referralUrl: string | null = null;
  let referralCode: string | null = profile.referral_code ?? null;
  if (activePlan || isAdmin || isPartnerRole) {
    if (!referralCode) {
      referralCode = "VT-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
      await db.from("users").update({ referral_code: referralCode }).eq("id", profile.id);
    }
    referralUrl = "https://vaulttradesve.com/ref/" + referralCode;
  }

  if (!plan && !isAdmin && !partnerPortalAllowed) {
    return <main className="vt-member-shell"><section className="vt-member-empty">
      <span className="vt-member-kicker">MEMBERSHIP REQUIRED</span>
      <h1>Your VaultTrades Knowledge Base</h1>
      <p>Create your profile and choose a membership plan to access the member Knowledge Base, VaultTrades Analyzer and the digital products included with your plan.</p>
      <div className="vt-member-empty-actions">
        <Link href="/plans" className="vt-member-button">View membership plans</Link>
        <Link href="/profile" className="vt-member-outline">My profile</Link>
      </div>
    </section></main>;
  }

  const { data: websiteRequests } = await db.from("member_website_requests")
    .select("id,domain_preference,preferred_name_1,preferred_name_2,preferred_name_3,custom_domain,custom_domain_verification_token,custom_domain_verification_status,custom_domain_verified_at,status,admin_notes,assigned_domain,general_contact_whatsapp,story_title,story_body,story_image_url,submitted_at")
    .eq("user_id", profile.id)
    .order("submitted_at", { ascending: false });

  if (isPartnerRole) {
    return <PartnerPortalClient
      memberName={[profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() || "Partner"}
      memberEmail={profile.email ?? user.email ?? ""}
      referralCode={referralCode ?? ""}
      activePlan={activePlan}
      globalMasterReseller={hasGlobalMasterResellerAccess}
      websiteRequests={websiteRequests ?? []}
      requestActionsAvailable={requestActionsAvailable}
    />;
  }

  // Administrators use the same Partner Knowledge Base presentation as partners,
  // with additional controls. The partner component and its route remain untouched.
  if (isAdmin) {
    return <AdminPartnerPortalClient
      memberName={[profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() || "Administrator"}
      memberEmail={profile.email ?? user.email ?? ""}
      referralCode={referralCode ?? ""}
      activePlan={activePlan}
      websiteRequests={websiteRequests ?? []}
      requestActionsAvailable={requestActionsAvailable}
      isAdmin
    />;
  }

  const { data: xmPartner } = await db.from("partners")
    .select("referral_url")
    .eq("name", "XM Global")
    .eq("is_published", true)
    .maybeSingle();

  const { data: memberNotifications } = await db.from("copy_profile_notifications")
    .select("id,title,body,action_href,notification_type,created_at,read_at")
    .eq("auth_user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);

  return <>
    {pendingOrder && <section className="vt-member-shell" style={{ paddingBottom: 0 }}>
      <div className="vt-member-pending" style={{ maxWidth: 1100, margin: "0 auto", border: "1px solid rgba(212,166,55,.45)" }}>
        <strong>Your VaultTrades setup is active.</strong>
        <span>Your EA and website setup payments have been verified. You can use your Knowledge Base and member profile now. Your partner still needs to confirm receipt of the separate membership payment. You do not need to pay that amount again.</span>
      </div>
    </section>}
    <section className="vt-member-shell" style={{ padding: "10px 24px 0", minHeight: "auto" }}><div className="vt-member-header-actions" style={{ maxWidth: 1320, margin: "0 auto" }}><Link href="/member-portal/business-leads" className="vt-member-button">Open Business Leads ↗</Link></div></section>
    <MemberPortalClient
      plan={plan ?? "nexus"}
      isAdmin={isAdmin}
      partnerAccessOnly={partnerAccessOnly}
      accessLabel={partnerAccessOnly ? "VaultTrades Partner Portal" : undefined}
      memberEmail={profile.email ?? user.email ?? ""}
      memberName={[profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() || "Member"}
      referralUrl={referralUrl}
      hasJournalToolsAccess={isAdmin || hasJournalToolsAccess}
      hasJournalAccess={isAdmin || hasJournalToolsAccess || plan === "nexus_plus" || plan === "vortex"}
      hasAnalyzerAccess={isAdmin || Boolean(plan)}
      hasRiskManagerAccess={isAdmin || plan === "vortex" || hasRiskManagerLicense}
      licensingRequests={[]}
      websiteRequests={websiteRequests ?? []}
      memberNotifications={memberNotifications ?? []}
      xmRegistrationUrl={xmPartner?.referral_url ?? process.env.NEXT_PUBLIC_XM_AFFILIATE_URL ?? ""}
      vpsRegistrationUrl={process.env.NEXT_PUBLIC_VPS_PARTNER_URL ?? ""}
      requestActionsAvailable={requestActionsAvailable}
      licensingActionsAvailable={true}
    />
  </>;
}
