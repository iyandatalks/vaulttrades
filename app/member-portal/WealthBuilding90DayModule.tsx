"use client";

import { useEffect, useMemo, useState } from "react";
type Plan = "nexus" | "nexus_plus" | "vortex" | null;
type Day = { title: string; instruction: string; journal: string };
type ProgressRow = { day: number; opened_at: string | null; journalled_at: string | null; xp_points: number };

const stages = [
  {
    "title": "Set your 90-day financial goal",
    "range": "Days 1–15",
    "level": "BEGINNER · GOAL SETTING",
    "aim": "Choose a realistic financial objective, calculate the numbers behind it and write a practical daily and weekly execution plan."
  },
  {
    "title": "Measure progress and improve your routine",
    "range": "Days 16–30",
    "level": "AMATEUR MILESTONE · PERFORMANCE REVIEW",
    "aim": "Execute the plan you set, keep an honest daily record and use evidence to identify what should improve."
  },
  {
    "title": "Review your capital and growth opportunities",
    "range": "Days 31–45",
    "level": "CAPITAL PLANNING · GROWTH REVIEW",
    "aim": "Understand what money is genuinely available, decide whether your current target and business approach remain appropriate, and consider growth only when affordable."
  },
  {
    "title": "Strengthen risk management and your financial safety net",
    "range": "Days 46–60",
    "level": "RISK MANAGEMENT · FINANCIAL RESILIENCE",
    "aim": "Apply the prescribed risk-management process, understand account limits and make sensible decisions about retaining money and protecting essential finances."
  },
  {
    "title": "Create a payout and income-buffer strategy",
    "range": "Days 61–75",
    "level": "PAYOUT PLANNING · INCOME CONTINUITY",
    "aim": "Understand when money is actually paid, distinguish personal-account withdrawals from prop-firm payouts, and calculate a practical buffer from money received."
  },
  {
    "title": "Evaluate your 90 days and plan the next cycle",
    "range": "Days 76–90",
    "level": "PRACTITIONER · ADVANCED OPERATOR",
    "aim": "Compile a complete evidence-based performance report, identify what needs improvement and use the results to set the next 90-day plan."
  }
];

