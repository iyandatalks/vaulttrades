"use client";

import Link from "next/link";
import PartnerNetworkSection from "./PartnerNetworkSection";
import WomensFoundersPromo from "./WomensFoundersPromo";
import VaultTradesFaq from "./VaultTradesFaq";

const products = [
  { number: "01", name: "Core Digital Products", type: "DIGITAL PRODUCT PORTFOLIO", description: "A portfolio of digital products designed to support users in the trading and market-analysis space.", detail: "Individual product names and access details are provided to members after purchase.", href: "/plans", action: "Compare membership plans" },
  { number: "02", name: "Practical Tools & Resources", type: "TOOLS & RESOURCES", description: "Additional digital tools and resources that support planning, organisation and informed decision-making.", detail: "Availability depends on the selected membership plan and applicable product terms.", href: "/plans", action: "Compare membership plans" },
  { number: "03", name: "Learning & Development", type: "LEARNING SUPPORT", description: "Structured learning materials and guidance to help members understand the products and develop their knowledge.", detail: "The partner Knowledge Base provides detailed instructions after access is granted.", href: "/opportunity", action: "Explore the opportunity" },
  { number: "04", name: "Business-Building Resources", type: "RESELLER SUPPORT", description: "A guided onboarding process, marketing resources and practical steps for developing your own branded digital-products business.", detail: "Shared business-building resources are available to partners, with product eligibility determined by plan.", href: "/opportunity", action: "Explore the opportunity" },
];


