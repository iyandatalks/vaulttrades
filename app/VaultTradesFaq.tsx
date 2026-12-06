"use client";

const questions = [
  {
    question: "What is the VaultTrades Master Reseller Rights opportunity?",
    answer: "It is an opportunity to build and promote your own branded digital-products business using the reseller rights granted under the applicable VaultTrades agreement. Your selected membership plan determines the products, access level and reseller commission eligibility available to you.",
  },
  {
    question: "What am I purchasing when I join as a Master Reseller?",
    answer: "You are purchasing a membership package that includes the Master Reseller Rights specified in its terms, access to the digital products included in your plan, and partner onboarding and business-building resources. Review the plan comparison and reseller terms before you purchase.",
  },
  {
    question: "How do I get access to the digital product?",
    answer: "After your membership payment is confirmed, you receive access to your partner account. Sign in and follow the onboarding instructions to find the digital products included in your plan. Access is based on your selected package and the applicable product terms.",
  },
  {
    question: "What does the VaultTrades digital product do?",
    answer: "The digital product provides trading analysis tools and market information to help users assess market conditions and potential trading setups. Depending on the product and plan, features may include directional analysis, entry levels, stop-loss and take-profit levels, and supporting trading resources. Available features are described with the relevant product and plan.",
  },
  {
    question: "Does the product place trades automatically?",
    answer: "No. The VaultTrades analysis product is a tool for market analysis; it does not place or execute trades on your behalf. Users decide whether to act on the information and, if they choose to trade, use their own compatible broker account.",
  },
  {
    question: "Can I use the digital product myself as a reseller?",
    answer: "Yes. You can use the digital products made available under your own plan, subject to the product terms. Using the product can also help you understand its features and explain them accurately when introducing it to prospective customers.",
  },
  {
    question: "How can I demonstrate or promote the product to customers?",
    answer: "Learn how the product works, explain its intended use and limitations, and use the approved product information and marketing resources in your partner account. You can introduce prospective customers through your website, social media, WhatsApp and direct conversations. Do not promise trading profits or present analysis as a guaranteed outcome.",
  },
  {
    question: "Do customers automatically receive Master Reseller Rights when they buy a digital product?",
    answer: "No. Buying access to an individual digital product is not the same as purchasing a Master Reseller membership. Reseller rights are provided only when a customer purchases a qualifying Master Reseller package and accepts its applicable terms. Make this distinction clear when presenting your offers.",
  },
  {
    question: "How do customers receive the product after purchasing from me?",
    answer: "Customers complete the applicable checkout or payment process for the offer they choose. Once payment is verified, product access is provided according to that offer's delivery and access instructions. Explain the product and the type of purchase clearly before directing a customer to checkout.",
  },
  {
    question: "Can I promote all three membership plans?",
    answer: "You may introduce customers to the available Nexus, Nexus Plus and Vortex plans. Your own active plan determines the maximum Master Reseller commission you are eligible to receive on a qualifying sale. Sales outside your own plan level are handled through the applicable VaultTrades payment arrangements and partner attribution rules.",
  },
  {
    question: "How does Master Reseller commission work?",
    answer: "Commission eligibility is based on your own active plan and the qualifying sale. The current maximum Master Reseller commission eligibility is up to US$120 for Nexus, US$220 for Nexus Plus and US$520 for Vortex. These are eligibility limits, not a promise of earnings. Payment is subject to verified sales, attribution and the partner terms.",
  },
  {
    question: "What are the four potential income streams?",
    answer: "The four potential streams are Master Reseller income, digital-product income, referral income and affiliation income. Each has its own eligibility requirements and payment terms. Income depends on qualifying customer activity and is not guaranteed.",
  },
  {
    question: "Do I need to be an experienced trader to become a Master Reseller?",
    answer: "No. You can focus on understanding and promoting the digital products and building customer relationships without personally trading. If you choose to trade, you are responsible for your own decisions and risk management.",
  },
  {
    question: "Do customers need a broker account?",
    answer: "A customer who wants to use trading analysis to make trades will need their own compatible broker account. VaultTrades provides analysis tools, not brokerage services or a trading account.",
  },
  {
    question: "What happens after I purchase my membership?",
    answer: "Once payment is confirmed, sign in to your partner account and complete the onboarding steps. Review your product access, set up your business profile, submit the payment links permitted by your plan, and use the partner learning and marketing resources to prepare before promoting.",
  },
  {
    question: "Are trading results or business income guaranteed?",
    answer: "No. Trading involves risk and losses are possible. VaultTrades does not guarantee trading profits, sales, commissions or a particular business outcome. Results depend on individual decisions, market conditions, customer demand, qualifying activity and the applicable terms.",
  },
];

export default function VaultTradesFaq() {
  return (
    <section className="vt-ecosystem-faq" id="frequently-asked-questions" aria-labelledby="vt-ecosystem-faq-title">
      <div className="vt-ecosystem-faq-inner">
        <div className="vt-ecosystem-faq-kicker">UNDERSTAND THE ECOSYSTEM</div>
        <h2 id="vt-ecosystem-faq-title">Frequently asked questions.</h2>
        <p className="vt-ecosystem-faq-intro">Understand what Master Reseller Rights include, how you access and use the digital products, what customers receive and how the reseller opportunity works.</p>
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
