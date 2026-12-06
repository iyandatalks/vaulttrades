import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function signatureFor(params: Record<string, string>, passphrase: string) {
  const keys = Object.keys(params)
    .filter(key => key !== "sha_sign" && key !== "SHASIGN")
    .sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  let payload = "";
  for (const key of keys) {
    const value = params[key];
    if (value === undefined || value === null || value === "") continue;
    payload += key + "=" + value + passphrase;
  }
  return createHash("sha512").update(payload, "utf8").digest("hex").toUpperCase();
}

function validSignature(params: Record<string, string>, passphrase: string) {
  const received = String(params.sha_sign || params.SHASIGN || "").toUpperCase();
  const expected = signatureFor(params, passphrase);
  if (!received || received.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}

async function saveLicense(db: any, values: Record<string, any>) {
  const { data: existing, error: findError } = await db.from("product_licenses")
    .select("id")
    .eq("user_id", values.user_id)
    .eq("payment_reference", values.payment_reference)
    .eq("entitlement_code", values.entitlement_code)
    .maybeSingle();
  if (findError) throw findError;
  if (existing?.id) {
    const { error } = await db.from("product_licenses").update(values).eq("id", existing.id);
    if (error) throw error;
    return;
  }
  const { error } = await db.from("product_licenses").insert(values);
  if (error) throw error;
}

function isGlobalProduct(params: Record<string, string>) {
  const configuredId = String(process.env.DIGISTORE24_GLOBAL_PRODUCT_ID || "").trim();
  const productId = String(params.product_id || "").trim();
  const productName = String(params.product_name || "").trim().toLowerCase();
  if (configuredId) return productId === configuredId;
  return productName === "vaulttrades global master reseller rights";
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const params: Record<string, string> = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") params[key] = value;
    }

    const passphrase = process.env.DIGISTORE24_IPN_PASSPHRASE;
    if (!passphrase) {
      console.error("DIGISTORE24_IPN_PASSPHRASE is not configured.");
      return new NextResponse("IPN is not configured", { status: 500 });
    }
    if (!validSignature(params, passphrase)) {
      return new NextResponse("ERROR: invalid sha signature", { status: 401 });
    }

    const event = String(params.event || "");
    if (event === "connection_test") return new NextResponse("OK", { status: 200 });

    if (String(params.api_mode || "") !== "live") {
      return new NextResponse("OK", { status: 200 });
    }
    if (!isGlobalProduct(params)) return new NextResponse("OK", { status: 200 });

    const orderId = String(params.order_id || "").trim();
    const transactionId = String(params.transaction_id || params.payment_id || "").trim();
    const buyerEmail = String(params.email || params.buyer_email || "").trim().toLowerCase();
    if (!orderId || !buyerEmail || !buyerEmail.includes("@")) {
      return new NextResponse("Missing order or buyer details", { status: 400 });
    }

    const db = createAdminClient();
    const custom = String(params.custom || "");
    const [customUserPart, customReferralPart] = custom.split("|");
    const customAuthUserId = customUserPart.startsWith("vtuser_") ? customUserPart.slice(7) : "";
    const referralCode = customReferralPart?.startsWith("ref_") ? customReferralPart.slice(4).toUpperCase() : "";
    const profileQuery = db.from("users").select("id,auth_user_id,email,role");
    const { data: profiles, error: profileError } = customAuthUserId
      ? await profileQuery.eq("auth_user_id", customAuthUserId).limit(2)
      : await profileQuery.ilike("email", buyerEmail).limit(2);
    if (profileError) throw profileError;
    if (!profiles || profiles.length !== 1 || !profiles[0].id || !profiles[0].auth_user_id) {
      // A non-2xx response asks Digistore24 to retry after the VaultTrades profile is created or corrected.
      return new NextResponse("VaultTrades profile not found or email is ambiguous", { status: 409 });
    }
    const profile = profiles[0];
    if (customAuthUserId && String(profile.email || "").trim().toLowerCase() !== buyerEmail) {
      return new NextResponse("The checkout profile and buyer email do not match", { status: 409 });
    }

    if (event === "on_payment" && String(params.transaction_type || "payment") === "payment") {
      const verifiedAt = new Date().toISOString();
      const paymentReference = "digistore24:" + (transactionId || orderId);
      const digitalAccessEnd = addMonths(new Date(verifiedAt), 24).toISOString();

      await saveLicense(db, {
        user_id: profile.id,
        email: profile.email || buyerEmail,
        purchased_product_code: "global_master_reseller",
        entitlement_code: "global_master_reseller",
        status: "active",
        payment_reference: paymentReference,
        approved_at: verifiedAt,
        approved_by: "digistore24_ipn",
        start_at: verifiedAt,
        end_at: null,
        platform: "web",
        source_payment_snapshot: {
          provider: "digistore24",
          order_id: orderId,
          transaction_id: transactionId || null,
          product_id: params.product_id || null,
          product_name: params.product_name || "VaultTrades Global Master Reseller Rights",
          amount: params.amount_brutto || params.transaction_amount || null,
          currency: params.currency || params.transaction_currency || "USD",
          rights: "lifetime_subject_to_reseller_agreement",
          referral_code: referralCode || null,
        },
        updated_at: verifiedAt,
      });

      await saveLicense(db, {
        user_id: profile.id,
        email: profile.email || buyerEmail,
        purchased_product_code: "global_master_reseller",
        entitlement_code: "global_digital_product_access",
        status: "active",
        payment_reference: paymentReference,
        approved_at: verifiedAt,
        approved_by: "digistore24_ipn",
        start_at: verifiedAt,
        end_at: digitalAccessEnd,
        platform: "web",
        source_payment_snapshot: {
          provider: "digistore24",
          order_id: orderId,
          transaction_id: transactionId || null,
          product_id: params.product_id || null,
          access_period_months: 24,
          referral_code: referralCode || null,
        },
        updated_at: verifiedAt,
      });

      const { error: userError } = await db.from("users").update({
        role: "partner",
        is_active: true,
        license_status: "active",
        payment_method: "digistore24",
        last_payment_ref: transactionId || orderId,
      }).eq("id", profile.id);
      if (userError) throw userError;

      return new NextResponse("OK", { status: 200 });
    }

    if (event === "on_refund" || event === "on_chargeback") {
      const { error: revokeError } = await db.from("product_licenses")
        .update({ status: "revoked", end_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("user_id", profile.id)
        .in("entitlement_code", ["global_master_reseller", "global_digital_product_access"])
        .contains("source_payment_snapshot", { provider: "digistore24", order_id: orderId });
      if (revokeError) throw revokeError;
      return new NextResponse("OK", { status: 200 });
    }

    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("Digistore24 IPN processing error:", error);
    return new NextResponse("Unable to process Digistore24 notification", { status: 500 });
  }
}
