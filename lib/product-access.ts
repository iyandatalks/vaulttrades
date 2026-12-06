import { createAdminClient } from "./supabase/admin";
import { COPY_TRADING_ENTITLEMENT } from "./copy-access";

const PAID_PRODUCT_FEATURES = ["analyzer", COPY_TRADING_ENTITLEMENT, "founders_mentorship", "journal_tools", "risk_manager", "signals"] as const;

export type ProductAccess = {
  admin: boolean;
  anyPaidProduct: boolean;
  analyzer: boolean;
  copy: boolean;
  foundersMentorship: boolean;
  tools: boolean;
  riskManager: boolean;
  membershipPlan: "nexus" | "nexus_plus" | "vortex" | null;
  signals: boolean;
  userId: string | null;
};

export async function getProductAccess(authUserId: string): Promise<ProductAccess> {
  const db = createAdminClient();

  const { data: profile } = await db
    .from("users")
    .select("id,role")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (!profile) {
    return {
      admin: false,
      anyPaidProduct: false,
      analyzer: false,
      copy: false,
      foundersMentorship: false,
      tools: false,
      riskManager: false,
      membershipPlan: null,
      signals: false,
      userId: null,
    };
  }

  if (profile.role === "admin") {
    return {
      admin: true,
      anyPaidProduct: true,
      analyzer: true,
      copy: true,
      foundersMentorship: true,
      tools: true,
      riskManager: true,
      membershipPlan: "vortex",
      signals: true,
      userId: profile.id,
    };
  }

  const now = Date.now();

  const { data: featureRows } = await db
    .from("user_feature_access")
    .select("feature_code,start_at,end_at,status")
    .eq("user_id", profile.id)
    .eq("status", "active")
    .in("feature_code", [...PAID_PRODUCT_FEATURES]);

  const activeFeature = (code: string) => (featureRows ?? []).some((row: any) => {
    const start = new Date(row.start_at).getTime();
    const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
    return row.feature_code === code && Number.isFinite(start) && start <= now && end > now;
  });

  const { data: licenses } = await db
    .from("product_licenses")
    .select("entitlement_code,status,start_at,end_at")
    .eq("user_id", profile.id)
    .eq("status", "active");

  const activeLicense = (entitlement: string) => (licenses ?? []).some((row: any) => {
    const start = new Date(row.start_at).getTime();
    const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
    return row.entitlement_code === entitlement && Number.isFinite(start) && start <= now && end > now;
  });

  const membershipCodes = new Set((licenses ?? []).filter((row: any) => {
    const code = String(row.entitlement_code ?? "").toLowerCase();
    const start = row.start_at ? new Date(row.start_at).getTime() : 0;
    const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
    return ["nexus","vaulttrades_nexus","nexus_plus","vaulttrades_nexus_plus","vortex","vaulttrades_vortex"].includes(code)
      && Number.isFinite(start) && start <= now && end > now;
  }).map((row: any) => String(row.entitlement_code).toLowerCase()));
  const membershipPlan = membershipCodes.has("vortex") || membershipCodes.has("vaulttrades_vortex") ? "vortex"
    : membershipCodes.has("nexus_plus") || membershipCodes.has("vaulttrades_nexus_plus") ? "nexus_plus"
    : membershipCodes.has("nexus") || membershipCodes.has("vaulttrades_nexus") ? "nexus" : null;
  const planRank = membershipPlan === "vortex" ? 3 : membershipPlan === "nexus_plus" ? 2 : membershipPlan === "nexus" ? 1 : 0;
  const globalMasterReseller = activeLicense("global_master_reseller");
  const globalDigitalProductAccess = activeLicense("global_digital_product_access");
  const analyzer = activeFeature("analyzer") || activeLicense("analyzer") || planRank >= 1 || globalDigitalProductAccess;
  const copy = activeFeature(COPY_TRADING_ENTITLEMENT) || activeLicense(COPY_TRADING_ENTITLEMENT);
  const foundersMentorship = activeFeature("founders_mentorship") || activeLicense("founders_mentorship") || globalMasterReseller;
  const tools = activeFeature("journal_tools") || activeLicense("journal_tools") || planRank >= 2;
  const riskManager = activeFeature("risk_manager") || activeLicense("risk_manager") || planRank >= 3;
  const signals = activeFeature("signals") || activeLicense("signals");
  const anyPaidProduct = analyzer || copy || foundersMentorship || tools || signals;

  return {
    admin: false,
    anyPaidProduct,
    analyzer,
    copy,
    foundersMentorship,
    tools,
    riskManager,
    membershipPlan,
    signals,
    userId: profile.id,
  };
}
