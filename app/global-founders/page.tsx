"use client";

import Link from "next/link";
import VaultTradesFaq from "../VaultTradesFaq";
import "../plans/plans.css";
import "./global-opportunity.css";


const plans = [
  { number: "PLAN 1 · ENTRY LEVEL", name: "Nexus", price: 120, intro: "Start your branded digital-products business with the core product and entry-level feature access.", features: ["Lifetime Master Reseller Rights", "Core digital-product access with Nexus-level eligibility", "Partner onboarding and the Five Steps business guide", "Learning, marketing and support resources", "Master Reseller commission eligibility up to $120 per qualifying sale"], href: "/membership/checkout?plan=nexus" },
  { number: "PLAN 2 · EXPANDED ACCESS", name: "Nexus Plus", price: 220, intro: "Everything in Nexus, with expanded core product eligibility and the Trading Journal.", features: ["Everything included in Nexus", "Expanded core digital-product access", "Trading Journal", "Partner onboarding, marketing and learning resources", "Master Reseller commission eligibility up to $220 per qualifying sale"], href: "/membership/checkout?plan=nexus_plus", featured: true },
  { number: "PLAN 3 · FULL AVAILABLE ACCESS", name: "Vortex", price: 520, intro: "The highest membership level, with full available core product access and additional tools.", features: ["Everything included in Nexus Plus", "Full access to all currently available core product features", "Trading Journal", "Additional risk-management and position-sizing tools", "Master Reseller commission eligibility up to $520 per qualifying sale"], href: "/membership/checkout?plan=vortex" },
];

