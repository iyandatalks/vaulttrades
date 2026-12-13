import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import MembershipCheckoutClient from "./MembershipCheckoutClient";
import "./checkout.css";

const plans = {
  nexus: { name: "Nexus", productName: "Nexus digital product", totalPrice: 120, price: 120, description: "24 months of digital product access with Master Reseller Rights, subject to the applicable product terms." },
  nexus_plus: { name: "Nexus Plus", productName: "Nexus Plus digital product", totalPrice: 220, price: 220, description: "24 months of expanded digital product access with Master Reseller Rights, subject to the applicable product terms." },
  vortex: { name: "Vortex", productName: "Vortex digital product", totalPrice: 520, price: 520, description: "24 months of digital product access with Master Reseller Rights, subject to the applicable product terms." },
  global: { name: "Global Master Reseller Opportunity", productName: "VaultTrades Global Master Reseller digital product", totalPrice: 1200, price: 1200, description: "The Global Master Reseller Opportunity includes 24 months of VaultTrades digital product access and Master Reseller Rights, subject to the applicable reseller agreement." },
} as const;

export default async function MembershipCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; ref?: string; token?: string; PayerID?: string; payment?: string }>;
}) {
  const params = await searchParams;
  const planCode = params.plan as keyof typeof plans;
  const suppliedReferralCode = String(params.ref ?? "").trim().toUpperCase();
  if (!planCode || !plans[planCode]) redirect("/plans");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwardedHost || requestHeaders.get("host") || "").split(":")[0].toLowerCase();

  let domainReferralCode = "";
  if (host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com") {
    const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : supabase;
    const { data: site } = await db.from("member_website_requests")
      .select("auth_user_id,user_id")
      .ilike("assigned_domain", host)
      .eq("status", "ready")
      .maybeSingle();
    if (site?.auth_user_id) {
      const { data: partner } = await db.from("users").select("referral_code").eq("auth_user_id", site.auth_user_id).eq("is_active", true).maybeSingle();
      domainReferralCode = String(partner?.referral_code ?? "").trim().toUpperCase();
    } else if (site?.user_id) {
      const { data: partner } = await db.from("users").select("referral_code").eq("id", site.user_id).eq("is_active", true).maybeSingle();
      domainReferralCode = String(partner?.referral_code ?? "").trim().toUpperCase();
    }
  }

  if (domainReferralCode && suppliedReferralCode && suppliedReferralCode !== domainReferralCode) redirect("/start");
  const referralCode = domainReferralCode || suppliedReferralCode;
  const next = "/membership/checkout?plan=" + encodeURIComponent(planCode) +
    (referralCode ? "&ref=" + encodeURIComponent(referralCode) : "");
  const registrationHref = "/auth/register?next=" + encodeURIComponent(next) +
    (referralCode ? "&ref=" + encodeURIComponent(referralCode) : "");

  return (
    <MembershipCheckoutClient
      planCode={planCode}
      plan={plans[planCode]}
      email={user?.email ?? ""}
      resellerCode={referralCode}
      isAuthenticated={Boolean(user)}
      registrationHref={registrationHref}
      paymentToken={String(params.token ?? "").trim()}
      paymentCancelled={params.payment === "cancelled"}
    />
  );
}