const dailyTasks: Day[] = [
  {
    "title": "Choose what you want to achieve",
    "instruction": "Write down what you want to achieve over the next 90 days. State whether your goal is trading profit, business income, savings or a combination. Keep each type of income separate.",
    "journal": "Record your 90-day objective and identify which figures are goals rather than guaranteed income."
  },
  {
    "title": "Put a number on your goal",
    "instruction": "Choose one specific amount and currency. For example, R350,000 in 90 days. Do not choose a number only because it sounds impressive; consider your starting point and available resources.",
    "journal": "Record your target amount, currency and why you chose it."
  },
  {
    "title": "Check your starting position",
    "instruction": "Write down your current available trading capital, savings, business cash and essential monthly expenses. Do not count borrowed money, pending commissions or expected payouts as available cash.",
    "journal": "Record each starting figure separately and note where it came from."
  },
  {
    "title": "Separate income from account balance",
    "instruction": "Understand that an account balance, trading profit, a prop-firm account size and money paid into your bank account are different things. Only cleared money received is cash income.",
    "journal": "Write a short explanation of the difference and identify which measure your goal uses."
  },
  {
    "title": "Calculate the calendar-day average",
    "instruction": "Divide your 90-day target by 90 to understand the simple calendar-day average. For R350,000, that is about R3,888.89 per calendar day. This is arithmetic, not a daily trading quota or a forecast.",
    "journal": "Record the calculation and explain why it is not a guaranteed daily return."
  },
  {
    "title": "Calculate your active-day target",
    "instruction": "Count the actual days you expect to work on the goal. Divide the target by those days, then assess whether that amount is realistic. Do not force a trade on a day with no valid setup.",
    "journal": "Record your planned active days and the resulting average target."
  },
  {
    "title": "Break the target into weekly milestones",
    "instruction": "Divide the 90-day goal into weekly checkpoints. Use milestones to measure progress, not as pressure to increase risk or chase losses.",
    "journal": "Record your weekly milestone amounts and review dates."
  },
  {
    "title": "Check whether the goal is achievable",
    "instruction": "Compare the target with your starting capital, time available, past results and other income sources. If the numbers do not make sense, reduce or extend the target rather than taking excessive risk.",
    "journal": "Record the evidence supporting your target and any adjustment needed."
  },
  {
    "title": "Set a trading-time routine",
    "instruction": "Choose the days and times you can consistently review the market without interfering with work, family or essential responsibilities.",
    "journal": "Record your chosen days, time window and time zone."
  },
  {
    "title": "Set your personal money boundaries",
    "instruction": "Identify money that must not be used for trading: housing, food, transport, school fees, debt payments, medical costs and emergency needs. Never risk money you cannot afford to lose.",
    "journal": "List the funds that are unavailable for trading and confirm your boundary."
  },
  {
    "title": "Choose how you will measure progress",
    "instruction": "Decide which figures you will record: actual net trading result, business income received, expenses, savings, days followed and rule compliance. Keep these measures separate.",
    "journal": "Write your scorecard measures and where each figure will be recorded."
  },
  {
    "title": "Plan for days with no trade",
    "instruction": "A valid programme includes days when no setup qualifies. Decide in advance that you will record the review and stand aside rather than inventing a trade to meet a daily target.",
    "journal": "Record your no-trade rule and how you will count a no-trade day."
  },
  {
    "title": "Write your SMART goal",
    "instruction": "Make the goal specific, measurable, achievable, relevant to your circumstances and time-bound. Include the amount, deadline, starting point and the method you will use to review it.",
    "journal": "Write your complete SMART goal in one paragraph."
  },
  {
    "title": "Build your written execution plan",
    "instruction": "Bring together your target, weekly milestones, available time, money boundaries, measurement method and review dates into one simple plan.",
    "journal": "Save your 90-day execution plan and note anything still unresolved."
  },
  {
    "title": "Complete the Day 15 goal checkpoint",
    "instruction": "Read your plan from beginning to end. Check that the target is measurable, the numbers are calculated, the routine is practical and essential money is protected. Change unrealistic assumptions now.",
    "journal": "Record your final target, daily/weekly measures and the one commitment you will follow from Day 16."
  },
  {
    "title": "Begin your daily performance record",
    "instruction": "Start recording each day's activity against the plan. Separate trading results, business income, expenses and savings. Record zero or no activity honestly.",
    "journal": "Enter today's figures and mark any category with no activity as zero or not applicable."
  },
  {
    "title": "Record actual results, not expectations",
    "instruction": "Write down money actually realised and received. Do not record an open trade, projected commission or hoped-for payout as income.",
    "journal": "Record realised results and identify any amounts that are still pending."
  },
  {
    "title": "Compare results with your target",
    "instruction": "Compare your cumulative actual result with the milestone you set. Note whether you are ahead, on track or behind without changing risk to catch up.",
    "journal": "Record target to date, actual result and the difference."
  },
  {
    "title": "Review your Monday performance",
    "instruction": "Look at your records for Monday. Assess whether your planned routine was followed and whether the day was productive for your chosen activity.",
    "journal": "Record Monday's activity, outcome and one observation."
  },
  {
    "title": "Review your Tuesday performance",
    "instruction": "Look at Tuesday's records using the same measures. Compare like with like; do not judge a day from one unusually good or bad result.",
    "journal": "Record Tuesday's activity, outcome and one observation."
  },
  {
    "title": "Review your Wednesday performance",
    "instruction": "Review Wednesday's consistency, decision quality and actual results. Identify whether time pressure or other commitments affected your routine.",
    "journal": "Record Wednesday's activity, outcome and one observation."
  },
  {
    "title": "Review your Thursday performance",
    "instruction": "Review Thursday using your daily scorecard. Note whether the routine and market conditions suited your plan.",
    "journal": "Record Thursday's activity, outcome and one observation."
  },
  {
    "title": "Review your Friday performance",
    "instruction": "Review Friday and compare the five weekdays. A small sample is only an early indication; do not treat it as proof of a pattern.",
    "journal": "Record Friday's activity, outcome and one observation."
  },
  {
    "title": "Identify your strongest days",
    "instruction": "Compare the weekdays using several weeks of records where possible. Consider consistency and rule-following as well as money earned.",
    "journal": "List the strongest days and the evidence supporting that view."
  },
  {
    "title": "Identify your weakest days",
    "instruction": "Look for days where you repeatedly miss your routine, make rushed decisions or record weaker outcomes. Avoid conclusions based on one isolated day.",
    "journal": "List weaker days and the likely reasons, separating facts from guesses."
  },
  {
    "title": "Review your time commitment",
    "instruction": "Check whether the hours you allocated are realistic and whether you can maintain them alongside your responsibilities.",
    "journal": "Record planned versus actual time and any schedule adjustment."
  },
  {
    "title": "Review your decision discipline",
    "instruction": "Review whether you followed your written rules, avoided forced trades and recorded no-trade days. A profitable result does not make a rule violation acceptable.",
    "journal": "Count rule-followed days and deviations; describe one correction."
  },
  {
    "title": "Make one evidence-based adjustment",
    "instruction": "Choose one improvement supported by your records, such as changing a review time, reducing distractions or improving record keeping. Do not change everything at once.",
    "journal": "Record the change, why the evidence supports it and when you will review it."
  },
  {
    "title": "Prepare your 15-day progress summary",
    "instruction": "Summarise the period: target, actual realised result, days active, routine followed, expenses and any changes. Keep trading and business figures separate.",
    "journal": "Record your 15-day totals and the main lesson."
  },
  {
    "title": "Complete the Day 30 checkpoint",
    "instruction": "Decide whether the original target remains realistic. Keep it, revise it or extend the timeline based on evidence—not pressure. Carry the improved routine into the next stage.",
    "journal": "Record your decision, revised milestones if any and the next improvement to test."
  },
  {
    "title": "Understand what capital means",
    "instruction": "Trading capital is money allocated to trading and exposed to loss. It is not the same as household savings, emergency money or business revenue.",
    "journal": "Write down which of your funds are trading capital and which are not."
  },
  {
    "title": "List your essential expenses",
    "instruction": "List the regular costs that must be paid before you consider saving or trading with surplus money.",
    "journal": "Record your essential monthly expenses and their due dates."
  },
  {
    "title": "Calculate genuine surplus",
    "instruction": "Subtract essential expenses and required obligations from money actually received. Only a genuine remaining surplus can be considered for optional saving or investment.",
    "journal": "Record the calculation and the amount, if any, that is genuinely available."
  },
  {
    "title": "Separate your money categories",
    "instruction": "Keep household money, business operating money, trading capital and optional savings clearly distinguished in your records. Do not move money between them without recording it.",
    "journal": "Record the accounts or categories you use and their purpose."
  },
  {
    "title": "Review your first 30 days of results",
    "instruction": "Use your actual records to see what has been earned, spent, saved or lost. Do not use projections to fill gaps.",
    "journal": "Record the first 30-day totals and any missing information."
  },
  {
    "title": "Check your current trading capital",
    "instruction": "Compare your current account value with your starting value and deposits or withdrawals. Identify realised and unrealised results separately.",
    "journal": "Record starting capital, additions, withdrawals and current value."
  },
  {
    "title": "Review your current VaultTrades plan",
    "instruction": "Check which VaultTrades digital products and reseller rights are included in your current plan. Consider whether you are using the rights and tools you already have effectively.",
    "journal": "Record your current plan, included products and how you are using them."
  },
  {
    "title": "Consider additional business income",
    "instruction": "If you want another income stream, identify a real activity you can undertake, such as promoting an eligible digital product or following an approved referral arrangement. Sales and commissions are not guaranteed.",
    "journal": "Record the activity you may pursue, the work required and any costs."
  },
  {
    "title": "Evaluate whether a plan upgrade makes sense",
    "instruction": "Compare the additional products and resale rights of a higher plan with its actual price and your business objectives. Upgrade only if affordable from genuine surplus and supported by a realistic business plan.",
    "journal": "Record the benefits, cost, affordability and your decision to stay or upgrade."
  },
  {
    "title": "Check your customer and sales activity",
    "instruction": "If you are promoting products, record genuine enquiries, completed sales, refunds and cleared payments. Do not count interest or leads as revenue.",
    "journal": "Record actual customer activity and cleared revenue, if any."
  },
  {
    "title": "Review your time and business capacity",
    "instruction": "Consider how much time you can realistically spend on trading and business activity without neglecting existing responsibilities.",
    "journal": "Record available hours and the activity that deserves priority."
  },
  {
    "title": "Decide whether your target needs changing",
    "instruction": "Use your first 30–45 days of evidence to decide whether your original target, weekly milestones or timeline should change.",
    "journal": "Record the original and revised target, with the reason for any change."
  },
  {
    "title": "Make a simple capital allocation plan",
    "instruction": "Decide what stays in trading capital, what must remain for essential expenses and whether any genuine surplus can be saved. Do not treat a prop-firm headline account size as your own money.",
    "journal": "Record the amount and purpose of each allocation."
  },
  {
    "title": "Write your growth decision",
    "instruction": "Choose whether to focus on consistent execution, build a separate savings reserve, develop eligible product sales or maintain the current approach. You do not need to add a new activity.",
    "journal": "Record your chosen focus and why it fits your current position."
  },
  {
    "title": "Complete the Day 45 checkpoint",
    "instruction": "Check that your capital categories are clear, your target is evidence-based and any growth decision is affordable. Do not proceed with a fee or upgrade you cannot afford to lose.",
    "journal": "Record your capital position, growth decision and next review date."
  },
  {
    "title": "Know your account balance and equity",
    "instruction": "Balance is the account figure after closed results; equity also reflects open positions. Understand which figure your broker or provider uses for its limits.",
    "journal": "Record your balance, equity and the platform where you checked them."
  },
  {
    "title": "Understand risk on one trade",
    "instruction": "Before an entry, know the maximum amount that could be lost if the stop loss is reached. Risk is determined by position size, stop distance and the instrument's contract details.",
    "journal": "Record one example of potential loss using a demo or historical setup."
  },
  {
    "title": "Use the prescribed risk-management method",
    "instruction": "Use the VaultTrades Risk Management resource and the correct position-size calculation for your account, instrument and stop distance. Do not invent a new risk percentage to meet a target.",
    "journal": "Record the calculation inputs and the maximum permitted amount."
  },
  {
    "title": "Understand what the stop loss does",
    "instruction": "A stop loss defines where a trade should close if price moves against the position. It does not guarantee the exact exit price in fast or illiquid conditions.",
    "journal": "Explain in your own words what a stop loss can and cannot guarantee."
  },
  {
    "title": "Understand consecutive losses",
    "instruction": "Several losses can reduce account equity quickly. Calculate how a sequence of losses at your planned risk would affect your account.",
    "journal": "Record a simple three-loss example and the remaining account value."
  },
  {
    "title": "Know your provider's daily loss rule",
    "instruction": "If you use a prop-firm account, read the provider's official daily loss formula, reset time and treatment of floating losses and fees. Rules differ by provider.",
    "journal": "Record the exact rule and link or document where it appears."
  },
  {
    "title": "Know your provider's maximum drawdown",
    "instruction": "Find out whether the maximum loss is static, balance-based, equity-based or trailing. Never assume the advertised account size is your risk allowance.",
    "journal": "Record the calculation method and breach threshold."
  },
  {
    "title": "Keep a margin below account limits",
    "instruction": "Follow the Risk Management resource and leave room below any provider breach threshold. Your own risk process should be more conservative than the maximum permitted loss.",
    "journal": "Record the applicable threshold and how your process stays within it."
  },
  {
    "title": "Do not chase losses",
    "instruction": "If a trade loses, do not increase position size or take another trade to recover it. Follow the one-valid-trade daily rule and your prescribed risk limits.",
    "journal": "Record whether you followed the rule and how you responded to any loss."
  },
  {
    "title": "Understand execution differences",
    "instruction": "Spreads, slippage and commissions can affect actual results. You cannot set these market or broker conditions yourself; account for costs where possible and use the prescribed risk calculation.",
    "journal": "Record the costs or execution differences observed, if any."
  },
  {
    "title": "Decide how to protect essential money",
    "instruction": "Essential expenses and emergency funds must remain separate from trading. Do not transfer household money into an account to recover losses or meet a target.",
    "journal": "Confirm where essential funds are kept and that they are not being risked."
  },
  {
    "title": "Review whether to retain or withdraw realised profit",
    "instruction": "Consider your actual cash needs, trading capital and risk exposure. A withdrawal reduces money exposed to the market; leaving money in an account does not make it protected savings.",
    "journal": "Record the options considered and the reason for your decision."
  },
  {
    "title": "Consider a future capital-access fee carefully",
    "instruction": "If you are considering a prop-firm evaluation, calculate the full fee and related costs. Use only affordable surplus; passing and payouts are not guaranteed.",
    "journal": "Record the total cost, source of funds and whether you can afford to lose it."
  },
  {
    "title": "Write your personal risk checklist",
    "instruction": "Create a short checklist covering account value, position risk, stop loss, provider rules, daily stopping conditions and the decision to stand aside.",
    "journal": "Save the checklist and confirm it is available before each trading session."
  },
  {
    "title": "Complete the Day 60 checkpoint",
    "instruction": "Review whether you followed the risk process, protected essential funds and avoided chasing losses. Correct any weakness before continuing.",
    "journal": "Record your risk-management review and one action to strengthen it."
  },
  {
    "title": "Understand what a buffer is",
    "instruction": "A payout buffer is money from a payout that you deliberately retain for future needs instead of spending or withdrawing all of it immediately. It is not profit that is still inside an open trade.",
    "journal": "Write a simple definition of a buffer and where the money must be held."
  },
  {
    "title": "Separate personal accounts from prop-firm payouts",
    "instruction": "A personal trading account holds your own capital and remains exposed to market losses. A prop-firm payout is paid under a provider agreement and its eligibility and timing rules.",
    "journal": "Record which account type you use and how withdrawals or payouts work."
  },
  {
    "title": "Review your personal-account withdrawal routine",
    "instruction": "If you trade a personal account, decide how often to withdraw realised profits based on actual needs and the capital you intend to keep at risk. Do not assume profits are safe while left in the account.",
    "journal": "Record your intended review and withdrawal frequency and why."
  },
  {
    "title": "Read the prop-firm payout conditions",
    "instruction": "Check the provider's official payout schedule, minimum amount, profit split, consistency rules, verification steps and reasons a payout can be delayed or refused.",
    "journal": "Record the conditions and the official source."
  },
  {
    "title": "Choose what your buffer should cover",
    "instruction": "List the essential expenses you want the buffer to support, such as food, transport or utilities. Do not base it on luxury spending or projected trading profits.",
    "journal": "Record the monthly essential amount you want the buffer to cover."
  },
  {
    "title": "Set a realistic buffer target",
    "instruction": "Multiply the essential monthly amount by the number of months you want to cover. Start with a target you can build gradually from money actually received.",
    "journal": "Record your monthly amount, chosen months and total buffer target."
  },
  {
    "title": "Practise allocating a hypothetical payout",
    "instruction": "For example, if a qualifying payout of $1,200 is actually received, you might allocate $200 to immediate needs and retain $1,000 as a buffer. This is an illustration, not a promised payout or prescribed split.",
    "journal": "Record your own illustrative allocation and explain why it suits your needs."
  },
  {
    "title": "Prioritise obligations before saving",
    "instruction": "Before retaining money, account for taxes where applicable, business obligations, debt payments and essential household needs. Do not assume the full gross payout is available to spend.",
    "journal": "Record the obligations that must be met before allocating a buffer."
  },
  {
    "title": "Choose where the buffer will be kept",
    "instruction": "Use an appropriately accessible savings or bank account and keep the buffer separate from active trading capital. Consider account fees, access and applicable protections.",
    "journal": "Record the account or savings category you would use; do not share account numbers."
  },
  {
    "title": "Set a withdrawal decision rule",
    "instruction": "Write a simple rule for how much of a payout can be used now and how much should be retained, based on actual receipts and your essential budget.",
    "journal": "Record your allocation rule in plain language."
  },
  {
    "title": "Understand that a buffer is not guaranteed income",
    "instruction": "A buffer can help cover expenses for a period, but it can run down. Future payouts, trading profits and continued prop-firm access are not guaranteed.",
    "journal": "Record what could reduce your buffer and how you would respond."
  },
  {
    "title": "Calculate how long your buffer could last",
    "instruction": "Divide the buffer balance by the essential monthly amount it is intended to cover. This gives an estimate, assuming no additional withdrawals or deposits.",
    "journal": "Record the balance, monthly amount and estimated months covered."
  },
  {
    "title": "Review your business income buffer separately",
    "instruction": "If you receive reseller, referral or affiliate income, separate cleared business revenue from trading payouts. Account for refunds, fees, tax and operating costs before retaining surplus.",
    "journal": "Record business receipts, costs and any amount genuinely available to save."
  },
  {
    "title": "Write your payout and buffer plan",
    "instruction": "Set out the conditions for receiving money, the order in which obligations are paid, the allocation to immediate needs and the amount retained.",
    "journal": "Save your written payout and buffer plan."
  },
  {
    "title": "Complete the Day 75 checkpoint",
    "instruction": "Check that your plan distinguishes personal withdrawals from prop-firm payouts and only allocates money after it is received. Adjust the buffer target to your actual circumstances.",
    "journal": "Record your buffer target, current saved amount and next review date."
  },
  {
    "title": "Gather your complete 90-day records",
    "instruction": "Collect your daily journal, trading statements, business income records, expenses, deposits, withdrawals and savings records for the full period.",
    "journal": "List the records you have and identify any missing statements."
  },
  {
    "title": "Count your active and review days",
    "instruction": "Count the days you followed your routine, reviewed the market, traded and stood aside. These are different measures and should not be combined.",
    "journal": "Record each count separately."
  },
  {
    "title": "Calculate your realised trading result",
    "instruction": "Use closed trades and actual deposits, withdrawals and costs to calculate the trading result for the period. Keep open positions separate and do not count deposits as profit.",
    "journal": "Record the calculation and the statement or journal used."
  },
  {
    "title": "Calculate your trading win rate",
    "instruction": "Count completed winning and losing trades. Divide winning trades by all completed trades and multiply by 100. Win rate alone does not prove profitability.",
    "journal": "Record wins, losses, total trades and win rate."
  },
  {
    "title": "Review average win and average loss",
    "instruction": "Calculate the average net result of winning trades and losing trades after known costs. Compare the figures without excluding inconvenient outcomes.",
    "journal": "Record average win, average loss and the sample size."
  },
  {
    "title": "Measure your largest drawdown",
    "instruction": "Find the largest decline from a previous account peak to a later low in your recorded balance or equity. State which measure you used.",
    "journal": "Record the amount, percentage and period of the largest drawdown."
  },
  {
    "title": "Calculate your rule-following rate",
    "instruction": "Count the days or trades where you followed your written process and compare them with the total recorded. Explain any missing entries.",
    "journal": "Record compliant entries, total entries and the resulting percentage."
  },
  {
    "title": "Review your weekday performance",
    "instruction": "Compare Monday to Friday using enough observations to avoid overreacting to one week. Include activity, net results and process consistency.",
    "journal": "Record the strongest and weakest weekday observations and the number of samples."
  },
  {
    "title": "Review your business income separately",
    "instruction": "Total cleared reseller, digital-product, referral and affiliate income separately. Subtract refunds, payment fees and operating costs to understand net business cash.",
    "journal": "Record each income category and the net amount after costs."
  },
  {
    "title": "Review savings and payout buffers",
    "instruction": "Record the amount actually saved, the current buffer balance and any withdrawals made from it. Do not include money still in a trading account as a cash buffer.",
    "journal": "Record opening balance, additions, withdrawals and closing balance."
  },
  {
    "title": "Compare your result with your original goal",
    "instruction": "Compare the original 90-day target with actual realised results. Calculate the gap or excess and explain the main reasons without hiding losses or expenses.",
    "journal": "Record original target, actual result and variance."
  },
  {
    "title": "Identify your three strongest practices",
    "instruction": "Use your records to identify the habits or decisions that most consistently supported your process.",
    "journal": "List three strengths and the evidence for each."
  },
  {
    "title": "Identify your three improvement areas",
    "instruction": "Identify repeated weaknesses such as inconsistent review times, poor record keeping, risk breaches or unrealistic targets. Choose improvements you can control.",
    "journal": "List three improvement areas and one practical correction for each."
  },
  {
    "title": "Build your next 90-day SMART goal",
    "instruction": "Use actual performance, current capital, essential expenses and available time to set a new specific, measurable, achievable, relevant and time-bound goal.",
    "journal": "Write the next goal, its weekly milestones and the measures you will track."
  },
  {
    "title": "Complete your Day 90 review",
    "instruction": "Summarise what happened, what you learned, what remains affordable and what you will change. Your next plan must be based on evidence, not an assumed promise of income.",
    "journal": "Save your 90-day report and the first action for the next cycle."
  }
];

