import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function getAccess() {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }) } as const;
  const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : auth;
  const { data: profile } = await db.from("users").select("id,role").eq("auth_user_id", user.id).maybeSingle();
  if (!profile) return { error: NextResponse.json({ error: "PROFILE_NOT_FOUND" }, { status: 404 }) } as const;
  if (profile.role !== "admin" && profile.role !== "partner" && profile.role !== "reseller") {
    const { data: licenses } = await db.from("product_licenses").select("entitlement_code,status").eq("user_id", profile.id).eq("status", "active");
    const codes = new Set((licenses ?? []).map((row: any) => String(row.entitlement_code).toLowerCase()));
    if (![...codes].some(code => ["nexus","vaulttrades_nexus","nexus_plus","vaulttrades_nexus_plus","vortex","vaulttrades_vortex"].includes(code))) {
      return { error: NextResponse.json({ error: "ACTIVE_MEMBERSHIP_REQUIRED" }, { status: 403 }) } as const;
    }
  }
  return { user, profile, db } as const;
}

export async function GET() {
  const access = await getAccess();
  if ("error" in access) return access.error;
  const { profile, db } = access;
  const { data, error } = await db.from("wealth_90_day_progress").select("day,opened_at,journalled_at,xp_points").eq("user_id", profile.id).order("day");
  if (error) return NextResponse.json({ error: "PROGRESS_UNAVAILABLE" }, { status: 500 });
  return NextResponse.json({ progress: data ?? [] });
}

export async function POST(request: Request) {
  const access = await getAccess();
  if ("error" in access) return access.error;
  const { profile, db } = access;
  const body = await request.json().catch(() => ({}));
  const day = Number(body.day);
  const action = String(body.action ?? "");
  const value = body.value !== false;
  if (!Number.isInteger(day) || day < 1 || day > 90 || !["open","journalled"].includes(action)) {
    return NextResponse.json({ error: "INVALID_PROGRESS_UPDATE" }, { status: 400 });
  }
  const { data: existing, error: readError } = await db.from("wealth_90_day_progress").select("day,opened_at,journalled_at").eq("user_id", profile.id).eq("day", day).maybeSingle();
  if (readError) return NextResponse.json({ error: "PROGRESS_UNAVAILABLE" }, { status: 500 });
  if (action === "journalled" && value && !existing?.opened_at) return NextResponse.json({ error: "OPEN_DAY_FIRST" }, { status: 400 });
  const now = new Date().toISOString();
  const openedAt = action === "open" ? (existing?.opened_at ?? now) : existing?.opened_at ?? null;
  const journalledAt = action === "journalled" ? (value ? (existing?.journalled_at ?? now) : null) : existing?.journalled_at ?? null;
  const xpPoints = (openedAt ? 5 : 0) + (journalledAt ? 5 : 0);
  const { data: saved, error: saveError } = await db.from("wealth_90_day_progress").upsert({
    user_id: profile.id, day, opened_at: openedAt, journalled_at: journalledAt, xp_points: xpPoints, updated_at: now
  }, { onConflict: "user_id,day" }).select("day,opened_at,journalled_at,xp_points").single();
  if (saveError || !saved) return NextResponse.json({ error: "PROGRESS_SAVE_FAILED" }, { status: 500 });
  return NextResponse.json({ progress: saved });
}
