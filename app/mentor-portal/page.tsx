"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Resource = { name: string; url: string; focus: string };
type Module = { id: string; phase: string; title: string; summary: string; outcomes: string[]; minutes: number; resources: Resource[]; exercise: string };
type Progress = { seconds: number; completed: boolean };
type ProgressMap = Record<string, Progress>;

const modules: Module[] = [
  { id:"01", phase:"FOUNDATIONS", title:"The global financial system and institutional infrastructure", summary:"Understand the institutions, market utilities and post-trade plumbing that make global markets function.", minutes:90, outcomes:["Map the roles of central banks, commercial banks, exchanges, brokers, custodians, clearing houses and settlement systems.","Explain trade lifecycle: execution, confirmation, clearing, settlement and custody.","Distinguish market infrastructure from the trading decisions made by participants."], resources:[
    {name:"DTCC Learning Center",url:"https://dtcclearning.com/",focus:"Industry foundations, securities processing, clearing, settlement, risk and market infrastructure."},
    {name:"BIS Statistics",url:"https://www.bis.org/statistics/",focus:"International banking, derivatives, global liquidity and cross-border financial exposures."},
    {name:"Federal Reserve",url:"https://www.federalreserve.gov/",focus:"Central banking, monetary policy, reserves and financial stability."},
    {name:"IMF Data",url:"https://www.imf.org/en/Data",focus:"International monetary arrangements, balance of payments and global financial data."}
  ],exercise:"Draw the lifecycle of a futures trade and identify which institution performs each function." },
  { id:"02", phase:"MARKET MECHANICS", title:"Market microstructure, liquidity and price discovery", summary:"Study how orders interact, how prices are discovered and why liquidity is not the same as volume.", minutes:120, outcomes:["Explain bid/ask spreads, order books, market orders, limit orders and market impact.","Distinguish displayed liquidity, executed volume, depth, open interest and turnover.","Understand how futures markets contribute to price discovery and how information is incorporated into prices.","Evaluate liquidity gaps, slippage, volatility and execution quality."], resources:[
    {name:"CME Group Education",url:"https://www.cmegroup.com/education.html",focus:"Futures, options, order types, volume, open interest, hedging and exchange-traded markets."},
    {name:"CME Introduction to Gold",url:"https://www.cmegroup.com/education/courses/introduction-to-gold.html",focus:"Gold futures contract mechanics and the relationship between futures and physical markets."},
    {name:"CFTC Market Reports",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm",focus:"Positioning reports that help contextualise activity in regulated futures markets."},
    {name:"BIS Quarterly Review",url:"https://www.bis.org/publ/qtrpdf/r_qt.htm",focus:"Research on market structure, liquidity, funding and financial market developments."}
  ],exercise:"Choose a liquid futures contract and explain what volume, open interest, spread and depth each reveal—and what they do not reveal." },
  { id:"03", phase:"CAPITAL FLOWS", title:"Global capital flows and the institutional decision chain", summary:"Trace how investors, institutions and policymakers allocate, fund, hedge and rebalance capital across asset classes.", minutes:150, outcomes:["Distinguish transaction flows from changes in asset prices and valuation effects.","Understand portfolio flows, foreign direct investment, bank flows, reserves and funding flows.","Map the decision chain from macroeconomic information to investment mandate, portfolio allocation, execution and hedging.","Identify the limits and publication lags of capital-flow datasets."], resources:[
    {name:"US Treasury TIC System",url:"https://home.treasury.gov/data/treasury-international-capital-tic-system",focus:"Foreign holdings and cross-border transactions involving US securities."},
    {name:"IMF Balance of Payments Data",url:"https://data.imf.org/Datasets/BOP",focus:"Portfolio investment, direct investment, financial accounts and international transactions."},
    {name:"BIS Statistics",url:"https://www.bis.org/statistics/",focus:"Cross-border banking, global liquidity and international financial exposures."},
    {name:"Federal Reserve Financial Accounts (Z.1)",url:"https://www.federalreserve.gov/releases/z1/",focus:"US sectoral balance sheets, financial assets and liabilities, and flow-of-funds accounts."},
    {name:"OECD Data Explorer",url:"https://data-explorer.oecd.org/",focus:"Institutional investors, pension funds, insurance companies and investment fund statistics."}
  ],exercise:"Build a source map for a hypothetical risk-off episode. Label which sources show actual flows, holdings, positioning, prices or inferred behaviour." },
  { id:"04", phase:"GOLD SPECIALISATION", title:"The global gold market: physical demand, ETFs and hedging", summary:"Understand gold as a reserve asset, investment asset, portfolio diversifier, commodity and hedge—not just a chart symbol.", minutes:150, outcomes:["Explain the roles of central banks, bullion banks, producers, refiners, ETFs, futures traders and physical investors.","Read gold ETF holdings and flows, central-bank demand and the Gold Demand Trends reports.","Understand gold's potential roles as an inflation, currency and geopolitical hedge, including when those relationships weaken.","Distinguish physical bullion flows, ETF creations/redemptions, futures positioning and OTC activity."], resources:[
    {name:"World Gold Council – Goldhub",url:"https://www.gold.org/goldhub",focus:"Gold market research, demand, supply, investment, central banks and portfolio analysis."},
    {name:"Gold ETF Holdings and Flows",url:"https://www.gold.org/goldhub/data/gold-etfs-holdings-and-flows",focus:"Regional ETF holdings and flow data in tonnes and value."},
    {name:"Gold Demand Trends",url:"https://www.gold.org/goldhub/research/gold-demand-trends",focus:"Quarterly evidence on investment, jewellery, technology, central-bank and supply trends."},
    {name:"LBMA",url:"https://www.lbma.org.uk/",focus:"Wholesale precious-metals market, benchmarks, market participants, vaulting and standards."},
    {name:"LBMA OTC Guide",url:"https://www.lbma.org.uk/publications/the-otc-guide",focus:"How the over-the-counter precious-metals market is structured."},
    {name:"CME Introduction to Gold",url:"https://www.cmegroup.com/education/courses/introduction-to-gold.html",focus:"Gold futures contract and exchange-traded hedging mechanics."}
  ],exercise:"Create a gold dashboard that separates price, real yields, dollar, ETF flows, COT positioning and central-bank demand. Never infer a destination for outflows without corroborating data." },
  { id:"05", phase:"MACRO TRANSMISSION", title:"Macroeconomics, monetary policy and cross-asset relationships", summary:"Understand how inflation, rates, currencies, growth expectations and policy decisions transmit into asset prices.", minutes:150, outcomes:["Explain nominal yields, real yields, breakeven inflation, yield curves and the opportunity cost of holding gold.","Understand monetary-policy expectations and how central-bank communication affects markets.","Study correlations and regime changes across gold, USD, bonds, equities, oil and volatility.","Distinguish correlation, causation and common macro drivers."], resources:[
    {name:"FRED Economic Data",url:"https://fred.stlouisfed.org/",focus:"Historical economic and financial time series."},
    {name:"10-Year Real Treasury Yield",url:"https://fred.stlouisfed.org/series/DFII10",focus:"A widely followed measure of the US 10-year inflation-indexed Treasury yield."},
    {name:"Federal Reserve FOMC",url:"https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",focus:"Policy statements, meeting calendars, minutes and projections."},
    {name:"IMF World Economic Outlook",url:"https://www.imf.org/en/Publications/WEO",focus:"Global growth, inflation, macroeconomic forecasts and risks."},
    {name:"BIS Quarterly Review",url:"https://www.bis.org/publ/qtrpdf/r_qt.htm",focus:"International financial and macro-financial analysis."}
  ],exercise:"Write two competing explanations for a gold sell-off (for example, rising real yields versus forced liquidation) and list the evidence that would support or weaken each." },
  { id:"06", phase:"POSITIONING & PARTICIPANTS", title:"Institutional participants, positioning and derivatives", summary:"Learn who trades, why they trade and how to interpret public positioning data without pretending it reveals every participant's intentions.", minutes:120, outcomes:["Differentiate producers, consumers, swap dealers, asset managers, leveraged funds and dealers.","Read CFTC Commitments of Traders categories and understand their limitations.","Understand futures hedging, options exposure, basis, spreads, margin and collateral.","Recognise that public positioning data is delayed, aggregated and not a live order-flow feed."], resources:[
    {name:"CFTC Commitments of Traders",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm",focus:"Weekly futures and options positioning reports."},
    {name:"CFTC Explanatory Notes",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/ExplanatoryNotes/index.htm",focus:"Report definitions, trader classifications and methodology."},
    {name:"CME Group Education",url:"https://www.cmegroup.com/education.html",focus:"Futures, options, margin, hedging and derivatives mechanics."},
    {name:"BIS OTC Derivatives Statistics",url:"https://www.bis.org/statistics/derstats.htm",focus:"Notional amounts and gross market values in OTC derivatives."}
  ],exercise:"Compare a COT report's trader categories with the commercial purpose each category may represent. Note where classification does not equal intent." },
  { id:"07", phase:"QUANTITATIVE FINANCE", title:"Statistics, probability and quantitative market modelling", summary:"Build the mathematical foundation for testing market claims and designing transparent, measurable models.", minutes:180, outcomes:["Understand distributions, expectation, variance, standard deviation, skewness, kurtosis and sampling error.","Calculate and interpret returns, volatility, drawdown and risk-adjusted performance.","Understand correlation, covariance, regression and the danger of spurious relationships.","Explain Monte Carlo simulation, assumptions, path dependence and model risk.","Use out-of-sample testing and avoid look-ahead and survivorship bias."], resources:[
    {name:"NBER Working Papers",url:"https://www.nber.org/papers",focus:"Academic research in financial economics, asset pricing and macroeconomics."},
    {name:"SSRN Research Library",url:"https://www.ssrn.com/",focus:"Working papers on quantitative finance, market microstructure and portfolio theory."},
    {name:"FRED",url:"https://fred.stlouisfed.org/",focus:"Public time series for reproducible empirical exercises."},
    {name:"CFA Institute Research and Insights",url:"https://rpc.cfainstitute.org/research",focus:"Investment research, portfolio construction, risk and quantitative methods."}
  ],exercise:"Specify a simple return-distribution study before looking at results: hypothesis, sample, variables, method, validation and limitations." },
  { id:"08", phase:"TREND & REGIME", title:"Momentum, trend following and market regimes", summary:"Understand why persistent directional movement occurs, how momentum is measured and why it can fail.", minutes:120, outcomes:["Differentiate time-series momentum from cross-sectional momentum.","Understand trend persistence, breakout logic, volatility scaling and regime filters.","Study momentum crashes, whipsaws, crowded trades and transaction costs.","Connect higher-timeframe regime analysis to lower-timeframe execution without confusing the two."], resources:[
    {name:"AQR Research",url:"https://www.aqr.com/Insights/Research",focus:"Research on momentum, trend following, factors and portfolio implementation."},
    {name:"CFA Institute Research",url:"https://rpc.cfainstitute.org/research",focus:"Evidence-based investment research and factor concepts."},
    {name:"SSRN",url:"https://www.ssrn.com/",focus:"Search academic work on time-series momentum, trend following and managed futures."},
    {name:"CME Education",url:"https://www.cmegroup.com/education.html",focus:"Futures trend and systematic strategy education."}
  ],exercise:"Define a trend regime using explicit rules, then document how the rule behaves in trending, ranging and high-volatility periods." },
  { id:"09", phase:"MEAN REVERSION", title:"Mean reversion, value and statistical dislocations", summary:"Study when prices tend to revert, what 'mean' represents and why apparent dislocations can persist or become trends.", minutes:120, outcomes:["Distinguish statistical mean reversion from an assumption that price must return to a chosen level.","Understand stationarity, z-scores, cointegration and half-life at an introductory level.","Identify structural breaks, regime shifts and risks of fading strong trends.","Compare mean-reversion hypotheses with momentum hypotheses using out-of-sample evidence."], resources:[
    {name:"NBER Working Papers",url:"https://www.nber.org/papers",focus:"Academic evidence on asset pricing, reversals, valuation and market efficiency."},
    {name:"SSRN",url:"https://www.ssrn.com/",focus:"Search for empirical studies of mean reversion, statistical arbitrage and pairs trading."},
    {name:"CFA Institute Research",url:"https://rpc.cfainstitute.org/research",focus:"Portfolio and quantitative research relevant to valuation and return behaviour."}
  ],exercise:"Choose a market series and define the reference mean, lookback, stationarity assumption, entry condition and invalidation condition before testing." },
  { id:"10", phase:"RISK & PORTFOLIO", title:"Risk management, leverage, liquidity and portfolio construction", summary:"Understand how institutions size risk, manage exposures, use collateral and survive adverse market conditions.", minutes:150, outcomes:["Differentiate market, credit, counterparty, liquidity, operational and model risk.","Understand leverage, margin, collateral, liquidation and gap risk.","Study position sizing, portfolio concentration, correlation and risk aggregation.","Explain stress testing, scenario analysis, drawdown limits and risk of ruin.","Recognise why a correct market view can still lose money through poor sizing or funding."], resources:[
    {name:"BIS Financial Stability",url:"https://www.bis.org/topics/finstab.htm",focus:"Systemic risk, financial stability and institutional vulnerabilities."},
    {name:"CFA Institute Research",url:"https://rpc.cfainstitute.org/research",focus:"Portfolio risk, asset allocation and investment management."},
    {name:"CME Education",url:"https://www.cmegroup.com/education.html",focus:"Futures margin, hedging and risk controls."},
    {name:"DTCC Learning Center",url:"https://dtcclearning.com/",focus:"Clearing, settlement, collateral and counterparty-risk context."}
  ],exercise:"Create a one-page risk policy for a hypothetical trading account, including per-trade risk, daily loss limit, exposure cap and stop-trading rules." },
  { id:"11", phase:"TRADER PSYCHOLOGY", title:"Trading psychology, behavioural finance and decision quality", summary:"Study how cognition, emotion, incentives and uncertainty affect trading decisions—and how to build repeatable controls.", minutes:120, outcomes:["Recognise loss aversion, overconfidence, confirmation bias, recency bias, anchoring and disposition effects.","Distinguish process quality from outcome quality and avoid judging decisions only by profit or loss.","Build pre-trade checklists, execution rules, journaling and post-trade reviews.","Understand tilt, revenge trading, FOMO, excessive activity and the role of fatigue.","Develop a personal decision protocol for uncertainty and drawdown periods."], resources:[
    {name:"CFA Institute Research",url:"https://rpc.cfainstitute.org/research",focus:"Behavioural finance, investor psychology and decision-making research."},
    {name:"CFA Institute Enterprising Investor",url:"https://blogs.cfainstitute.org/investor/",focus:"Practitioner discussions of behavioural biases and investment discipline."},
    {name:"NBER Working Papers",url:"https://www.nber.org/papers",focus:"Academic research on behavioural economics and investor behaviour."},
    {name:"CME Group Education",url:"https://www.cmegroup.com/education.html",focus:"Trading education and risk discipline in futures markets."}
  ],exercise:"Write a pre-trade and post-trade checklist that evaluates rule adherence, emotional state, risk and evidence—not just the P&L." },
  { id:"12", phase:"CHART SYNTHESIS", title:"From institutional context to chart analysis and execution", summary:"Integrate macro, flows, positioning, quantitative context and price action into a disciplined retail trading process.", minutes:150, outcomes:["Separate strategic context, tactical bias, setup location, trigger and execution risk.","Use market structure, fractals, liquidity zones, supply/demand and volatility as distinct analytical layers.","Understand how higher-timeframe context informs—but does not dictate—lower-timeframe execution.","Document a falsifiable trade thesis with confirmation, invalidation and alternative scenarios.","Avoid claiming that a chart pattern proves the identity or intent of institutional participants."], resources:[
    {name:"TradingView Education",url:"https://www.tradingview.com/education/",focus:"Charting, technical analysis and market-data interpretation."},
    {name:"CME Group Education",url:"https://www.cmegroup.com/education.html",focus:"Futures market context and contract mechanics."},
    {name:"World Gold Council – Goldhub",url:"https://www.gold.org/goldhub",focus:"Gold-specific fundamentals to pair with XAUUSD chart analysis."},
    {name:"CFTC COT Reports",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm",focus:"Positioning context, with publication-lag and aggregation caveats."}
  ],exercise:"Prepare a complete gold market briefing: macro thesis, capital-flow evidence, positioning, regime, key chart locations, trigger, invalidation and risk plan." }
];


const investorPerspectives: Record<string, string> = {
  "01": "Investor lens: Institutions begin with mandates, liabilities, governance, counterparties and operational controls. Understand who safeguards assets, who clears trades, who settles obligations and how infrastructure risk can affect investors.",
  "02": "Investor lens: A portfolio manager cares about executable liquidity, spread, market impact, depth and the cost of changing exposure—not simply whether a candle is bullish or bearish. Price discovery is the process through which new information is reflected in tradable prices.",
  "03": "Investor lens: Capital allocation begins with an investment mandate, return objective, liabilities, benchmark, risk budget and time horizon. Portfolio committees and managers decide target weights; risk teams test exposures; traders implement rebalancing; custodians and settlement systems complete the transactions.",
  "04": "Investor lens: A gold allocation can serve diversification, reserve-management, liquidity and hedging objectives. Investors may access gold through physical bullion, ETFs, futures, options or OTC products; each route has different liquidity, counterparty, tracking and financing characteristics.",
  "05": "Investor lens: Investors compare expected returns across assets after considering inflation, real yields, currency exposure, liquidity, volatility and policy risk. Macro data changes the opportunity set; it does not mechanically dictate a single trade.",
  "06": "Investor lens: Different participants hold different exposures for different reasons. A producer may hedge future output, a dealer may intermediate client flow, a fund may express a directional view, and a portfolio manager may rebalance risk. Public positioning is aggregated and delayed, so it cannot identify every live intention.",
  "07": "Investor lens: Quantitative investors translate beliefs into testable hypotheses, estimate expected return and risk, evaluate uncertainty, account for costs and validate models out of sample. A model is a decision aid with assumptions and failure modes, not a prediction machine.",
  "08": "Investor lens: Trend-following investors seek persistent price behaviour across markets and horizons. They must manage whipsaws, volatility, correlations, transaction costs, position sizing and the possibility that trends reverse abruptly.",
  "09": "Investor lens: Mean-reversion investors ask whether a deviation from a defensible value or statistical relationship is temporary. They test stationarity, catalysts, liquidity and structural breaks; cheap can become cheaper, and a historical average is not a guaranteed destination.",
  "10": "Investor lens: Institutions manage risk at portfolio level: position size, leverage, margin, collateral, liquidity, counterparty concentration, stress scenarios and drawdown constraints. A trade can be directionally correct and still be unsuitable if its risk consumes too much of the portfolio budget.",
  "11": "Investor lens: Behavioural finance studies how investors and professionals actually make decisions under uncertainty. Governance, checklists, pre-commitment, review processes and incentive design help reduce predictable decision errors.",
  "12": "Investor lens: A professional investment thesis connects strategic allocation and macro context to tactical positioning, price location, execution, invalidation and portfolio risk. Chart patterns describe observable price behaviour; they do not prove which institution caused a move."
};

type DirectReading = { title: string; url: string; why: string };
const directReadings: Record<string, DirectReading[]> = {
  "01": [
    {title:"IMF – Aspects of Global Asset Allocation",url:"https://www.elibrary.imf.org/display/book/9781589064508/ch03.xml",why:"How pension funds, insurers, mutual funds and hedge funds differ in their allocation processes and time horizons."},
    {title:"DTCC Learning Center",url:"https://dtcclearning.com/",why:"Use the learning catalogue for clearing, settlement, custody and post-trade market infrastructure."}
  ],
  "02": [
    {title:"BIS – Market distress and vanishing liquidity",url:"https://www.bis.org/publ/work158.pdf",why:"How funding constraints, counterparty risk and collective behaviour can cause market liquidity to disappear."},
    {title:"Price discovery in commodity derivatives: Speculation or hedging?",url:"https://onlinelibrary.wiley.com/doi/10.1002/fut.22021",why:"Research comparing the contribution of commodity futures and options to price discovery, including gold."}
  ],
  "03": [
    {title:"IMF – Long-Term Investors and Their Asset Allocation",url:"https://www.elibrary.imf.org/display/book/9781616351243/ch02.xml",why:"A direct examination of how investor allocation decisions drive flows across markets, currencies and countries."},
    {title:"IMF – Aspects of Global Asset Allocation",url:"https://www.elibrary.imf.org/display/book/9781589064508/ch03.xml",why:"Institutional decision processes, liabilities, time horizons and cross-border capital allocation."}
  ],
  "04": [
    {title:"World Gold Council – Gold as a Strategic Asset (2026)",url:"https://www.gold.org/goldhub/research/relevance-of-gold-as-a-strategic-asset",why:"Gold's return, diversification, liquidity, portfolio impact, risks and challenges from an investor's perspective."},
    {title:"World Gold Council – Gold ETF Commentary",url:"https://www.gold.org/goldhub/research/etf-flows",why:"Monthly analysis of physically backed gold ETF flows, holdings and regional investor behaviour."},
    {title:"BIS – What share for gold? Gold and foreign-exchange reserve returns",url:"https://www.bis.org/publications/working-paper-906-what-share-gold-interaction-gold-and-foreign-exchange-reserve-returns",why:"Quantitative analysis of gold's role in central-bank reserve portfolios and its hedging properties."},
    {title:"CME – Precious metals risk management and hedging",url:"https://www.cmegroup.com/education/courses/introduction-to-precious-metals/introduction-to-precious-metals-risk-management-hedging-and-ratios",why:"Practical examples of futures and options used to manage commercial and portfolio price risk."}
  ],
  "05": [
    {title:"BIS – Market and funding liquidity: an overview",url:"https://www.bis.org/speeches/20160502-market-and-funding-liquidity-overview",why:"Distinguishes the ability to trade an asset from an institution's ability to raise funding."},
    {title:"Federal Reserve – FOMC calendars, statements and minutes",url:"https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm",why:"Primary-source policy decisions and communication that shape rates and investor expectations."}
  ],
  "06": [
    {title:"CFTC – Commitments of Traders reports",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm",why:"Weekly aggregated positioning across futures markets."},
    {title:"CFTC – COT explanatory notes",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/ExplanatoryNotes/index.htm",why:"Understand trader categories, report construction and what the classifications do and do not mean."},
    {title:"BIS – OTC derivatives statistics",url:"https://www.bis.org/statistics/derstats.htm",why:"Institutional context for the size and structure of over-the-counter derivatives exposures."}
  ],
  "07": [
    {title:"AQR – Understanding Momentum and Reversals",url:"https://www.aqr.com/insights/research/working-paper/understanding-momentum-and-reversals",why:"A quantitative asset-pricing framework for momentum, reversal and time-varying risk exposure."},
    {title:"NBER – Working Papers",url:"https://www.nber.org/papers",why:"Use targeted papers for asset pricing, empirical methods, portfolio choice and financial econometrics."}
  ],
  "08": [
    {title:"AQR – A Century of Evidence on Trend-Following Investing",url:"https://www.aqr.com/insights/research/journal-article/a-century-of-evidence-on-trend-following-investing",why:"Long-run evidence on trend following across asset classes and market environments."},
    {title:"AQR – Time Series Momentum",url:"https://www.aqr.com/Insights/Research/Journal-Article/Time-Series-Momentum",why:"Foundational research on persistence in an instrument's own past returns across futures and forwards."},
    {title:"AQR – Which Trend Is Your Friend?",url:"https://www.aqr.com/Insights/Research/Journal-Article/Which-Trend-Is-Your-Friend",why:"Compares trend filters and highlights implementation, costs, diversification and portfolio construction."}
  ],
  "09": [
    {title:"AQR – Understanding Momentum and Reversals",url:"https://www.aqr.com/insights/research/working-paper/understanding-momentum-and-reversals",why:"Examines how momentum and longer-horizon reversals relate to changing risk exposures."},
    {title:"Long-Term versus Short-Term Contingencies in Asset Allocation",url:"https://academic.oup.com/jcem/article-pdf/102/10/3795/20619932/jc.2017-00372.pdf",why:"Research on how short- and long-horizon information can have different implications for investor allocation."},
    {title:"AQR – Asset Allocation and Bad Habits",url:"https://www.aqr.com/Insights/Research/Journal-Article/Asset-Allocation-and-Bad-Habits",why:"Evidence on how pension funds adjust allocations and how investor behaviour relates to momentum and reversal."}
  ],
  "10": [
    {title:"CFA Institute – Risk Profiling through a Behavioral Finance Lens",url:"https://rpc.cfainstitute.org/research/foundation/2016/risk-profiling-through-a-behavioral-finance-lens",why:"Separates willingness to take risk from capacity to take risk and examines behavioural risk profiling."},
    {title:"CME – Precious metals risk management and hedging",url:"https://www.cmegroup.com/education/courses/introduction-to-precious-metals/introduction-to-precious-metals-risk-management-hedging-and-ratios",why:"Examples of managing commodity and portfolio exposures with futures and options."},
    {title:"BIS – Market distress and vanishing liquidity",url:"https://www.bis.org/publ/work158.pdf",why:"Shows why funding, liquidity and counterparty risks can reinforce one another under stress."}
  ],
  "11": [
    {title:"CFA Institute – Beyond numbers: Why behavioral finance is crucial",url:"https://www.cfainstitute.org/insights/articles/behavioral-finance-careers",why:"How behavioural insight improves professional judgement, communication and risk decisions."},
    {title:"CFA Institute – Risk Profiling through a Behavioral Finance Lens",url:"https://rpc.cfainstitute.org/research/foundation/2016/risk-profiling-through-a-behavioral-finance-lens",why:"A research-based look at investor temperament, risk appetite and risk capacity."}
  ],
  "12": [
    {title:"World Gold Council – Gold as a Strategic Asset",url:"https://www.gold.org/goldhub/research/relevance-of-gold-as-a-strategic-asset",why:"Bring the portfolio and macro rationale for gold into a market briefing."},
    {title:"CFTC – Commitments of Traders",url:"https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm",why:"Add delayed positioning context while clearly separating it from live execution signals."},
    {title:"Price discovery in commodity derivatives: Speculation or hedging?",url:"https://onlinelibrary.wiley.com/doi/10.1002/fut.22021",why:"Connect futures and options price discovery research to what is visible on the chart."}
  ]
};
\nconst STORAGE_KEY = "vaulttrades-mentor-learning-v1";
const XP_PER_FIVE_MINUTES = 1;

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

export default function MentorPortalPage() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [selectedId, setSelectedId] = useState("01");
  const [running, setRunning] = useState(false);
  const [search, setSearch] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setProgress(JSON.parse(saved) as ProgressMap);
    } catch { /* Ignore invalid local progress and start clean. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress, ready]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setProgress(current => {
        const previous = current[selectedId] || { seconds: 0, completed: false };
        return { ...current, [selectedId]: { ...previous, seconds: previous.seconds + 1 } };
      });
    }, 1000);
    const pauseWhenHidden = () => { if (document.visibilityState !== "visible") setRunning(false); };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", pauseWhenHidden); };
  }, [running, selectedId]);

  const selected = modules.find(item => item.id === selectedId) || modules[0];
  const totalSeconds = Object.values(progress).reduce((sum, item) => sum + item.seconds, 0);
  const completedCount = Object.values(progress).filter(item => item.completed).length;
  const timeXp = Math.floor(totalSeconds / 300) * XP_PER_FIVE_MINUTES;
  const completionXp = completedCount * 15;
  const xp = timeXp + completionXp;
  const filteredModules = useMemo(() => modules.filter(item => (item.title + " " + item.summary + " " + item.phase).toLowerCase().includes(search.toLowerCase())), [search]);
  const currentProgress = progress[selectedId] || { seconds: 0, completed: false };
  const overallPercent = Math.round((completedCount / modules.length) * 100);

  function toggleComplete() {
    setProgress(current => {
      const previous = current[selectedId] || { seconds: 0, completed: false };
      return { ...current, [selectedId]: { ...previous, completed: !previous.completed } };
    });
  }

  return (
    <main className="vt-info-page mentor-page">
      <div className="vt-info-wrap">
        <header className="vt-info-hero">
          <div className="vt-label">VAULTTRADES · PRIVATE MENTOR WORKSPACE</div>
          <h1>Learn the market. Understand the system. Teach with evidence.</h1>
          <p>A structured learning library for your own study and future mentorship sessions. Work through the modules in sequence, read the original institutional resources, and turn your learning into a clear teaching thesis.</p>
        </header>

        <section className="mentor-stats">
          <article className="mentor-stat"><span>LEARNING XP</span><strong>{xp.toLocaleString()}</strong><small>{timeXp} XP from active study · {completionXp} XP from completed modules</small></article>
          <article className="mentor-stat"><span>STUDY TIME</span><strong>{formatTime(totalSeconds)}</strong><small>Time recorded while a study session is running and this page is visible.</small></article>
          <article className="mentor-stat"><span>MODULES COMPLETED</span><strong>{completedCount}/{modules.length}</strong><small>{overallPercent}% of the learning pathway</small></article>
        </section>

        <section className="mentor-progress-wrap">
          <div className="mentor-progress-heading"><strong>Learning pathway</strong><span>{overallPercent}% complete</span></div>
          <div className="mentor-progress-track"><div style={{width: overallPercent + "%"}} /></div>
          <p>XP is earned at 1 point per five active study minutes, plus 15 XP when you mark a module complete. Progress is saved in this browser on this device.</p>
        </section>

        <div className="mentor-layout">
          <aside className="mentor-sidebar">
            <div className="mentor-sidebar-head"><div className="vt-label">CURRICULUM</div><h2>Study modules</h2><input aria-label="Search modules" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search topics..." /></div>
            <div className="mentor-module-list">
              {filteredModules.map(item => {
                const itemProgress = progress[item.id] || {seconds:0,completed:false};
                return <button key={item.id} className={"mentor-module-button" + (selectedId === item.id ? " selected" : "")} onClick={() => {setRunning(false);setSelectedId(item.id);}}>
                  <span className="mentor-module-number">{item.id}</span><span className="mentor-module-copy"><strong>{item.title}</strong><small>{item.phase} · {formatTime(itemProgress.seconds)}{itemProgress.completed ? " · COMPLETE" : ""}</small></span><span className="mentor-module-status">{itemProgress.completed ? "✓" : "›"}</span>
                </button>;
              })}
              {filteredModules.length === 0 && <p className="mentor-empty">No modules match that search.</p>}
            </div>
          </aside>

          <section className="mentor-content">
            <div className="mentor-content-top"><span className="vt-label">MODULE {selected.id} · {selected.phase}</span><span className="mentor-estimate">Suggested study time: {selected.minutes} min</span></div>
            <h2>{selected.title}</h2><p className="mentor-summary">{selected.summary}</p>
            <div className="mentor-session">
              <div><span className="mentor-timer-label">ACTIVE STUDY TIMER</span><strong>{formatTime(currentProgress.seconds)}</strong><small>{running ? "Session running · keep this page visible" : "Start when you begin reading or studying"}</small></div>
              <div className="mentor-session-actions"><button className="mentor-primary" onClick={() => setRunning(value => !value)}>{running ? "Pause study" : "Start study"}</button><button className="mentor-secondary" onClick={() => setRunning(false)}>Stop session</button></div>
            </div>
            <div className="mentor-section mentor-investor-lens"><h3>Investor perspective · How professionals think</h3><p>{investorPerspectives[selected.id]}</p></div>
            <div className="mentor-section"><h3>Direct reading · Open the article or report</h3><p className="mentor-helper">These are preselected readings for this module. Open the source directly—no searching required during teaching preparation.</p><div className="mentor-resources">{(directReadings[selected.id] || []).map((item,index) => <article className="mentor-resource" key={item.url}><div className="mentor-resource-number">{String(index+1).padStart(2,"0")}</div><div><a href={item.url} target="_blank" rel="noreferrer">{item.title} ↗</a><p>{item.why}</p></div></article>)}</div></div>
            <div className="mentor-section"><h3>Learning outcomes</h3><ul>{selected.outcomes.map(item => <li key={item}>{item}</li>)}</ul></div>
            <div className="mentor-section"><h3>Research library</h3><p className="mentor-helper">Open the original source. Read, take notes and return here to record your study time.</p>
              <div className="mentor-resources">{selected.resources.map((resource,index) => <article className="mentor-resource" key={resource.url}><div className="mentor-resource-number">{String(index+1).padStart(2,"0")}</div><div><a href={resource.url} target="_blank" rel="noreferrer">{resource.name} ↗</a><p>{resource.focus}</p></div></article>)}</div>
            </div>
            <div className="mentor-section mentor-exercise"><h3>Mentor thesis / study exercise</h3><p>{selected.exercise}</p><p className="mentor-helper">Use your own notes to build an explanation you can defend with evidence before teaching it to someone else.</p></div>
            <div className="mentor-complete-row"><div><strong>{currentProgress.completed ? "Module marked complete" : "Finished studying this module?"}</strong><small>{currentProgress.completed ? "You can unmark it if you want to revisit the module." : "Completion awards 15 XP. Study-time XP is tracked separately."}</small></div><button className="mentor-primary" onClick={toggleComplete}>{currentProgress.completed ? "Undo completion" : "Mark complete · +15 XP"}</button></div>
            <div className="mentor-next"><button className="mentor-secondary" disabled={selected.id === "01"} onClick={() => {setRunning(false);setSelectedId(String(Number(selected.id)-1).padStart(2,"0"));}}>← Previous module</button><button className="mentor-primary" disabled={selected.id === "12"} onClick={() => {setRunning(false);setSelectedId(String(Number(selected.id)+1).padStart(2,"0"));}}>Next module →</button></div>
          </section>
        </div>
        <footer className="mentor-footnote">Research discipline: distinguish verified data, academic findings, interpretation and hypothesis. Public positioning and flow datasets are aggregated and often delayed; they do not reveal every institution's live orders or the exact destination of every dollar leaving an asset.</footer>
      </div>
      <style jsx>{`
        .mentor-page{background:#050812}.mentor-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 14px}.mentor-stat,.mentor-progress-wrap,.mentor-sidebar,.mentor-content{border:1px solid rgba(212,166,55,.18);border-radius:14px;background:#0d1420}.mentor-stat{padding:18px}.mentor-stat span,.mentor-timer-label{display:block;color:#d4a637;font-size:10px;font-weight:900;letter-spacing:.13em}.mentor-stat strong{display:block;margin:9px 0 5px;font-size:30px;color:#fff}.mentor-stat small,.mentor-progress-wrap p,.mentor-helper,.mentor-resource p,.mentor-complete-row small{display:block;color:#9da6ba;font-size:12px;line-height:1.6}.mentor-progress-wrap{padding:18px;margin-bottom:18px}.mentor-progress-heading{display:flex;justify-content:space-between;gap:12px;font-size:13px}.mentor-progress-heading span{color:#d4a637;font-weight:800}.mentor-progress-track{height:8px;background:#202b3a;border-radius:20px;overflow:hidden;margin-top:12px}.mentor-progress-track div{height:100%;background:#d4a637;border-radius:20px;transition:width .2s}.mentor-layout{display:grid;grid-template-columns:340px minmax(0,1fr);gap:16px;align-items:start}.mentor-sidebar{overflow:hidden}.mentor-sidebar-head{padding:18px;border-bottom:1px solid #202b3a}.mentor-sidebar-head h2{font-size:19px;margin:7px 0 13px}.mentor-sidebar-head input{width:100%;padding:11px 12px;border:1px solid #334155;border-radius:9px;background:#080e17;color:white;outline:none}.mentor-module-list{max-height:880px;overflow:auto;padding:8px}.mentor-module-button{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:left;padding:12px 10px;border:1px solid transparent;border-radius:9px;background:transparent;color:#fff;cursor:pointer}.mentor-module-button.selected{border-color:#d4a637;background:#171b20}.mentor-module-number{color:#d4a637;font-size:11px;font-weight:900;padding-top:2px}.mentor-module-copy{flex:1;min-width:0}.mentor-module-copy strong{display:block;font-size:12px;line-height:1.45}.mentor-module-copy small{display:block;margin-top:5px;color:#8c97a8;font-size:9px;letter-spacing:.05em}.mentor-module-status{color:#d4a637}.mentor-empty{padding:12px;color:#9da6ba;font-size:12px}.mentor-content{padding:24px}.mentor-content-top{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}.mentor-estimate{color:#8994a6;font-size:11px}.mentor-content h2{font-size:clamp(25px,3vw,36px);line-height:1.13;margin:14px 0 10px;letter-spacing:-.025em}.mentor-summary{color:#aeb5c6;font-size:14px;line-height:1.7;margin:0 0 20px}.mentor-session{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:17px;border:1px solid rgba(212,166,55,.25);border-radius:12px;background:#080e17}.mentor-session strong{display:block;font-size:27px;margin:5px 0}.mentor-session small{display:block;color:#8994a6;font-size:11px}.mentor-session-actions{display:flex;gap:8px;flex-wrap:wrap}.mentor-primary,.mentor-secondary{border-radius:8px;padding:10px 13px;font-size:11px;font-weight:900;cursor:pointer}.mentor-primary{background:#d4a637;color:#080b11;border:1px solid #d4a637}.mentor-secondary{background:#0a111b;color:#e5e7eb;border:1px solid #334155}.mentor-primary:disabled,.mentor-secondary:disabled{opacity:.4;cursor:not-allowed}.mentor-section{margin-top:24px}.mentor-investor-lens{padding:17px;border:1px solid rgba(212,166,55,.28);border-radius:11px;background:rgba(212,166,55,.055)}.mentor-investor-lens p{color:#d8deea;font-size:13px;line-height:1.75;margin:0}.mentor-section h3{font-size:15px;margin:0 0 10px}.mentor-section ul{margin:0;padding-left:20px;color:#d8deea;font-size:13px;line-height:1.8}.mentor-resources{display:grid;gap:9px;margin-top:13px}.mentor-resource{display:flex;gap:12px;padding:13px;border:1px solid #202b3a;border-radius:10px;background:#080e17}.mentor-resource-number{color:#d4a637;font-size:10px;font-weight:900;padding-top:2px}.mentor-resource a{color:#f3cc65;font-size:13px;font-weight:800;text-decoration:none}.mentor-resource a:hover{text-decoration:underline}.mentor-resource p{margin:5px 0 0}.mentor-exercise{padding:17px;border:1px solid rgba(212,166,55,.18);border-radius:11px;background:rgba(212,166,55,.04)}.mentor-exercise p{color:#d8deea;font-size:13px;line-height:1.7}.mentor-exercise .mentor-helper{color:#9da6ba}.mentor-complete-row{display:flex;align-items:center;justify-content:space-between;gap:15px;margin-top:24px;padding-top:18px;border-top:1px solid #202b3a}.mentor-complete-row strong,.mentor-complete-row small{display:block}.mentor-complete-row small{margin-top:5px}.mentor-next{display:flex;justify-content:space-between;gap:10px;margin-top:18px}.mentor-footnote{margin:22px 0 0;color:#788397;font-size:11px;line-height:1.7}@media(max-width:850px){.mentor-layout{grid-template-columns:1fr}.mentor-module-list{max-height:360px}.mentor-stats{grid-template-columns:1fr}.mentor-session,.mentor-complete-row{align-items:flex-start;flex-direction:column}.mentor-content{padding:18px}}@media(max-width:520px){.mentor-session-actions{width:100%}.mentor-session-actions button{flex:1}.mentor-content-top{align-items:flex-start;flex-direction:column}.mentor-next button{flex:1}}
      `}</style>
    </main>
  );
}
