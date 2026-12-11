import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MEMBERSHIP_CODES = ["nexus","vaulttrades_nexus","nexus_plus","vaulttrades_nexus_plus","vortex","vaulttrades_vortex"];
function isActive(row: any) {
  const start = row.start_at ? new Date(row.start_at).getTime() : 0;
  const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
  return row.status === "active" && Number.isFinite(start) && start <= Date.now() && end > Date.now();
}
function planFrom(rows: any[]) {
  const codes = new Set(rows.filter(isActive).map(row => String(row.entitlement_code).toLowerCase()));
  if (codes.has("vortex") || codes.has("vaulttrades_vortex")) return "vortex";
  if (codes.has("nexus_plus") || codes.has("vaulttrades_nexus_plus")) return "nexus_plus";
  if (codes.has("nexus") || codes.has("vaulttrades_nexus")) return "nexus";
  return null;
}

export async function GET(request: Request) {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : auth;
  const { data: profile } = await db.from("users").select("id,role").eq("auth_user_id", user.id).maybeSingle();
  if (!profile) return NextResponse.json({ error: "PROFILE_NOT_FOUND" }, { status: 404 });
  const isAdmin = profile.role === "admin";
  const isPartnerRole = profile.role === "partner" || profile.role === "reseller";
  let plan: string | null = isAdmin ? "vortex" : null;
  if (!isAdmin) {
    const { data: licenses } = await db.from("product_licenses").select("entitlement_code,status,start_at,end_at")
      .eq("user_id", profile.id).in("entitlement_code", MEMBERSHIP_CODES).eq("status", "active");
    plan = planFrom(licenses ?? []);
  }

  // Partner Portal approval is independent of a paid Nexus membership.
  // Match the access decision used by /member-portal so approved partners
  // receive the shared partner learning topics even without a product licence.
  let partnerPortalGranted = false;
  if (isPartnerRole) {
    const [{ data: override }, { data: services }] = await Promise.all([
      db.from("partner_portal_access_overrides").select("decision").eq("auth_user_id", user.id).maybeSingle(),
      db.from("partner_service_entitlements").select("service_code,status,start_at,end_at").eq("auth_user_id", user.id),
    ]);
    const now = Date.now();
    const activeService = (code: string) => (services ?? []).some((row: any) => {
      const start = row.start_at ? new Date(row.start_at).getTime() : 0;
      const end = row.end_at ? new Date(row.end_at).getTime() : 0;
      return row.service_code === code && row.status === "active" && start <= now && end > now;
    });
    // Match the partner portal page guard: website and domain setup must both
    // be active, and an explicit admin revoke always takes precedence.
    partnerPortalGranted = override?.decision !== "revoke" && activeService("domain_setup") && activeService("website_setup");
  }
  const partnerAccessOnly = isPartnerRole && !plan && partnerPortalGranted;
  if (!isAdmin && !plan && !partnerAccessOnly) {
    return NextResponse.json({ error: "ACTIVE_MEMBERSHIP_REQUIRED" }, { status: 403 });
  }

  const url = new URL(request.url);
  const month = url.searchParams.get("month") ?? new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" }).slice(0,7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return NextResponse.json({ error: "INVALID_MONTH" }, { status: 400 });
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1, -2, 0, 0));
  const end = new Date(Date.UTC(year, monthNumber, 1, -2, 0, 0));
  const [{ data: sectionSetting }, { data: sectionVersionSetting }] = await Promise.all([
    db.from("member_portal_settings").select("setting_value").eq("setting_key", "knowledge_base_sections").maybeSingle(),
    db.from("member_portal_settings").select("setting_value").eq("setting_key", "knowledge_base_schema_version").maybeSingle(),
  ]);
  let sections: any[] = [];
  try { sections = sectionSetting?.setting_value ? JSON.parse(sectionSetting.setting_value) : []; } catch { sections = []; }
  if (!Array.isArray(sections)) sections = [];
  // Plan-restricted lessons are filtered server-side. Administrators retain visibility to manage access.
  if (!isAdmin) sections = sections.filter((section: any) => {
    const allowed = Array.isArray(section?.accessPlans) ? section.accessPlans : [];
    return allowed.length === 0 || (plan !== null && allowed.includes(plan));
  });
  const parsedSchemaVersion = Number.parseInt(String(sectionVersionSetting?.setting_value ?? "1"), 10);
  const sectionSchemaVersion = Number.isFinite(parsedSchemaVersion) ? parsedSchemaVersion : 1;

  const [{ data: resources, error: resourceError }, { data: events, error: eventError }] = await Promise.all([
    db.from("member_knowledge_resources").select("id,section_id,title,description,resource_kind,resource_url,plan_codes,sort_order,created_at")
      .eq("is_published", true).order("sort_order").order("created_at"),
    db.from("member_community_events").select("id,title,description,starts_at,ends_at,meeting_url")
      .eq("is_published", true).gte("starts_at", start.toISOString()).lt("starts_at", end.toISOString()).order("starts_at"),
  ]);
  if (resourceError || eventError) return NextResponse.json({ error: "MEMBER_CONTENT_UNAVAILABLE" }, { status: 500 });
  const rank = (value: string | null) => value === "vortex" ? 3 : value === "nexus_plus" ? 2 : value === "nexus" ? 1 : 0;
  // A partner-only portal grant does not include paid plan-specific resources.
  // It can still display shared resources that have no plan restriction.
  const resourcesForPlan = (resources ?? []).filter(item =>
    !item.plan_codes?.length || (!partnerAccessOnly && item.plan_codes.some((code: string) => rank(plan) >= rank(code)))
  );
  return NextResponse.json({ resources: resourcesForPlan, events: events ?? [], month, plan, isAdmin, partnerAccessOnly, sections, sectionSchemaVersion });
}