export default function HomePage() {
  return (
    <main className="vt-sales">
      <style jsx global>{`
        .vt-sales{background:#070a11;color:#f6f4ef;overflow:hidden}.vt-sales *{box-sizing:border-box}.vt-sales a{color:inherit;text-decoration:none}
        .vt-sales-wrap{width:min(1180px,calc(100% - 40px));margin:auto}.vt-sales-kicker{color:#d7b45a;font-size:11px;font-weight:800;letter-spacing:.2em}
        .vt-sales-hero{position:relative;min-height:610px;display:flex;align-items:center;border-bottom:1px solid #25221a;background:radial-gradient(ellipse at 80% 42%,rgba(201,157,61,.2),transparent 32%),radial-gradient(ellipse at 10% 90%,rgba(33,72,91,.22),transparent 35%),linear-gradient(120deg,#080b13 0%,#101522 58%,#090c12 100%)}
        .vt-sales-hero:before{content:"";position:absolute;z-index:0;right:0;top:0;width:49%;height:100%;background-image:linear-gradient(90deg,#080b13 0%,rgba(8,11,19,.78) 18%,rgba(8,11,19,.12) 70%,rgba(8,11,19,.2) 100%),url('/images/global-opportunity.jpg');background-size:cover;background-position:center;background-repeat:no-repeat;opacity:.88;pointer-events:none}
        .vt-sales-hero:after{content:"";position:absolute;right:-9%;top:8%;width:52vw;height:52vw;max-width:690px;max-height:690px;border:1px solid rgba(215,180,90,.18);border-radius:50%;box-shadow:0 0 0 48px rgba(215,180,90,.025),0 0 0 100px rgba(215,180,90,.02);pointer-events:none}
        .vt-sales-hero-inner{position:relative;z-index:1;max-width:790px;padding:100px 0 90px}.vt-sales-hero h1{font-size:clamp(42px,6vw,76px);line-height:1.02;letter-spacing:-.055em;margin:22px 0 20px;font-weight:850}.vt-sales-hero h1 span{color:#d7b45a}.vt-sales-hero p{font-size:17px;line-height:1.8;color:#b9c0cd;max-width:650px}
        .vt-sales-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}.vt-sales-btn{display:inline-flex;align-items:center;justify-content:center;gap:12px;padding:15px 20px;border-radius:4px;font-weight:800;font-size:12px;letter-spacing:.07em;text-transform:uppercase}.vt-sales-btn.gold{background:#d7b45a;color:#090b10}.vt-sales-btn.outline{border:1px solid rgba(215,180,90,.55);color:#f4e8c9}
        .vt-sales-hero-note{margin-top:38px;color:#7e8796;font-size:11px;letter-spacing:.18em}
        .vt-sales-section{padding:92px 0}.vt-sales-section.alt{background:#0c111b;border-top:1px solid #202634;border-bottom:1px solid #202634}
        .vt-sales-heading{max-width:700px;margin-bottom:36px}.vt-sales-heading h2{font-size:clamp(30px,4vw,48px);letter-spacing:-.04em;line-height:1.08;margin:12px 0}.vt-sales-heading p{color:#aab3c2;line-height:1.75;font-size:15px}
        .vt-opportunity-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:30px;align-items:stretch}.vt-opportunity-copy,.vt-calculator{border:1px solid #343022;background:linear-gradient(145deg,#111722,#0a0e16);padding:34px;border-radius:8px}.vt-opportunity-copy h3{font-size:27px;line-height:1.15;margin:15px 0}.vt-opportunity-copy p{color:#aeb7c5;line-height:1.8}.vt-split{display:flex;gap:12px;flex-wrap:wrap;margin:26px 0}.vt-split span{padding:10px 13px;background:#171b22;border:1px solid #343022;border-radius:4px;color:#d9c58f;font-size:12px;font-weight:800;letter-spacing:.05em}
        .vt-calculator{border-color:rgba(215,180,90,.45)}.vt-calculator h3{font-size:22px;margin:8px 0}.vt-calculator p{color:#8e98a8;font-size:12px;line-height:1.6}.vt-calc-field{display:grid;gap:8px;margin:18px 0}.vt-calc-field label{color:#b7bfcb;font-size:12px;font-weight:700}.vt-calc-field input{width:100%;padding:12px 13px;background:#070b12;border:1px solid #3a3d42;border-radius:4px;color:#fff}.vt-calc-results{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:22px}.vt-calc-result{padding:14px 10px;background:#090d14;border:1px solid #292e37;border-radius:4px}.vt-calc-result small{display:block;color:#8993a2;font-size:9px;letter-spacing:.1em}.vt-calc-result strong{display:block;color:#e1c477;font-size:clamp(16px,2vw,22px);margin-top:8px;overflow-wrap:anywhere}
        .vt-product-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.vt-product-card{position:relative;min-height:285px;overflow:hidden;padding:25px;border:1px solid #282e39;border-radius:7px;background:linear-gradient(145deg,#121a27,#090d15)}.vt-product-card:before{content:"";position:absolute;right:-45px;top:-65px;width:170px;height:170px;border:1px solid rgba(215,180,90,.17);border-radius:50%;box-shadow:0 0 0 22px rgba(215,180,90,.025),0 0 0 46px rgba(215,180,90,.02)}.vt-product-card>*{position:relative}.vt-product-number{color:#d7b45a;font-size:11px;letter-spacing:.15em}.vt-product-card h3{font-size:23px;line-height:1.15;margin:22px 0 12px}.vt-product-card p{color:#aab3c2;font-size:13px;line-height:1.7}.vt-product-card small{display:block;color:#d7b45a;font-size:9px;letter-spacing:.14em;font-weight:800}.vt-product-link{display:inline-block;margin-top:16px;color:#e2c77e!important;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.vt-business-strip{display:flex;justify-content:space-between;align-items:center;gap:25px;padding:34px;border:1px solid #343022;background:linear-gradient(105deg,#161a21,#11141c);border-radius:7px}.vt-business-strip h3{font-size:24px;margin:0 0 8px}.vt-business-strip p{color:#aab3c2;line-height:1.65;margin:0;max-width:650px}
        .vt-sales-footer{padding:54px 0;border-top:1px solid #252a33;background:#06080d}.vt-sales-footer-inner{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}.vt-sales-footer strong{color:#d7b45a;letter-spacing:.12em}.vt-sales-disclaimer{color:#737d8c;font-size:11px;line-height:1.7;max-width:850px;margin-top:22px}
        @media(max-width:900px){.vt-sales-hero:before{width:62%;opacity:.58;background-position:58% center}.vt-product-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.vt-opportunity-grid{grid-template-columns:1fr}.vt-sales-hero{min-height:560px}}
        @media(max-width:600px){.vt-sales-hero:before{width:100%;opacity:.24;background-image:linear-gradient(90deg,rgba(8,11,19,.88),rgba(8,11,19,.62)),url('/images/global-opportunity.jpg')}.vt-sales-actions{align-items:stretch}.vt-sales-actions .vt-sales-btn{width:100%}.vt-sales-wrap{width:min(100% - 30px,1180px)}.vt-sales-hero-inner{padding:78px 0}.vt-product-grid{grid-template-columns:1fr}.vt-sales-section{padding:66px 0}.vt-opportunity-copy,.vt-calculator{padding:24px}.vt-calc-results{grid-template-columns:1fr}.vt-business-strip{align-items:flex-start;flex-direction:column;padding:25px}.vt-sales-btn{width:100%}}
      `}</style>

      <section className="vt-sales-hero">
        <div className="vt-sales-wrap">
          <div className="vt-sales-hero-inner">
            <div className="vt-sales-kicker">MASTER RESELLER RIGHTS · A DIGITAL-PRODUCTS BUSINESS</div>
            <h1>A process you can follow.<br /><span>A business you can build.</span></h1>
            <p>Purchase lifetime Master Reseller Rights, build your own branded digital-products business and promote the VaultTrades portfolio. Your plan determines your product access and commission eligibility.</p>
            <div className="vt-sales-actions">
              <Link className="vt-sales-btn gold" href="/plans">Compare membership plans <b>↘</b></Link>
              <Link className="vt-sales-btn outline" href="/contact-partner?next=%2Fstart">Understand the opportunity <b>→</b></Link>
              <a className="vt-sales-btn outline" href="/contact-partner">Contact an authorised partner <b>↗</b></a>
            </div>
            <div className="vt-sales-hero-note">FOCUS · DISCIPLINE · CONSISTENCY</div>
          </div>
        </div>
      </section>

      <PartnerNetworkSection compact />
      <WomensFoundersPromo />

      <section className="vt-sales-section">
        <div className="vt-sales-wrap">
          <div className="vt-sales-heading">
            <div className="vt-sales-kicker">THE MASTER RESELLER RIGHTS ECOSYSTEM</div>
            <h2>Master Reseller Rights, supported by a digital-products portfolio.</h2>
            <p>Master Reseller Rights give you lifetime rights to promote the VaultTrades opportunity as your own branded business while VaultTrades provides the platform and digital-product portfolio. You may promote all three membership plans; your own plan determines the maximum Master Reseller commission you can earn on a qualifying sale. Individual digital products, learning resources and additional tools are available according to the relevant product and plan terms.</p>
          </div>
          <div className="vt-product-grid" id="products">
            {products.map(product => (
              <article className="vt-product-card" key={product.number}>
                <div className="vt-product-number">{product.number} / {product.type}</div>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <p>{product.detail}</p>
                <Link className="vt-product-link" href={product.href}>{product.action} ↗</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="vt-sales-section alt">
        <div className="vt-sales-wrap">
          <div className="vt-sales-heading">
            <div className="vt-sales-kicker">THE MASTER RESELLER RIGHTS OPPORTUNITY</div>
            <h2>Build a digital-products business with Master Reseller Rights.</h2>
            <p>You purchase the rights to promote the VaultTrades Master Reseller opportunity as your own branded business. You build customer relationships and introduce people to the membership plans and eligible individual digital products. The reseller rights are lifetime rights while VaultTrades continues to operate, subject to the programme terms. Your website and domain are separate annual services.</p>
          </div>
          <div className="vt-opportunity-grid">
            <div className="vt-opportunity-copy">
              <div className="vt-sales-kicker">RESELLER PARTICIPATION</div>
              <h3>Your own reseller presence, supported by VaultTrades infrastructure.</h3>
              <p>Master Reseller Rights allow you to establish and promote your own VaultTrades digital-products business. You may market all three membership plans, but the commission you qualify for is capped by your own active plan. For example, a Nexus reseller is eligible for up to $120 per qualifying Master Reseller sale, a Nexus Plus reseller up to $220, and a Vortex reseller up to $520. Higher-plan purchases are completed through the official VaultTrades checkout and attributed to the referring partner.</p>
              <div className="vt-split"><span>LIFETIME MASTER RESELLER RIGHTS</span><span>PLAN-BASED COMMISSION ELIGIBILITY</span></div>
              <p>Eligible Master Reseller commission is 100% of the amount allowed by your own active plan—not automatically 100% of a higher-priced plan. Commission is paid only on completed, verified qualifying sales under the partner terms.</p>
              <Link className="vt-sales-btn outline" href="/contact-partner">View the opportunity <b>→</b></Link>
            </div>
            <div className="vt-calculator">
              <div className="vt-sales-kicker">HOW COMMISSION ELIGIBILITY WORKS</div>
              <h3>Your plan sets your commission limit.</h3>
              <p>You may promote Nexus, Nexus Plus and Vortex. Your own active membership determines the maximum Master Reseller commission you can earn on each qualifying sale.</p>
              <div className="vt-calc-results">
                <div className="vt-calc-result"><small>NEXUS PARTNER</small><strong>$120 max.</strong></div>
                <div className="vt-calc-result"><small>NEXUS PLUS PARTNER</small><strong>$220 max.</strong></div>
                <div className="vt-calc-result"><small>VORTEX PARTNER</small><strong>$520 max.</strong></div>
              </div>
              <p>These are plan-based commission limits, not income forecasts. A higher-plan customer completes payment through the official VaultTrades checkout, with the referral attributed to the partner.</p>
              <Link className="vt-sales-btn outline" href="https://makemoneyonline.vaulttradesve.com/start">See the four income streams <b>→</b></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="vt-sales-section">
        <div className="vt-sales-wrap">
          <div className="vt-business-strip">
            <div><div className="vt-sales-kicker">LEARN BEFORE YOU DECIDE</div><h3>Want to understand how the opportunity works?</h3><p>Start with a short enquiry. You can review the opportunity information and applicable plans before deciding whether to proceed. Submitting an enquiry does not commit you to a purchase.</p></div>
            <Link className="vt-sales-btn gold" href="/contact-partner">Contact a partner <b>→</b></Link>
          </div>
        </div>
      </section>

      
      <VaultTradesFaq />
    </main>
  );
}
