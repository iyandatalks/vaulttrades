import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = {
  title: "Secure Checkout | VaultTrades Global Founders",
  description: "Continue to the secure Digistore24 checkout for VaultTrades Global Master Reseller Rights.",
};

export default async function GlobalFoundersCheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const referralCandidate = typeof params.ref === "string" ? params.ref.trim().toUpperCase() : "";
  const referralCode = /^[A-Z0-9_-]{3,64}$/.test(referralCandidate) ? referralCandidate : "";
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) redirect("/auth/register?next=%2Fglobal-founders%2Fcheckout");

  const db = createAdminClient();
  const { data: profile, error } = await db.from("users")
    .select("id,auth_user_id,email")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (error || !profile) {
    return (
      <main style={{ minHeight: "65vh", background: "#080d16", color: "#f7f4ed", padding: "70px 22px" }}>
        <section style={{ maxWidth: 720, margin: "0 auto", padding: 36, border: "1px solid #8c794b", borderRadius: 14 }}>
          <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".18em" }}>VAULTTRADES PROFILE</div>
          <h1 style={{ fontSize: 36, margin: "16px 0" }}>Your profile is being prepared.</h1>
          <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Please sign in again after your profile is ready. Use the same email address for your VaultTrades profile and your Digistore24 purchase.</p>
          <Link href="/auth/login?next=%2Fglobal-founders%2Fcheckout" style={{ display: "inline-block", marginTop: 18, padding: "13px 18px", background: "#d7b45a", color: "#10131a", borderRadius: 6, fontWeight: 800, textDecoration: "none" }}>Sign in again</Link>
        </section>
      </main>
    );
  }

  const orderUrl = String(process.env.DIGISTORE24_GLOBAL_ORDER_URL || "").trim();
  let checkoutUrl: string | null = null;
  if (orderUrl) {
    try {
      const checkout = new URL(orderUrl);
      if (checkout.protocol === "https:" && checkout.hostname.endsWith("digistore24.com")) {
        checkout.searchParams.set("custom", "vtuser_" + user.id + (referralCode ? "|ref_" + referralCode : ""));
        checkoutUrl = checkout.toString();
      }
    } catch {
      // Fall through to the explicit setup message rather than sending a buyer to an invalid URL.
    }
  }
  if (checkoutUrl) redirect(checkoutUrl);

  return (
    <main style={{ minHeight: "65vh", background: "#080d16", color: "#f7f4ed", padding: "70px 22px" }}>
      <section style={{ maxWidth: 720, margin: "0 auto", padding: 36, border: "1px solid #8c794b", borderRadius: 14 }}>
        <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".18em" }}>PROFILE READY · CHECKOUT LINK PENDING</div>
        <h1 style={{ fontSize: 36, margin: "16px 0" }}>Your VaultTrades profile is ready.</h1>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Your profile is recognised. The secure Digistore24 checkout link will be connected here once the product order form has been created.</p>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>You do not need to create another profile. Return to the Global Founders page when checkout is available.</p>
        <Link href="/global-founders" style={{ display: "inline-block", marginTop: 18, padding: "13px 18px", border: "1px solid #8c794b", color: "#f4e8c9", borderRadius: 6, fontWeight: 800, textDecoration: "none" }}>Return to Global Founders</Link>
      </section>
    </main>
  );
}
