import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
const GLOBAL_CAPACITY = 81;
const GLOBAL_PRICE_USD = 1200;
const GLOBAL_PAYPAL_LINK = "https://www.paypal.com/ncp/payment/GZ6JRVPCET6KC";

export async function GET() {
  try {
    const db = createAdminClient();
    const { count, error } = await db.from("womens_provincial_founders_leads")
      .select("id", { count: "exact", head: true })
      .eq("partner_category", "global")
      .eq("payment_status", "paid");
    if (error) throw error;
    const paid = count || 0;
    return NextResponse.json({
      stats: { target: GLOBAL_CAPACITY, paid, remaining: Math.max(0, GLOBAL_CAPACITY - paid) },
      paymentReady: true,
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Global opportunity availability error:", error);
    return NextResponse.json({ error: "Availability is temporarily unavailable." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const cellphone = String(body.cellphone || "").trim();
    const country = String(body.country || "").trim();
    if (!fullName || fullName.length > 140 || !email.includes("@") || !email.includes(".") ||
        !cellphone || cellphone.length > 30 || country.length < 2 || country.length > 100 ||
        body.privacyConsent !== true) {
      return NextResponse.json({ error: "Enter valid contact details, select your country, and accept the privacy notice." }, { status: 400 });
    }

    const db = createAdminClient();
    const { count, error: capacityError } = await db.from("womens_provincial_founders_leads")
      .select("id", { count: "exact", head: true })
      .eq("partner_category", "global")
      .eq("payment_status", "paid");
    if (capacityError) throw capacityError;
    if ((count || 0) >= GLOBAL_CAPACITY) {
      return NextResponse.json({ error: "All 81 Global Master Reseller positions have been filled." }, { status: 409 });
    }

    const submittedReferralCode = String(body.referralCode || "").trim().toUpperCase().slice(0, 40);
    let referralCode: string | null = null;
    let referrerUserId: string | null = null;
    if (submittedReferralCode) {
      const { data: referrer, error: referrerError } = await db.from("users")
        .select("id,referral_code").eq("referral_code", submittedReferralCode).eq("is_active", true).maybeSingle();
      if (referrerError) throw referrerError;
      if (referrer?.id && referrer.referral_code) {
        referralCode = String(referrer.referral_code).toUpperCase();
        referrerUserId = String(referrer.id);
      }
    }

    const { data, error } = await db.from("womens_provincial_founders_leads").insert({
      full_name: fullName,
      email,
      cellphone,
      province: null,
      country,
      partner_category: "global",
      purchase_type: "individual",
      contribution_amount: GLOBAL_PRICE_USD,
      group_size: 1,
      group_members: [],
      payment_status: "pending",
      source_host: String(body.sourceHost || "").slice(0, 255),
      source_path: String(body.sourcePath || "").slice(0, 255),
      referral_code: referralCode,
      referrer_user_id: referrerUserId,
      privacy_consent: true,
    }).select("id").single();
    if (error) throw error;

    const checkoutUrl = new URL(GLOBAL_PAYPAL_LINK);
    checkoutUrl.searchParams.set("vt_lead", data.id);
    return NextResponse.json({ checkoutUrl: checkoutUrl.toString(), leadId: data.id });
  } catch (error) {
    console.error("Global opportunity registration error:", error);
    return NextResponse.json({ error: "We could not prepare checkout. Please try again or contact VaultTrades." }, { status: 500 });
  }
}