const vortexPlaybooks = [
  {title:"1. The wealth-building model starts with an asset",body:"Your Vortex plan gives you access to the available Analyzer strategies, the Trade Journal and Risk Management tools, together with the digital products and reseller rights included in that plan. Identify exactly which products you own or are licensed to use and resell. A digital product is an asset you can use, demonstrate and—where your rights allow—sell. It is not automatically cash, bank collateral or a guaranteed source of income. Its business value comes from solving a real customer problem and generating legitimate sales."},
  {title:"2. How the bank-and-collateral example works",body:"A bank obtains funding and liquidity through deposits, wholesale funding and other financial arrangements. It assesses a borrower's income, affordability, credit risk and security. If a borrower offers a house valued at R1.3 million as collateral, the bank may consider a loan subject to its valuation, loan-to-value limits, legal checks and repayment assessment. The house is security; it does not remove the borrower's repayment obligation. If the borrower defaults, the bank may enforce its security under the law."},
  {title:"3. Apply the analogy accurately to your digital product",body:"Your VaultTrades digital product is not automatically accepted by a bank as collateral. Do not tell a lender that a membership or software licence is worth a guaranteed cash amount. The practical leverage is different: use the product to create a legitimate business, demonstrate its value, make qualifying sales and build documented cash flow. That cash flow can help you save for a broker deposit or an affordable prop-firm evaluation fee. A lender may consider a business and its verified revenue only if it has a lending product that accepts that type of security or income. Never pledge your home or essential assets to fund a trading challenge."},
  {title:"4. How proprietary trading capital is accessed",body:"A proprietary trading provider may offer an evaluation or account-access agreement. You pay an evaluation fee, meet specified trading and risk rules, and may qualify for contractual access if you pass. Some accounts are simulated; the advertised account size is not money deposited into your bank account and is not a personal loan. The provider can restrict or terminate access under its agreement. Your digital product does not become collateral for that account unless a provider explicitly offers and documents such an arrangement. In the normal model, product sales create business cash that may pay an affordable fee; the provider's rules determine access."},
  {title:"5. The four income channels",body:"Master Reseller income comes from completed sales of the plan or product for which you personally hold resale rights. Your 100% reseller commission applies only to the plan you own. If you promote a plan you do not own, use the VaultTrades payment link and follow the published referral arrangement; do not claim 100% commission on a plan you do not own. Digital-product income comes from eligible products you are authorised to sell. Referral income comes from qualifying referrals under written terms. Affiliation income comes from third-party affiliate arrangements. Keep each channel separate, disclose commercial relationships and record cleared payments after refunds and costs."},
  {title:"6. Introducing-broker income",body:"An introducing broker (IB) relationship is a commercial arrangement with a broker. The broker sets the qualifying activity and commission formula. Before joining, obtain the written agreement, check licensing and jurisdiction rules, confirm what client activity generates commission, whether commissions reverse after refunds or chargebacks, when payment occurs and what disclosures are required. Never tell customers to trade more or take unnecessary risk to increase your commission. A referral is not a guaranteed income stream."},
  {title:"7. Affiliation and referral income",body:"An affiliate programme pays only when the programme's qualifying action and attribution rules are met. Check the commission rate, cookie or attribution period, excluded countries, payment threshold, refund reversals and advertising restrictions. Disclose that you may earn a commission. Recommend only products relevant to the customer. Do not present a commission estimate as money already earned."},
  {title:"8. Convert product revenue into a capital reserve",body:"For every completed sale, record the gross payment, payment processing cost, refund exposure, operating expenses and actual net cash. First meet business obligations and applicable tax requirements. Retain a cash buffer. Only transfer an affordable surplus into a separate capital reserve. Decide in advance how much can be used for a broker account or evaluation fee. If the reserve is insufficient, wait. Do not borrow or use household essentials."},
  {title:"9. Your Vortex weekly money dashboard",body:"Once a week, record five separate figures: completed Master Reseller sales, eligible digital-product sales, cleared referral commissions, cleared IB commissions and cleared affiliate commissions. Then record payment costs, refunds, business expenses and net cash. Keep trading P&L separate from business income. Do not combine a simulated account balance, pending commission or projected payout with cash received."},
  {title:"10. The Vortex member's operating rule",body:"Use the Analyzer consistently, follow the 90-day daily programme, protect capital and build business revenue honestly. Use the digital product as a business asset that can support customer value and cash generation—not as a promise of funding. Use capital-access programmes only when their terms are understood and the costs are affordable to lose. Progress comes from consistency, discipline and focus; income is variable and never guaranteed."}
];

