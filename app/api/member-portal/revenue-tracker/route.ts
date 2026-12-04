import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const fields = "id,partner_auth_user_id,customer_name,customer_email,product_name,product_code,amount,currency,transaction_at,traffic_source,status,is_demo,payment_reference,admin_notes,created_at";

async function context() {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }) } as const;
  const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : auth;
  const { data: profile, error } = await db.from("users").select("id,role").eq("auth_user_id", user.id).maybeSingle();
  if (error || !profile) return { error: NextResponse.json({ error: "PROFILE_NOT_FOUND" }, { status: 404 }) } as const;
  const admin = profile.role === "admin";
  const partner = profile.role === "partner" || profile.role === "reseller";
  if (!admin && !partner) return { error: NextResponse.json({ error: "REVENUE_TRACKER_ACCESS_DENIED" }, { status: 403 }) } as const;
  return { user, db, admin, partner } as const;
}

export async function GET() {
  const ctx = await context();
  if ("error" in ctx) return ctx.error;
  let query = ctx.db.from("revenue_tracker_transactions").select(fields).order("transaction_at", { ascending: false }).limit(1000);
  if (!ctx.admin) query = query.eq("partner_auth_user_id", ctx.user.id).eq("is_demo", false);
  const { data: transactions, error } = await query;
  if (error) return NextResponse.json({ error: "REVENUE_RECORDS_UNAVAILABLE" }, { status: 500 });
  let merged = transactions ?? [];
  if (ctx.admin) {
    // Pull through verified legacy/manual payments and captured payment-provider transactions.
    // Pending/created provider orders are intentionally excluded from actual revenue.
    const [{ data: legacyPayments }, { data: providerPayments }, { data: products }] = await Promise.all([
      ctx.db.from("payments").select("id,email,plan,amount,method,status,created_at,approved_at,product_type,product_code,reference,currency"),
      ctx.db.from("payment_transactions").select("id,provider,provider_order_id,provider_capture_id,amount,currency,status,payment_method,created_at,verified_at,raw_event"),
      ctx.db.from("products").select("code,name")
    ]);
    const productNames = new Map((products ?? []).map((p: any) => [p.code, p.name]));
    const legacy = (legacyPayments ?? []).filter((p: any) => String(p.status ?? "").trim().toLowerCase() === "approved" && (p.approved_at || p.created_at))
      .map((p: any) => ({ id: "legacy-payment:" + p.id, partner_auth_user_id: null, customer_name: String(p.email ?? "Legacy customer").split("@")[0],
        customer_email: p.email ?? null, product_name: productNames.get(p.product_code) ?? p.plan ?? p.product_type ?? "Legacy product",
        product_code: p.product_code ?? null, amount: Number(p.amount ?? 0), currency: p.currency || "USD",
        transaction_at: p.approved_at ?? p.created_at, traffic_source: "direct", status: "verified", is_demo: false,
        payment_reference: p.reference ?? null, admin_notes: "Imported from approved legacy payment record.", created_at: p.approved_at ?? p.created_at }));
    const provider = (providerPayments ?? []).filter((p: any) => ["captured","completed","succeeded","paid","verified"].includes(String(p.status ?? "").trim().toLowerCase()) && p.verified_at)
      .map((p: any) => ({ id: "provider-payment:" + p.id, partner_auth_user_id: null,
        customer_name: p.raw_event?.payer_email ? String(p.raw_event.payer_email).split("@")[0] : "Online customer",
        customer_email: p.raw_event?.payer_email ?? null, product_name: productNames.get(p.raw_event?.plan_code) ?? p.raw_event?.plan_code ?? p.payment_method ?? "Online purchase",
        product_code: p.raw_event?.plan_code ?? null, amount: Number(p.amount ?? 0), currency: p.currency || "USD",
        transaction_at: p.verified_at ?? p.created_at, traffic_source: "direct", status: "verified", is_demo: false,
        payment_reference: p.provider_capture_id ?? p.provider_order_id ?? null, admin_notes: "Imported from verified payment-provider transaction.", created_at: p.verified_at ?? p.created_at }));
    // Only deduplicate on a real, non-empty payment reference. Empty references
    // are not identifiers and must not cause unrelated transactions to disappear.
    const existing = new Set(merged.map((r: any) => String(r.payment_reference ?? "")).filter(Boolean));
    const uniqueLegacy = legacy.filter((r: any) => !r.payment_reference || !existing.has(String(r.payment_reference)));
    for (const row of uniqueLegacy) if (row.payment_reference) existing.add(String(row.payment_reference));
    const uniqueProvider = provider.filter((r: any) => !r.payment_reference || !existing.has(String(r.payment_reference)));
    merged = [...merged, ...uniqueLegacy, ...uniqueProvider];
    merged.sort((a: any,b: any) => new Date(b.transaction_at).getTime() - new Date(a.transaction_at).getTime());
  }
  let settings = null;
  if (ctx.admin) {
    const { data } = await ctx.db.from("revenue_projection_settings").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle();
    settings = data;
  }
  return NextResponse.json({ transactions: merged, settings, canProject: ctx.admin });
}

