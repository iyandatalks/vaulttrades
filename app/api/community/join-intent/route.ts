import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const auth = await createClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before continuing to Community payment." }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const referralCode = String(body?.referralCode || "").trim().toUpperCase().slice(0, 64);
    const displayName = String(body?.displayName || "").trim().slice(0, 60);
    const username = String(body?.username || "").trim();
    const avatarUrl = String(body?.avatarUrl || "").trim().slice(0, 1000);
    if (displayName.length < 2 || !/^[A-Za-z0-9_]{3,24}$/.test(username)) {
      return NextResponse.json({ error: "Choose a display name and a username containing 3–24 letters, numbers or underscores." }, { status: 400 });
    }
    if (avatarUrl && !avatarUrl.startsWith("https://wxuktucmkslweyunbzwe.supabase.co/storage/v1/object/public/partner-website-media/community-avatars/")) {
      return NextResponse.json({ error: "The profile photo URL is invalid." }, { status: 400 });
    }
    const admin = createAdminClient();
    const { data: profile, error: profileError } = await admin
      .from("users").select("id,email,referred_by").eq("auth_user_id", user.id).maybeSingle();
    if (profileError || !profile?.id || !profile.email) {
      return NextResponse.json({ error: "A verified VaultTrades profile and email are required before payment." }, { status: 400 });
    }
    const { data: existingCommunityAccess } = await admin.from("product_licenses")
      .select("id").eq("user_id", profile.id).eq("entitlement_code", "community")
      .eq("status", "active").is("end_at", null).limit(1).maybeSingle();
    if (existingCommunityAccess) {
      return NextResponse.json({ error: "Your $10 once-off Community membership is already recorded. You do not need to pay again. Open the Community workspace to request or review your access." }, { status: 409 });
    }

    const attributionCode = referralCode || String(profile.referred_by || "").trim().toUpperCase();
    let referrerUserId: string | null = null;
    if (attributionCode) {
      const { data: referrer } = await admin.from("users")
        .select("auth_user_id,role").eq("referral_code", attributionCode).maybeSingle();
      if (referrer?.auth_user_id && referrer.auth_user_id !== user.id) {
        const roleIsPartner = ["partner", "reseller"].includes(String(referrer.role || "").toLowerCase());
        const { data: activeResellerLink } = roleIsPartner ? { data: { id: "role" } } : await admin.from("reseller_payment_links")
          .select("id").eq("auth_user_id", referrer.auth_user_id).eq("is_active", true).limit(1).maybeSingle();
        if (roleIsPartner || activeResellerLink) referrerUserId = referrer.auth_user_id;
      }
    }

    const { data: nameTaken } = await admin.from("community_member_names").select("auth_user_id").ilike("username", username).neq("auth_user_id", user.id).maybeSingle();
    if (nameTaken) return NextResponse.json({ error: "That username is already in use. Please choose another." }, { status: 409 });
    const { data: displayNameTaken } = await admin.from("community_member_names").select("auth_user_id").ilike("display_name", displayName).neq("auth_user_id", user.id).maybeSingle();
    if (displayNameTaken) return NextResponse.json({ error: "That display name is already in use. Please choose another." }, { status: 409 });
    const { data: pendingDisplayNameTaken } = await admin.from("community_join_intents").select("id").ilike("display_name", displayName).eq("status", "pending").neq("auth_user_id", user.id).limit(1).maybeSingle();
    if (pendingDisplayNameTaken) return NextResponse.json({ error: "That display name is already reserved by another pending Community application." }, { status: 409 });
    const { data: pendingNameTaken } = await admin.from("community_join_intents").select("id").ilike("username", username).eq("status", "pending").neq("auth_user_id", user.id).limit(1).maybeSingle();
    if (pendingNameTaken) return NextResponse.json({ error: "That username is already reserved by another pending Community application." }, { status: 409 });

    const { data: existing } = await admin.from("community_join_intents")
      .select("id").eq("user_id", profile.id).eq("status", "pending")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();

    const payload = {
      user_id: profile.id,
      auth_user_id: user.id,
      email: String(profile.email).trim().toLowerCase(),
      referral_code: referrerUserId ? attributionCode : null,
      referrer_user_id: referrerUserId,
      display_name: displayName,
      username,
      avatar_url: avatarUrl || null,
      amount: 10,
      currency: "USD",
      status: "pending",
      updated_at: new Date().toISOString(),
    };
    const result = existing?.id
      ? await admin.from("community_join_intents").update(payload).eq("id", existing.id).select("id").single()
      : await admin.from("community_join_intents").insert(payload).select("id").single();
    if (result.error || !result.data) {
      console.error("Unable to prepare Community join payment", result.error);
      return NextResponse.json({ error: "Unable to prepare your Community payment. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, intentId: result.data.id, paymentUrl: "https://www.paypal.com/ncp/payment/GJAYGVK5THBKN" });
  } catch (error) {
    console.error("Community join intent error", error);
    return NextResponse.json({ error: "Unable to prepare Community payment." }, { status: 500 });
  }
}
