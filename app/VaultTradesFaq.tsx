"use client";

const questions = [
  {
    question: "What am I purchasing when I join as a Master Reseller?",
    answer: "You are purchasing lifetime Master Reseller Rights to promote the VaultTrades opportunity as your own branded digital-products business. VaultTrades provides the digital-product portfolio, platform infrastructure, onboarding, learning resources and partner support. The rights remain valid while VaultTrades continues to operate and are subject to the programme terms.",
  },
  {
    question: "Can I promote all three membership plans?",
    answer: "Yes. You may market Nexus, Nexus Plus and Vortex regardless of which plan you hold. Your own active plan determines the maximum Master Reseller commission you are eligible to receive on a qualifying sale. A purchase above your own plan level is completed through the official VaultTrades checkout and attributed to you.",
  },
  {
    question: "How does my Master Reseller commission work?",
    answer: "The commission is 100% of the amount eligible under your own active plan, not automatically 100% of a higher-priced plan. The maximum qualifying commission is $120 for a Nexus partner, $220 for a Nexus Plus partner and $520 for a Vortex partner. Commission is paid only after a qualifying sale and its attribution have been verified. Full rules are provided in the partner Knowledge Base.",
  },
  {
    question: "Can I sell individual digital products without enrolling the customer as a Master Reseller?",
    answer: "Yes. Customers who want to use an eligible individual digital product but do not want to join the Master Reseller programme may purchase the relevant product separately. The partner may earn the applicable product-sale or referral commission under the product's terms.",
  },
  {
    question: "What are the four potential income streams?",
    answer: "The four streams are: Master Reseller income from qualifying membership sales; digital-product income from eligible individual product sales; referral income from qualifying referred purchases under the referral programme; and affiliation income from authorised affiliate partnerships. Each stream has its own eligibility, commission and payment terms. None is guaranteed.",
  },
  {
    question: "What is included in each plan?",
    answer: "All three plans include Master Reseller Rights, access to the core digital product with plan-based feature eligibility, partner onboarding, learning and support resources, and the business-building guidance in the partner Knowledge Base. Nexus includes the entry level of product access; Nexus Plus expands product access and includes the Trading Journal; Vortex includes full available product access, the Trading Journal and additional risk-management tools. Compare the plan details before selecting.",
  },
  {
    question: "Are the Master Reseller Rights permanent?",
    answer: "The Master Reseller Rights are lifetime rights and do not renew annually. They remain valid while VaultTrades continues to operate and are subject to the programme terms. Your partner website can use an available VaultTrades web address or, subject to setup review, your own domain. The website and domain are separate services that renew annually.",
  },
  {
    question: "What is the total cost to get started?",
    answer: "The membership prices are Nexus $120, Nexus Plus $220 and Vortex $520, each paid once. Separate annual services are Domain Setup at $30 and Website Setup at $39. The first-year totals are therefore $189, $289 and $589 respectively. Any optional additional service or subscription, if selected, is separate and should be reviewed before purchase.",
  },
  {
    question: "Do I need to be a trader to become a Master Reseller?",
    answer: "No. You can focus on building and promoting your digital-products business without personally trading. Trading is optional and carries financial risk. The products and resources are tools; they do not guarantee trading results or business income.",
  },
  {
    question: "What happens after I purchase?",
    answer: "After your membership payment is verified, follow the profile instructions to complete the separate website and domain setup services. Once your partner access is activated, start with Partner Welcome and Orientation, complete the five Partner Onboarding steps, submit the payment links allowed by your plan, and use the Knowledge Base for product guidance, marketing resources, commission information and support.",
  },
  {
    question: "Is income guaranteed?",
    answer: "No. Master Reseller, digital-product, referral and affiliate income depend on actual qualifying activity, customer purchases, attribution, verification and the applicable programme terms. VaultTrades does not guarantee sales, commissions, daily income or a particular financial outcome.",
  },
];

export default function VaultTradesFaq() {
  return (
    <section className="vt-ecosystem-faq" id="frequently-asked-questions" aria-labelledby="vt-ecosystem-faq-title">
      <div className="vt-ecosystem-faq-inner">
        <div className="vt-ecosystem-faq-kicker">UNDERSTAND THE ECOSYSTEM</div>
        <h2 id="vt-ecosystem-faq-title">Frequently asked questions.</h2>
        <p className="vt-ecosystem-faq-intro">Clear answers about the Master Reseller Rights opportunity, plans, costs and the four potential income streams.</p>
        <div className="vt-ecosystem-faq-list">
          {questions.map((item) => (
            <details key={item.question}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
      <style jsx>{`
        .vt-ecosystem-faq{background:#070c16;color:#f4f6fb;padding:76px 24px;border-top:1px solid rgba(212,166,55,.2);border-bottom:1px solid rgba(212,166,55,.2)}
        .vt-ecosystem-faq-inner{max-width:960px;margin:0 auto}
        .vt-ecosystem-faq-kicker{color:#d4a637;font-size:10px;font-weight:900;letter-spacing:.19em}
        .vt-ecosystem-faq h2{font-size:clamp(30px,4.5vw,48px);line-height:1.08;letter-spacing:-.04em;margin:13px 0}
        .vt-ecosystem-faq-intro{max-width:720px;color:#aeb5c6;font-size:14px;line-height:1.75;margin:0 0 30px}
        .vt-ecosystem-faq-list{border-top:1px solid rgba(255,255,255,.13)}
        .vt-ecosystem-faq details{border-bottom:1px solid rgba(255,255,255,.13);padding:0 2px}
        .vt-ecosystem-faq summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:18px;padding:19px 0;cursor:pointer;font-size:14px;font-weight:750;line-height:1.5}
        .vt-ecosystem-faq summary::-webkit-details-marker{display:none}
        .vt-ecosystem-faq summary span{color:#d4a637;font-size:22px;font-weight:400;flex:none;transition:transform .2s}
        .vt-ecosystem-faq details[open] summary span{transform:rotate(45deg)}
        .vt-ecosystem-faq details p{max-width:850px;margin:0;padding:0 30px 20px 0;color:#aeb5c6;font-size:13px;line-height:1.8}
        @media(max-width:600px){.vt-ecosystem-faq{padding:58px 20px}.vt-ecosystem-faq summary{font-size:13px}.vt-ecosystem-faq details p{font-size:12px}}
      `}</style>
    </section>
  );
}
