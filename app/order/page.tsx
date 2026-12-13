"use client";

import { useEffect, useState } from "react";
import "./order.css";

const offers = {
  global: { name: "Global Master Reseller Opportunity", amount: "US$1,200", payment: "https://www.paypal.com/ncp/payment/GZ6JRVPCET6KC" },
  nexus: { name: "Nexus", amount: "US$120", payment: "https://www.paypal.com/ncp/payment/NPHGR52G8QXUS" },
  nexus_plus: { name: "Nexus Plus", amount: "US$220", payment: "https://www.paypal.com/ncp/payment/FYDV4X5ELLUCS" },
  vortex: { name: "Vortex", amount: "US$520", payment: "https://www.paypal.com/ncp/payment/UEF2B7PU3FJRU" },
} as const;

type OfferCode = keyof typeof offers;

export default function OrderPage() {
  const [product, setProduct] = useState<OfferCode>("global");
  const [referralCode, setReferralCode] = useState("");
  const [partnerShareRequired, setPartnerShareRequired] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [cellphone, setCellphone] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [partnerShareConsent, setPartnerShareConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = params.get("product") as OfferCode | null;
    if (selected && selected in offers) setProduct(selected);
    const ref = (params.get("ref") || "").trim().toUpperCase();
    setReferralCode(ref);
    const host = window.location.hostname.toLowerCase();
    const mainHost = host === "vaulttradesve.com" || host === "www.vaulttradesve.com";
    const previewHost = host.endsWith(".vercel.app") || host === "localhost" || host === "127.0.0.1";
    setPartnerShareRequired(Boolean(ref) || (!mainHost && !previewHost));
  }, []);

  const offer = offers[product];

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!privacyConsent) {
      setError("Please confirm the privacy notice before continuing.");
      return;
    }
    if (partnerShareRequired && !partnerShareConsent) {
      setError("Please confirm whether your details may be shared with the referring VaultTrades partner.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/marketing-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName, email, cellphone,
          processingConsent: privacyConsent,
          partnerCode: referralCode,
          partnerShareConsent,
          source: "order_form",
          campaign: "purchase_" + product,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "We could not save your order details. Please try again.");
      window.location.assign(offer.payment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not process your order. Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="vt-order-page">
      <section className="vt-order-card">
        <div className="vt-order-kicker">VAULTTRADES VE · CUSTOMER ORDER</div>
        <h1>Complete your order details.</h1>
        <p className="vt-order-intro">Review your selected digital product and submit your details. You will then continue to the secure PayPal payment page.</p>
        <div className="vt-order-summary">
          <span>SELECTED OFFER</span>
          <strong>{offer.name}</strong>
          <b>{offer.amount} <small>USD · ONCE-OFF</small></b>
        </div>
        <form onSubmit={submitOrder} className="vt-order-form">
          <label>First name<input required autoComplete="given-name" maxLength={100} value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Your first name" /></label>
          <label>Email address<input required type="email" autoComplete="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Cellphone number<input required type="tel" autoComplete="tel" maxLength={30} value={cellphone} onChange={e => setCellphone(e.target.value)} placeholder="+27 ..." /></label>
          <label className="vt-order-consent"><input type="checkbox" checked={privacyConsent} onChange={e => setPrivacyConsent(e.target.checked)} /><span>I agree that VaultTrades may use my details to process this order enquiry and provide purchase-related support. I have read the <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span></label>
          {partnerShareRequired && <label className="vt-order-consent"><input type="checkbox" checked={partnerShareConsent} onChange={e => setPartnerShareConsent(e.target.checked)} /><span>I agree that my contact details may be shared with the VaultTrades partner who referred me so they can follow up on my enquiry.</span></label>}
          {error && <p className="vt-order-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? "SAVING YOUR DETAILS…" : "CONTINUE TO PAYPAL"} <span>→</span></button>
        </form>
        <p className="vt-order-services"><strong>Additional services:</strong> Website service (US$39/year) and domain service (US$30/year) are optional annual add-ons. They are not included in this purchase and are charged separately if selected later.</p>
        <a className="vt-order-back" href="/global-founders#global-registration">← Back to the opportunity</a>
      </section>
      <footer>VAULTTRADES VE · Discover · Trade · Grow</footer>
    </main>
  );
}
