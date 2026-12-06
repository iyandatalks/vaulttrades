import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
const provinces = ["Eastern Cape","Free State","Gauteng","KwaZulu-Natal","Limpopo","Mpumalanga","Northern Cape","North West","Western Cape"] as const;
const paymentLinks = {
  provincial: "https://www.paypal.com/ncp/payment/L5ZP7PYYJHZRW",
  global: "https://www.paypal.com/ncp/payment/GZ6JRVPCET6KC",
};

export async function GET() {
  try {
    const db = createAdminClient();
    const { data, error } = await db.from("womens_provincial_founders_leads")
      .select("partner_category,province,payment_status")
      .eq("payment_status","paid");
    if (error) throw error;
    const rows = data || [];
    const provincial = provinces.map((province) => {
      const paid = rows.filter((row) => row.partner_category === "provincial" && row.province === province).length;
      return { province, paid, remaining: Math.max(0,8-paid) };
    });
    const globalPaid = rows.filter((row) => row.partner_category === "global").length;
    const provincialPaid = provincial.reduce((sum,row)=>sum+row.paid,0);
    return NextResponse.json({
      stats: {
        paid: provincialPaid + globalPaid,
        remaining: Math.max(0,81-provincialPaid-globalPaid),
        target: 81,
        provincialPaid,
        provincialRemaining: Math.max(0,72-provincialPaid),
        globalPaid,
        globalRemaining: Math.max(0,9-globalPaid),
        provinces: provincial,
      },
      paymentReady: true,
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    console.error("Women's founding statistics error:",error);
    return NextResponse.json({error:"Availability is temporarily unavailable."},{status:500});
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const category = body.partnerCategory === "global" ? "global" : "provincial";
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const cellphone = String(body.cellphone || "").trim();
    const province = category === "provincial" ? String(body.province || "") : null;
    const country = category === "global" ? String(body.country || "").trim() : "South Africa";
    const amount = category === "provincial" ? 950 : 1200;
    if (!fullName || fullName.length > 140 || !email.includes("@") || !email.includes(".") ||
        !cellphone || cellphone.length > 30 ||
        (category === "provincial" && !(provinces as readonly string[]).includes(province || "")) ||
        (category === "global" && (country.length < 2 || country.length > 100)) ||
        body.privacyConsent !== true) {
      return NextResponse.json({error:"Enter valid contact details, choose your province or country, and accept the privacy notice."},{status:400});
    }

    const db = createAdminClient();
    const submittedReferralCode = String(body.referralCode || "").trim().toUpperCase().slice(0,40);
    let referralCode: string | null = null;
    let referrerUserId: string | null = null;
    if (submittedReferralCode) {
      const {data: referrer,error: referrerError} = await db.from("users")
        .select("id,referral_code").eq("referral_code",submittedReferralCode).eq("is_active",true).maybeSingle();
      if (referrerError) throw referrerError;
      if (referrer?.id && referrer.referral_code) {
        referralCode = String(referrer.referral_code).toUpperCase();
        referrerUserId = String(referrer.id);
      }
    }

    const {data: existing,error: existingError} = await db.from("womens_provincial_founders_leads")
      .select("id").eq("partner_category",category)
      .eq("payment_status","paid")
      .eq(category === "provincial" ? "province" : "partner_category",category === "provincial" ? province : "global");
    if (existingError) throw existingError;
    const capacity = category === "provincial" ? 8 : 9;
    if ((existing || []).length >= capacity) {
      return NextResponse.json({error:category === "provincial" ? "All eight Provincial Partner positions for this province have been filled." : "All nine Global Partner positions have been filled."},{status:409});
    }

    const {data,error} = await db.from("womens_provincial_founders_leads").insert({
      full_name:fullName,email,cellphone,province,country,partner_category:category,
      purchase_type:"individual",contribution_amount:amount,group_size:1,group_members:[],
      payment_status:"pending",source_host:String(body.sourceHost || "").slice(0,255),
      source_path:String(body.sourcePath || "").slice(0,255),referral_code:referralCode,
      referrer_user_id:referrerUserId,privacy_consent:true,
    }).select("id").single();
    if (error) throw error;
    const checkoutUrl = new URL(paymentLinks[category]);
    checkoutUrl.searchParams.set("vt_lead",data.id);
    return NextResponse.json({checkoutUrl:checkoutUrl.toString(),leadId:data.id});
  } catch (error) {
    console.error("Women's founding registration error:",error);
    return NextResponse.json({error:"We could not prepare checkout. Please try again or contact VaultTrades."},{status:500});
  }
}
