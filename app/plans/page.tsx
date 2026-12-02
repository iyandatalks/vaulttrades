import Link from "next/link";
import "./plans.css";
import VaultTradesFaq from "../VaultTradesFaq";

const plans = [
  {
    number: "PLAN 01",
    code: "nexus",
    name: "Nexus",
    totalPrice: 120,
    intro: "The essential VaultTrades reseller membership and learning pathway.",
    features: [
      "Nexus growth package",
      "Onboarding and training",
      "Free mentor, coaching and community access",
      "Basic assistant and housing insights",
      "Access to the marketplace and resale opportunity",
    ],
  },
  {
    number: "PLAN 02",
    code: "nexus_plus",
    name: "Nexus Plus",
    totalPrice: 220,
    intro: "Everything in Nexus, with expanded product access and trading-development resources.",
    featured: true,
    features: [
      "Nexus Plus package",
      "Nexus Plus environment",
      "Advanced coaching and mentor access",
      "Insights and market intelligence",
      "Priority support and dedicated success manager",
    ],
  },
  {
    number: "PLAN 03",
    code: "vortex",
    name: "Vortex",
    totalPrice: 520,
    intro: "The complete VaultTrades membership package with advanced business and development resources.",
    features: [
      "VaultTrades Vortex package",
      "Nexus and Nexus Plus automation products",
      "Vortex automation access when that product is fully operational",
      "Advanced coaching and business strategy sessions",
      "Direct affiliate and business-building resources",
    ],
  },
];

const money = (amount: number) => "$" + amount.toLocaleString("en-US", { maximumFractionDigits: 0 });

export default function PlansPage() {
  return (
    <main className="vt-plans">
      <header className="vt-plans-header">
        <div className="vt-plans-kicker">VAULTTRADES BUSINESS PACKAGES</div>
        <h1>Explore our <span>plans.</span></h1>
        <p>Discover the package, support and business resources included at each level.</p>
        <Link href="/opportunity" className="vt-plans-back">← BACK TO THE OPPORTUNITY</Link>
      </header>
      <section className="vt-plans-grid" aria-label="Available business packages">
        {plans.map((plan) => (
          <article className={plan.featured ? "vt-plan-card vt-plan-featured" : "vt-plan-card"} key={plan.number}>
            <div className="vt-plan-number">{plan.number}</div>
            <h2>{plan.name}</h2>
            <div className="vt-plan-price">{money(plan.totalPrice)}<small> USD</small></div>
            <div className="vt-plan-once">MEMBERSHIP PRICE · ONCE-OFF</div>
            <p className="vt-plan-intro">{plan.intro}</p>
            <ul>{plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
            <Link className="vt-plan-select" href={`/membership/checkout?plan=${plan.code}`}>Explore this plan <span>→</span></Link>
          </article>
        ))}
      </section>
      <section className="vt-plan-notes">
        <h2>Before you get started</h2>
        <p>The displayed amount is the complete one-time membership price. After your membership payment is verified, your profile will show separate setup services: Domain Setup ($30 USD) and Website Setup ($39 USD). These are not included in the membership price.</p>
      </section>
      <VaultTradesFaq />
    </main>
  );
}
