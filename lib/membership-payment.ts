import type { SupabaseClient } from "@supabase/supabase-js";

type MembershipPayment = {
  id: string;
  user_id: string;
  auth_user_id: string;
  amount: number;
  currency: string;
  provider_order_id: string;
  provider_capture_id?: string | null;
  raw_event: Record<string, any> | null;
};

const MEMBERSHIP_ENTITLEMENTS: Record<string, string[]> = {
  nexus: ["vaulttrades_nexus"],
  nexus_plus: ["vaulttrades_nexus_plus"],
  vortex: ["vaulttrades_vortex"],
  global: [
    "vaulttrades_global_master_reseller",
    "vaulttrades_nexus",
    "vaulttrades_nexus_plus",
    "vaulttrades_vortex",
  ],
};

export async function activateVerifiedMembership(
  admin: SupabaseClient,
  transaction: MembershipPayment,
  captureId: string,
  verifiedAt: string,
) {
  const metadata = transaction.raw_event ?? {};
  const planCode = String(metadata.plan_code ?? "").toLowerCase();
  const entitlements = MEMBERSHIP_ENTITLEMENTS[planCode];
  if (!entitlements) throw new Error("The verified PayPal order contains an unknown digital-product offer.");

  const { data: profile, error: profileError } = await admin
    .from("users")
    .select("id,auth_user_id,email,referred_by")
    .eq("id", transaction.user_id)
    .eq("auth_user_id", transaction.auth_user_id)
    .maybeSingle();
  if (profileError || !profile) throw new Error("The VaultTrades customer profile could not be matched to the verified payment.");

  const accessEnds = new Date(verifiedAt);
  accessEnds.setMonth(accessEnds.getMonth() + 24);
  const licenseRows = entitlements.map((entitlement) => ({
    user_id: profile.id,
    email: profile.email,
    purchased_product_code: planCode,
    entitlement_code: entitlement,
    status: "active",
    payment_reference: captureId,
    approved_at: verifiedAt,
    approved_by: "paypal_webhook",
    start_at: verifiedAt,
    end_at: accessEnds.toISOString(),
    platform: "web",
    source_payment_snapshot: {
      provider: "paypal",
      order_id: transaction.provider_order_id,
      capture_id: captureId,
      amount: transaction.amount,
      currency: transaction.currency,
      plan_code: planCode,
      referral_code: metadata.referral_code ?? null,
      referrer_user_id: metadata.referrer_user_id ?? null,
    },
    updated_at: verifiedAt,
  }));

  const { error: licenseError } = await admin
    .from("product_licenses")
    .upsert(licenseRows, { onConflict: "payment_reference,entitlement_code" });
  if (licenseError) throw new Error("PayPal payment was verified, but the digital-product entitlement could not be activated.");

  const { error: userUpdateError } = await admin.from("users").update({
    license_status: "active",
    is_active: true,
    payment_method: "paypal",
    last_payment_ref: captureId,
    license_expires_at: accessEnds.toISOString(),
  }).eq("id", profile.id);
  if (userUpdateError) throw new Error("The purchase was recorded, but the customer profile could not be updated.");

  const referrerId = String(metadata.referrer_user_id ?? "");
  const referralCode = String(metadata.referral_code ?? "").trim().toUpperCase();
  if (referrerId && referralCode && referrerId !== profile.id) {
    const { data: existingRelationship, error: relationshipLookupError } = await admin
      .from("referral_relationships")
      .select("id")
      .eq("referred_user_id", profile.id)
      .maybeSingle();
    if (relationshipLookupError) throw new Error("The purchase was activated, but referral attribution could not be checked.");
    if (!existingRelationship) {
      const { error: relationshipError } = await admin.from("referral_relationships").insert({
        referrer_id: referrerId,
        referred_user_id: profile.id,
        referral_code: referralCode,
        qualification_status: "registered",
      });
      if (relationshipError) throw new Error("The purchase was activated, but referral attribution could not be saved.");
    }
    if (!profile.referred_by) {
      const { error: referredByError } = await admin.from("users")
        .update({ referred_by: referralCode }).eq("id", profile.id).is("referred_by", null);
      if (referredByError) throw new Error("The purchase was activated, but the referral code could not be attached to the customer profile.");
    }
  }

  return { planCode, entitlement: entitlements[0], referralCode: referralCode || null };
}
