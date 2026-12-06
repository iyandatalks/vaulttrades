"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import "./global-opportunity.css";

const countries = "Afghanistan|Albania|Algeria|Andorra|Angola|Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belgium|Belize|Benin|Bhutan|Bolivia|Botswana|Brazil|Bulgaria|Cambodia|Cameroon|Canada|Chile|China|Colombia|Costa Rica|Croatia|Cyprus|Czechia|Denmark|Dominican Republic|Ecuador|Egypt|Estonia|Eswatini|Ethiopia|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Guatemala|Guinea|Guyana|Haiti|Honduras|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Israel|Italy|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kuwait|Latvia|Lebanon|Lesotho|Liberia|Libya|Lithuania|Luxembourg|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Mauritania|Mauritius|Mexico|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Namibia|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Macedonia|Norway|Oman|Pakistan|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Qatar|Romania|Rwanda|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Somalia|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Sweden|Switzerland|Taiwan|Tanzania|Thailand|Togo|Tunisia|Turkey|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Venezuela|Vietnam|Zambia|Zimbabwe".split("|");

const plans = [
  { number: "PLAN 1 · ENTRY LEVEL", name: "Nexus", price: 120, intro: "Start your branded digital-products business with the core product and entry-level feature access.", features: ["Lifetime Master Reseller Rights", "Core digital-product access with Nexus-level eligibility", "Partner onboarding and the Five Steps business guide", "Learning, marketing and support resources", "Master Reseller commission eligibility up to $120 per qualifying sale"], href: "/membership/checkout?plan=nexus" },
  { number: "PLAN 2 · EXPANDED ACCESS", name: "Nexus Plus", price: 220, intro: "Everything in Nexus, with expanded core product eligibility and the Trading Journal.", features: ["Everything included in Nexus", "Expanded core digital-product access", "Trading Journal", "Partner onboarding, marketing and learning resources", "Master Reseller commission eligibility up to $220 per qualifying sale"], href: "/membership/checkout?plan=nexus_plus", featured: true },
  { number: "PLAN 3 · FULL AVAILABLE ACCESS", name: "Vortex", price: 520, intro: "The highest membership level, with full available core product access and additional tools.", features: ["Everything included in Nexus Plus", "Full access to all currently available core product features", "Trading Journal", "Additional risk-management and position-sizing tools", "Master Reseller commission eligibility up to $520 per qualifying sale"], href: "/membership/checkout?plan=vortex" },
];

export default function GlobalOpportunityPage() {
  const [stats, setStats] = useState({ paid: 0, remaining: 81, target: 81 });
  const [country, setCountry] = useState("South Africa");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    fetch("/api/womens-provincial-founders", { cache: "no-store" })
      .then(r => r.json())
      .then(d => { if (live && d.stats) setStats(d.stats); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!consent) { setError("Please accept the privacy notice."); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/womens-provincial-founders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerCategory: "global", country, fullName: name, email, cellphone: phone,
          privacyConsent: consent,
          referralCode: new URLSearchParams(location.search).get("ref") || "",
          sourceHost: location.hostname, sourcePath: location.pathname,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Unable to prepare payment.");
      location.assign(d.checkoutUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setBusy(false);
    }
  }

  return (
    <main className="vt-plans vt-global-opportunity">
      <header className="vt-plans-header">
        <div className="vt-plans-kicker">VAULTTRADES VE · GLOBAL BUSINESS OPPORTUNITY</div>
        <h1>One global opportunity.<br/><span>One worldwide business.</span></h1>
        <p>Discover the VaultTrades Master Reseller Rights opportunity. Build a digital-products business with access to VaultTrades products, learning and business resources.</p>
      </header>

      <section className="vt-global-offer" aria-labelledby="global-offer-title">
        <div className="vt-global-art" role="img" aria-label="Reserved space for VaultTrades global opportunity transparent artwork">
          <span>Your VaultTrades artwork will appear here</span>
        </div>
        <div className="vt-global-offer-copy">
          <div className="vt-plan-number">81 WORLDWIDE FOUNDING POSITIONS · INDIVIDUAL MEMBERSHIP</div>
          <h2 id="global-offer-title">Global Master Reseller Opportunity</h2>
          <div className="vt-plan-price">$1,200 <small>USD · ONCE-OFF</small></div>
          <p className="vt-plan-intro">One worldwide founding opportunity with full access to the VaultTrades partner product offering and the resources to build your business.</p>
          <ul>
            <li><span>✓</span> Master Reseller Rights to use and resell eligible VaultTrades digital products</li>
            <li><span>✓</span> Access to all currently available VaultTrades digital products and Wealth Builder</li>
            <li><span>✓</span> Seven-day mentorship covering the basic trading structure</li>
            <li><span>✓</span> Partner onboarding, business-building, learning and marketing resources</li>
            <li><span>✓</span> Access to future products and learning resources added to the partner programme</li>
            <li><span>✓</span> One individual worldwide founding position; no province or country allocation limits</li>
          </ul>
          <p className="vt-global-note">Marketplace listing is selective and subject to VaultTrades approval. Purchasing this opportunity does not automatically guarantee a Marketplace listing. Income is not guaranteed and depends on actual qualifying sales.</p>
          <a className="vt-plan-select" href="#global-registration">Choose the Global Opportunity <span>→</span></a>
        </div>
      </section>

      <section className="vt-global-counter" aria-live="polite">
        <div><div className="vt-plans-kicker">WORLDWIDE FOUNDING ALLOCATION</div><strong>{stats.remaining}</strong><span> of 81 positions remaining</span></div>
        <p>All founding positions are worldwide. Your country is collected for contact and registration purposes only; it does not create a separate allocation.</p>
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

      <section className="vt-global-registration" id="global-registration">
        <div className="vt-plans-kicker">SECURE YOUR INDIVIDUAL POSITION</div>
        <h2>Register for the Global Opportunity.</h2>
        <p>Submit your contact details and continue to the secure PayPal checkout. Your position is confirmed only after payment verification.</p>
        <form onSubmit={submit}>
          <label>Full name<input required maxLength={140} value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"/></label>
          <label>Email address<input required type="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label>Phone number<input required type="tel" maxLength={30} value={phone} onChange={e => setPhone(e.target.value)} placeholder="+27 ..."/></label>
          <label>Country<select required value={country} onChange={e => setCountry(e.target.value)}>{countries.map(c => <option key={c}>{c}</option>)}</select><small>Your country is recorded for contact and registration purposes only. All 81 founding positions are worldwide.</small></label>
          <label className="vt-global-consent"><input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)}/>I consent to VaultTrades processing my details to manage this registration and payment record. I have read the <Link href="/privacy-policy" target="_blank">Privacy Policy</Link>.</label>
          {error && <p className="vt-global-error" role="alert">{error}</p>}
          <button className="vt-plan-select" type="submit" disabled={busy || stats.remaining <= 0}>{busy ? "PREPARING CHECKOUT…" : "Continue to PayPal · US$1,200"}</button>
        </form>
      </section>
      <footer className="vt-global-footer"><strong>VAULTTRADES VE</strong><span>Discover · Trade · Grow</span></footer>
    </main>
  );
}
