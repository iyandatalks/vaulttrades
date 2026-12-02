import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function getAccess() {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return { user: null, role: null };
  const admin = createAdminClient();
  const { data: profile } = await admin.from("users").select("role").eq("auth_user_id", user.id).maybeSingle();
  return { user, role: String(profile?.role || "").toLowerCase() };
}

export async function GET() {
  try {
    const { user, role } = await getAccess();
    if (!user || !["admin", "partner", "reseller"].includes(String(role))) {
      return NextResponse.json({ error: "Partner access required." }, { status: 403 });
    }
    const admin = createAdminClient();
    let query = admin.from("member_knowledge_resources")
      .select("id,title,description,resource_kind,resource_url,is_published,sort_order")
      .eq("section_id", "partner_support")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (role !== "admin") query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ resources: data || [], isAdmin: role === "admin" });
  } catch (error) {
    console.error("Partner support resources load failed", error);
    return NextResponse.json({ error: "Unable to load support resources." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { user, role } = await getAccess();
    if (!user || role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const body = await request.json().catch(() => ({}));
    const title = String(body?.title || "").trim().slice(0, 120);
    const description = String(body?.description || "").trim().slice(0, 500);
    const resourceUrl = String(body?.resourceUrl || "").trim().slice(0, 1000);
    const resourceKind = String(body?.resourceKind || "External link").trim().slice(0, 40);
    if (!title || !/^https:\/\//i.test(resourceUrl)) {
      return NextResponse.json({ error: "Enter a title and a valid HTTPS resource URL." }, { status: 400 });
    }
    const admin = createAdminClient();
    const { data, error } = await admin.from("member_knowledge_resources").insert({
      section_id: "partner_support",
      title,
      description: description || null,
      resource_kind: resourceKind,
      resource_url: resourceUrl,
      plan_codes: [],
      is_published: true,
      sort_order: 100,
      created_by: user.id,
    }).select("id,title,description,resource_kind,resource_url,is_published,sort_order").single();
    if (error || !data) throw error || new Error("Resource was not saved.");
    return NextResponse.json({ ok: true, resource: data });
  } catch (error) {
    console.error("Partner support resource save failed", error);
    return NextResponse.json({ error: "Unable to save this support resource." }, { status: 500 });
  }
}
