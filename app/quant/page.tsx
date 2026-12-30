"use client";

import { useState } from "react";

type Candle = { datetime: string; open: number; high: number; low: number; close: number; volume: number | null };
type Reading = { name: string; available: boolean; value: number | null; signal: string; reason: string; values?: Record<string, number | null> };
type Analysis = {
  symbol: string; timeframe: string; currentPrice: number | null; candles: number;
  indicators: Reading[];
  structure: { trend: string; support: number | null; resistance: number | null; latestHigh: number | null; latestLow: number | null };
  volatility: { atr: number | null; atrPct: number | null; breakout: string };
};
type Module = { status: string; source: string };
type SourceReadings = {
  advancedMarketStructure: { available:boolean; reason:string; swingTrend:string; internalTrend:string; swingHigh:number|null; swingLow:number|null; internalHigh:number|null; internalLow:number|null; swingHighLabel:string; swingLowLabel:string; internalHighLabel:string; internalLowLabel:string; swingEvent:{kind:string;level:number;time:string;label:string}|null; internalEvent:{kind:string;level:number;time:string;label:string}|null; lw123Status:string; lw123BreakLevel:number|null; lw123Invalidation:number|null; fib:{top:number|null;bottom:number|null;equilibrium:number|null;premiumTop:number|null;premiumBottom:number|null;discountTop:number|null;discountBottom:number|null;goldenTop:number|null;goldenBottom:number|null;levels:Record<string,number|null>} };
  bookmap: { available: boolean; reason: string; metrics: Record<string, string | number | null> | null; signals: string[] };
  fractalTheory: { available:boolean; reason:string; baseRange:number; rangeAnchor:number; quarterSize:number; nearestLevel:number|null; nearestIndex:number|null; subdivision:string; lastFractalHigh:number|null; lastFractalLow:number|null; cycleDistance:number|null; tolerance:number|null; highReaction:boolean; lowReaction:boolean; downTrendline:number|null; upTrendline:number|null; downBreak:boolean; upBreak:boolean; trendlineStatus:string; showFull:boolean; showHalf:boolean; showQuarter:boolean; showTrendlines:boolean; showPanel:boolean };
  iavm: { available: boolean; reason: string; score: number | null; regime: string; fairValue: number | null; upperBand: number | null; lowerBand: number | null; zScore: number | null; relativeDeviationPct: number | null; observations: number };
  iavmLayer3: { demand: { bottom:number; top:number; pivotPrice:number; pivotTime:string; ageBars:number; active:boolean; valuationScore:number } | null; supply: { bottom:number; top:number; pivotPrice:number; pivotTime:string; ageBars:number; active:boolean; valuationScore:number } | null; lastSwingHigh:number|null; lastSwingLow:number|null; longConfirmed:boolean; shortConfirmed:boolean; longReason:string; shortReason:string; calibration:{horizonBars:number;underCount:number;underAverageReturnPct:number|null;underUpPct:number|null;overCount:number;overAverageReturnPct:number|null;overDownPct:number|null} };
  larryWilliams: { available:boolean; reason:string; model:string; sourceTimeframe:string; sessionBoundary:string; sourceOpen:number|null; sourceHigh:number|null; sourceLow:number|null; sourceClose:number|null; fairValue:number|null; probableHigh:number|null; probableLow:number|null; overshootHigh:number|null; overshootLow:number|null; touchMode:string; cleanupMode:string; touchedHigh:boolean; touchedLow:boolean; rejectedHigh:boolean; rejectedLow:boolean; stretchHigh:boolean; stretchLow:boolean; state:string };
  monteCarlo: { available: boolean; reason: string; simulations: number; horizon: number; returnCount: number; meanPrice: number | null; expectedReturnPct: number | null; meanDirection: string; finalBands: { lower68: number; upper68: number; lower90: number; upper90: number; lower95: number; upper95: number } | null; finishHigherProbability: number | null; finishLowerProbability: number | null; finishBeyond95UpperProbability: number | null; finishBelow95LowerProbability: number | null; touch90UpperProbability: number | null; touch90LowerProbability: number | null; touch95UpperProbability: number | null; touch95LowerProbability: number | null; samplingMode: string; blockLength: number; randomSeed: number; valuation: string };
  sessionProfile: { available: boolean; reason: string; sessionLabel: string | null; rowStep: number | null; poc: number | null; vah: number | null; val: number | null; previousPoc: number | null; previousVah: number | null; previousVal: number | null; vwap: number | null; vwapUpper: number | null; vwapLower: number | null; valueAreaState: string; hvn: number[]; lvn: number[]; singlePrints: number[]; buyVolume: number | null; sellVolume: number | null; cvd: number | null };
};
type Result = {
  success: boolean; error?: string;
  data: { symbol: string; interval: string; exchangeTimezone: string; candles: Candle[]; currentPrice: number | null; currentPriceTimestamp: string | null; fetchedAt: string };
  analysis: Analysis;
  goldSession: null | { available: boolean; referenceOpen: number | null; initialBias: string; bias: string; biasFlipUsed?: boolean; displacement?: string; retest?: string; phase?: string; view?: string; favorableMove?: number | null; breakevenHint?: boolean; impulseDistance?: number; retestWindow?: number; flipDistance?: number; breakevenDistance?: number; confirmedAt?: string; reason: string };
  components: Record<string, Module>;
  sourceReadings?: SourceReadings;
  tradePlan: { status: string; reason: string };
};
const TIMEFRAMES: Record<string, string> = { M1: "1m", M5: "5m", M15: "15m", M30: "30m", H1: "1H", H4: "4H", D1: "1D" };
const MODULES = [
  ["Gold M.O NY", "goldMoNy", "Confirmed 00:00 New York reference, initial candle bias and one-time opposite acceptance flip."],
  ["Session Volume Profile & VWAP", "sessionVwap", "Original session boundaries, volume profile levels and VWAP rules."],
  ["Advanced Market Structure", "advancedMarketStructure", "Source-defined swing, break, shift and structural confirmation rules."],
  ["Fractal Theory", "fractalTheory", "Configured range anchor, full-range subdivisions and source-defined fractal levels."],
  ["Monte Carlo Projection Engine", "monteCarlo", "Original historical sampling, simulation settings and calibrated probability distribution."],
  ["Larry Williams Probable Highs & Lows", "larryWilliams", "New York 17:00 boundary, prior completed source candle, probable levels and overshoots."],
  ["Bookmap Engine", "bookmap", "Volume percentile, estimated delta, imbalance, absorption and continuation context."],
  ["Institutional Asset Valuation Model", "valuationIavm", "Gold valuation against the original DXY and US 2-year yield drivers."],
] as const;
const fmt = (v: number | null | undefined) => v == null || !Number.isFinite(v) ? "—" : v.toLocaleString("en-US", { maximumFractionDigits: 5 });
const label = (status: string) => status === "connected" ? "CONNECTED" : status === "partial" ? "PARTIAL" : status === "waiting_for_confirmed_candle" ? "WAITING FOR CONFIRMED CANDLE" : status === "instrument_specific" ? "GOLD-SPECIFIC" : "SOURCE PORT REQUIRED";

