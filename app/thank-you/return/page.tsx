import Link from "next/link";

export const metadata = {
  title: "VaultTrades | Continue to Your Account",
  description: "Continue to your VaultTrades profile and approved product access.",
};

export default function ThankYouReturnPage() {
  return (
    <main style={{ minHeight: "70vh", background: "#080d16", color: "#f7f4ed", padding: "72px 22px" }}>
      <section style={{ maxWidth: 760, margin: "0 auto", border: "1px solid rgba(215,180,90,.42)", borderRadius: 16, padding: "clamp(26px,5vw,48px)", background: "linear-gradient(145deg,#131b29,#0b1019)" }}>
        <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".2em" }}>VAULTTRADES VE</div>
        <h1 style={{ fontSize: "clamp(32px,5vw,46px)", lineHeight: 1.1, margin: "18px 0 14px" }}>Your next step is with VaultTrades.</h1>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Keep your order confirmation and sign in using the same email address you entered at checkout. Your purchase must be verified and your VaultTrades account approved before the purchased access is enabled.</p>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Once approved, open your Member Portal, begin with Partner Welcome &amp; Orientation, and follow the onboarding steps in your account. Then visit Learning &amp; Support → Master Reseller Rights to review the applicable reseller agreement.</p>
        <p style={{ color: "#c5cbd5", lineHeight: 1.8 }}>Digital product access is provided for 24 months. Master Reseller Rights are lifetime rights, subject to the applicable VaultTrades reseller agreement.</p>
        <p style={{ color: "#e8c978", fontWeight: 700, lineHeight: 1.65 }}>If your purchase is not visible yet, allow time for verification. Do not submit another order. Contact VaultTrades support if you need help, and keep your order confirmation available.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 26 }}>
          <Link href="/auth/login?next=%2Fprofile" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, background: "#d7b45a", color: "#10131a", fontWeight: 800, textDecoration: "none" }}>Go to My Profile</Link>
          <Link href="/auth/login?next=%2Fmember-portal" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, border: "1px solid #8c794b", color: "#f4e8c9", fontWeight: 800, textDecoration: "none" }}>Member Portal</Link>
        </div>
      </section>
    </main>
  );
}
