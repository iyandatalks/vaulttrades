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
  ["Volume Profile", "sessionVwap", "Original session boundaries, volume profile levels and VWAP rules."],
  ["Advanced Market Structure", "advancedMarketStructure", "Source-defined swing, break, shift and structural confirmation rules."],
  ["Fractal Theory", "fractalTheory", "Configured range anchor, full-range subdivisions and source-defined fractal levels."],
  ["Monte Carlo Projections", "monteCarlo", "Original historical sampling, simulation settings and calibrated probability distribution."],
  ["Larry Williams Probability", "larryWilliams", "New York 17:00 boundary, prior completed source candle, probable levels and overshoots."],
  ["Bookmap Order Flow", "bookmap", "Volume percentile, estimated delta, imbalance, absorption and continuation context."],
  ["Asset Market Valuation", "valuationIavm", "Gold valuation against the original DXY and US 2-year yield drivers."],
] as const;
const fmt = (v: number | null | undefined) => v == null || !Number.isFinite(v) ? "—" : v.toLocaleString("en-US", { maximumFractionDigits: 5 });
const label = (status: string) => status === "connected" ? "CONNECTED" : status === "partial" ? "PARTIAL" : status === "waiting_for_confirmed_candle" ? "WAITING FOR CONFIRMED CANDLE" : status === "instrument_specific" ? "GOLD-SPECIFIC" : "SOURCE PORT REQUIRED";


