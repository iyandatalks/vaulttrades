"use client";

import { useMemo, useState } from "react";

const stages = [
  {
    days: "DAYS 1–15",
    title: "Discipline: establish the daily routine",
    aim: "Learn to apply the Analyzer consistently—not to master a particular strategy or plan.",
    actions: [
      "Use the Analyzer available under your subscription: Nexus, Nexus Plus or Vortex. The process is the same even when the strategy and signals differ.",
      "At your chosen trading time, review the market and wait for a setup that meets your rules. One valid trade is the daily maximum for this challenge.",
      "If no valid setup appears, record 'No trade — no valid setup'. Never manufacture a trade just to complete a target.",
      "Before entry, record the instrument, timeframe, direction, entry, stop loss, target, planned risk and the reason the setup qualifies.",
      "After the trade closes, record the actual result, whether the plan was followed, and one lesson. Journal wins, losses, breakeven trades and skipped days.",
      "Set a personal daily loss limit. Stop for the day when it is reached. Never widen a stop or increase size to recover a loss.",
      "If personal capital is small, use demo or the smallest affordable risk. Do not put essential household money into the market."
    ],
    result: "You have practised a repeatable daily routine for 15 days and have an honest journal—not simply a list of winning trades."
  },
  {
    days: "DAYS 16–30",
    title: "Make your process measurable",
    aim: "Prove that you can follow the same rules over a full 30-day challenge.",
    actions: [
      "Continue the one-trade maximum each trading day when a valid setup appears. Do not increase the number of trades after a loss or a win.",
      "Review your journal at the end of each week: rule adherence, win rate, average win, average loss, costs and the largest drawdown.",
      "Separate the result of your trading from the quality of your decisions. A losing trade can still be a correctly executed trade.",
      "Calculate whether your average win and loss, after spreads and commissions, show a positive or negative expectancy. A high win rate alone does not prove profitability.",
      "Keep personal-account trading, demo practice and any prop-firm evaluation in separate journal categories.",
      "At Day 30, review the full record. If you have not followed the process consistently, repeat the foundation instead of paying for a challenge."
    ],
    result: "You have a 30-day record that shows how consistently you execute, what your risk looks like and what needs improvement."
  },
  {
    days: "DAYS 31–45",
    title: "Unlock a capital pathway that fits your position",
    aim: "Choose a route based on affordability and readiness—not pressure to buy funding.",
    actions: [
      "If you do not yet have money for a challenge, continue with a personal account only if the amount is genuinely disposable, or use demo. Your parallel goal is to build a separate challenge-fee reserve slowly.",
      "The Nova-style pay-after-passing route: work through the evaluation first and pay the activation or account fee only if you pass, according to that provider's current terms. Passing is not guaranteed; confirm the exact payment trigger and deadline.",
      "The $99 two-phase challenge route: consider it only if the current price, eligibility, two-phase targets, drawdown and time limits are confirmed on the provider's official page.",
      "If you already have an affordable fee available, compare an instant-access programme. Instant access is not unrestricted access and can have tighter drawdown, consistency or payout conditions.",
      "Use the official provider links in your VaultTrades Referral Centre. Check the provider's current country eligibility, contract, rules, refund policy and payout terms before paying.",
      "Do not borrow, use rent or school fees, use emergency savings, or pledge property to pay for a challenge. If the fee is not affordable, continue the process without buying."
    ],
    result: "You have selected a realistic route—or consciously decided to keep practising until a fee is affordable."
  },
  {
    days: "DAYS 46–60",
    title: "Trade within the account's real risk buffer",
    aim: "Understand the loss limits before placing the first funded or evaluation trade.",
    actions: [
      "Read the provider's rules and write down the daily loss limit, maximum loss, whether drawdown is static or trailing, and how open profit and floating loss are calculated.",
      "Calculate the remaining buffer before every session. The headline account size is not the amount you can lose or withdraw.",
      "Use the VaultTrades Risk Management / Risk Analyzer tools to calculate position risk from the stop distance, instrument and permitted loss—not from an arbitrary lot size.",
      "Keep a safety margin below the firm's breach threshold. Do not trade right up to the maximum drawdown.",
      "Check restrictions on news, overnight holding, weekends, minimum trading days, consistency, copy trading, expert advisers and prohibited strategies.",
      "Keep the one-trade daily process. If the account's rules or market conditions make the setup unsuitable, stand aside and journal the reason."
    ],
    result: "You understand your account's usable risk buffer and can explain exactly when you must stop trading."
  },
  {
    days: "DAYS 61–75",
    title: "Withdraw, retain and manage account continuity",
    aim: "Treat approved payouts as money to protect and manage.",
    actions: [
      "A dashboard profit is not a withdrawal. Record a payout as income only when the provider approves it and the money is actually received.",
      "Learn the provider's payout cycle, first-payout date, minimum amount, verification requirements, payment methods, fees and any cooldown or account review period.",
      "Some providers restrict or pause trading during payout processing or after a withdrawal. Check the exact policy; do not assume every firm freezes accounts in the same way.",
      "Build a buffer before making withdrawals that leave the account close to its loss limit. Do not withdraw in a way that makes the account impossible to operate safely.",
      "Keep a continuity plan. If you later choose to use another provider or account while a payout is processing, it must be independently affordable and its rules must be understood. Multiple accounts are optional—not a requirement.",
      "Allocate received money in this order: tax and business obligations, personal/household priorities, cash reserve, then only an affordable amount for reinvestment."
    ],
    result: "You have a written payout and retention plan, and you understand the provider's actual withdrawal and trading-pause rules."
  },
  {
    days: "DAYS 76–90",
    title: "Build your own capital and a durable income system",
    aim: "Use the experience to develop a personal trading profile and a responsible referral community.",
    actions: [
      "Review all 90 days: journal completion, rule adherence, net results, drawdown, fees, approved payouts and lessons. Do not hide losing days or combine unlike income streams.",
      "Start or grow a personal account only with money you can afford to risk. Use a reputable broker, verify regulation and withdrawal terms, and keep risk conservative.",
      "Illustration only: on a $10,000 personal account, a 0.5% gain is $50 before costs and tax. A 0.5% loss is also $50. This is an arithmetic example, not a daily target or expected return.",
      "With personal capital, you control your own account subject to broker terms and market risk; you are not defending a prop firm's drawdown rules. That does not make your capital safe or remove the possibility of losing it.",
      "Build relationships through useful education and transparent referrals: approved broker IB programmes, prop-firm affiliate programmes, relevant tools and VaultTrades referrals.",
      "Before promoting any referral, confirm the written commission terms, eligibility, attribution, payment threshold, refund reversals and disclosure rules. Disclose when you may earn a commission.",
      "Never encourage unnecessary trades or deposits to earn IB commissions. Referral income is variable and is not guaranteed or automatically recurring."
    ],
    result: "You finish with a documented trading process, a personal-capital plan and a transparent approach to referrals—based on evidence rather than promises."
  }
];

