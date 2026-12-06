import Link from "next/link";

export const metadata = { title: "Your VaultTrades Order | VaultTrades", description: "Return to your VaultTrades profile and product access." };

export default function GlobalFoundersReturnPage() {
  return (
    <main style={{ minHeight: "70vh", background: "#080d16", color: "#f7f4ed", padding: "72px 22px" }}>
      <section style={{ maxWidth: 760, margin: "0 auto", border: "1px solid rgba(215,180,90,.42)", borderRadius: 16, padding: "clamp(26px,5vw,48px)", background: "linear-gradient(145deg,#131b29,#0b1019)" }}>
        <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".2em" }}>VAULTTRADES VE · ORDER FOLLOW-UP</div>
        <h1 style={{ fontSize: "clamp(32px,5vw,46px)", lineHeight: 1.1, margin: "18px 0 14px" }}>Your next step is in your VaultTrades profile.</h1>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Sign in with the same email address used for your Digistore24 purchase. From your profile, open the Member Portal and begin with Partner Welcome &amp; Orientation.</p>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Complete the five onboarding steps in order: Set Up Your Business; Submit Your Payment Links; Community Access; Grow Your Business; and Access Your Digital Product. Then open Learning &amp; Support → Master Reseller Rights to review your rights and reseller terms.</p>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Your digital product access is for 24 months. Your Master Reseller Rights are lifetime rights, subject to the VaultTrades reseller agreement. If your product access is not visible yet, allow time for payment confirmation and check again. Do not place another order. Keep your Digistore24 order confirmation for reference.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 26 }}>
          <Link href="/auth/login?next=%2Fprofile" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, background: "#d7b45a", color: "#10131a", fontWeight: 800, textDecoration: "none" }}>Go to My Profile</Link>
          <Link href="/auth/login?next=%2Fmember-portal" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, border: "1px solid #8c794b", color: "#f4e8c9", fontWeight: 800, textDecoration: "none" }}>Open Member Portal</Link>
        </div>
        <p style={{ color: "#8993a2", fontSize: 12, marginTop: 28 }}>The debit will be performed by Digistore24.com</p>
      </section>
    </main>
  );
}
