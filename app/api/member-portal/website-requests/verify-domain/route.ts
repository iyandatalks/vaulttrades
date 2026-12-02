import { NextResponse } from "next/server";
import { resolveTxt } from "node:dns/promises";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const requestId = String(body.requestId ?? "");
  if (!requestId) return NextResponse.json({ error: "A website request ID is required." }, { status: 400 });
  const db = createAdminClient();
  const { data: record, error } = await db.from("member_website_requests")
    .select("id,custom_domain,custom_domain_verification_token,custom_domain_verification_status")
    .eq("id", requestId).eq("auth_user_id", user.id).maybeSingle();
  if (error || !record || !record.custom_domain || !record.custom_domain_verification_token) {
    return NextResponse.json({ error: "A pending custom-domain verification request was not found." }, { status: 404 });
  }
  if (record.custom_domain_verification_status === "verified") {
    return NextResponse.json({ ok: true, message: "This domain is already verified." });
  }
  const host = "_vaulttrades-verify." + record.custom_domain;
  let values: string[] = [];
  try { values = (await resolveTxt(host)).flat(); }
  catch { return NextResponse.json({ error: "The TXT record has not been found yet. Check the record name and value, allow DNS propagation, then try again." }, { status: 409 }); }
  if (!values.includes(record.custom_domain_verification_token)) {
    return NextResponse.json({ error: "The TXT record was found, but its value does not match this request. Check the exact value and try again." }, { status: 409 });
  }
  const verifiedAt = new Date().toISOString();
  const { error: updateError } = await db.from("member_website_requests")
    .update({ custom_domain_verification_status: "verified", custom_domain_verified_at: verifiedAt, updated_at: verifiedAt })
    .eq("id", requestId).eq("auth_user_id", user.id);
  if (updateError) return NextResponse.json({ error: "Domain ownership was confirmed, but the verification status could not be saved." }, { status: 500 });
  return NextResponse.json({ ok: true, message: "Domain ownership verified. VaultTrades will now review the domain connection and configure its managed hosting." });
}
