"use client";

import { useMemo, useState } from "react";

const phases = [
  {
    days: "DAYS 1–15",
    title: "Understand the asset before promoting it",
    focus: "Product ownership, access and personal use",
    tasks: [
      "Sign in and confirm exactly which digital products and tools your plan includes.",
      "Complete the existing Analyzer lessons for your plan. Learn what the Analyzer displays, what WAIT and ACTIVE mean, and how entry, stop loss, targets and status work.",
      "Open the Analyzer regularly on a demo or other suitable practice environment. Compare its analysis with the live chart; do not place a trade simply to create a result.",
      "Learn the Trading Journal and Risk Management tools available under your plan.",
      "Write a plain-language explanation of what the product does, who it may help and what it does not do."
    ],
    outcome: "You can explain and demonstrate the product accurately without relying on a sales script."
  },
  {
    days: "DAYS 16–30",
    title: "Build a repeatable personal-use routine",
    focus: "Consistency, observation and record keeping",
    tasks: [
      "Set aside a realistic daily learning block. Start with 10–15 focused minutes and extend it when a lesson or market review needs more time.",
      "Check the market, instrument and timeframe before interpreting any Analyzer output.",
      "Record the setup, whether you acted or stood aside, the reason for the decision and what happened next.",
      "Review decisions as well as outcomes. A disciplined decision to skip an unsuitable setup is useful evidence of process.",
      "Do not judge the product from one signal or one trading day. Look for patterns across a meaningful sample."
    ],
    outcome: "You have a personal routine and an honest record of how you are using the product."
  },
  {
    days: "DAYS 31–45",
    title: "Understand the business and the money",
    focus: "Reseller rights, costs and capital planning",
    tasks: [
      "Read the Master Reseller Rights and Commission Information sections. Confirm the exact products you are authorised to resell and the commission rules for your own plan.",
      "Separate business revenue from personal spending. Track payment fees, refunds, website and domain costs, taxes and other expenses.",
      "Create a simple allocation plan for any net business surplus: operating costs, reserve, personal commitments and optional learning or trading costs.",
      "If considering a prop-firm account, research the provider, country eligibility, account type, simulated or live status, drawdown rules, payout conditions and total fees before paying.",
      "Never borrow against your home, pledge essential assets or use household money to buy a trading challenge or funded account."
    ],
    outcome: "You understand the difference between sales, commission, net business income, trading capital and a prop firm's advertised account size."
  },
  {
    days: "DAYS 46–60",
    title: "Practise the complete Analyzer workflow",
    focus: "Trade planning and risk discipline",
    tasks: [
      "Continue practising in a demo environment until you can follow the complete process without rushing.",
      "Before any trade, identify the instrument, timeframe, direction, entry area, invalidation level and target information.",
      "Calculate position size from the amount you can afford to risk and the actual stop distance. Check contract specifications with your broker.",
      "Use a written daily loss limit and stop when it is reached. Never increase risk to recover a loss.",
      "Review the prop firm's rules before considering any funded account. A firm's daily drawdown, maximum drawdown, trailing rules and consistency conditions take priority over a personal target."
    ],
    outcome: "You can explain a trade plan and its risk before deciding whether to place an order."
  },
  {
    days: "DAYS 61–75",
    title: "Prepare to share the product with integrity",
    focus: "Demonstration, customer understanding and ethical promotion",
    tasks: [
      "Demonstrate the product itself: show the actual workspace, explain the features included in your plan and describe how you use the learning resources.",
      "Use only genuine, verifiable personal records. Do not invent screenshots, trading results, customer testimonials or income claims.",
      "Explain that Master Reseller Rights are a product resale opportunity, not recruitment and not a promise of earnings.",
      "Ask what the prospective customer wants to understand. Explain the price, access, rights, limitations and costs clearly.",
      "Do not pressure friends or family, promise a daily return, or imply that buying the product guarantees trading success."
    ],
    outcome: "You can share the product calmly and clearly, without chasing people or depending on social-media approval."
  },
  {
    days: "DAYS 76–90",
    title: "Review, refine and choose your next level",
    focus: "Evidence, business improvement and responsible growth",
    tasks: [
      "Review 90 days of learning records: sessions completed, Analyzer practice, decisions, journal quality and lessons learned.",
      "Review business records separately: enquiries, completed qualifying sales, gross commission, expenses, refunds and net result.",
      "If you have enough practice evidence and understand the risks, decide whether a small, affordable funded-account fee is appropriate. There is no requirement to buy one.",
      "Set the next 90-day learning and business targets using your actual results, available time and financial position.",
      "Keep improving the product knowledge and customer experience. Let genuine understanding support promotion; never manufacture urgency or results."
    ],
    outcome: "You make your next decision from records and understanding, not pressure, hype or somebody else's promises."
  }
];

