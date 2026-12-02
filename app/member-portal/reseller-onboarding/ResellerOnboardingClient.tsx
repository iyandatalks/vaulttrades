"use client";

import Link from "next/link";

export default function ResellerOnboardingClient({ resellerCode }: { resellerCode: string }) {
  const checkoutLinks = [
    { code: "nexus", name: "VaultTrades Nexus", amount: "$120 USD" },
    { code: "nexus_plus", name: "VaultTrades Nexus Plus", amount: "$220 USD" },
    { code: "vortex", name: "VaultTrades Vortex", amount: "$520 USD" },
  ].map(plan => ({
    ...plan,
    url: `https://vaulttradesve.com/membership/checkout?plan=${plan.code}&ref=${encodeURIComponent(resellerCode)}`,
  }));

  return (
    <main className="vt-member-shell">
      <header className="vt-member-header">
        <div>
          <span className="vt-member-kicker">RESELLER ONBOARDING</span>
          <h1>Central payment verification</h1>
          <p>Your referral code connects the sale to your partner account. VaultTrades handles checkout and payment verification.</p>
        </div>
        <div className="vt-member-header-actions">
          <Link href="/member-portal" className="vt-member-outline">Back to Knowledge Base</Link>
        </div>
      </header>

      <div className="vt-member-layout" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
        <article className="vt-member-content">
          <span className="vt-member-kicker">ONE CENTRAL PAYPAL CHECKOUT</span>
          <h2>Customers pay VaultTrades directly.</h2>
          <p className="vt-member-lead">Every membership purchase, whether it comes from your referral link or directly from VaultTrades, uses the same secure PayPal checkout and the same central webhook. You do not need your own PayPal payment links or a separate webhook.</p>

          <div className="vt-member-table-wrap">
            <table className="vt-member-table">
              <thead><tr><th>Membership</th><th>Once-off price</th><th>Checkout link</th></tr></thead>
              <tbody>
                {checkoutLinks.map(plan => (
                  <tr key={plan.code}>
                    <td>{plan.name}</td>
                    <td><strong>{plan.amount}</strong></td>
                    <td><a href={plan.url} target="_blank" rel="noreferrer">Open referral checkout ↗</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="vt-member-pending" style={{ marginTop: 18 }}>
            <strong>No manual payment confirmation is required.</strong>
            <span>After PayPal confirms a successful payment, VaultTrades verifies the transaction, records the membership, preserves the referral attribution and activates the purchased membership entitlement. Customers do not submit screenshots or transaction references to you.</span>
          </div>

          <h2>How a referred membership sale works</h2>
          <ol className="vt-member-steps">
            <li>Share your assigned VaultTrades website or one of the referral checkout links above.</li>
            <li>The customer chooses Nexus ($120), Nexus Plus ($220) or Vortex ($520) and signs in or creates a VaultTrades profile.</li>
            <li>The customer pays the full membership price through VaultTrades' central PayPal checkout.</li>
            <li>The central webhook verifies the payment and activates the matching membership automatically.</li>
            <li>The referral code remains attached to the order so the sale is attributed to your partner account.</li>
          </ol>

          <h2>Separate setup services</h2>
          <p className="vt-member-lead">After membership activation, the customer sees the separate setup services in their VaultTrades profile: Domain Setup ($30 USD once-off) and Website Setup ($39 USD once-off). The existing VaultTrades PayPal setup links are retained. These setup payments are not added to the membership checkout.</p>

          <p className="vt-member-note">Never ask customers to pay the membership price to a personal PayPal account. Do not request their PayPal password, security code or recovery details. The official payment verification endpoint is managed centrally by VaultTrades.</p>

          <div className="vt-member-header-actions" style={{ marginTop: 22 }}>
            <Link href="/plans" className="vt-member-button">View membership plans</Link>
            <Link href="/member-portal" className="vt-member-outline">Open Knowledge Base</Link>
          </div>
          <p className="vt-member-form-note" style={{ marginTop: 18 }}>Your referral code: <strong>{resellerCode}</strong></p>
        </article>
      </div>
    </main>
  );
}
