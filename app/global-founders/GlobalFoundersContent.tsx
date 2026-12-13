"use client";

import VaultTradesFaq from "../VaultTradesFaq";
import "../plans/plans.css";
import "../digitalstore24-sales/global-opportunity.css";

const PAYPAL_PAYMENT_URLS = {

};


const plans = [
  { number: "INDIVIDUAL DIGITAL PRODUCT · 01", name: "Nexus", price: 120, intro: "The entry-level VaultTrades digital product, available as a separate once-off purchase.", features: ["Digital product access as described in the offer", "Master Reseller Rights, subject to the product terms", "Partner onboarding and product guidance", "Master Reseller commission eligibility up to $120 per qualifying sale"] },
  { number: "INDIVIDUAL DIGITAL PRODUCT · 02", name: "Nexus Plus", price: 220, intro: "A separately priced digital product with expanded features and the Trading Journal.", features: ["Expanded digital product access as described in the offer", "Trading Journal", "Master Reseller Rights, subject to the product terms", "Master Reseller commission eligibility up to $220 per qualifying sale"], featured: true },
  { number: "INDIVIDUAL DIGITAL PRODUCT · 03", name: "Vortex", price: 520, intro: "The highest-priced individual VaultTrades digital product, with additional tools.", features: ["Digital product access as described in the offer", "Trading Journal and additional risk-management resources", "Master Reseller Rights, subject to the product terms", "Master Reseller commission eligibility up to $520 per qualifying sale"] },
];