const routine = [
  ["1. Review", "Open the Analyzer and review the market at your planned time. A strategy signal is information to assess, not an instruction to trade blindly."],
  ["2. Qualify", "Check that the setup meets your rules and the broker or prop firm's restrictions. One trade maximum; no valid setup means no trade."],
  ["3. Protect", "Use the Risk Analyzer to calculate risk and confirm the stop, target and remaining daily/account buffer before entry."],
  ["4. Execute", "Follow the plan. Do not move the stop further away, revenge trade or add extra trades to recover a loss."],
  ["5. Journal", "Record the setup, entry, stop, target, result, costs, screenshot or reference, and whether you followed the process."],
  ["6. Review", "At the end of the week, review the journal and improve one process issue. Do not judge progress only by profit."]
];

export default function WealthBuilding90DayModule() {
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const current = stages[stage];
  const total = useMemo(() => stages.reduce((n, item) => n + item.actions.length, 0), []);
  const percent = Math.round(done.length / total * 100);

  return <main className="wealth90">
    <style jsx>{`
      .wealth90{color:#e7edf5}.hero{padding:30px;border:1px solid #39485c;border-radius:16px;background:linear-gradient(135deg,#17283d,#101827)}.eyebrow{font-size:10px;letter-spacing:.15em;font-weight:900;color:#e5c477}.hero h1{font-size:clamp(28px,4vw,42px);line-height:1.1;color:white;margin:12px 0}.wealth90 p,.wealth90 li{line-height:1.75}.lead{color:#bfccdc;max-width:850px;font-size:14px}.callout{margin-top:16px;padding:15px;border-left:3px solid #e5c477;background:#253248;color:#f4e7c4;line-height:1.75}.section{margin-top:17px;padding:20px;border:1px solid #364459;border-radius:13px;background:#151f30}.section h2{font-size:21px;color:#fff;margin:0 0 10px}.section h3{color:#f0d38c}.muted{font-size:12px;color:#aebbd0}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}.stat{padding:15px;border:1px solid #364459;border-radius:10px;background:#172438}.stat b{display:block;color:#e5c477;font-size:21px}.stat span{font-size:11px;color:#aebbd0}.bar{height:8px;background:#344257;border-radius:20px;overflow:hidden}.bar span{display:block;height:100%;background:#d8b65e}.tabs{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0}.tabs button{padding:9px 11px;border:1px solid #46546a;border-radius:8px;background:#202d41;color:#dce5f0;font-size:11px;font-weight:800;cursor:pointer}.tabs button[aria-pressed=true]{border-color:#e5c477;background:#3a3425;color:#ffe7a4}.tabs button:disabled{opacity:.4;cursor:not-allowed}.checks{display:grid;gap:9px;margin-top:14px}.check{display:grid;grid-template-columns:20px 1fr;gap:10px;padding:12px;background:#1b293c;border:1px solid #34445a;border-radius:9px;font-size:13px;line-height:1.65}.check input{margin-top:4px;accent-color:#e5c477}.check label.done{color:#8797ad;text-decoration:line-through}.outcome{margin-top:14px;padding:13px;border-radius:8px;background:#213a35;color:#c8eedc;font-size:13px;line-height:1.7}.routine{display:grid;gap:9px}.routine article{padding:13px;border:1px solid #364459;border-radius:9px;background:#1b293c}.routine b{color:#f0d38c}.routine p{margin:4px 0 0;color:#bfccdc;font-size:12px}.warning{padding:14px;border:1px solid #80603b;border-radius:9px;background:#352a1e;color:#f4dfbd;font-size:12px;line-height:1.75}.wealth90 a{color:#f0d38c}.linkrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.linkrow a{display:inline-block;padding:10px 13px;border:1px solid #59677a;border-radius:8px;text-decoration:none;font-size:12px}.wealth90 table{width:100%;border-collapse:collapse;font-size:12px;margin:12px 0}.wealth90 th,.wealth90 td{border:1px solid #405067;padding:10px;text-align:left}.wealth90 th{color:#f0d38c;background:#202e43}.wealth90 td{color:#d9e2ee}@media(max-width:650px){.stats{grid-template-columns:1fr}.section{padding:15px}.hero{padding:22px}}
    `}</style>
    <header className="hero">
      <span className="eyebrow">VAULTTRADES · VORTEX PLAN · ADVANCED PARTNER LEARNING</span>
      <h1>Wealth Building & Capital Leverage</h1>
      <p className="lead">A practical 90-day strategy for applying the VaultTrades Analyzer consistently, building a measurable trading routine, accessing capital only when ready, protecting withdrawals and developing your own capital profile.</p>
      <div className="callout"><b>The principle:</b> We are not trying to master Vortex or any single strategy. We are building the discipline to apply the Analyzer you have access to—Nexus, Nexus Plus or Vortex—through a consistent process. One planned trade maximum per trading day, only when a valid setup appears, and a journal entry every trading day.</div>
      <div className="linkrow">
        <a href="/analyzer">Open the VaultTrades Analyzer ↗</a>
        <a href="/journal">Open your Trade Journal ↗</a>
        <a href="/member-portal?section=referral-centre">Find approved broker and prop-firm referrals ↗</a>
      </div>
    </header>

    <div className="stats">
      <div className="stat"><b>90 days</b><span>One repeatable process, reviewed in stages</span></div>
      <div className="stat"><b>1 trade max</b><span>Only if a valid setup appears</span></div>
      <div className="stat"><b>Every day</b><span>Journal the decision—even on no-trade days</span></div>
    </div>

    <section className="section">
      <h2>Your 90-day implementation plan</h2>
      <p className="muted">Choose a 15-day stage. Tick off each action as you complete it. This checklist is held in the current page session; it does not yet save progress to your partner profile.</p>
      <div className="bar"><span style={{width:percent+"%"}}/></div>
      <p className="muted">{done.length} of {total} actions completed · {percent}%</p>
      <div className="tabs">{stages.map((item,index)=><button key={item.days} type="button" aria-pressed={stage===index} onClick={()=>setStage(index)}>{item.days}</button>)}</div>
      <span className="eyebrow">{current.days} · {current.aim}</span>
      <h3>{current.title}</h3>
      <div className="checks">{current.actions.map((action,index)=>{const id=stage+"-"+index;const checked=done.includes(id);return <div className="check" key={id}><input id={"wealth-"+id} type="checkbox" checked={checked} onChange={event=>setDone(items=>event.target.checked?[...items,id]:items.filter(value=>value!==id))}/><label className={checked?"done":""} htmlFor={"wealth-"+id}>{action}</label></div>})}</div>
      <div className="outcome"><b>Stage outcome:</b> {current.result}</div>
      <div className="tabs"><button type="button" disabled={stage===0} onClick={()=>setStage(value=>value-1)}>Previous stage</button><button type="button" disabled={stage===stages.length-1} onClick={()=>setStage(value=>value+1)}>Next stage</button></div>
    </section>

    <section className="section">
      <h2>Your daily trading and journaling routine</h2>
      <p>Use this same routine whether you are trading a personal account, practising on demo, completing an evaluation or operating an approved funded account.</p>
      <div className="routine">{routine.map(([title,description])=><article key={title}><b>{title}</b><p>{description}</p></article>)}</div>
      <div className="callout"><b>Important:</b> One trade per day is a maximum, not a quota. If there is no valid setup, record the no-trade decision in your journal. A skipped trade that protects your capital is a successful application of discipline.</div>
    </section>

    <section className="section">
      <h2>Understand the capital pathways</h2>
      <p>You do not need to buy a prop-firm challenge to begin the 90-day process. Start with the Analyzer and your journal. If you have no challenge fee, you can keep practising with demo or a small personal account while building a separate fee reserve from genuinely available surplus.</p>
      <table><thead><tr><th>Route</th><th>When it may fit</th><th>What to verify</th></tr></thead><tbody>
        <tr><td>Personal account / demo</td><td>When you are building discipline or cannot afford a challenge.</td><td>Broker regulation, fees, leverage, instrument contract size, withdrawals and the amount you can afford to lose.</td></tr>
        <tr><td>Pay-after-passing evaluation (Nova route)</td><td>When you prefer to complete the evaluation before paying the activation fee.</td><td>Exact pass conditions, activation fee, deadline, eligibility and what happens if you do not pass.</td></tr>
        <tr><td>$99 two-phase challenge</td><td>When the advertised fee is affordable and you are ready for a two-phase evaluation.</td><td>Current price, phase targets, daily and maximum drawdown, minimum days, time limits and payout rules.</td></tr>
        <tr><td>Instant-access programme</td><td>When you already have an affordable fee and understand the account restrictions.</td><td>Daily/max drawdown, consistency, payout cycle, trading restrictions, account termination and refund terms.</td></tr>
      </tbody></table>
      <p className="muted">Use the current provider links published in your VaultTrades Referral Centre. Provider names, offers, fees and rules can change. This lesson deliberately does not hard-code a price or promise that any challenge is easy to pass.</p>
      <div className="linkrow"><a href="/member-portal?section=referral-centre">Open approved referral links ↗</a><a href="/member-portal">Return to the Partner Knowledge Base ↗</a></div>
    </section>

    <section className="section">
      <h2>Risk buffers: account size is not usable loss capacity</h2>
      <p>A $50,000 or $100,000 headline account does not mean that amount belongs to you or can be lost. Your practical trading room is limited by the firm's daily and maximum drawdown rules. Some firms use static limits; others use trailing limits or calculate them using equity and floating profit/loss.</p>
      <ol>
        <li>Write down the exact daily loss and maximum loss limits in the provider's contract.</li>
        <li>Find out whether the limit is based on balance, equity, closed trades or intraday floating loss.</li>
        <li>Calculate the remaining buffer before the session and after every trade.</li>
        <li>Keep a margin below the breach point. Stop before you reach the firm's hard limit.</li>
        <li>Use the VaultTrades Risk Management / Risk Analyzer calculation with the actual stop distance and instrument specifications.</li>
      </ol>
      <div className="warning"><b>Do not treat the firm's account as your own capital.</b> Prop-firm arrangements are contractual trading programmes and may use simulated accounts. They are not bank loans, personal cash, collateral or guaranteed funding. The provider can restrict or terminate access under its terms.</div>
    </section>

    <section className="section">
      <h2>Withdrawals, buffers and account continuity</h2>
      <p>Withdrawal rules are provider-specific. Some providers may pause trading during processing or apply a cooldown after a payout; others may use different rules. Never assume that all firms freeze accounts for the same period.</p>
      <ol>
        <li>Check the payout calendar, minimum amount, eligibility, verification, payment methods, fees and processing times.</li>
        <li>Keep a buffer inside the account so that a withdrawal does not leave you immediately exposed to a drawdown breach.</li>
        <li>Record the firm's share, your gross payout, transfer/conversion costs and the net amount actually received.</li>
        <li>Allocate money first to taxes and obligations, then reserves and household priorities. Reinvestment comes only after that.</li>
        <li>A second prop-firm account is optional. Consider one only if it is affordable, the rules are understood and you can manage both accounts without increasing trade frequency or risk.</li>
      </ol>
    </section>

    <section className="section">
      <h2>Build your own personal trading capital</h2>
      <p>As your process develops, you may decide to build a personal account with a reliable, properly regulated broker. Your personal account is not subject to a prop firm's evaluation drawdown contract, but you remain exposed to market risk and can lose your own money.</p>
      <table><tbody><tr><th>Illustrative personal balance</th><td>US$10,000</td></tr><tr><th>Illustrative 0.5% movement</th><td>US$50 before costs and tax</td></tr><tr><th>Same-size adverse movement</th><td>−US$50 before costs and tax</td></tr></tbody></table>
      <p>This example shows the arithmetic of 0.5% only. It is not a daily return target, a forecast or a recommendation to risk 0.5% per trade. A market gap, slippage, fees or multiple losses can produce a larger loss. Do not force trades to reach a dollar target.</p>
    </section>

    <section className="section">
      <h2>Build a referral community responsibly</h2>
      <ul>
        <li><b>Broker IB programmes:</b> confirm the written agreement, eligible activity, commission calculation, payment threshold and disclosure requirements.</li>
        <li><b>Prop-firm affiliate programmes:</b> verify the attribution window, refund reversals, eligible countries, payout conditions and promotional restrictions.</li>
        <li><b>VaultTrades referrals:</b> use the official links and current terms in your Referral Centre.</li>
        <li><b>Other tools:</b> recommend only products you understand and are authorised to promote. Clearly disclose when you may earn a commission.</li>
      </ul>
      <p>Commissions may vary, stop, be reversed or never become payable. Never encourage a person to trade more, deposit more or buy a challenge they cannot afford simply to earn a referral or IB commission. Keep referral income separate from trading payouts and reseller commissions.</p>
    </section>

    <section className="section">
      <h2>Your 90-day review</h2>
      <p>At Day 90, review the evidence—not just the profit figure.</p>
      <ul>
        <li>How many trading days did you review the market and journal?</li>
        <li>How often did you follow your risk rules?</li>
        <li>What were your win rate, average win, average loss, costs and maximum drawdown?</li>
        <li>Did you breach any personal or provider rule?</li>
        <li>What cash was actually received, after fees and the provider's share?</li>
        <li>How much did you retain, and what is your next realistic step?</li>
      </ul>
      <div className="warning">This is educational material, not investment, legal or tax advice. Trading is high risk. Prop-firm programmes have provider-specific contracts and may involve simulated trading. There is no guarantee of passing an evaluation, receiving a payout, earning a return or generating referral commissions. Never trade with money needed for essential expenses.</div>
    </section>
  </main>;
}
