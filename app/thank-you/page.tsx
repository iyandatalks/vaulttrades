import Link from "next/link";

export const metadata = {
  title: "Thank You | VaultTrades",
  description: "Your VaultTrades order confirmation and next steps.",
};

export default function ThankYouPage() {
  return (
    <main style={{ minHeight: "70vh", background: "#080d16", color: "#f7f4ed", padding: "72px 22px" }}>
      <section style={{ maxWidth: 820, margin: "0 auto", border: "1px solid rgba(215,180,90,.42)", borderRadius: 16, padding: "clamp(26px,5vw,52px)", background: "linear-gradient(145deg,#131b29,#0b1019)" }}>
        <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".2em" }}>VAULTTRADES VE</div>
        <h1 style={{ fontSize: "clamp(34px,5vw,52px)", lineHeight: 1.08, margin: "18px 0 14px" }}>Thank you for your purchase.</h1>
        <p style={{ color: "#c5cbd5", fontSize: 16, lineHeight: 1.75 }}>Your order has been submitted through Digistore24. Your credit card statement will show a charge from Digistore24. Digistore24 processes the checkout payment; VaultTrades will independently verify the transaction before approving your profile and enabling the product access you purchased.</p>
        <div style={{ margin: "28px 0", padding: 22, background: "#0a111d", border: "1px solid #343d4b", borderRadius: 10 }}>
          <h2 style={{ fontSize: 21, margin: "0 0 14px" }}>What happens next?</h2>
          <ol style={{ margin: 0, paddingLeft: 22, color: "#e6e3dc", lineHeight: 1.9 }}>
            <li><strong>Keep your order confirmation.</strong> It is your proof of purchase and may be needed if we help you with an order enquiry.</li>
            <li><strong>Use the same email address.</strong> Sign in to the VaultTrades profile associated with the email address you entered at checkout.</li>
            <li><strong>Wait for purchase verification.</strong> Your purchase will be matched to your VaultTrades profile. Product access and Master Reseller Rights are enabled after the purchase is verified and your account is approved.</li>
            <li><strong>Once approved, open your Member Portal.</strong> Start with Partner Welcome &amp; Orientation and follow the onboarding steps shown in your account.</li>
            <li><strong>Review your reseller terms.</strong> In Learning &amp; Support, open Master Reseller Rights and read the applicable agreement before promoting or reselling.</li>
          </ol>
        </div>
        <p style={{ color: "#c5cbd5", lineHeight: 1.75 }}>Digital product access is provided for the period stated in the product offer. Master Reseller Rights, where included, are governed by the applicable VaultTrades reseller agreement.</p>
        <p style={{ color: "#e8c978", fontWeight: 700, lineHeight: 1.65 }}>If your purchase or access is not visible immediately, allow time for the order to be verified. Do not place another order. If you need assistance, contact VaultTrades support and provide your order confirmation.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
          <Link href="/auth/login?next=%2Fprofile" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, background: "#d7b45a", color: "#10131a", fontWeight: 800, textDecoration: "none" }}>Sign in to My Profile</Link>
          <Link href="/auth/login?next=%2Fmember-portal" style={{ display: "inline-block", padding: "14px 20px", borderRadius: 6, border: "1px solid #8c794b", color: "#f4e8c9", fontWeight: 800, textDecoration: "none" }}>Member Portal</Link>
        </div>
      </section>
    </main>
  );
}
