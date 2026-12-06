import Link from "next/link";

export const metadata = { title: "Thank You | VaultTrades", description: "Your VaultTrades purchase next steps." };

export default function GlobalFoundersThankYouPage() {
  return (
    <main style={{ minHeight: "70vh", background: "#080d16", color: "#f7f4ed", padding: "72px 22px" }}>
      <section style={{ maxWidth: 820, margin: "0 auto", border: "1px solid rgba(215,180,90,.42)", borderRadius: 16, padding: "clamp(26px,5vw,52px)", background: "linear-gradient(145deg,#131b29,#0b1019)" }}>
        <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".2em" }}>VAULTTRADES VE · GLOBAL MASTER RESELLER</div>
        <h1 style={{ fontSize: "clamp(34px,5vw,52px)", lineHeight: 1.08, margin: "18px 0 14px" }}>Thank you for your purchase.</h1>
        <p style={{ color: "#c5cbd5", fontSize: 16, lineHeight: 1.75 }}>Your order has been submitted through Digistore24. Keep your Digistore24 order confirmation and use the same email address you entered at checkout when accessing VaultTrades.</p>
        <div style={{ margin: "28px 0", padding: 22, background: "#0a111d", border: "1px solid #343d4b", borderRadius: 10 }}>
          <h2 style={{ fontSize: 21, margin: "0 0 14px" }}>What to do next</h2>
          <ol style={{ margin: 0, paddingLeft: 22, color: "#e6e3dc", lineHeight: 1.9 }}>
            <li><strong>Sign in</strong> to your VaultTrades profile using the email address used for your purchase.</li>
            <li><strong>Open your profile</strong> and check your purchase and product-access status.</li>
            <li><strong>Open the Member Portal</strong> and begin with Partner Welcome &amp; Orientation.</li>
            <li><strong>Complete the five onboarding steps in order:</strong> Set Up Your Business; Submit Your Payment Links; Community Access; Grow Your Business; and Access Your Digital Product.</li>
            <li><strong>Open Learning &amp; Support → Master Reseller Rights</strong> to review the rights and reseller terms attached to your purchase.</li>
          </ol>
        </div>
        <p style={{ color: "#c5cbd5", lineHeight: 1.75 }}>Your digital product access is for 24 months. Your Master Reseller Rights are lifetime rights, subject to the applicable VaultTrades reseller agreement. Access is made available after Digistore24 confirms your payment and VaultTrades matches the purchase to your profile.</p>
        <p style={{ color: "#e8c978", fontWeight: 700, lineHeight: 1.65 }}>If your purchase is not yet visible, allow a short time for payment confirmation, then sign in again using the same email address. Please do not place a second order.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
          <Link href="/auth/login?next=%2Fprofile" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, background: "#d7b45a", color: "#10131a", fontWeight: 800, textDecoration: "none" }}>Sign in to My Profile</Link>
          <Link href="/auth/login?next=%2Fmember-portal" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, border: "1px solid #8c794b", color: "#f4e8c9", fontWeight: 800, textDecoration: "none" }}>Open Member Portal</Link>
        </div>
        <p style={{ color: "#8993a2", fontSize: 12, marginTop: 28 }}>The debit will be performed by Digistore24.com</p>
      </section>
    </main>
  );
}