const dailyRoutine = [
  ["2 minutes", "Reset your intention", "Remind yourself: I am learning to use an asset and build a business. I am not here to recruit people or chase approval."],
  ["5 minutes", "Learn or apply one product step", "Work through a lesson, review the Analyzer or practise reading a setup. Do not rush a trade."],
  ["3 minutes", "Record what happened", "Write down what you learned, what you observed and the next step. Record a skipped trade too."],
  ["Optional", "Share only when useful", "If you have something accurate and helpful to demonstrate, share it. If not, continue learning. You do not have to post every day."]
];

export default function ProductFirst90DayModule() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [activePhase, setActivePhase] = useState(0);
  const completion = Math.round((completed.length / phases.reduce((n, p) => n + p.tasks.length, 0)) * 100);
  const phase = phases[activePhase];
  const allTasks = useMemo(() => phases.flatMap((p, i) => p.tasks.map((task, j) => ({ id: i + "-" + j, task }))), []);
  return (
    <section className="p90-module">
      <style jsx>{`
        .p90-module{color:#e9edf5}
        .p90-hero{padding:clamp(22px,4vw,38px);border:1px solid #34435a;border-radius:16px;background:linear-gradient(135deg,#172438,#101827)}
        .p90-eyebrow{color:#e3c16b;font-size:10px;font-weight:900;letter-spacing:.15em;text-transform:uppercase}
        .p90-hero h1{margin:12px 0;font-size:clamp(28px,4vw,43px);line-height:1.08;color:#fff}
        .p90-hero p,.p90-module p{line-height:1.75}
        .p90-lead{max-width:850px;color:#c4cedc;font-size:14px}
        .p90-callout{margin-top:18px;padding:17px;border-left:3px solid #e3c16b;background:#202e43;color:#f3e7c5;line-height:1.75}
        .p90-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0}
        .p90-stat{padding:16px;border:1px solid #34435a;border-radius:12px;background:#172235}
        .p90-stat strong{display:block;color:#e3c16b;font-size:22px}
        .p90-stat span{color:#aebbd0;font-size:11px}
        .p90-section{margin-top:18px;padding:20px;border:1px solid #34435a;border-radius:14px;background:#151f30}
        .p90-section h2{margin:0 0 10px;color:#fff;font-size:22px}
        .p90-section h3{color:#f1d58b}
        .p90-muted{color:#aebbd0;font-size:12px}
        .p90-phase-tabs{display:flex;flex-wrap:wrap;gap:7px;margin:14px 0}
        .p90-phase-tabs button{padding:9px 11px;border:1px solid #46536a;border-radius:8px;background:#202d41;color:#dbe4f0;font-size:11px;font-weight:800;cursor:pointer}
        .p90-phase-tabs button[aria-pressed=true]{border-color:#e3c16b;background:#3b3424;color:#ffe6a4}
        .p90-tasks{display:grid;gap:11px;margin-top:15px}
        .p90-task{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:start;padding:12px;border:1px solid #34435a;border-radius:9px;background:#1a2639}
        .p90-task input{margin-top:4px;accent-color:#e3c16b;width:16px;height:16px}
        .p90-task label{color:#d7e0ed;font-size:13px;line-height:1.65;cursor:pointer}
        .p90-task label.done{color:#8e9db2;text-decoration:line-through}
        .p90-outcome{margin-top:15px;padding:13px;border-radius:9px;background:#243a35;color:#c9f0df;font-size:13px;line-height:1.7}
        .p90-progress{height:8px;margin-top:10px;overflow:hidden;border-radius:20px;background:#34435a}
        .p90-progress span{display:block;height:100%;background:#d8b65e;transition:width .2s}
        .p90-routine{display:grid;gap:10px}
        .p90-routine article{padding:14px;border:1px solid #34435a;border-radius:10px;background:#1a2639}
        .p90-routine strong{color:#f1d58b}
        .p90-routine h3{margin:5px 0;font-size:15px}
        .p90-routine p{margin:0;color:#bdc9d9;font-size:12px}
        .p90-example{width:100%;border-collapse:collapse;margin:12px 0;font-size:12px}
        .p90-example th,.p90-example td{padding:10px;border:1px solid #39465a;text-align:left}
        .p90-example th{color:#f1d58b;background:#202d41}
        .p90-example td{color:#d7e0ed}
        .p90-warning{padding:15px;border:1px solid #795d39;border-radius:10px;background:#33291e;color:#f4dfbd;font-size:12px;line-height:1.75}
        .p90-module a{color:#f1d58b}
        @media(max-width:650px){.p90-grid{grid-template-columns:1fr}.p90-section{padding:15px}.p90-example{font-size:10px}.p90-example th,.p90-example td{padding:7px}}
      `}</style>

      <header className="p90-hero">
        <span className="p90-eyebrow">Partner development · Product-first learning</span>
        <h1>Use It First. Understand It. Then Share It.</h1>
        <p className="p90-lead">A practical 90-day framework for learning to use your VaultTrades digital product, developing your own disciplined routine, understanding the business model and sharing the product with purpose—not chasing people or treating every conversation as recruitment.</p>
        <div className="p90-callout"><strong>The distinction:</strong> You are not on a recruiting spree. You own access and, where your plan grants it, Master Reseller Rights to a digital product. Your first responsibility is to understand what you have purchased, learn to use it properly and build your own evidence through honest practice. Promotion comes from understanding—not pressure.</div>
      </header>

      <div className="p90-grid">
        <div className="p90-stat"><strong>90 days</strong><span>Structured learning and application</span></div>
        <div className="p90-stat"><strong>10–15 min</strong><span>A manageable daily starting routine</span></div>
        <div className="p90-stat"><strong>{completion}%</strong><span>Your checklist progress</span></div>
      </div>

      <section className="p90-section">
        <h2>Your 90-day learning path</h2>
        <p className="p90-muted">Select each phase and work through its checklist. Your progress is held in this page while it remains open; it is not saved to your partner profile.</p>
        <div className="p90-progress" aria-label="Checklist completion"><span style={{width: completion + "%"}} /></div>
        <div className="p90-phase-tabs" role="group" aria-label="90-day phases">
          {phases.map((item, index) => <button key={item.days} type="button" aria-pressed={activePhase === index} onClick={() => setActivePhase(index)}>{item.days}</button>)}
        </div>
        <span className="p90-eyebrow">{phase.days} · {phase.focus}</span>
        <h3>{phase.title}</h3>
        <div className="p90-tasks">
          {phase.tasks.map((task, index) => {
            const id = activePhase + "-" + index;
            const checked = completed.includes(id);
            return <div className="p90-task" key={id}>
              <input id={"p90-" + id} type="checkbox" checked={checked} onChange={event => setCompleted(current => event.target.checked ? [...current, id] : current.filter(value => value !== id))} />
              <label className={checked ? "done" : ""} htmlFor={"p90-" + id}>{task}</label>
            </div>;
          })}
        </div>
        <div className="p90-outcome"><strong>Phase outcome:</strong> {phase.outcome}</div>
        <div className="p90-phase-tabs">
          <button type="button" disabled={activePhase === 0} onClick={() => setActivePhase(value => value - 1)}>Previous phase</button>
          <button type="button" disabled={activePhase === phases.length - 1} onClick={() => setActivePhase(value => value + 1)}>Next phase</button>
        </div>
      </section>

      <section className="p90-section">
        <h2>Your daily mindset reset and application routine</h2>
        <p>Consistency is more useful than spending the whole day refreshing social media to see whether somebody has responded. Protect a small block of time for learning and applying what you have learned.</p>
        <div className="p90-routine">
          {dailyRoutine.map(([time, title, description]) => <article key={title}><strong>{time}</strong><h3>{title}</h3><p>{description}</p></article>)}
        </div>
        <div className="p90-callout"><strong>Mindset reset:</strong> Money is not reserved for a special category of people. You can learn, improve your skills and build a business. Belief is a starting point; knowledge, honest action, customer value, financial discipline and time are what turn that belief into a process.</div>
      </section>

      <section className="p90-section">
        <h2>Understand the four income channels</h2>
        <ol>
          <li><strong>Master Reseller income:</strong> qualifying sales of the digital products for which your plan gives you resale rights. Commission is earned from completed, verified sales—not from recruiting people.</li>
          <li><strong>Digital-product use:</strong> use the Analyzer and included learning tools to develop your own market-analysis and trading process. The Analyzer is a decision-support tool; it does not place orders or guarantee profit.</li>
          <li><strong>Referral income:</strong> eligible referrals under the published VaultTrades referral programme and its terms.</li>
          <li><strong>Affiliation income:</strong> eligible third-party affiliate arrangements, subject to the provider's terms and actual qualifying activity.</li>
        </ol>
        <p className="p90-muted">Keep separate records for each channel. Do not count a prospect, an enquiry, a pending payment or an unrealised trading result as earned income.</p>
      </section>

      <section className="p90-section">
        <h2>What does three Nexus sales mean?</h2>
        <p>Using the current $120 Nexus price as a simple illustration, and assuming you own the relevant resale rights and each sale is completed and verified:</p>
        <table className="p90-example"><thead><tr><th>Completed sales</th><th>Illustrative gross commission</th></tr></thead><tbody><tr><td>1 sale</td><td>$120</td></tr><tr><td>2 sales</td><td>$240</td></tr><tr><td>3 sales</td><td>$360</td></tr></tbody></table>
        <p>This is gross commission before payment costs, refunds, taxes and business expenses. It is not a promise that sales will occur, nor does it mean that the full amount should be spent on trading.</p>
        <p>Build a cash-allocation plan first: cover business obligations, retain a reserve and protect essential household commitments. Only consider using genuinely affordable surplus for further education or a prop-firm fee after researching the risks and terms.</p>
      </section>

      <section className="p90-section">
        <h2>Learn the difference between capital and leverage</h2>
        <p>A bank may lend against eligible collateral under a contract. That does not mean the borrower has created free money or that the bank's funding model can be copied without risk. The borrower remains responsible for repayment, interest, fees and the possibility of losing the pledged asset.</p>
        <p>A prop firm's advertised $50,000 or $100,000 account is also not cash deposited into your personal bank account and is not an amount you can freely withdraw or lose. It may be a simulated account subject to strict rules. Your access can be terminated if you breach those rules or exceed drawdown limits.</p>
        <p>Do not mortgage or pledge your home, take high-interest debt, or use money needed for essentials to pursue a funded account. A small fee is still money at risk. Verify the provider, country eligibility, account conditions, payout rules and independent evidence before deciding.</p>
        <div className="p90-warning"><strong>No shortcut or secret code:</strong> This programme teaches product use, business discipline and responsible research. It does not turn a $120 purchase into a guaranteed $100 daily income, a guaranteed prop-firm payout or a guaranteed return on capital.</div>
      </section>

      <section className="p90-section">
        <h2>How to use the Analyzer responsibly</h2>
        <ol>
          <li>Open the Analyzer and select a strategy included in your plan.</li>
          <li>Confirm the instrument and timeframe match the chart you are reviewing.</li>
          <li>Read direction, entry, stop loss, targets and current status together.</li>
          <li>WAIT means there is no active setup to follow. ACTIVE means the setup is being tracked; it does not mean an order has been placed.</li>
          <li>Verify current market conditions and calculate position size from your risk limit and stop distance before any order.</li>
          <li>Record the decision and outcome in your journal. Stop when your pre-set daily loss limit is reached.</li>
        </ol>
        <p className="p90-muted">Use a demo account while learning. Trading leveraged products can result in rapid losses. A prop-firm account may impose additional restrictions, and past results do not establish future performance.</p>
        <p><a href="/member-portal">Return to the Partner Knowledge Base</a> · <a href="/analyzer">Open the VaultTrades Analyzer</a></p>
      </section>

      <section className="p90-section">
        <h2>Promote with intent—not pressure</h2>
        <ul>
          <li>You are sharing a digital product and its genuine features, not recruiting people into a promise of passive returns.</li>
          <li>You do not need to post on TikTok, Facebook or Instagram every day. Use channels thoughtfully and respect your time and wellbeing.</li>
          <li>Do not interpret silence, rejection or a lack of immediate sales as a judgement on your worth. Learn, refine and keep your records honest.</li>
          <li>When people ask about your results, explain exactly what you did, what period the records cover, what costs were involved and what is not guaranteed.</li>
          <li>Never promise that a buyer will earn $100 per day, recover their purchase price, pass a prop-firm challenge or receive a payout.</li>
        </ul>
        <div className="p90-callout"><strong>Your principle:</strong> Learn the product for yourself first. Apply the process consistently. Keep honest evidence. Then share what you genuinely understand with people who want to learn. Your business should not depend on pressuring friends, recruiting strangers or waiting for somebody else to make money on your behalf.</div>
      </section>
    </section>
  );
}