type ChartLevel = { label:string; value:number|null|undefined; color?:string };
function MiniPriceChart({candles,levels}:{candles:Candle[];levels:ChartLevel[]}) {
 const bars=candles.slice(-42), shown=levels.filter(x=>x.value!=null&&Number.isFinite(x.value)) as Array<{label:string;value:number;color?:string}>;
 if(!bars.length)return <div className="qa-chart-empty">PRICE-LEVEL CHART · RUN ANALYSIS TO PLOT SOURCE LEVELS</div>;
 const vals=[...bars.flatMap(x=>[x.high,x.low]),...shown.map(x=>x.value)],lo=Math.min(...vals),hi=Math.max(...vals),span=Math.max(hi-lo,Math.abs(hi)*.00001,.00001);
 const y=(v:number)=>112-(v-lo)/span*96,step=560/bars.length,w=Math.max(3,Math.min(8,step*.58));
 return <div className="qa-chart-wrap"><div className="qa-chart-caption">PRICE ACTION & SOURCE-DEFINED LEVELS</div><svg className="qa-chart" viewBox="0 0 600 132" role="img" aria-label="Candlestick chart with strategy price levels">
 <line x1="0" x2="600" y1="16" y2="16" stroke="#263545" strokeDasharray="3 5"/><line x1="0" x2="600" y1="64" y2="64" stroke="#263545" strokeDasharray="3 5"/><line x1="0" x2="600" y1="112" y2="112" stroke="#263545" strokeDasharray="3 5"/>
 {bars.map((b,i)=>{const x=20+i*step,up=b.close>=b.open,t=y(Math.max(b.open,b.close)),bt=y(Math.min(b.open,b.close));return <g key={b.datetime}><line x1={x} x2={x} y1={y(b.high)} y2={y(b.low)} stroke={up?"#58c6a3":"#e47e7e"} strokeWidth="1.2"/><rect x={x-w/2} y={t} width={w} height={Math.max(1.5,bt-t)} fill={up?"#58c6a3":"#e47e7e"} rx="1"/></g>})}
 {shown.map((l,i)=>{const yy=y(l.value),col=l.color??"#d9bd78";return <g key={l.label}><line x1="0" x2="600" y1={yy} y2={yy} stroke={col} strokeWidth="1" strokeDasharray={i===0?"0":"5 4"}/><rect x="474" y={Math.max(1,Math.min(116,yy-8))} width="122" height="15" rx="3" fill="#101923" stroke={col} strokeWidth=".6"/><text x="590" y={Math.max(11,Math.min(126,yy+3))} textAnchor="end" fontSize="9" fill={col}>{l.label} {l.value.toLocaleString("en-US",{maximumFractionDigits:3})}</text></g>})}
 </svg><div className="qa-chart-legend">{shown.map(l=><span key={l.label}><i style={{background:l.color??"#d9bd78"}}/>{l.label}</span>)}</div></div>;
}
\nexport default function QuantAnalyzerPage() {
  const [symbol, setSymbol] = useState("XAUUSD");
  const [timeframe, setTimeframe] = useState("M15");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const r = result?.sourceReadings;
  const latest = result?.data.candles.at(-1);
  const price = result?.data.currentPrice ?? latest?.close ?? null;
  const fmtP = (v:number|null|undefined) => fmt(v);
  const metric = (v:number|null|undefined, suffix="") => v == null ? "—" : fmt(v)+suffix;
  const available = (v?:boolean) => v ? "SOURCE READING AVAILABLE" : "SOURCE READING WITHHELD";
  const levelsFor = (name:string):ChartLevel[] => {
    const g=result?.goldSession,s=r?.sessionProfile,a=r?.advancedMarketStructure,f=r?.fractalTheory,m=r?.monteCarlo,l=r?.larryWilliams,b=r?.bookmap,v=r?.iavm,z=r?.iavmLayer3,px=price;
    if(name==="Gold M.O NY")return [{label:"00:00 NY OPEN",value:g?.referenceOpen},{label:"OPEN +10",value:g?.referenceOpen==null?null:g.referenceOpen+10,color:"#58c6a3"},{label:"OPEN −10",value:g?.referenceOpen==null?null:g.referenceOpen-10,color:"#e47e7e"},{label:"RETEST +3",value:g?.referenceOpen==null?null:g.referenceOpen+3,color:"#8aa9d6"},{label:"RETEST −3",value:g?.referenceOpen==null?null:g.referenceOpen-3,color:"#8aa9d6"},{label:"CURRENT",value:px,color:"#ffffff"}];
    if(name==="Volume Profile")return [{label:"POC",value:s?.poc},{label:"VAH",value:s?.vah},{label:"VAL",value:s?.val},{label:"VWAP",value:s?.vwap},{label:"CURRENT",value:px,color:"#fff"}];
    if(name==="Advanced Market Structure")return [{label:"SWING HIGH",value:a?.swingHigh},{label:"SWING LOW",value:a?.swingLow},{label:"INTERNAL HIGH",value:a?.internalHigh},{label:"INTERNAL LOW",value:a?.internalLow},{label:"EQUILIBRIUM",value:a?.fib.equilibrium},{label:"CURRENT",value:px,color:"#fff"}];
    if(name==="Fractal Theory")return [{label:"FRACTAL LEVEL",value:f?.nearestLevel},{label:"LAST HIGH",value:f?.lastFractalHigh},{label:"LAST LOW",value:f?.lastFractalLow},{label:"CURRENT",value:px,color:"#fff"}];
    if(name==="Monte Carlo Projections")return [{label:"95% UPPER",value:m?.finalBands?.upper95},{label:"95% LOWER",value:m?.finalBands?.lower95},{label:"68% UPPER",value:m?.finalBands?.upper68},{label:"68% LOWER",value:m?.finalBands?.lower68},{label:"MEAN",value:m?.meanPrice},{label:"CURRENT",value:px,color:"#fff"}];
    if(name==="Larry Williams Probability")return [{label:"PROBABLE HIGH",value:l?.probableHigh,color:"#58c6a3"},{label:"PROBABLE LOW",value:l?.probableLow,color:"#e47e7e"},{label:"FAIR VALUE",value:l?.fairValue},{label:"UPPER OVERSHOOT",value:l?.overshootHigh},{label:"LOWER OVERSHOOT",value:l?.overshootLow},{label:"CURRENT",value:px,color:"#fff"}];
    if(name==="Bookmap Order Flow")return [{label:"LIQUIDITY RESISTANCE",value:b?.metrics?.liquidityResistance as number|null},{label:"LIQUIDITY SUPPORT",value:b?.metrics?.liquiditySupport as number|null},{label:"CURRENT",value:px,color:"#fff"}];
    return [{label:"FAIR VALUE",value:v?.fairValue},{label:"UPPER BAND",value:v?.upperBand},{label:"LOWER BAND",value:v?.lowerBand},{label:"DEMAND TOP",value:z?.demand?.top},{label:"DEMAND BASE",value:z?.demand?.bottom},{label:"SUPPLY TOP",value:z?.supply?.top},{label:"SUPPLY BASE",value:z?.supply?.bottom},{label:"CURRENT",value:px,color:"#fff"}];
  };
  const card = (n:string, name:string, status:string, body:React.ReactNode) => <article className="qa-module" key={n}>
    <div className="qa-moduletop"><span className="qa-index">{n}</span><span className="qa-state">{status}</span></div>
    <h2>{name}</h2><MiniPriceChart candles={result?.data.candles??[]} levels={levelsFor(name)}/>{body}
  </article>;

  return <main className="qa">
    <style jsx global>{`
      .qa{min-height:100vh;background:#080d14;color:#edf2f7;padding:22px clamp(12px,3vw,38px) 48px;font-family:Arial,Helvetica,sans-serif}
      .qa *{box-sizing:border-box}.qa-wrap{max-width:1500px;margin:auto}.qa-head{display:flex;justify-content:space-between;gap:16px;align-items:center;border-bottom:1px solid #263241;padding:7px 0 18px}
      .qa-brand{display:flex;gap:12px;align-items:center}.qa-mark{width:40px;height:40px;border:1px solid #c3a35c;border-radius:9px;display:grid;place-items:center;color:#e3c477;font-weight:900;font-size:19px}.qa-brand b{font-size:13px;letter-spacing:.16em}.qa-brand small{display:block;color:#8492a4;font-size:9px;letter-spacing:.15em;margin-top:5px}
      .qa-tag{border:1px solid #344153;border-radius:20px;padding:8px 11px;color:#aeb9c8;font-size:9px;letter-spacing:.1em}
      .qa-hero{padding:25px 0 19px}.qa-eyebrow{color:#d7b96e;font-size:10px;font-weight:800;letter-spacing:.2em}.qa h1{font-size:clamp(27px,3.6vw,42px);letter-spacing:-.04em;margin:8px 0;color:white}.qa-hero p{color:#9ba9ba;font-size:12px;line-height:1.65;max-width:900px;margin:0}
      .qa-panel{background:linear-gradient(145deg,#121c29,#0c131d);border:1px solid #283545;border-radius:10px;padding:16px;min-width:0}.qa-panelhead{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:13px}.qa-panelhead h2{font-size:13px;margin:0;letter-spacing:.04em}.qa-muted{font-size:9px;color:#8593a5;letter-spacing:.1em}
      .qa-controls{display:grid;grid-template-columns:1fr 1fr minmax(150px,1.4fr) auto;gap:9px;align-items:end}.qa-field label{display:block;color:#8795a6;font-size:9px;letter-spacing:.1em;margin-bottom:6px}.qa-field select,.qa-field input{width:100%;background:#080e16;color:#f1f4f8;border:1px solid #354356;border-radius:6px;padding:11px;font-size:12px}
      .qa-button{border:0;background:#d4b46a;color:#15191f;border-radius:6px;padding:13px 16px;font-size:10px;font-weight:900;letter-spacing:.1em;cursor:pointer;white-space:nowrap}.qa-button:disabled{opacity:.6;cursor:wait}.qa-error{color:#ff9e9e;font-size:11px;margin-top:10px}
      .qa-live{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:12px}.qa-live>div{border:1px solid #2b3949;background:#0a111a;border-radius:7px;padding:10px;min-width:0}.qa-live small{display:block;color:#8593a5;font-size:8px;letter-spacing:.1em}.qa-live strong{display:block;color:#e2c77e;font-size:13px;margin-top:6px;overflow-wrap:anywhere}
      .qa-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:13px}.qa-module{background:linear-gradient(145deg,#121c29,#0c131d);border:1px solid #2b3949;border-radius:9px;padding:15px;min-width:0;min-height:235px;display:flex;flex-direction:column;gap:9px}.qa-moduletop{display:flex;justify-content:space-between;align-items:center;gap:8px}.qa-index{font-size:9px;letter-spacing:.12em;color:#d8bd7b;border:1px solid #645536;padding:4px 7px;border-radius:4px}.qa-state{font-size:8px;letter-spacing:.08em;color:#9aa9b8}.qa-module h2{font-size:14px;margin:0;color:#f0f3f7}.qa-value{font-size:19px;color:#e5ca83;font-weight:700;line-height:1.2}.qa-sub{font-size:10px;line-height:1.55;color:#91a0b1;margin:0}.qa-rule{height:1px;background:#293747;margin:2px 0}.qa-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.qa-pair>div{padding:8px;border:1px solid #293747;background:#0a111a;border-radius:6px;min-width:0}.qa-pair small{display:block;color:#8392a4;font-size:8px;letter-spacing:.08em}.qa-pair b{display:block;color:#e1c77f;font-size:12px;margin-top:5px;overflow-wrap:anywhere}.qa-levels{display:grid;gap:6px}.qa-level{display:grid;grid-template-columns:75px 1fr 90px;gap:7px;align-items:center;font-size:9px;color:#9aa8b8}.qa-track{height:7px;background:#263545;border-radius:9px;overflow:hidden}.qa-fill{height:100%;background:#c6a65e;border-radius:9px}.qa-scale{display:flex;justify-content:space-between;color:#77889a;font-size:8px}.qa-pill{display:inline-block;border:1px solid #364658;border-radius:4px;padding:4px 6px;color:#c4cfda;font-size:8px;letter-spacing:.05em}
      .qa-chart-wrap{border:1px solid #293747;background:#09111a;border-radius:7px;padding:8px;margin:1px 0 3px;min-width:0}.qa-chart-caption{font-size:8px;color:#8494a7;letter-spacing:.12em;margin-bottom:3px}.qa-chart{display:block;width:100%;height:auto}.qa-chart-legend{display:flex;gap:9px;flex-wrap:wrap;margin-top:2px}.qa-chart-legend span{display:flex;align-items:center;gap:4px;color:#9ba9b9;font-size:8px}.qa-chart-legend i{width:6px;height:6px;border-radius:50%;display:inline-block}.qa-chart-empty{height:92px;border:1px dashed #344356;border-radius:7px;display:grid;place-items:center;color:#77889a;font-size:8px;letter-spacing:.1em;text-align:center;padding:10px}.qa-verdict{margin-top:13px;border:1px solid #4b4431;background:linear-gradient(145deg,#171a20,#0d131b);border-radius:10px;padding:17px}.qa-verdict h2{font-size:15px;margin:0}.qa-verdicttop{display:flex;justify-content:space-between;gap:10px;align-items:center}.qa-wait{font-size:16px;letter-spacing:.12em;color:#e2c77e;font-weight:800}.qa-verdictgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.qa-verdictgrid>div{padding:10px;border:1px solid #303c4b;border-radius:6px;background:#0a111a}.qa-verdictgrid small{display:block;color:#8593a5;font-size:8px;letter-spacing:.08em}.qa-verdictgrid b{display:block;color:#e4ce97;font-size:12px;margin-top:5px}.qa-explain{font-size:10px;line-height:1.65;color:#a4b0bf;margin:12px 0 0}.qa-footer{text-align:center;border-top:1px solid #263241;padding-top:15px;margin-top:19px;color:#778699;font-size:9px;line-height:1.7}
      @media(max-width:760px){.qa-controls{grid-template-columns:1fr 1fr}.qa-live{grid-template-columns:repeat(2,minmax(0,1fr))}.qa-live>div:last-child{grid-column:span 2}.qa-verdictgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:520px){.qa{padding:13px 10px 34px}.qa-head{align-items:flex-start}.qa-tag{font-size:8px}.qa-controls{grid-template-columns:1fr 1fr}.qa-controls .qa-button{grid-column:1/-1;width:100%}.qa-grid{grid-template-columns:1fr}.qa-module{min-height:0}.qa-panel{padding:12px}.qa-module{padding:13px}}
    `}</style>
    <div className="qa-wrap">
      <header className="qa-head"><div className="qa-brand"><div className="qa-mark">V</div><div><b>VAULTTRADES</b><small>QUANT ANALYZER</small></div></div><span className="qa-tag">EDUCATIONAL MARKET INTELLIGENCE · DECISION SUPPORT</span></header>
      <section className="qa-hero"><div className="qa-eyebrow">DISCOVER · ANALYSE · VALIDATE</div><h1>VaultTrades Quant Analyzer</h1><p>Eight independent source models examine the same market snapshot. Their findings are kept distinct, then assessed together. Statistical projections and reference levels are not trade instructions; a trade remains on hold unless its source conditions are validated.</p></section>
      <section className="qa-panel">
        <div className="qa-panelhead"><h2>01 / Market data & chart context</h2><span className="qa-muted">ONE MARKET SNAPSHOT · SHARED BY ALL MODULES</span></div>
        <div className="qa-controls">
          <div className="qa-field"><label>INSTRUMENT</label><select value={symbol} onChange={e=>{setSymbol(e.target.value);setResult(null)}}><option value="XAUUSD">XAUUSD · GOLD</option><option value="EURUSD">EURUSD</option><option value="GBPUSD">GBPUSD</option><option value="US30">US30</option><option value="NAS100">NAS100</option><option value="BTCUSD">BTCUSD</option></select></div>
          <div className="qa-field"><label>TIMEFRAME</label><select value={timeframe} onChange={e=>{setTimeframe(e.target.value);setResult(null)}}>{Object.keys(TIMEFRAMES).map(t=><option key={t}>{t}</option>)}</select></div>
          <div className="qa-field"><label>LIVE MARKET PRICE</label><input readOnly value={result?fmtP(price):"Run analysis to load"} /></div>
          <button className="qa-button" disabled={loading} onClick={loadAnalysis}>{loading?"ANALYSING…":"LOAD MARKET & ANALYSE ↗"}</button>
        </div>
        {error&&<div className="qa-error" role="alert">{error}</div>}
        {result&&<div className="qa-live">
          <div><small>MARKET PRICE</small><strong>{fmtP(price)}</strong></div>
          <div><small>TIMEFRAME</small><strong>{timeframe}</strong></div>
          <div><small>HISTORICAL BARS</small><strong>{result.analysis.candles}</strong></div>
          <div><small>MARKET STRUCTURE</small><strong>{r?.advancedMarketStructure.swingTrend??"—"}</strong></div>
          <div><small>DATA TIMESTAMP</small><strong>{result.data.currentPriceTimestamp||result.data.fetchedAt}</strong></div>
        </div>}
      </section>

      <div className="qa-panelhead" style={{marginTop:20}}><h2>02 / Eight independent strategy readings</h2><span className="qa-muted">2 COLUMNS · 4 ROWS · SAME MARKET DATA</span></div>
      <section className="qa-grid">
        {card("01","Gold M.O NY",result?.goldSession?.available?"CONFIRMED SESSION MODEL":result?.goldSession?"WAITING FOR CONFIRMATION":"GOLD-SPECIFIC",!result?<p className="qa-sub">Awaiting market data. The model uses the confirmed 00:00 New York candle, its initial direction, displacement, retest and one-time opposite acceptance rule.</p>:<><div className="qa-value">{result.goldSession?.bias??"NOT APPLICABLE"}</div><div className="qa-pair"><div><small>00:00 NY REFERENCE</small><b>{fmtP(result.goldSession?.referenceOpen)}</b></div><div><small>INITIAL BIAS</small><b>{result.goldSession?.initialBias??"—"}</b></div><div><small>DISPLACEMENT</small><b>{result.goldSession?.displacement??"—"}</b></div><div><small>RETEST</small><b>{result.goldSession?.retest??"—"}</b></div></div><p className="qa-sub">{result.goldSession?.phase} · {result.goldSession?.view}. One-time flip: {result.goldSession?.biasFlipUsed?"used":"not used"}; breakeven distance hint: {result.goldSession?.breakevenHint?"reached":"not reached"}.</p></>)}

        {card("02","Volume Profile",r?.sessionProfile.available?"PROFILE CALCULATED":"PROFILE WITHHELD",!result?<p className="qa-sub">Awaiting session volume data, point of control, value area and VWAP context.</p>:<><div className="qa-value">POC {fmtP(r?.sessionProfile.poc)}</div><div className="qa-pair"><div><small>VALUE AREA HIGH</small><b>{fmtP(r?.sessionProfile.vah)}</b></div><div><small>VALUE AREA LOW</small><b>{fmtP(r?.sessionProfile.val)}</b></div><div><small>VWAP</small><b>{fmtP(r?.sessionProfile.vwap)}</b></div><div><small>VALUE LOCATION</small><b>{r?.sessionProfile.valueAreaState??"—"}</b></div></div><div className="qa-levels"><div className="qa-level"><span>VWAP − BAND</span><div className="qa-track"><div className="qa-fill" style={{width:"25%"}}/></div><b>{fmtP(r?.sessionProfile.vwapLower)}</b></div><div className="qa-level"><span>VWAP + BAND</span><div className="qa-track"><div className="qa-fill" style={{width:"75%"}}/></div><b>{fmtP(r?.sessionProfile.vwapUpper)}</b></div></div><p className="qa-sub">HVN {r?.sessionProfile.hvn.length??0} · LVN {r?.sessionProfile.lvn.length??0} · CVD {fmtP(r?.sessionProfile.cvd)}. {r?.sessionProfile.reason}</p></>)}

        {card("03","Advanced Market Structure",r?.advancedMarketStructure.available?"STRUCTURE CALCULATED":"STRUCTURE WITHHELD",!result?<p className="qa-sub">Awaiting confirmed swing and internal pivots, BOS / CHoCH events and Fibonacci structure.</p>:<><div className="qa-value">{r?.advancedMarketStructure.swingTrend??"—"} SWING</div><div className="qa-pair"><div><small>SWING HIGH · {r?.advancedMarketStructure.swingHighLabel}</small><b>{fmtP(r?.advancedMarketStructure.swingHigh)}</b></div><div><small>SWING LOW · {r?.advancedMarketStructure.swingLowLabel}</small><b>{fmtP(r?.advancedMarketStructure.swingLow)}</b></div><div><small>INTERNAL TREND</small><b>{r?.advancedMarketStructure.internalTrend??"—"}</b></div><div><small>LATEST STRUCTURE EVENT</small><b>{r?.advancedMarketStructure.swingEvent?.label??"No new break"}</b></div></div><p className="qa-sub">Equilibrium {fmtP(r?.advancedMarketStructure.fib.equilibrium)} · Golden zone {fmtP(r?.advancedMarketStructure.fib.goldenBottom)} – {fmtP(r?.advancedMarketStructure.fib.goldenTop)}. LW 1-2-3: {r?.advancedMarketStructure.lw123Status}.</p></>)}

        {card("04","Fractal Theory",r?.fractalTheory.available?"FRACTAL LEVELS CALCULATED":"FRACTAL READING WITHHELD",!result?<p className="qa-sub">Awaiting configured range, quarter subdivisions, confirmed pivots and trendline reactions.</p>:<><div className="qa-value">{fmtP(r?.fractalTheory.nearestLevel)} · {r?.fractalTheory.subdivision}</div><div className="qa-pair"><div><small>BASE RANGE</small><b>{fmtP(r?.fractalTheory.baseRange)}</b></div><div><small>RANGE ANCHOR</small><b>{fmtP(r?.fractalTheory.rangeAnchor)}</b></div><div><small>LAST FRACTAL HIGH</small><b>{fmtP(r?.fractalTheory.lastFractalHigh)}</b></div><div><small>LAST FRACTAL LOW</small><b>{fmtP(r?.fractalTheory.lastFractalLow)}</b></div></div><p className="qa-sub">Quarter size {fmtP(r?.fractalTheory.quarterSize)} · cycle distance {fmtP(r?.fractalTheory.cycleDistance)} · tolerance {fmtP(r?.fractalTheory.tolerance)}.</p><span className="qa-pill">{r?.fractalTheory.trendlineStatus}</span></>)}

        {card("05","Monte Carlo Projections",r?.monteCarlo.available?"SIMULATION AVAILABLE":"SIMULATION WITHHELD",!result?<p className="qa-sub">Awaiting historical-return sampling and the configured forward simulation.</p>:<><div className="qa-value">{fmtP(r?.monteCarlo.finishHigherProbability)}% finish higher</div><div className="qa-pair"><div><small>EXPECTED MEAN PRICE</small><b>{fmtP(r?.monteCarlo.meanPrice)}</b></div><div><small>EXPECTED RETURN</small><b>{fmtP(r?.monteCarlo.expectedReturnPct)}%</b></div><div><small>68% PRICE BAND</small><b>{fmtP(r?.monteCarlo.finalBands?.lower68)} – {fmtP(r?.monteCarlo.finalBands?.upper68)}</b></div><div><small>95% PRICE BAND</small><b>{fmtP(r?.monteCarlo.finalBands?.lower95)} – {fmtP(r?.monteCarlo.finalBands?.upper95)}</b></div></div><p className="qa-sub">{r?.monteCarlo.simulations} paths · {r?.monteCarlo.horizon} bars · {r?.monteCarlo.samplingMode} · finish lower {fmtP(r?.monteCarlo.finishLowerProbability)}%.</p><p className="qa-sub">90% band touch: upper {fmtP(r?.monteCarlo.touch90UpperProbability)}% / lower {fmtP(r?.monteCarlo.touch90LowerProbability)}%. Statistical paths are not price targets.</p></>)}

        {card("06","Larry Williams Probability",r?.larryWilliams.available?"PROBABLE LEVELS CALCULATED":"PROJECTION WITHHELD",!result?<p className="qa-sub">Awaiting the previous completed New York 17:00 session and its probable high / low projection.</p>:<><div className="qa-value">{r?.larryWilliams.state??"—"}</div><div className="qa-pair"><div><small>PROBABLE HIGH</small><b>{fmtP(r?.larryWilliams.probableHigh)}</b></div><div><small>PROBABLE LOW</small><b>{fmtP(r?.larryWilliams.probableLow)}</b></div><div><small>FAIR VALUE</small><b>{fmtP(r?.larryWilliams.fairValue)}</b></div><div><small>LIVE PRICE</small><b>{fmtP(price)}</b></div></div><div className="qa-pair"><div><small>UPPER OVERSHOOT</small><b>{fmtP(r?.larryWilliams.overshootHigh)}</b></div><div><small>LOWER OVERSHOOT</small><b>{fmtP(r?.larryWilliams.overshootLow)}</b></div></div><p className="qa-sub">High touched {r?.larryWilliams.touchedHigh?"yes":"no"} · rejected {r?.larryWilliams.rejectedHigh?"yes":"no"}; low touched {r?.larryWilliams.touchedLow?"yes":"no"} · rejected {r?.larryWilliams.rejectedLow?"yes":"no"}.</p></>)}

        {card("07","Bookmap Order Flow",r?.bookmap.available?"ORDER-FLOW ESTIMATE AVAILABLE":"ORDER-FLOW WITHHELD",!result?<p className="qa-sub">Awaiting source volume lookback, estimated delta, imbalance, absorption and continuation context.</p>:<><div className="qa-value">{String(r?.bookmap.metrics?.orderFlow??"NO CONFIRMED IMBALANCE")}</div><div className="qa-pair"><div><small>ESTIMATED DELTA</small><b>{fmtP(r?.bookmap.metrics?.estimatedDelta as number|null)}</b></div><div><small>DELTA %</small><b>{fmtP(r?.bookmap.metrics?.deltaPercent as number|null)}%</b></div><div><small>VOLUME CONDITION</small><b>{String(r?.bookmap.metrics?.volumeCondition??"—")}</b></div><div><small>ABSORPTION</small><b>{String(r?.bookmap.metrics?.absorption??"—")}</b></div></div><p className="qa-sub">{r?.bookmap.signals.length?r.bookmap.signals.join(" · "):"No source-defined order-flow event confirmed."}</p></>)}

        {card("08","Asset Market Valuation",r?.iavm.available?"VALUATION MODEL AVAILABLE":"VALUATION WITHHELD",!result?<p className="qa-sub">Awaiting original Gold valuation drivers, fair value, deviation and qualified demand / supply zones.</p>:<><div className="qa-value">{r?.iavm.available?fmtP(r.iavm.score)+" / 100":"WITHHELD"}</div><div className="qa-pair"><div><small>VALUATION REGIME</small><b>{r?.iavm.regime??"—"}</b></div><div><small>FAIR VALUE</small><b>{fmtP(r?.iavm.fairValue)}</b></div><div><small>Z-SCORE</small><b>{fmtP(r?.iavm.zScore)}</b></div><div><small>DEVIATION</small><b>{fmtP(r?.iavm.relativeDeviationPct)}%</b></div></div><div className="qa-pair"><div><small>DEMAND ZONE</small><b>{r?.iavmLayer3.demand?fmtP(r.iavmLayer3.demand.bottom)+" – "+fmtP(r.iavmLayer3.demand.top):"—"}</b></div><div><small>SUPPLY ZONE</small><b>{r?.iavmLayer3.supply?fmtP(r.iavmLayer3.supply.bottom)+" – "+fmtP(r.iavmLayer3.supply.top):"—"}</b></div></div><p className="qa-sub">{r?.iavmLayer3.longConfirmed?"LONG STRUCTURE CONFIRMED":r?.iavmLayer3.shortConfirmed?"SHORT STRUCTURE CONFIRMED":"No valuation-qualified structure confirmation"} · 24-bar calibration under n={r?.iavmLayer3.calibration.underCount}, over n={r?.iavmLayer3.calibration.overCount}.</p></>)}
      </section>

      <section className="qa-verdict">
        <div className="qa-verdicttop"><h2>03 / Integrated market verdict</h2><span className="qa-wait">{result?"WAIT":"AWAITING DATA"}</span></div>
        <div className="qa-verdictgrid">
          <div><small>DIRECTIONAL BIAS</small><b>{result?"NOT CONVERGED":"—"}</b></div>
          <div><small>ENTRY READINESS</small><b>NOT VALIDATED</b></div>
          <div><small>ENTRY / STOP / TARGET</small><b>WITHHELD</b></div>
          <div><small>MODEL AGREEMENT</small><b>NOT ESTABLISHED</b></div>
        </div>
        <p className="qa-explain">{!result?"Run the market analysis to populate the eight independent readings.":result.tradePlan.reason+" The current API does not yet validate a complete source-defined entry, invalidation, stop and target sequence, so the collective verdict remains WAIT. Larry Williams projected highs/lows and Monte Carlo probability bands are treated as context—not standalone trade triggers."}</p>
        <p className="qa-explain">No synthetic consensus score or directional probability is manufactured from incomplete or unavailable modules. The analyzer will only publish a BUY or SELL decision when the relevant original conditions and confirmations are implemented and satisfied.</p>
      </section>
      <footer className="qa-footer">VaultTrades Quant Analyzer · Educational market analysis and decision support. It does not place orders or guarantee outcomes. Trading involves risk; verify market data and make independent risk decisions.</footer>
    </div>
  </main>;
}