export default function QuantAnalyzerPage() {
  const [symbol, setSymbol] = useState("XAUUSD");
  const [timeframe, setTimeframe] = useState("M15");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [guide, setGuide] = useState(false);

  async function loadAnalysis() {
    setLoading(true); setError(""); setResult(null);
    try {
      const params = new URLSearchParams({ symbol, timeframe: TIMEFRAMES[timeframe], outputsize: "1800" });
      const response = await fetch(`/api/quant-analysis?${params}`, { cache: "no-store" });
      const payload = await response.json() as Result;
      if (!response.ok || !payload.success || !payload.analysis) throw new Error(payload.error || "The selected market could not be analysed.");
      setResult(payload);
    } catch (e) { setError(e instanceof Error ? e.message : "Quant Analyzer could not complete this run."); }
    finally { setLoading(false); }
  }

  const latest = result?.data.candles.at(-1);
  const price = result?.data.currentPrice ?? latest?.close ?? null;
  const chartCandles = result?.data.candles.slice(-80) ?? [];
  const chartHigh = chartCandles.length ? Math.max(...chartCandles.map(x=>x.high)) : 1;
  const chartLow = chartCandles.length ? Math.min(...chartCandles.map(x=>x.low)) : 0;
  const chartRange = Math.max(chartHigh-chartLow,0.0000001);
  const chartY = (v:number) => 18 + (chartHigh-v)/chartRange*250;
  const chartStep = chartCandles.length ? 950/chartCandles.length : 0;
  const chartX = (i:number) => 25 + i*chartStep + chartStep/2;
  const fractalCfg = result?.sourceReadings?.fractalTheory;
  const fractalQuarter = fractalCfg?.quarterSize ?? 25;
  const fractalLevels = fractalCfg?.available ? Array.from({length:Math.max(0,Math.ceil((chartHigh-chartLow)/fractalQuarter)+1)},(_,i)=>Math.floor((chartLow-fractalCfg.rangeAnchor)/fractalQuarter)+i).map(index=>({index,price:fractalCfg.rangeAnchor+index*fractalQuarter,kind:Math.abs(index)%4===0?"FULL":Math.abs(index)%4===2?"HALF":"QUARTER"})).filter(x=>x.price>=chartLow&&x.price<=chartHigh) : [];
  const timeframeMs:Record<string,number> = {M1:60_000,M5:300_000,M15:900_000,M30:1_800_000,H1:3_600_000,H4:14_400_000,D1:86_400_000};
  const midnightChartIndex = result?.goldSession?.confirmedAt ? chartCandles.findIndex(x=>Date.parse(x.datetime)+timeframeMs[timeframe]===Date.parse(result.goldSession!.confirmedAt!)) : -1;
  const statusTone = (s: string) => s === "connected" ? "good" : s === "partial" ? "mid" : "pending";

  return <main className="qa">
    <style jsx global>{`
      .qa{min-height:100vh;background:#080d14;color:#edf2f7;padding:24px clamp(14px,3vw,40px) 55px;font-family:Arial,Helvetica,sans-serif}
      .qa *{box-sizing:border-box}.qa-wrap{max-width:1450px;margin:auto}.qa-head{display:flex;justify-content:space-between;gap:18px;align-items:center;border-bottom:1px solid #263241;padding:7px 0 20px}
      .qa-brand{display:flex;gap:12px;align-items:center}.qa-mark{width:40px;height:40px;border:1px solid #c3a35c;border-radius:9px;display:grid;place-items:center;color:#e3c477;font-weight:900;font-size:19px}.qa-brand b{font-size:13px;letter-spacing:.16em}.qa-brand small{display:block;color:#8492a4;font-size:9px;letter-spacing:.15em;margin-top:5px}
      .qa-tags{display:flex;gap:8px;flex-wrap:wrap}.qa-tag{border:1px solid #344153;border-radius:20px;padding:8px 11px;color:#aeb9c8;font-size:9px;letter-spacing:.1em}
      .qa-hero{padding:32px 0 25px}.qa-eyebrow{color:#d7b96e;font-size:10px;font-weight:800;letter-spacing:.2em}.qa h1{font-size:clamp(29px,4vw,46px);letter-spacing:-.04em;margin:10px 0;color:white}.qa-hero p{color:#9ba9ba;font-size:13px;line-height:1.7;max-width:820px;margin:0}
      .qa-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(290px,.8fr);gap:15px;align-items:start}.qa-stack{display:grid;gap:15px}.qa-card{background:linear-gradient(145deg,#121c29,#0c131d);border:1px solid #283545;border-radius:10px;padding:18px;min-width:0}.qa-cardhead{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:15px}.qa-card h2{font-size:14px;margin:0;letter-spacing:.04em}.qa-muted{font-size:9px;color:#8593a5;letter-spacing:.1em}
      .qa-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.qa-field label{display:block;color:#8795a6;font-size:9px;letter-spacing:.1em;margin-bottom:6px}.qa-field select,.qa-field input{width:100%;background:#080e16;color:#f1f4f8;border:1px solid #354356;border-radius:6px;padding:11px;font-size:12px}
      .qa-button{border:0;background:#d4b46a;color:#15191f;border-radius:6px;padding:13px 16px;font-size:10px;font-weight:900;letter-spacing:.1em;cursor:pointer}.qa-button:disabled{opacity:.6;cursor:wait}.qa-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px}.qa-note{color:#8998aa;font-size:10px;line-height:1.6}.qa-error{color:#ff9e9e;font-size:11px;margin-top:12px}
      .qa-live{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:13px}.qa-live>div,.qa-stat{border:1px solid #2b3949;background:#0a111a;border-radius:7px;padding:12px;min-width:0}.qa-live small,.qa-stat small{display:block;color:#8593a5;font-size:9px;letter-spacing:.1em}.qa-live strong,.qa-stat strong{display:block;color:#e2c77e;font-size:14px;margin-top:7px;overflow-wrap:anywhere}
      .qa-session{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}.qa-session>div{border:1px solid #344252;background:#0a111a;border-radius:7px;padding:11px;min-width:0}.qa-session small{display:block;color:#8795a6;font-size:8px;letter-spacing:.1em}.qa-session strong{display:block;color:#e4cf99;font-size:12px;margin-top:7px;overflow-wrap:anywhere}.qa-session p{grid-column:1/-1;color:#94a2b2;font-size:10px;line-height:1.55;margin:0;padding:0 2px}
      .qa-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.qa-stat{min-height:100px}.qa-stat strong{font-size:15px}.qa-stat p{font-size:10px;color:#91a0b1;line-height:1.55;margin:7px 0 0}
      .qa-modules{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.qa-module{border:1px solid #2b3949;background:#0a111a;border-radius:7px;padding:12px}.qa-module b{font-size:11px;display:block;color:#e4e9ef;line-height:1.4}.qa-module p{font-size:10px;line-height:1.5;color:#8998aa;margin:7px 0}.qa-status{font-size:8px;font-weight:800;letter-spacing:.08em}.good{color:#8fd4ad}.mid{color:#e0c27a}.pending{color:#aab5c2}
      .qa-plan{display:grid;gap:8px}.qa-planrow{display:grid;grid-template-columns:100px 1fr;gap:10px;padding:12px;border:1px solid #2b3949;background:#0a111a;border-radius:7px}.qa-planrow span{font-size:9px;color:#8998aa;letter-spacing:.1em}.qa-planrow b{font-size:11px;color:#e0c77e}.qa-planrow p{grid-column:2;color:#8e9cad;font-size:10px;line-height:1.5;margin:-3px 0 0}
      .qa-explain{border-left:2px solid #b99a54;padding:3px 0 3px 12px;color:#a5b2c1;font-size:11px;line-height:1.65;margin-top:13px}.qa-explain b{color:#e3d1a3}.qa-guide{border:1px solid #2d3a4a;border-radius:7px;background:#0a111a;padding:12px;color:#9aa8b8;font-size:10px;line-height:1.7;margin-top:12px}.qa-footer{text-align:center;border-top:1px solid #263241;padding-top:17px;margin-top:22px;color:#778699;font-size:10px;line-height:1.7}
      .qa-chart{overflow:hidden;border:1px solid #263444;border-radius:8px;background:#080e16}.qa-chart svg{display:block;width:100%;height:auto;max-height:360px}.qa-legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:9px;color:#91a0b1;font-size:9px}.qa-legend span{display:flex;gap:6px;align-items:center}.qa-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
      @media(max-width:950px){.qa-layout{grid-template-columns:1fr}}@media(max-width:560px){.qa{padding:14px 11px 38px}.qa-head{align-items:flex-start;flex-direction:column}.qa-fields{grid-template-columns:1fr 1fr}.qa-live{grid-template-columns:1fr 1fr}.qa-session{grid-template-columns:1fr 1fr}.qa-card{padding:14px}.qa-row{align-items:stretch;flex-direction:column}.qa-button{width:100%}.qa-modules,.qa-grid2{grid-template-columns:1fr}}
    `}</style>
    <div className="qa-wrap">
      <header className="qa-head"><div className="qa-brand"><div className="qa-mark">V</div><div><b>VAULTTRADES</b><small>QUANT ANALYZER</small></div></div><div className="qa-tags"><span className="qa-tag">ANALYSIS WORKSPACE</span><span className="qa-tag">EDUCATIONAL · DECISION SUPPORT</span></div></header>
      <section className="qa-hero"><div className="qa-eyebrow">MARKET INTELLIGENCE · PRICE ACTION · VALUATION</div><h1>VaultTrades Quant Analyzer</h1><p>One market view, explained clearly. Review structure, valuation, trading location, confirmation and risk before considering a trade. Price levels are withheld unless the underlying setup rules validate them.</p></section>
      <div className="qa-layout">
        <div className="qa-stack">
          <section className="qa-card">
            <div className="qa-cardhead"><h2>01 / Chart context</h2><span className="qa-muted">SELECT YOUR MARKET</span></div>
            <div className="qa-fields">
              <div className="qa-field"><label>INSTRUMENT</label><select value={symbol} onChange={e=>{setSymbol(e.target.value);setResult(null)}}><option value="XAUUSD">XAUUSD · GOLD</option><option value="EURUSD">EURUSD</option><option value="GBPUSD">GBPUSD</option><option value="US30">US30</option><option value="NAS100">NAS100</option><option value="BTCUSD">BTCUSD</option></select></div>
              <div className="qa-field"><label>TIMEFRAME</label><select value={timeframe} onChange={e=>{setTimeframe(e.target.value);setResult(null)}}>{Object.keys(TIMEFRAMES).map(t=><option key={t}>{t}</option>)}</select></div>
              <div className="qa-field"><label>CURRENT MARKET PRICE</label><input readOnly value={result?fmt(price):"Load market data"} /></div>
              <div className="qa-field"><label>00:00 NEW YORK OPEN</label><input readOnly value={result?.goldSession?.available?fmt(result.goldSession.referenceOpen):result?.goldSession?"Awaiting confirmed bar":"Gold-specific"} /></div>
            </div>
            <div className="qa-row"><span className="qa-note">One action loads the market snapshot and runs the connected calculations.</span><button className="qa-button" disabled={loading} onClick={loadAnalysis}>{loading?"RUNNING ANALYSIS…":"LOAD LIVE MARKET DATA ↗"}</button></div>
            {error&&<div className="qa-error" role="alert">{error}</div>}
            {result&&<><div className="qa-live"><div><small>MARKET PRICE</small><strong>{fmt(price)}</strong></div><div><small>CHART TIMEFRAME</small><strong>{timeframe}</strong></div><div><small>NY CONFIRMED BIAS</small><strong>{result.goldSession?.available?result.goldSession.bias:"GOLD MODEL"}</strong></div><div><small>HISTORICAL BARS</small><strong>{result.analysis.candles}</strong></div></div>{result.goldSession&&<div className="qa-session"><div><small>NY MIDNIGHT REFERENCE</small><strong>{fmt(result.goldSession.referenceOpen)}</strong></div><div><small>INITIAL BIAS</small><strong>{result.goldSession.initialBias}</strong></div><div><small>CONFIRMED BIAS</small><strong>{result.goldSession.bias}</strong></div><div><small>DISPLACEMENT · 10.0</small><strong>{result.goldSession.displacement??"NOT AVAILABLE"}</strong></div><div><small>RETEST · ±3.0</small><strong>{result.goldSession.retest??"NOT AVAILABLE"}</strong></div><div><small>ONE-TIME FLIP</small><strong>{result.goldSession.biasFlipUsed?"LOCKED":"NOT USED"}</strong></div><div><small>BREAKEVEN HINT · 10.0</small><strong>{result.goldSession.breakevenHint?"DISTANCE REACHED":"NOT REACHED"}</strong></div><p>{result.goldSession.phase} · {result.goldSession.view} · Favourable move {fmt(result.goldSession.favorableMove)}. {result.goldSession.reason}</p></div>}<p className="qa-note">Market timestamp: {result.data.currentPriceTimestamp||result.data.fetchedAt} · Current market price remains separate from the confirmed New York midnight reference.</p></>}
          </section>
          {result&&chartCandles.length>0&&<section className="qa-card">
            <div className="qa-cardhead"><h2>Live price action</h2><span className="qa-muted">LAST {chartCandles.length} LOADED CANDLES</span></div>
            <div className="qa-chart"><svg viewBox="0 0 1000 300" role="img" aria-label="Live OHLC candlestick chart with the confirmed New York midnight reference">
              {[0,1,2,3,4].map(i=>{const y=18+i*62.5;const value=chartHigh-(i/4)*chartRange;return <g key={i}><line x1="24" x2="976" y1={y} y2={y} stroke="#243243" strokeWidth="1"/><text x="970" y={y-4} textAnchor="end" fill="#8090a3" fontSize="10">{fmt(value)}</text></g>})}
              {fractalLevels.map(level=><g key={level.index}><line x1="24" x2="976" y1={chartY(level.price)} y2={chartY(level.price)} stroke={level.kind==="FULL"?"#c7a65e":level.kind==="HALF"?"#66788d":"#354456"} strokeWidth={level.kind==="FULL"?1.4:1} strokeDasharray={level.kind==="QUARTER"?"2 5":level.kind==="HALF"?"5 5":"8 4"} opacity={level.kind==="FULL"?.8:.65}/><text x="34" y={chartY(level.price)-4} fill={level.kind==="FULL"?"#d8bd7b":"#8291a3"} fontSize="9">{level.kind} {fmt(level.price)}</text></g>)}
              {chartCandles.map((bar,i)=>{const x=chartX(i),up=bar.close>=bar.open,bodyTop=chartY(Math.max(bar.open,bar.close)),bodyBottom=chartY(Math.min(bar.open,bar.close)),bodyHeight=Math.max(2,bodyBottom-bodyTop);return <g key={bar.datetime}><line x1={x} x2={x} y1={chartY(bar.high)} y2={chartY(bar.low)} stroke={up?"#35c48d":"#ed6a73"} strokeWidth="1.4"/><rect x={x-Math.max(1.5,chartStep*.28)} y={bodyTop} width={Math.max(3,chartStep*.56)} height={bodyHeight} fill={up?"#35c48d":"#ed6a73"} rx="1"/></g>})}
              {price!=null&&<g><line x1="24" x2="976" y1={chartY(price)} y2={chartY(price)} stroke="#e7edf4" strokeDasharray="5 5" opacity=".8"/><text x="32" y={Math.max(13,chartY(price)-6)} fill="#e7edf4" fontSize="10">CURRENT {fmt(price)}</text></g>}
              {result.goldSession?.available&&result.goldSession.referenceOpen!=null&&<g><line x1="24" x2="976" y1={chartY(result.goldSession.referenceOpen)} y2={chartY(result.goldSession.referenceOpen)} stroke="#e3c477" strokeDasharray="7 4" strokeWidth="1.5"/><text x="32" y={Math.min(292,chartY(result.goldSession.referenceOpen)-6)} fill="#e3c477" fontSize="10">00:00 NY OPEN {fmt(result.goldSession.referenceOpen)}</text></g>}
              {midnightChartIndex>=0&&<line x1={chartX(midnightChartIndex)} x2={chartX(midnightChartIndex)} y1="12" y2="280" stroke="#e3c477" strokeDasharray="3 5" strokeWidth="1.2"/>}
            </svg></div>
            <div className="qa-legend"><span><i className="qa-dot" style={{background:"#35c48d"}}/> Bullish candle</span><span><i className="qa-dot" style={{background:"#ed6a73"}}/> Bearish candle</span><span><i className="qa-dot" style={{background:"#e3c477"}}/> Confirmed 00:00 New York reference</span><span>Dashed white = current market price</span></div>
          </section>}
          <section className="qa-card">
            <div className="qa-cardhead"><h2>02 / Market reading</h2><span className="qa-muted">CALCULATED FROM LOADED CANDLES</span></div>
            {!result?<p className="qa-note">Load live market data to populate readings from the eight original source modules. Generic indicator substitutes are not presented as source signals.</p>:<div className="qa-grid2">
              <div className="qa-stat"><small>GOLD M.O NY · CONFIRMED BIAS</small><strong>{result.goldSession?.available?result.goldSession.bias:"NOT AVAILABLE"}</strong><p>{result.goldSession?.reason??"This source model applies to Gold instruments only."}</p></div>
              <div className="qa-stat"><small>SESSION PROFILE & VWAP</small><strong>{result.sourceReadings?.sessionProfile.available?"POC "+fmt(result.sourceReadings.sessionProfile.poc):"WITHHELD"}</strong><p>{result.sourceReadings?.sessionProfile.available?"VAH "+fmt(result.sourceReadings.sessionProfile.vah)+" · VAL "+fmt(result.sourceReadings.sessionProfile.val)+" · VWAP "+fmt(result.sourceReadings.sessionProfile.vwap):result.sourceReadings?.sessionProfile.reason}</p><p>{result.sourceReadings?.sessionProfile.available?"VWAP bands "+fmt(result.sourceReadings.sessionProfile.vwapLower)+" – "+fmt(result.sourceReadings.sessionProfile.vwapUpper)+" · "+result.sourceReadings.sessionProfile.valueAreaState: "Profile levels are not estimated when the required volume feed is absent."}</p></div>
              <div className="qa-stat"><small>BOOKMAP · ESTIMATED DELTA</small><strong>{result.sourceReadings?.bookmap.available?fmt(result.sourceReadings.bookmap.metrics?.estimatedDelta as number|null)+" ("+fmt(result.sourceReadings.bookmap.metrics?.deltaPercent as number|null)+"%)":"WITHHELD"}</strong><p>{result.sourceReadings?.bookmap.available?String(result.sourceReadings.bookmap.metrics?.volumeCondition??"Volume")+" · "+String(result.sourceReadings.bookmap.metrics?.orderFlow??"No imbalance")+" · "+String(result.sourceReadings.bookmap.metrics?.absorption??"No absorption"):result.sourceReadings?.bookmap.reason}</p><p>Buy/sell allocation is a candle-location estimate, not exchange-reported aggressor-side volume.</p></div>
              <div className="qa-stat"><small>ADVANCED MARKET STRUCTURE</small><strong>{result.sourceReadings?.advancedMarketStructure.available?result.sourceReadings.advancedMarketStructure.swingTrend:"WITHHELD"} · {result.sourceReadings?.advancedMarketStructure.internalTrend}</strong><p>SWING {result.sourceReadings?.advancedMarketStructure.swingHighLabel}/{result.sourceReadings?.advancedMarketStructure.swingLowLabel} · {fmt(result.sourceReadings?.advancedMarketStructure.swingHigh)} / {fmt(result.sourceReadings?.advancedMarketStructure.swingLow)}.</p><p>INTERNAL {result.sourceReadings?.advancedMarketStructure.internalHighLabel}/{result.sourceReadings?.advancedMarketStructure.internalLowLabel} · {fmt(result.sourceReadings?.advancedMarketStructure.internalHigh)} / {fmt(result.sourceReadings?.advancedMarketStructure.internalLow)}.</p><p>{result.sourceReadings?.advancedMarketStructure.swingEvent?.label??"No new swing break"} · {result.sourceReadings?.advancedMarketStructure.internalEvent?.label??"No new internal break"} · LW 1-2-3: {result.sourceReadings?.advancedMarketStructure.lw123Status}.</p><p>Equilibrium {fmt(result.sourceReadings?.advancedMarketStructure.fib.equilibrium)} · Golden zone {fmt(result.sourceReadings?.advancedMarketStructure.fib.goldenBottom)} – {fmt(result.sourceReadings?.advancedMarketStructure.fib.goldenTop)}.</p><p>{result.sourceReadings?.advancedMarketStructure.reason}</p></div>
              <div className="qa-stat"><small>FRACTAL THEORY · RANGE & REACTION</small><strong>{result.sourceReadings?.fractalTheory.available?fmt(result.sourceReadings.fractalTheory.nearestLevel)+" · "+result.sourceReadings.fractalTheory.subdivision:"WITHHELD"}</strong><p>Range {fmt(result.sourceReadings?.fractalTheory.baseRange)} · anchor {fmt(result.sourceReadings?.fractalTheory.rangeAnchor)} · quarter {fmt(result.sourceReadings?.fractalTheory.quarterSize)} · ATR tolerance {fmt(result.sourceReadings?.fractalTheory.tolerance)}.</p><p>Last fractal high {fmt(result.sourceReadings?.fractalTheory.lastFractalHigh)} · low {fmt(result.sourceReadings?.fractalTheory.lastFractalLow)} · cycle distance {fmt(result.sourceReadings?.fractalTheory.cycleDistance)}.</p><p>{result.sourceReadings?.fractalTheory.trendlineStatus} · {result.sourceReadings?.fractalTheory.downBreak?"DOWN LINE BROKEN UP":result.sourceReadings?.fractalTheory.upBreak?"UP LINE BROKEN DOWN":"No confirmed trendline break"}.</p><p>{result.sourceReadings?.fractalTheory.reason}</p></div>
              <div className="qa-stat"><small>LARRY WILLIAMS · PROBABLE RANGE</small><strong>{result.sourceReadings?.larryWilliams.available?result.sourceReadings.larryWilliams.state:"WITHHELD"}</strong><p>Fair value {fmt(result.sourceReadings?.larryWilliams.fairValue)} · probable high {fmt(result.sourceReadings?.larryWilliams.probableHigh)} · probable low {fmt(result.sourceReadings?.larryWilliams.probableLow)}.</p><p>Upper overshoot {fmt(result.sourceReadings?.larryWilliams.overshootHigh)} · lower overshoot {fmt(result.sourceReadings?.larryWilliams.overshootLow)} · source {result.sourceReadings?.larryWilliams.sourceTimeframe} · boundary {result.sourceReadings?.larryWilliams.sessionBoundary}.</p><p>{result.sourceReadings?.larryWilliams.reason}</p></div>
              <div className="qa-stat"><small>IAVM · GOLD VALUATION & ZONES</small><strong>{result.sourceReadings?.iavm.available?fmt(result.sourceReadings.iavm.score)+" / 100":"WITHHELD"}</strong><p>{result.sourceReadings?.iavm.regime??"Valuation unavailable"} · fair value {fmt(result.sourceReadings?.iavm.fairValue)} · z-score {fmt(result.sourceReadings?.iavm.zScore)}.</p><p>Demand {result.sourceReadings?.iavmLayer3.demand?fmt(result.sourceReadings.iavmLayer3.demand.bottom)+" – "+fmt(result.sourceReadings.iavmLayer3.demand.top):"—"} · Supply {result.sourceReadings?.iavmLayer3.supply?fmt(result.sourceReadings.iavmLayer3.supply.bottom)+" – "+fmt(result.sourceReadings.iavmLayer3.supply.top):"—"}.</p><p>{result.sourceReadings?.iavmLayer3.longConfirmed?"LONG STRUCTURE CONFIRMED":result.sourceReadings?.iavmLayer3.shortConfirmed?"SHORT STRUCTURE CONFIRMED":"No IAVM structure confirmation"} · 24-bar calibration: under n={result.sourceReadings?.iavmLayer3.calibration.underCount}, avg {fmt(result.sourceReadings?.iavmLayer3.calibration.underAverageReturnPct)}%; over n={result.sourceReadings?.iavmLayer3.calibration.overCount}, avg {fmt(result.sourceReadings?.iavmLayer3.calibration.overAverageReturnPct)}%.</p><p>{result.sourceReadings?.iavm.reason}</p></div>
            </div>}
            {result&&<div className="qa-explain"><b>Interpretation:</b> A valuation extreme, session level, fractal boundary or volume event is context—not an automatic entry. The trade plan remains withheld until the relevant source trigger, stop and target conditions are satisfied.</div>}
          </section>
          <section className="qa-card">
            <div className="qa-cardhead"><h2>03 / Trade plan</h2><span className="qa-muted">SOURCE-VALIDATED LEVELS ONLY</span></div>
            <div className="qa-plan">
              <div className="qa-planrow"><span>TRADE STATUS</span><b>{result?"NO VALIDATED SETUP":"AWAITING MARKET ANALYSIS"}</b><p>{result?result.tradePlan.reason:"Load the selected market. A trade plan will only appear when the original setup and confirmation rules validate it."}</p></div>
              {["ENTRY ZONE","CONFIRMATION","INVALIDATION","STOP LOSS","TAKE PROFITS"].map(x=><div className="qa-planrow" key={x}><span>{x}</span><b>NOT PUBLISHED</b><p>Requires the relevant original setup calculation and its confirmation condition.</p></div>)}
            </div>
          </section>
          <section className="qa-card">
            <div className="qa-cardhead"><h2>04 / Integrated analysis components</h2><span className="qa-muted">CONNECTED TO THIS WORKSPACE</span></div>
            <div className="qa-modules">{MODULES.map(([name,key,description])=>{const m=result?.components[key];const s=m?.status??"awaiting_source_port";return <article className="qa-module" key={key}><b>{name}</b><p>{description}</p><span className={`qa-status ${statusTone(s)}`}>{label(s)}</span><p>{m?.source??"This module is assigned to the Quant Analyzer workspace; its source calculation is not yet active in this runtime."}</p></article>})}</div>
            <div className="qa-explain">Each component is represented in this single analysis workspace. A component marked source-port-required is not being simulated with a substitute formula; it will only publish results after its original calculation and validation are implemented.</div>
          </section>
        </div>
        <aside className="qa-stack">
          <section className="qa-card">
            <div className="qa-cardhead"><h2>Analysis guide</h2><span className="qa-muted">LEARN THE REASONING</span></div>
            <div className="qa-plan">
              <div className="qa-planrow"><span>BIAS</span><b>Which side has evidence?</b><p>Directional structure and the confirmed session reference.</p></div>
              <div className="qa-planrow"><span>LOCATION</span><b>Where is price trading?</b><p>Value, profile, fair value and source-defined zones.</p></div>
              <div className="qa-planrow"><span>TRIGGER</span><b>What must happen first?</b><p>Wait for the setup's required confirmed condition.</p></div>
              <div className="qa-planrow"><span>RISK</span><b>What proves the idea wrong?</b><p>Use the setup's own invalidation and stop logic.</p></div>
              <div className="qa-planrow"><span>OBJECTIVE</span><b>Where are supported targets?</b><p>Separate trade targets from statistical projections.</p></div>
            </div>
            <button className="qa-button" style={{marginTop:14,width:"100%"}} onClick={()=>setGuide(v=>!v)}>{guide?"HIDE SOURCE NOTES":"VIEW SOURCE NOTES"}</button>
            {guide&&<div className="qa-guide">Gold M.O NY uses the confirmed 00:00 New York candle open. Initial bias comes from that candle's close relative to its open; later flips require a confirmed close at least 10 price units above or below the reference. IAVM valuation is not an entry signal. Monte Carlo bands are not automatic targets. Bookmap candle-derived delta is an estimate, not exchange-reported aggressor-side volume.</div>}
          </section>
          <section className="qa-card">
            <div className="qa-cardhead"><h2>Market projection</h2><span className="qa-muted">PROBABILITY ≠ CERTAINTY</span></div>
            {!result?<div className="qa-stat"><small>FORWARD DISTRIBUTION</small><strong>AWAITING MARKET DATA</strong><p>Load the selected instrument and timeframe to run the source-defined historical-return simulation.</p></div>:!result.sourceReadings?.monteCarlo.available?<div className="qa-stat"><small>FORWARD DISTRIBUTION</small><strong>WITHHELD</strong><p>{result.sourceReadings?.monteCarlo.reason??"Insufficient valid historical returns."}</p></div>:<><div className="qa-grid2">
              <div className="qa-stat"><small>EXPECTED MEAN PRICE · BAR 40</small><strong>{fmt(result.sourceReadings.monteCarlo.meanPrice)}</strong><p>{result.sourceReadings.monteCarlo.meanDirection} · expected return {fmt(result.sourceReadings.monteCarlo.expectedReturnPct)}%.</p></div>
              <div className="qa-stat"><small>68% BAND</small><strong>{fmt(result.sourceReadings.monteCarlo.finalBands?.lower68)} – {fmt(result.sourceReadings.monteCarlo.finalBands?.upper68)}</strong><p>Mean ± 1 standard deviation.</p></div>
              <div className="qa-stat"><small>90% BAND</small><strong>{fmt(result.sourceReadings.monteCarlo.finalBands?.lower90)} – {fmt(result.sourceReadings.monteCarlo.finalBands?.upper90)}</strong><p>Mean ± 1.645 standard deviations.</p></div>
              <div className="qa-stat"><small>95% BAND</small><strong>{fmt(result.sourceReadings.monteCarlo.finalBands?.lower95)} – {fmt(result.sourceReadings.monteCarlo.finalBands?.upper95)}</strong><p>Mean ± 1.96 standard deviations.</p></div>
            </div><div className="qa-grid2" style={{marginTop:10}}>
              <div className="qa-stat"><small>FINISH HIGHER / LOWER</small><strong>{fmt(result.sourceReadings.monteCarlo.finishHigherProbability)}% / {fmt(result.sourceReadings.monteCarlo.finishLowerProbability)}%</strong><p>Final simulated price compared with the current close.</p></div>
              <div className="qa-stat"><small>TOUCH 90% UPPER / LOWER</small><strong>{fmt(result.sourceReadings.monteCarlo.touch90UpperProbability)}% / {fmt(result.sourceReadings.monteCarlo.touch90LowerProbability)}%</strong><p>Share of paths reaching the final 90% band at any point.</p></div>
              <div className="qa-stat"><small>TOUCH 95% UPPER / LOWER</small><strong>{fmt(result.sourceReadings.monteCarlo.touch95UpperProbability)}% / {fmt(result.sourceReadings.monteCarlo.touch95LowerProbability)}%</strong><p>Share of paths reaching the final 95% band at any point.</p></div>
              <div className="qa-stat"><small>SIMULATION CONFIGURATION</small><strong>{result.sourceReadings.monteCarlo.simulations} PATHS · {result.sourceReadings.monteCarlo.horizon} BARS</strong><p>{result.sourceReadings.monteCarlo.samplingMode} · block {result.sourceReadings.monteCarlo.blockLength} · seed {result.sourceReadings.monteCarlo.randomSeed} · {result.sourceReadings.monteCarlo.returnCount} returns.</p></div>
            </div><p className="qa-note">{result.sourceReadings.monteCarlo.reason}</p></>}
            <div className="qa-explain">A statistical projection describes possible outcomes; it does not guarantee that price will reach a level. Projection bands are not automatic trade targets or entry signals.</div>
          </section>

        </aside>
      </div>
      <footer className="qa-footer">VaultTrades Quant Analyzer · Educational market analysis and decision support. It does not place orders or guarantee outcomes. Trading involves risk; verify market data and make independent risk decisions.</footer>
    </div>
  </main>;
}