export default function GlobalOpportunityPage() {
  function continueToOrder(event: React.MouseEvent<HTMLAnchorElement>, product: string) {
    event.preventDefault();
    const params = new URLSearchParams(window.location.search);
    params.set("product", product);
    window.location.assign("/order?" + params.toString());
  }

  return (
    <main className="vt-plans vt-global-opportunity">
      <header className="vt-plans-header">
        <div className="vt-plans-kicker">VAULTTRADES VE · GLOBAL BUSINESS OPPORTUNITY</div>
        <h1>One global opportunity.<br/><span>One worldwide business.</span></h1>
        <p>Discover the VaultTrades Master Reseller Rights opportunity. Build a digital-products business with access to VaultTrades products, learning and business resources.</p>
      </header>

      <section className="vt-global-offer" id="global-registration" aria-labelledby="global-offer-title">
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
          <p className="vt-global-note">The Global offer includes 24 months of digital product access. Master Reseller Rights are governed by the applicable reseller agreement. Marketplace listing is not guaranteed and is subject to VaultTrades approval.</p>
          <a className="vt-plan-select" href="/order?product=global" onClick={(event) => continueToOrder(event, "global")}>Purchase Global Opportunity · US$1,200 <span>→</span></a>
        </div>
      </section>


      <section className="vt-global-products">
        <header className="vt-global-section-heading">
          <div className="vt-plans-kicker">INDIVIDUAL PRODUCT PLANS</div>
          <h2>Three plans. <span>One business opportunity.</span></h2>
          <p>Explore the three individual VaultTrades digital products. Each product has its own features and once-off price.</p>
        </header>
        <div className="vt-plans-grid" aria-label="Available VaultTrades product plans">
          {plans.map(plan => (
            <article className={plan.featured ? "vt-plan-card vt-plan-featured" : "vt-plan-card"} key={plan.name}>
              <div className="vt-plan-number">{plan.number}</div>
              <h2>{plan.name}</h2>
              <div className="vt-plan-price">${plan.price} <small>USD</small></div>
              <div className="vt-plan-once">DIGITAL PRODUCT · ONCE-OFF</div>
              <p className="vt-plan-intro">{plan.intro}</p>
              <ul>{plan.features.map(feature => <li key={feature}><span>✓</span>{feature}</li>)}</ul>
              <a className="vt-plan-select" href={"/order?product=" + (plan.name === "Nexus" ? "nexus" : plan.name === "Nexus Plus" ? "nexus_plus" : "vortex")} onClick={(event) => continueToOrder(event, plan.name === "Nexus" ? "nexus" : plan.name === "Nexus Plus" ? "nexus_plus" : "vortex")}>Purchase {plan.name} · US${plan.price} <span>→</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="vt-global-services">
        <div className="vt-plans-kicker">ADDITIONAL ANNUAL SERVICES</div>
        <h2>Build your branded online presence.</h2>
        <p>Website and domain services are optional add-ons. They are not included in any Master Reseller purchase and are charged separately, in addition to the price of the Global Opportunity or individual product plan you select.</p>
        <div className="vt-global-service-grid">
          <article><h3>Website service</h3><strong>US$39 <small>/ year</small></strong><p>Website setup and annual service.</p><p className="vt-global-service-footnote">Available separately through the partner portal.</p></article>
          <article><h3>Domain service</h3><strong>US$30 <small>/ year</small></strong><p>Domain setup and annual renewal.</p><p className="vt-global-service-footnote">Available separately through the partner portal.</p></article>
        </div>
        <p className="vt-global-service-footnote">These are additional annual service costs on top of your chosen Master Reseller purchase. You do not need to buy them to purchase Nexus, Nexus Plus, Vortex or the Global Opportunity. If you choose to use them, they are purchased and renewed separately.</p>
      </section>


      <section className="vt-global-ecosystem" aria-labelledby="vt-global-ecosystem-title">
        <div className="vt-plans-kicker">HOW THE MASTER RESELLER ECOSYSTEM WORKS</div>
        <h2 id="vt-global-ecosystem-title">Understand the ecosystem before you join.</h2>
        <p className="vt-global-ecosystem-intro">Your digital-product purchase includes the product access and any Master Reseller Rights expressly described in the offer. Follow these steps to understand what you receive, how to use the product and how to introduce it to customers.</p>
        <ol className="vt-global-ecosystem-steps">
          <li><span>01</span><div><h3>Choose your Master Reseller package</h3><p>Review the package, product access, reseller permissions and applicable terms before purchasing.</p></div></li>
          <li><span>02</span><div><h3>Activate your partner access</h3><p>After PayPal confirms your purchase, follow the product-delivery instructions supplied by VaultTrades.</p></div></li>
          <li><span>03</span><div><h3>Access and understand your digital products</h3><p>Open the products included in your plan, learn their features and limitations, and understand what a customer needs to use them.</p></div></li>
          <li><span>04</span><div><h3>Set up your reseller business</h3><p>Complete the relevant product and reseller setup steps. Any optional website or domain service is separate from the digital-product purchase.</p></div></li>
          <li><span>05</span><div><h3>Promote accurately and serve customers</h3><p>Use the approved product information and marketing resources to explain the offer clearly. Individual product access does not automatically include Master Reseller Rights.</p></div></li>
        </ol>
        <p className="vt-global-ecosystem-foot">The VaultTrades trading-analysis product supports market assessment. It does not execute trades or guarantee trading results. Customers who choose to trade need their own compatible broker account.</p>
      </section>

      <VaultTradesFaq />

      <section className="vt-global-registration" id="refund-policy">
        <div className="vt-plans-kicker">CUSTOMER INFORMATION</div>
        <h2>Refund and Return Policy</h2>
        <p>VaultTrades digital products are covered by a 60-day refund period from the original purchase date, subject to VaultTrades’ refund terms and applicable consumer-protection requirements. To request a refund, contact VaultTrades support with your name, checkout email address and order reference. Approved refunds are returned through the original payment provider. If a refund is approved, access to the refunded digital product and any associated Master Reseller Rights will be withdrawn.</p>
        <p>For product access difficulties, contact support so we can assist. Master Reseller Rights apply only where expressly included in the purchased offer and are governed by the applicable reseller terms. VaultTrades does not guarantee trading profits, business income, sales or commissions.</p>
        <p><a href="/refund-policy">Read the full Refund and Return Policy</a></p>
      </section>

      <section className="vt-global-registration" id="global-product-information">
        <div className="vt-plans-kicker">PRODUCT INFORMATION</div>
        <h2>Choose the digital product that fits your needs.</h2>
        <p>Select a product and complete the order form first. After submitting your details, you will be taken to the secure PayPal payment page for your selected offer.</p>
      </section>
      <footer className="vt-global-footer"><strong>VAULTTRADES VE</strong><span>Discover · Trade · Grow</span></footer>
    </main>
  );
}