const vortexActions = [
  ["List the products and reseller rights included in your plan.","Identify one customer problem the product can help address.","Record the costs and the terms attached to your rights."],
  ["Write down the example property's value and the proposed loan amount.","Identify the lender's valuation, affordability and security checks.","Explain why collateral does not remove repayment obligations."],
  ["Choose one product and describe its customer value accurately.","Track enquiries, completed sales, refunds and cleared cash.","Keep business revenue separate from personal and trading funds."],
  ["Read the provider's official evaluation and account rules.","Record the fee, loss limits, payout terms and termination conditions.","Proceed only if the fee is affordable to lose."],
  ["Create separate records for reseller, digital-product, referral and affiliation income.","Record only completed qualifying sales and cleared commissions.","Subtract refunds, fees and operating costs before calculating net cash."],
  ["Obtain the broker's written introducing-broker agreement.","Confirm qualifying activity, commission reversals and payment dates.","Check regulatory requirements and required customer disclosures."],
  ["Read the affiliate programme's attribution and payment terms.","Record qualifying actions and actual cleared commissions.","Disclose your commercial relationship when promoting the offer."],
  ["Record gross sales, fees, refunds, expenses and net cash.","Meet business obligations and retain a cash buffer.","Transfer only an affordable surplus into a separate reserve."],
  ["Update each of the five income-channel totals weekly.","Record costs, refunds and net cash separately.","Compare the current week with the previous week using actual receipts."],
  ["Follow the daily execution programme and use the Analyzer responsibly.","Review risk, business records and affordability each week.","Do not treat projected income or capital access as guaranteed."]
];