export default function GlobalOpportunityPage() {

  return (
    <main className="vt-plans vt-global-opportunity">
      <header className="vt-plans-header">
        <div className="vt-plans-kicker">VAULTTRADES VE · GLOBAL BUSINESS OPPORTUNITY</div>
        <h1>One global opportunity.<br/><span>One worldwide business.</span></h1>
        <p>Discover the VaultTrades Master Reseller Rights opportunity. Build a digital-products business with access to VaultTrades products, learning and business resources.</p>
      </header>

      <section className="vt-global-offer" aria-labelledby="global-offer-title">
        <img className="vt-global-art" src="/images/global-opportunity.jpg" alt="VaultTrades Global Opportunity" />
        <div className="vt-global-offer-copy">
          <h2 id="global-offer-title">Global Master Reseller Opportunity</h2>
          <div className="vt-plan-price">$1,200 <small>USD · ONCE-OFF</small></div>
          <p className="vt-plan-intro">One worldwide founding opportunity with full access to the VaultTrades partner product offering and the resources to build your business.</p>
          <ul>
            <li><span>✓</span> Master Reseller Rights</li>
            <li><span>✓</span> Access to digital products</li>
            <li><span>✓</span> Access to Wealth Builder</li>
            <li><span>✓</span> Access to Mentorship</li>
            <li><span>✓</span> Partner Onboarding, business-building, learning and marketing resources</li>
            <li><span>✓</span> Access to future products and learning resources in the partner programme</li>
            <li><span>✓</span> Worldwide founding position; no limits</li>
          </ul>
          <p className="vt-global-note">Digital product access is provided for 24 months. Master Reseller Rights are lifetime rights, subject to the reseller agreement. Marketplace listing is not guaranteed and is subject to VaultTrades approval.</p>
          <a className="vt-plan-select" href="#global-registration">Choose the Global Opportunity <span>→</span></a>
        </div>
      </section>


      <section className="vt-global-products">
        <header className="vt-global-section-heading">
          <div className="vt-plans-kicker">INDIVIDUAL PRODUCT PLANS</div>
          <h2>Three plans. <span>One business opportunity.</span></h2>
          <p>Explore the three individual VaultTrades plans. Each plan has its own product access and membership price.</p>
        </header>
        <div className="vt-plans-grid" aria-label="Available VaultTrades product plans">
          {plans.map(plan => (
            <article className={plan.featured ? "vt-plan-card vt-plan-featured" : "vt-plan-card"} key={plan.name}>
              <div className="vt-plan-number">{plan.number}</div>
              <h2>{plan.name}</h2>
              <div className="vt-plan-price">${plan.price} <small>USD</small></div>
              <div className="vt-plan-once">MEMBERSHIP PRICE · ONCE-OFF</div>
              <p className="vt-plan-intro">{plan.intro}</p>
              <ul>{plan.features.map(feature => <li key={feature}><span>✓</span>{feature}</li>)}</ul>
              <Link className="vt-plan-select" href={plan.href}>Choose {plan.name} <span>→</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="vt-global-services">
        <div className="vt-plans-kicker">ADDITIONAL ANNUAL SERVICES</div>
        <h2>Build your branded online presence.</h2>
        <p>These services are separate from the Global Master Reseller Opportunity and the individual product plan prices.</p>
        <div className="vt-global-service-grid">
          <article><h3>Website service</h3><strong>US$39 <small>/ year</small></strong><p>Website setup and annual service.</p></article>
          <article><h3>Domain service</h3><strong>US$30 <small>/ year</small></strong><p>Domain setup and annual renewal.</p></article>
        </div>
        <p className="vt-global-service-footnote">Website and domain services are optional, separately purchased annual services. They are not included in the US$1,200 opportunity or the individual plan prices.</p>
      </section>


      <section className="vt-global-ecosystem" aria-labelledby="vt-global-ecosystem-title">
        <div className="vt-plans-kicker">HOW THE MASTER RESELLER ECOSYSTEM WORKS</div>
        <h2 id="vt-global-ecosystem-title">Understand the ecosystem before you join.</h2>
        <p className="vt-global-ecosystem-intro">Your membership gives you defined product access and reseller permissions. Follow these steps to understand what you receive, how to use the products and how to introduce them to customers.</p>
        <ol className="vt-global-ecosystem-steps">
          <li><span>01</span><div><h3>Choose your Master Reseller package</h3><p>Review the package, product access, reseller permissions and applicable terms before purchasing.</p></div></li>
          <li><span>02</span><div><h3>Activate your partner access</h3><p>After payment is verified, sign in to your VaultTrades account and follow the partner onboarding instructions.</p></div></li>
          <li><span>03</span><div><h3>Access and understand your digital products</h3><p>Open the products included in your plan, learn their features and limitations, and understand what a customer needs to use them.</p></div></li>
          <li><span>04</span><div><h3>Set up your reseller business</h3><p>Complete your business profile and submit the payment links permitted by your plan. Website and domain services are optional and separate.</p></div></li>
          <li><span>05</span><div><h3>Promote accurately and serve customers</h3><p>Use the approved product information and marketing resources to explain the offer clearly. Individual product access does not automatically include Master Reseller Rights.</p></div></li>
        </ol>
        <p className="vt-global-ecosystem-foot">The VaultTrades trading-analysis product supports market assessment. It does not execute trades or guarantee trading results. Customers who choose to trade need their own compatible broker account.</p>
      </section>

      <VaultTradesFaq />

      <section className="vt-global-registration" id="global-registration">
        <div className="vt-plans-kicker">SECURE YOUR INDIVIDUAL POSITION</div>
        <h2>Continue to secure checkout.</h2>
        <p>Create your VaultTrades profile before purchasing. Your profile will be used to connect your Digistore24 order to your product access and partner onboarding.</p>
        <p>Already have a VaultTrades profile? Sign in with that account before continuing.</p>
        <Link className="vt-plan-select" href="/global-founders/checkout" onClick={(event) => { event.preventDefault(); const ref = new URLSearchParams(window.location.search).get("ref"); window.location.assign(`/global-founders/checkout${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`); }}>
          Create Profile / Sign In · Continue to Checkout
          <span>→</span>
        </Link>
      </section>
      <footer className="vt-global-footer"><strong>VAULTTRADES VE</strong><span>Discover · Trade · Grow</span></footer>
    </main>
  );
}