export async function POST(request: Request) {
  const ctx = await context();
  if ("error" in ctx) return ctx.error;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });

  if (body.action === "submit") {
    if (!ctx.partner || ctx.admin) return NextResponse.json({ error: "PARTNER_SUBMISSION_ONLY" }, { status: 403 });
    const customerName = String(body.customerName ?? "").trim().slice(0,120);
    const customerEmail = String(body.customerEmail ?? "").trim().slice(0,254) || null;
    const productName = String(body.productName ?? "").trim().slice(0,120);
    const amount = Number(body.amount);
    const currency = String(body.currency ?? "USD");
    const source = String(body.trafficSource ?? "direct");
    const transactionAt = String(body.transactionAt ?? "");
    const reference = String(body.paymentReference ?? "").trim().slice(0,120) || null;
    if (!customerName || !productName || !Number.isFinite(amount) || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(transactionAt) ||
      !["USD","ZAR","GBP","EUR"].includes(currency) || !["tiktok","instagram","facebook","google_search","whatsapp","direct","other"].includes(source)) {
      return NextResponse.json({ error: "CHECK_REQUIRED_TRANSACTION_FIELDS" }, { status: 400 });
    }
    const date = new Date(transactionAt + "T12:00:00+02:00");
    if (!Number.isFinite(date.getTime()) || date.getTime() > Date.now() + 86400000) return NextResponse.json({ error: "INVALID_TRANSACTION_DATE" }, { status: 400 });
    const { data, error } = await ctx.db.from("revenue_tracker_transactions").insert({
      partner_auth_user_id: ctx.user.id, submitted_by_auth_user_id: ctx.user.id, customer_name: customerName,
      customer_email: customerEmail, product_name: productName, amount, currency, transaction_at: date.toISOString(),
      traffic_source: source, payment_reference: reference, status: "pending", is_demo: false
    }).select(fields).single();
    if (error) return NextResponse.json({ error: "TRANSACTION_SUBMISSION_FAILED" }, { status: 500 });
    return NextResponse.json({ transaction: data }, { status: 201 });
  }

  if (!ctx.admin) return NextResponse.json({ error: "ADMIN_ONLY_ACTION" }, { status: 403 });

  if (body.action === "review") {
    const id = String(body.id ?? "");
    const status = body.status;
    if (!id || !["verified","rejected"].includes(status)) return NextResponse.json({ error: "INVALID_REVIEW" }, { status: 400 });
    const { data, error } = await ctx.db.from("revenue_tracker_transactions").update({
      status, verified_by_auth_user_id: ctx.user.id, verified_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }).eq("id", id).eq("is_demo", false).select(fields).single();
    if (error) return NextResponse.json({ error: "TRANSACTION_REVIEW_FAILED" }, { status: 500 });
    return NextResponse.json({ transaction: data });
  }

  if (body.action === "settings") {
    const monthlyGrowthRate = Number(body.monthlyGrowthRate);
    const averageOrderValue = Number(body.averageOrderValue);
    const monthlyLeadTarget = Number(body.monthlyLeadTarget);
    const conversionRate = Number(body.conversionRate);
    const currency = String(body.currency ?? "USD");
    const horizonMonths = Number(body.horizonMonths);
    if (!Number.isFinite(monthlyGrowthRate) || monthlyGrowthRate < -1 || monthlyGrowthRate > 5 ||
      !Number.isFinite(averageOrderValue) || averageOrderValue < 0 || !Number.isInteger(monthlyLeadTarget) || monthlyLeadTarget < 0 ||
      !Number.isFinite(conversionRate) || conversionRate < 0 || conversionRate > 1 ||
      !["USD","ZAR","GBP","EUR"].includes(currency) || !Number.isInteger(horizonMonths) || horizonMonths < 1 || horizonMonths > 36) {
      return NextResponse.json({ error: "INVALID_PROJECTION_ASSUMPTIONS" }, { status: 400 });
    }
    const payload = { name: "Base case", monthly_growth_rate: monthlyGrowthRate, average_order_value: averageOrderValue,
      monthly_lead_target: monthlyLeadTarget, conversion_rate: conversionRate, currency, horizon_months: horizonMonths,
      updated_by_auth_user_id: ctx.user.id, updated_at: new Date().toISOString() };
    const { data: current } = await ctx.db.from("revenue_projection_settings").select("id").limit(1).maybeSingle();
    const result = current
      ? await ctx.db.from("revenue_projection_settings").update(payload).eq("id", current.id).select("*").single()
      : await ctx.db.from("revenue_projection_settings").insert(payload).select("*").single();
    if (result.error) return NextResponse.json({ error: "PROJECTION_SETTINGS_SAVE_FAILED" }, { status: 500 });
    return NextResponse.json({ settings: result.data });
  }
  return NextResponse.json({ error: "UNKNOWN_ACTION" }, { status: 400 });
}
