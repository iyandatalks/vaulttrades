"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type PlanCode = "nexus" | "nexus_plus" | "vortex";
type Plan = { name: string; productName: string; totalPrice: number; price: number; description: string };

const money = (amount: number) => "$" + amount.toLocaleString("en-US", { maximumFractionDigits: 0 });

export default function MembershipCheckoutClient({
  planCode,
  plan,
  email,
  resellerCode,
  isAuthenticated,
  registrationHref,
  paymentToken,
  paymentCancelled,
}: {
  planCode: PlanCode;
  plan: Plan;
  email: string;
  resellerCode: string;
  isAuthenticated: boolean;
  registrationHref: string;
  paymentToken: string;
  paymentCancelled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState("");
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [notice, setNotice] = useState(paymentCancelled ? "The PayPal checkout was cancelled. No membership payment was taken." : "");

  useEffect(() => {
    if (!paymentToken || !isAuthenticated) return;
    let active = true;
    const capturePayment = async () => {
      setCapturing(true);
      setError("");
      try {
        const response = await fetch("/api/paypal/capture-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: paymentToken }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.membershipActive !== true) {
          throw new Error(data.error || "We could not verify your PayPal payment yet. Refresh this page or contact VaultTrades support.");
        }
        if (active) {
          setPaymentComplete(true);
          setNotice("Your payment has been verified and your membership is active.");
          window.history.replaceState({}, "", "/membership/checkout?plan=" + encodeURIComponent(planCode) + (resellerCode ? "&ref=" + encodeURIComponent(resellerCode) : ""));
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to verify your payment.");
      } finally {
        if (active) setCapturing(false);
      }
    };
    void capturePayment();
    return () => { active = false; };
  }, [paymentToken, isAuthenticated, planCode, resellerCode]);

  async function startPayment() {
    if (!isAuthenticated) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderType: "membership", planCode, referralCode: resellerCode || null }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.approveUrl) throw new Error(data.error || "Unable to start secure PayPal checkout.");
      window.location.assign(data.approveUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start checkout.");
      setBusy(false);
    }
  }

  return (
    <main className="vt-checkout-shell">
      <section className="vt-checkout-card">
        <div className="vt-checkout-kicker">VAULTTRADES MEMBERSHIP CHECKOUT</div>
        <h1>Complete your {plan.name} membership</h1>
        <p className="vt-checkout-intro">
          One secure payment through VaultTrades. Your payment is verified automatically by our central PayPal webhook.
          You do not need to send a payment screenshot or ask a partner to confirm receipt.
        </p>

        <div className="vt-checkout-plan">
          <div>
            <span>YOUR SELECTED MEMBERSHIP</span>
            <h2>{plan.name}</h2>
            <p>{plan.description}</p>
            <p className="vt-checkout-automation-name"><strong>MEMBERSHIP:</strong> {plan.productName}</p>
          </div>
          <strong>{money(plan.totalPrice)} USD · once-off</strong>
        </div>
        <p className="vt-checkout-note">
          Your membership payment is once-off and includes lifetime Master Reseller Rights. Partner website access also requires separate annual services: Domain Setup ($30 USD) and Website Setup ($39 USD). Your first-year total, including these setup services, is {money(plan.totalPrice + 69)} USD. The domain and website services renew annually; the reseller rights do not.
        </p>

        <section className="vt-checkout-progress" aria-label="Checkout steps">
          <h2>How checkout works</h2>
          <div className="vt-checkout-step is-complete">
            <span className="vt-checkout-step-mark">1</span>
            <div><strong>Choose your membership</strong><p>Your selected plan and price are fixed for this order.</p></div>
          </div>
          <div className={"vt-checkout-step " + (isAuthenticated ? "is-complete" : "")}>
            <span className="vt-checkout-step-mark">{isAuthenticated ? "✓" : "2"}</span>
            <div><strong>Sign in or create your profile</strong><p>{isAuthenticated ? "Your VaultTrades profile is verified as " + email + "." : "A verified VaultTrades profile is required to receive membership access."}</p></div>
          </div>
          <div className={"vt-checkout-step " + (paymentComplete ? "is-complete" : "")}>
            <span className="vt-checkout-step-mark">{paymentComplete ? "✓" : "3"}</span>
            <div><strong>Pay securely through PayPal</strong><p>VaultTrades receives and verifies the payment notification automatically.</p></div>
          </div>
          <div className={"vt-checkout-step " + (paymentComplete ? "is-complete" : "")}>
            <span className="vt-checkout-step-mark">{paymentComplete ? "✓" : "4"}</span>
            <div><strong>Membership activation</strong><p>Your plan entitlement is activated after successful payment verification. Setup services are shown separately in your profile.</p></div>
          </div>
        </section>

        {notice && <div className="vt-checkout-success" role="status"><strong>{paymentComplete ? "Payment verified" : "Checkout update"}</strong><span>{notice}</span></div>}
        {capturing && <div className="vt-checkout-pending" role="status"><strong>Verifying your PayPal payment…</strong><span>Please keep this page open while VaultTrades confirms the transaction and activates your membership.</span></div>}
        {error && <p className="vt-checkout-error" role="alert">{error}</p>}

        {!isAuthenticated ? (
          <section className="vt-checkout-section">
            <h2>Create or access your VaultTrades profile</h2>
            <p className="vt-checkout-note">Your selected membership and referral attribution will remain attached when you return from registration or login.</p>
            <Link className="vt-checkout-pay vt-checkout-link-button" href={registrationHref}>Create your VaultTrades profile</Link>
            <p className="vt-checkout-note">Already registered? <Link href={"/auth/login?next=" + encodeURIComponent("/membership/checkout?plan=" + planCode + (resellerCode ? "&ref=" + resellerCode : ""))}>Log in here</Link>.</p>
          </section>
        ) : paymentComplete ? (
          <section className="vt-checkout-section">
            <h2>Your membership is active</h2>
            <p className="vt-checkout-note">Your verified purchase is recorded in your VaultTrades profile. You can now continue with the separate setup services shown there.</p>
            <Link className="vt-checkout-pay vt-checkout-link-button" href="/profile">Open your VaultTrades profile</Link>
          </section>
        ) : (
          <section className="vt-checkout-section">
            <div className="vt-checkout-section-heading">
              <span className="vt-checkout-section-number">1</span>
              <div><h2>Pay {money(plan.totalPrice)} USD once-off</h2><p>Payment is collected by VaultTrades through its central PayPal account, for both direct and partner-referred purchases.</p></div>
            </div>
            <button type="button" className="vt-checkout-pay" onClick={() => void startPayment()} disabled={busy || capturing}>
              {busy ? "Connecting to PayPal…" : "Continue to secure PayPal checkout"}
            </button>
            <p className="vt-checkout-note">Referral attribution: {resellerCode ? resellerCode : "Direct VaultTrades purchase"}. The referral code does not change the membership price or payment recipient.</p>
          </section>
        )}

        <div className="vt-checkout-actions">
          <Link href="/plans" className="vt-checkout-secondary-button">View membership plans</Link>
          {isAuthenticated && <Link href="/profile" className="vt-checkout-secondary-button">Open profile</Link>}
        </div>
      </section>
    </main>
  );
}
