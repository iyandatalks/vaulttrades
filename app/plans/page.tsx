import Link from "next/link";
import "./plans.css";
import VaultTradesFaq from "../VaultTradesFaq";

const plans = [
  {
    number: "PLAN 01",
    code: "nexus",
    name: "Nexus",
    totalPrice: 120,
    intro: "The entry-level membership for starting your own VaultTrades digital-products business.",
    features: [
      "Lifetime Master Reseller Rights",
      "Core digital-product access · entry-level feature eligibility",
      "Partner onboarding and business setup guidance",
      "Five-step business-building guide",
      "Learning, marketing and partner support resources",
      "Master Reseller commission eligibility up to $120 per qualifying sale",
    ],
  },
  {
    number: "PLAN 02",
    code: "nexus_plus",
    name: "Nexus Plus",
    totalPrice: 220,
    intro: "Expanded product access and additional tools for your digital-products business.",
    featured: true,
    features: [
      "Everything included in Nexus",
      "Expanded core digital-product access",
      "Trading Journal",
      "Partner onboarding and business-building resources",
      "Learning, marketing and partner support resources",
      "Master Reseller commission eligibility up to $220 per qualifying sale",
    ],
  },
  {
    number: "PLAN 03",
    code: "vortex",
    name: "Vortex",
    totalPrice: 520,
    intro: "The highest membership level, with full available product access and additional tools.",
    features: [
      "Everything included in Nexus Plus",
      "Full access to all currently available core product features",
      "Trading Journal",
      "Additional risk-management and position-sizing tools",
      "Partner onboarding, learning and business-building resources",
      "Master Reseller commission eligibility up to $520 per qualifying sale",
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
        <p>All plans include lifetime Master Reseller Rights and the shared business-building foundation. Your plan determines product access and your maximum eligible Master Reseller commission.</p>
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
            <Link className="vt-plan-select" href={`/membership/checkout?plan=${plan.code}`}>Select this plan <span>→</span></Link>
          </article>
        ))}
      </section>
      <section className="vt-plan-notes">
        <h2>Before you get started</h2>
        <p>Membership is a once-off purchase that includes lifetime Master Reseller Rights. Domain Setup ($30 USD) and Website Setup ($39 USD) are separate annual services and are not included in the membership price.</p><ul><li>Nexus: $120 membership + $30 domain + $39 website = <strong>$189 first-year total</strong>.</li><li>Nexus Plus: $220 membership + $30 domain + $39 website = <strong>$289 first-year total</strong>.</li><li>Vortex: $520 membership + $30 domain + $39 website = <strong>$589 first-year total</strong>.</li></ul><p>The domain and website services renew annually. Your Master Reseller Rights do not renew annually. Any optional additional service or subscription, if selected, is separate and should be reviewed before purchase.</p>
      </section>
      <VaultTradesFaq />
    </main>
  );
}
