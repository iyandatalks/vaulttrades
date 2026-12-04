"use client";

const streams = [
  {
    number: "01",
    title: "MASTER RESELLER INCOME",
    tag: "PLAN-BASED COMMISSION",
    description: "Promote the VaultTrades Master Reseller opportunity as your own branded business. You may market all three membership plans, while your own active plan sets the maximum commission you can earn on a qualifying sale.",
    detail: "Nexus eligibility is capped at $120 per qualifying sale, Nexus Plus at $220 and Vortex at $520. Higher-plan purchases are completed through the official VaultTrades checkout and attributed to the referring partner.",
  },
  {
    number: "02",
    title: "DIGITAL-PRODUCT INCOME",
    tag: "ELIGIBLE PRODUCT SALES",
    description: "Introduce individual digital products to customers who want to use the products but do not wish to join the Master Reseller programme.",
    detail: "Eligible product sales are subject to the applicable product rights, commission arrangements, payment verification and terms.",
  },
  {
    number: "03",
    title: "REFERRAL INCOME",
    tag: "QUALIFYING REFERRALS",
    description: "Earn referral commissions when eligible introductions result in qualifying purchases under the relevant VaultTrades referral programme.",
    detail: "Referral attribution, qualifying purchases, commission rates and payment conditions are governed by the applicable referral terms.",
  },
  {
    number: "04",
    title: "AFFILIATION INCOME",
    tag: "AUTHORISED PARTNERSHIPS",
    description: "Explore authorised affiliate partnerships and promote approved third-party offers where you have the required programme approval.",
    detail: "Each affiliate programme has its own approval process, qualifying activity, tracking, commission and payment terms.",
  },
];

export default function OpportunityIncomeSection() {
  return (
    <section className="vto-income-section" id="income-streams">
      <div className="vto-container">
        <div className="vto-income-heading">
          <div className="vto-kicker">FOUR POTENTIAL INCOME STREAMS</div>
          <h2>Four distinct ways<br /><span>to participate and earn.</span></h2>
          <p>The VaultTrades business opportunity brings together Master Reseller sales, eligible individual digital-product sales, qualifying referrals and authorised affiliate partnerships. Each stream has its own terms and qualifying conditions. Income is not guaranteed.</p>
        </div>

        <div className="vto-income-grid vto-income-grid-four">
          {streams.map((stream) => (
            <article className="vto-income-card" key={stream.number}>
              <div className="vto-income-card-top">
                <span>{stream.number}</span>
                <b>{stream.tag}</b>
              </div>
              <h3>{stream.title}</h3>
              <p>{stream.description}</p>
              <div className="vto-income-detail">{stream.detail}</div>
            </article>
          ))}
        </div>

        <div className="vto-income-disclaimer">
          Commission is earned only from completed qualifying activity and is subject to attribution, verification, refunds, eligibility and the relevant written terms. There is no guaranteed income, salary or automatic recurring payment. Trading and financial markets involve risk, and losses are possible.
        </div>
        <div className="vto-income-actions">
          <a className="vto-button vto-button-gold" href="/plans">COMPARE THE THREE PLANS <span aria-hidden="true">→</span></a>
          <a className="vto-button vto-button-outline" href="/start">START YOUR ENQUIRY</a>
        </div>
      </div>
    </section>
  );
}