export default function WealthBuilding90DayModule({ plan }: { plan: Plan }) {
  const [selectedDay,setSelectedDay]=useState(1);
  const [progress,setProgress]=useState<Record<number,ProgressRow>>({});
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const [speaking,setSpeaking]=useState(false);
  const [activeStage,setActiveStage]=useState(0);
  const [playbookOpen,setPlaybookOpen]=useState(0);
  const day=dailyTasks[selectedDay-1];
  useEffect(()=>{
    let cancelled=false;
    fetch("/api/member-portal/wealth-90-day-progress",{cache:"no-store"}).then(async response=>{
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Progress could not be loaded.");
      if(!cancelled){const next:Record<number,ProgressRow>={};for(const row of data.progress??[])next[row.day]=row;setProgress(next);if(!next[1]?.opened_at){const opened=await fetch("/api/member-portal/wealth-90-day-progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({day:1,action:"open"})});const saved=await opened.json().catch(()=>({}));if(opened.ok&&saved.progress)setProgress(current=>({...current,[1]:saved.progress}));}}
    }).catch(error=>{if(!cancelled)setMessage(error instanceof Error?error.message:"Progress could not be loaded.");}).finally(()=>{if(!cancelled)setLoading(false);});
    return ()=>{cancelled=true;if("speechSynthesis" in window)window.speechSynthesis.cancel();};
  },[]);
  const openedCount=Object.values(progress).filter(row=>!!row.opened_at).length;
  const journalledCount=Object.values(progress).filter(row=>!!row.journalled_at).length;
  const xp=Object.values(progress).reduce((sum,row)=>sum+(row.opened_at?5:0)+(row.journalled_at?5:0),0);
  const completion=Math.round(openedCount/90*100);
  const journalPercent=Math.round(journalledCount/90*100);
  const rank=openedCount>=90?"ADVANCED OPERATOR":openedCount>=60?"PRACTITIONER":openedCount>=30?"AMATEUR":"BEGINNER";
  const stage=stages[Math.floor((selectedDay-1)/15)];
  async function updateProgress(action:"open"|"journalled",dayNumber:number,value=true){
    setSaving(true);setMessage("");
    try{
      const response=await fetch("/api/member-portal/wealth-90-day-progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({day:dayNumber,action,value})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Progress could not be saved.");
      setProgress(current=>({...current,[dayNumber]:data.progress}));
      setMessage(action==="open"?"Day opened and added to your progress.":value?"Journal confirmation saved.":"Journal confirmation updated.");
    }catch(error){setMessage(error instanceof Error?error.message:"Progress could not be saved.");}
    finally{setSaving(false);}
  }
  function openDay(n:number){setSelectedDay(n);setActiveStage(Math.floor((n-1)/15));if(!progress[n]?.opened_at)void updateProgress("open",n);}
  async function narrate(text:string){
    if(!("speechSynthesis" in window)){setMessage("Narration is not supported in this browser.");return;}
    const synthesis=window.speechSynthesis;
    if(speaking){synthesis.cancel();setSpeaking(false);return;}
    synthesis.cancel();setSpeaking(true);setMessage("");
    let voices=synthesis.getVoices();
    if(!voices.length){
      await new Promise<void>(resolve=>{
        let finished=false;
        const done=()=>{if(finished)return;finished=true;synthesis.removeEventListener("voiceschanged",done);resolve();};
        synthesis.addEventListener("voiceschanged",done,{once:true});
        window.setTimeout(done,1200);
      });
      voices=synthesis.getVoices();
    }
    const voice=voices.find(item=>item.name.toLowerCase().includes("google uk english female")&&item.lang.toLowerCase().startsWith("en-gb"))
      ??voices.find(item=>item.lang.toLowerCase().startsWith("en-gb"));
    const utterance=new SpeechSynthesisUtterance(text);utterance.lang="en-GB";utterance.rate=.94;
    if(voice)utterance.voice=voice;
    utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>{setSpeaking(false);setMessage("Narration could not start. Check your browser's available voices.");};
    synthesis.speak(utterance);
  }
  const narration=useMemo(()=>`Day ${selectedDay}. ${day.title}. ${day.instruction} Your journal instruction is: ${day.journal}`,[selectedDay,day]);
  return <main className="wealth90">
    <style jsx>{`
      .wealth90{color:#e8edf5}.hero{padding:clamp(22px,4vw,34px);border:1px solid #39485c;border-radius:16px;background:linear-gradient(135deg,#17283d,#101827)}.eyebrow{font-size:10px;letter-spacing:.15em;font-weight:900;color:#e5c477;text-transform:uppercase}.hero h1{font-size:clamp(28px,4vw,42px);line-height:1.1;color:white;margin:12px 0}.wealth90 p{line-height:1.75}.lead{color:#bfccdc;max-width:900px;font-size:14px}.panel{margin-top:16px;padding:18px;border:1px solid #364459;border-radius:13px;background:#151f30}.panel h2{font-size:20px;color:#fff;margin:0 0 10px}.panel h3{color:#f0d38c}.muted{font-size:12px;color:#aebbd0}.callout{margin-top:14px;padding:14px;border-left:3px solid #e5c477;background:#253248;color:#f4e7c4;line-height:1.75}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:14px 0}.stat{padding:13px;border:1px solid #364459;border-radius:10px;background:#172438}.stat b{display:block;color:#e5c477;font-size:22px}.stat span{font-size:10px;color:#aebbd0}.days{display:grid;grid-template-columns:repeat(15,minmax(0,1fr));gap:5px;margin:12px 0}.days button{padding:8px 2px;border:1px solid #46546a;border-radius:7px;background:#202d41;color:#dce5f0;font-size:10px;cursor:pointer}.days button.active{border-color:#e5c477;background:#3a3425;color:#ffe7a4}.days button.opened{box-shadow:inset 0 -3px #d8b65e}.days button.journalled{background:#234238;border-color:#5b9a7b}.stageTabs{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}.stageTabs button,.action{padding:9px 12px;border:1px solid #59677a;border-radius:8px;background:#202d41;color:#f1d58b;font-size:12px;font-weight:800;cursor:pointer}.stageTabs button.active{border-color:#e5c477;background:#3a3425}.instruction{padding:18px;border:1px solid #46546a;border-radius:11px;background:#1b293c}.instruction h3{margin:6px 0 10px;font-size:20px}.instruction p{font-size:14px;color:#d7e0ed}.actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}.checkline{display:flex;gap:10px;align-items:flex-start;padding:13px;margin-top:12px;border:1px solid #405067;border-radius:9px;background:#19273a;font-size:13px;line-height:1.65}.checkline input{margin-top:4px;accent-color:#e5c477}.playbook{padding:14px;margin-top:9px;border:1px solid #3d4c61;border-radius:9px;background:#1b293c}.playbook summary{cursor:pointer;color:#f0d38c;font-weight:800}.playbook p{font-size:13px;color:#d0dae7}.warning{padding:14px;border:1px solid #80603b;border-radius:9px;background:#352a1e;color:#f4dfbd;font-size:12px;line-height:1.75}.wealth90 a{color:#f0d38c}@media(max-width:700px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.days{grid-template-columns:repeat(5,minmax(0,1fr))}.panel{padding:14px}}
    `}</style>
    <header className="hero"><span className="eyebrow">PARTNER KNOWLEDGE BASE · 90-DAY EXECUTION PROGRAMME</span><h1>Wealth Building & Capital Leverage</h1><p className="lead">This is your 90-day wealth-building and execution programme. Set a measurable goal, follow your written plan, record actual results and review your progress. Your progress is personal and saved to your member profile.</p><div className="callout"><b>Your daily rule:</b> Follow the objective for the day, record what you actually did and keep trading, business income, expenses and savings separate. If you trade, follow the prescribed Risk Management process; never force a trade to meet a financial target. Opening a day records that you have opened the instruction. You must separately confirm that you completed the action and journalled it.</div></header>
    {plan==="vortex"?<section className="panel"><span className="eyebrow">VORTEX MEMBERS · ADDITIONAL WEALTH-BUILDING PLAYBOOK</span><h2>The Vortex wealth-building model</h2><p>These additional playbooks explain how your digital product, reseller rights, business revenue and external capital-access arrangements can work together. They are separate from the 90-day daily programme, which is available to all three plans.</p>{vortexPlaybooks.map((item,index)=><details className="playbook" key={item.title} open={playbookOpen===index} onToggle={event=>{if(event.currentTarget.open)setPlaybookOpen(index);}}><summary>{item.title}</summary><p>{item.body}</p><b className="muted">Do these actions:</b><ol>{vortexActions[index].map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol><button className="action" onClick={()=>narrate(item.title+". "+item.body+". "+vortexActions[index].join(". "))}>{speaking?"Stop narration":"▶ Listen to this playbook"}</button></details>)}<div className="warning"><b>Important distinction:</b> A digital product is not automatically bank collateral and a prop-firm account is not a personal cash loan. The practical model is to use a legitimate product business to create documented revenue, retain an affordable surplus and decide whether that surplus can cover a capital-access fee. No income, loan, evaluation pass or payout is guaranteed.</div></section>:<section className="panel"><span className="eyebrow">ADDITIONAL VORTEX PLAYBOOKS</span><h2>Vortex-only wealth and revenue playbooks</h2><p>The additional playbooks on Master Reseller revenue, introducing-broker arrangements, third-party affiliation and capital-access models are reserved for Vortex members. Your 90-day execution programme remains available to you under your current plan.</p></section>}
    

    <div className="stats"><div className="stat"><b>{completion}%</b><span>Days followed · {openedCount}/90</span></div><div className="stat"><b>{journalPercent}%</b><span>Journal confirmations · {journalledCount}/90</span></div><div className="stat"><b>{xp} XP</b><span>5 XP per day opened + 5 XP journalled</span></div><div className="stat"><b>{rank}</b><span>Your personal progress level</span></div></div>
    <section className="panel"><h2>Your 90-day calendar</h2>{loading&&<p className="muted">Loading your saved 90-day progress…</p>}<p className="muted">Choose a day and its instruction is automatically recorded as followed. A gold underline means followed; green means journal confirmation saved.</p>
      <div className="stageTabs">{stages.map((item,index)=><button disabled={loading||saving} className={activeStage===index?"active":""} key={item.range} onClick={()=>{setActiveStage(index);openDay(index*15+1);}}>{item.range}</button>)}</div>
      <div className="days">{Array.from({length:15},(_,i)=>activeStage*15+i+1).map(n=><button disabled={loading||saving} key={n} className={(selectedDay===n?"active ":"")+(progress[n]?.opened_at?"opened ":"")+(progress[n]?.journalled_at?"journalled":"")} onClick={()=>openDay(n)} aria-label={`Open day ${n}`}>{n}</button>)}</div>
      <div className="instruction"><span className="eyebrow">DAY {selectedDay} OF 90 · {stage.level}</span><h3>{day.title}</h3><p>{day.instruction}</p><div className="callout"><b>Your journal instruction:</b> {day.journal}</div>
        <div className="actions"><button className="action" onClick={()=>narrate(narration)}>{speaking?"Stop narration":"▶ Play today's instructions"}</button><button className="action" disabled={saving} onClick={()=>updateProgress("open",selectedDay)}>Mark day opened</button></div>
        <label className="checkline"><input type="checkbox" checked={!!progress[selectedDay]?.journalled_at} disabled={saving||!progress[selectedDay]?.opened_at} onChange={event=>updateProgress("journalled",selectedDay,event.target.checked)}/><span><b>I completed today's instruction and journalled my decision.</b><br/><span className="muted">Tick this only after completing the action and entering the record in your own trading journal. This adds 5 XP.</span></span></label>
        {message&&<p className="muted" role="status">{message}</p>}
      </div><div className="callout"><b>{stage.range} · {stage.title}</b><br/>{stage.aim}</div>
    </section>
    <section className="panel"><h2>How your progress and XP work</h2><p>Each day you open for the first time earns 5 XP and counts towards your 90-day progress as a followed instruction. After you complete the instruction and journal, tick the confirmation to earn another 5 XP. Reopening a day does not award duplicate points. Your progress is a private self-tracking tool; it is not monitored as proof of trading profit.</p><p><b>Beginner:</b> 0–29 days opened. <b>Amateur:</b> 30–59. <b>Practitioner:</b> 60–89. <b>Advanced Operator:</b> all 90 days opened. These levels recognise participation and consistency, not trading skill certification or profitability.</p><p className="muted">Opening a day automatically records it as followed. The journal confirmation is your own declaration; VaultTrades does not read your private journal entries through this progress tracker.</p></section>
    <section className="panel"><h2>Your daily operating links</h2><p><a href="/analyzer">Open the VaultTrades Analyzer</a> · <a href="/journal">Open your Trade Journal</a> · <a href="/member-portal">Return to the Partner Knowledge Base</a></p><div className="warning">Trading involves risk and losses can exceed expectations, especially with leveraged products. Provider fees, account rules and payout terms change; verify the official terms before paying. Never borrow or use money needed for essential expenses. This programme is educational and does not guarantee income or trading results.</div></section>
  </main>;
}
