"use client";

import { useCallback,useEffect,useMemo,useState } from "react";
import { LiveMarketChart } from "../analyzer/LiveMarketChart";

type Candle={datetime:string;open:number;high:number;low:number;close:number;volume:number|null};
type Reading=Record<string,any>;
type Payload={
 success:boolean;
 data?:{symbol:string;currentPrice:number|null;currentPriceTimestamp:string|null;fetchedAt:string;candles:Candle[]};
 marketOverview?:{currentPrice:number|null;priceTimestamp:string|null;fetchedAt:string;provider:string;swingHigh:number|null;swingLow:number|null;internalHigh:number|null;internalLow:number|null;structure:string;probableHigh:number|null;probableLow:number|null;overshootHigh:number|null;overshootLow:number|null;fairValueProjection:number|null;fractalHigh:number|null;fractalLow:number|null;valuation:{score:number|null;classification:string;fairValue:number|null;upperBand:number|null;lowerBand:number|null};probabilities:Reading};
 goldSession?:Reading|null;sourceReadings?:Record<string,Reading>;tradePlan?:{status:string;reason:string};error?:string;
};
const money=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)?v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}):"—";
const percent=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)?v.toFixed(1)+"%":"—";
const text=(v:unknown)=>v==null||v===""?"—":typeof v==="number"?money(v):String(v);
function Value({label,value,accent,background}:{label:string;value:unknown;accent?:string;background?:string}){return <div style={{background:background??"#fffdf8",border:"1px solid #ded8ca",borderRadius:9,padding:"8px 9px",minWidth:0}}><div style={{fontSize:9,color:"#586170",letterSpacing:".055em",textTransform:"uppercase",lineHeight:1.25}}>{label}</div><div style={{fontSize:14,fontWeight:800,color:accent??"#171b24",marginTop:4,overflowWrap:"anywhere"}}>{text(value)}</div></div>}
function Section({title,children}:{title:string;children:React.ReactNode}){return <section style={{background:"#fffdf8",border:"1px solid #ded8ca",borderRadius:12,padding:13,marginTop:12}}><div style={{fontSize:11,fontWeight:850,color:"#8a6415",letterSpacing:".08em",marginBottom:10}}>{title}</div>{children}</section>}
function Trend({tf,reading,note}:{tf:string;reading:unknown;note?:string}){const value=String(reading??"WAIT").toUpperCase();const bullish=/BULL|BUY/.test(value),bearish=/BEAR|SELL/.test(value);return <div style={{background:bullish?"#e5f4e9":bearish?"#fae7e7":"#efeee9",border:"1px solid "+(bullish?"#9bc9a8":bearish?"#dfaaaa":"#d8d4ca"),borderRadius:9,padding:9}}><div style={{fontSize:9,color:"#586170"}}>{tf}</div><div style={{fontSize:13,fontWeight:900,color:bullish?"#176b35":bearish?"#a52d32":"#625d50",marginTop:3}}>{value}</div><div style={{fontSize:10,color:"#424b59",marginTop:4,lineHeight:1.3}}>{note||"Structure reference"}</div></div>}
export default function QuantAnalyzerPage(){
 const [timeframe,setTimeframe]=useState("5m"),[result,setResult]=useState<Payload|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(""),[updated,setUpdated]=useState<string|null>(null);
 const refresh=useCallback(async()=>{setLoading(true);try{const r=await fetch("/api/quant-analysis?symbol=XAUUSD&timeframe="+encodeURIComponent(timeframe)+"&outputsize=1800",{cache:"no-store"});const j=await r.json();if(!r.ok||!j.success)throw new Error(j.error||"Market analysis is unavailable.");setResult(j);setError("");setUpdated(new Date().toISOString());}catch(e){setError(e instanceof Error?e.message:"Unable to refresh market analysis.");}finally{setLoading(false);}},[timeframe]);
 useEffect(()=>{void refresh();const t=window.setInterval(()=>void refresh(),60000);return()=>window.clearInterval(t);},[refresh]);
 const o=result?.marketOverview,src=result?.sourceReadings??{},pine=src.pineSource??{},structure=pine.trend??{},valuation=src.iavm??{},prob=src.monteCarlo??{},larry=src.larryWilliams??{},fractal=src.fractalTheory??{},sd=pine.supplyDemand??{},bookmap=src.bookmap??{},volume=bookmap.metrics??{},profile=src.sessionProfile??{},session=result?.goldSession??{},plan=pine.tradePlan??result?.tradePlan??{};
 const candles=result?.data?.candles??[];
 const last=candles.at(-1),current=o?.currentPrice??result?.data?.currentPrice??last?.close??null;
 const rawSwingHigh=structure.h1?structure.h1.high:o?.swingHigh,rawSwingLow=structure.h1?structure.h1.low:o?.swingLow;
 const swingRangeValid=typeof rawSwingHigh==="number"&&typeof rawSwingLow==="number"&&rawSwingHigh>rawSwingLow;
 const swingHigh=swingRangeValid?rawSwingHigh:null,swingLow=swingRangeValid?rawSwingLow:null;
 const bands=prob.finalBands??null;
 const fractalGridBelow=fractal.available&&fractal.quarterSize>0?fractal.rangeAnchor+Math.floor((Number(current)-fractal.rangeAnchor)/fractal.quarterSize)*fractal.quarterSize:null;
 const fractalGridAbove=fractal.available&&fractal.quarterSize>0?fractal.rangeAnchor+Math.ceil((Number(current)-fractal.rangeAnchor)/fractal.quarterSize)*fractal.quarterSize:null;
 const votes=pine.votes??{};
 const moduleVotes=[
  {name:"Asset valuation",value:votes.valuation===1?"BUY":votes.valuation===-1?"SELL":"NEUTRAL"},
  {name:"Midnight open",value:votes.midnightOpen===1?"BUY":votes.midnightOpen===-1?"SELL":"NEUTRAL"},
  {name:"Probable levels",value:votes.probableLevels===1?"BUY":votes.probableLevels===-1?"SELL":"NEUTRAL"},
  {name:"Path projection",value:prob.meanDirection??"UNAVAILABLE"},
  {name:"Fractal grid",value:fractal.available?money(fractalGridBelow)+" / "+money(fractalGridAbove):"—"},
  {name:"Market structure",value:votes.marketStructure===1?"BUY":votes.marketStructure===-1?"SELL":"NEUTRAL"},
  {name:"Supply and demand",value:votes.supplyDemand===1?"BUY":votes.supplyDemand===-1?"SELL":"NEUTRAL"},
  {name:"Volume · VWAP and delta",value:volume.orderFlow??"UNAVAILABLE"},
 ];
 const zoneText={high:larry.probableHigh,low:larry.probableLow,upper:larry.overshootHigh,lower:larry.overshootLow};
 const chartLevels=useMemo(()=>[
  ...(pine.midnightOpen==null?[]:[{label:"MIDNIGHT OPEN",price:pine.midnightOpen,color:"#e6a34a"}]),
  ...(pine.trend?.h1?.high==null?[]:[{label:"H1 SWING HIGH",price:pine.trend.h1.high,color:"#e58b65"}]),
  ...(pine.trend?.h1?.low==null?[]:[{label:"H1 SWING LOW",price:pine.trend.h1.low,color:"#58c9a5"}]),
  ...(larry.fairValue==null?[]:[{label:"LARRY WILLIAMS FAIR VALUE / PIVOT",price:larry.fairValue,color:"#424b59"}]),
  ...(larry.probableHigh==null?[]:[{label:"LARRY WILLIAMS PROBABLE HIGH",price:larry.probableHigh,color:"#e58b65"}]),
  ...(larry.probableLow==null?[]:[{label:"LARRY WILLIAMS PROBABLE LOW",price:larry.probableLow,color:"#58c9a5"}]),
  ...(larry.overshootHigh==null?[]:[{label:"LARRY WILLIAMS UPPER OVERSHOOT",price:larry.overshootHigh,color:"#e58b65"}]),
  ...(larry.overshootLow==null?[]:[{label:"LARRY WILLIAMS LOWER OVERSHOOT",price:larry.overshootLow,color:"#58c9a5"}]),
  ...(valuation.fairValue==null?[]:[{label:"IAVM FAIR VALUE",price:valuation.fairValue,color:"#c6a65b"}]),
  ...(valuation.upperBand==null?[]:[{label:"IAVM UPPER BAND",price:valuation.upperBand,color:"#d58a72"}]),
  ...(valuation.lowerBand==null?[]:[{label:"IAVM LOWER BAND",price:valuation.lowerBand,color:"#72bda5"}]),
 ],[pine,valuation,larry]);
 const chartZones=useMemo(()=>[
  ...(pine.zones?.buy?.low!=null&&pine.zones?.buy?.high!=null?[{label:"BUY PULLBACK · FIB 0.618–0.786",bottom:pine.zones.buy.low,top:pine.zones.buy.high,color:"#2ecc71"}]:[]),
  ...(pine.zones?.sell?.low!=null&&pine.zones?.sell?.high!=null?[{label:"SELL PULLBACK · FIB 0.618–0.786",bottom:pine.zones.sell.low,top:pine.zones.sell.high,color:"#e5484d"}]:[]),
 ],[pine]);
 return <main style={{maxWidth:900,margin:"0 auto",padding:"14px 12px 38px",color:"#171b24",background:"#f5f3ed",minHeight:"100vh"}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}>
   <div><div style={{fontSize:12,fontWeight:850,letterSpacing:".09em",color:"#8a6415"}}>VAULTTRADES</div><div style={{fontSize:11,color:"#586170"}}>QUANT ANALYZER · TRADE IDEA</div></div>
   <div style={{display:"flex",gap:7,alignItems:"center"}}><select aria-label="Analysis timeframe" value={timeframe} onChange={e=>setTimeframe(e.target.value)} style={{background:"#fffdf8",color:"#171b24",border:"1px solid #344151",borderRadius:8,padding:"8px 9px"}}>{["1m","5m","15m","30m","1H"].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>void refresh()} disabled={loading} style={{background:"#a77b1e",color:"#ffffff",border:0,borderRadius:8,padding:"9px 13px",fontWeight:850}}>{loading?"Refreshing…":"Refresh"}</button></div>
  </div>
  {error&&<div style={{marginTop:12,padding:10,borderRadius:9,background:"#3a2025",color:"#ffd6d6",fontSize:12}}>{error}</div>}
  <section style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",gap:10,marginTop:15}}>
   <div><div style={{fontSize:36,fontWeight:900,lineHeight:1.05}}>XAUUSD</div><div style={{fontSize:12,color:"#586170",marginTop:4}}>Gold vs US Dollar · Spot</div><div style={{fontSize:11,color:"#586170",marginTop:4}}>As of {o?.priceTimestamp??result?.data?.currentPriceTimestamp??last?.datetime??"—"}</div></div>
   <div style={{textAlign:"right"}}><div style={{fontSize:10,color:"#586170",letterSpacing:".07em"}}>CURRENT PRICE</div><div style={{fontSize:29,fontWeight:900}}>{money(current)}</div></div>
  </section>
  <section style={{marginTop:13,background:"#fffdf8",border:"1px solid #ded8ca",borderRadius:12,padding:14,display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}>
   <div><div style={{fontSize:10,color:"#586170",letterSpacing:".08em"}}>COLLECTIVE MARKET VERDICT</div><div style={{fontSize:25,fontWeight:950,color:plan.triggerConfirmed?"#2ecc71":"#f2b632",marginTop:3}}>{plan.status??"NO TRADE"}</div><div style={{fontSize:11,color:"#424b59",marginTop:4,maxWidth:550}}>{result?.tradePlan?.reason??"Market context remains available while the complete trade conditions are evaluated."}</div></div>
   <div style={{fontSize:10,color:"#586170",textAlign:"right",whiteSpace:"nowrap"}}>H1 · M15 · M5<br/>Multi-timeframe</div>
  </section>
  <Section title="MARKET CHART · LIVE SPOT PRICE">
   {candles.length?<LiveMarketChart symbol="XAUUSD" candles={candles} referenceLevels={chartLevels} referenceZones={chartZones}/>:<div style={{padding:22,color:"#586170",textAlign:"center"}}>Waiting for spot candles…</div>}
   <div style={{fontSize:10,color:"#586170",marginTop:7}}>Candles are market data. Model references are shown separately below.</div>
  </Section>
  <Section title="MARKET STRUCTURE">
   <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:8}}>
    <Trend tf="H1" reading={structure.h1?.trend===1?"BULLISH":structure.h1?.trend===-1?"BEARISH":"NEUTRAL"} note={"Swing high "+money(structure.h1?.high)+" · low "+money(structure.h1?.low)}/>
    <Trend tf="M15" reading={structure.m15?.trend===1?"BULLISH":structure.m15?.trend===-1?"BEARISH":"NEUTRAL"} note={"Swing high "+money(structure.m15?.high)+" · low "+money(structure.m15?.low)}/>
    <Trend tf="M5" reading={structure.m5?.trend===1?"BULLISH":structure.m5?.trend===-1?"BEARISH":"NEUTRAL"} note={"M5 structure trigger · "+String(plan.triggerConfirmed?"CONFIRMED":"WAIT")}/>
   </div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8,marginTop:8}}><Value label="Confirmed swing high" value={swingHigh}/><Value label="Confirmed swing low" value={swingLow}/></div>
   {!swingRangeValid&&<div style={{marginTop:6,fontSize:11,color:"#a52d32"}}>H1 swing levels are not an ordered range. Values withheld until a valid confirmed high/low pair is available.</div>}
  </Section>
  <Section title="EXPECTED PRICE ZONES · MODEL OUTPUT">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7}}>
    <Value label="Probable high" value={zoneText.high} background="#faeeee" accent="#a52d32"/>
    <Value label="Probable low" value={zoneText.low} background="#eaf3f7" accent="#245a78"/>
    <Value label="Upper overshoot" value={zoneText.upper} background="#e5f4e9" accent="#176b35"/>
    <Value label="Lower overshoot" value={zoneText.lower} background="#fae7e7" accent="#a52d32"/>
   </div>
   <div style={{display:"flex",justifyContent:"center",marginTop:7}}>
    <div style={{width:"50%",minWidth:0}}><Value label="Larry Williams fair value / pivot" value={larry.fairValue} background="#efeee9" accent="#625d50"/></div>
   </div>
   <div style={{marginTop:7}}>
    <Value label="Midnight open · standalone session reference" value={pine.midnightOpen} background={votes.midnightOpen===1?"#e5f4e9":votes.midnightOpen===-1?"#fae7e7":"#efeee9"} accent={votes.midnightOpen===1?"#176b35":votes.midnightOpen===-1?"#a52d32":"#625d50"}/>
   </div>
   <div style={{fontSize:9,fontWeight:800,color:"#8a6415",letterSpacing:".06em",marginTop:10,marginBottom:6}}>IAVM VALUATION RANGE</div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7}}>
    <Value label="IAVM fair value" value={valuation.fairValue} background="#efeee9" accent="#625d50"/>
    <Value label="Valuation score" value={percent(valuation.score)} background="#efeee9" accent="#625d50"/>
    <Value label="Upper valuation band" value={valuation.upperBand} background="#e5f4e9" accent="#176b35"/>
    <Value label="Lower valuation band" value={valuation.lowerBand} background="#fae7e7" accent="#a52d32"/>
    <Value label="Valuation state" value={valuation.classification??valuation.regime??"UNAVAILABLE"}/>
    <Value label="Deviation from fair value" value={percent(valuation.relativeDeviationPct)}/>
    <Value label="Valuation z-score" value={text(valuation.zScore)}/>
   </div>
   <div style={{fontSize:9,fontWeight:800,color:"#8a6415",letterSpacing:".06em",marginTop:10,marginBottom:6}}>SUPPLY & DEMAND · PARALLEL ZONES</div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7}}>
    <Value label="Demand zone" value={sd.demand?money(sd.demand.bottom)+" – "+money(sd.demand.top):"—"} background="#e5f4e9" accent="#176b35"/>
    <Value label="Supply zone" value={sd.supply?money(sd.supply.bottom)+" – "+money(sd.supply.top):"—"} background="#fae7e7" accent="#a52d32"/>
   </div>
   <div style={{fontSize:9,fontWeight:800,color:"#8a6415",letterSpacing:".06em",marginTop:10,marginBottom:6}}>FRACTAL GRID</div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7}}>
    <Value label="Grid below" value={fractalGridBelow}/><Value label="Grid above" value={fractalGridAbove}/>
   </div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7,marginTop:7}}>
    <Value label="Session VWAP" value={profile.vwap}/>
    <Value label="Bookmap estimated candle delta" value={volume.estimatedDelta}/>
    <Value label="Estimated delta percentage" value={percent(volume.deltaPercent)}/>
    <Value label="Bookmap absorption" value={volume.absorption??"UNAVAILABLE"}/>
    <Value label="Session cumulative delta" value={profile.cvd}/>
   </div>
  </Section>
  <Section title="PROBABILITY & PATH PROJECTION">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8}}>
    <Value label="Simulated paths" value={prob.simulations}/><Value label="Projection horizon" value={prob.horizon}/>
    <Value label="Finish higher" value={percent(prob.finishHigherProbability)}/><Value label="Finish lower" value={percent(prob.finishLowerProbability)}/>
    <Value label="Projected 68% range" value={bands?money(bands.lower68)+" – "+money(bands.upper68):"—"}/>
    <Value label="Projected 90% range" value={bands?money(bands.lower90)+" – "+money(bands.upper90):"—"}/>
    <Value label="Projected 95% range" value={bands?money(bands.lower95)+" – "+money(bands.upper95):"—"}/>
    <Value label="Mean expected price" value={prob.meanPrice}/><Value label="Expected return" value={percent(prob.expectedReturnPct)}/>
    <Value label="Touch 90% upper / lower" value={percent(prob.touch90UpperProbability)+" / "+percent(prob.touch90LowerProbability)}/>
    <Value label="Touch 95% upper / lower" value={percent(prob.touch95UpperProbability)+" / "+percent(prob.touch95LowerProbability)}/>
    <Value label="Finish beyond 95% upper / lower" value={percent(prob.finishBeyond95UpperProbability)+" / "+percent(prob.finishBelow95LowerProbability)}/>
    <Value label="Projected direction" value={prob.meanDirection??"UNAVAILABLE"}/>
   </div>
   {prob.reason&&<div style={{fontSize:10,color:"#586170",marginTop:8,lineHeight:1.45}}>{prob.reason}</div>}
  </Section>
  <Section title="MODEL BIAS & CONFIRMATIONS">
   <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:8}}>
    <Value label="Weighted bias score" value={pine.bias?.score}/>
    <Value label="Directional bias" value={pine.bias?.direction===1?"BUY":pine.bias?.direction===-1?"SELL":"NEUTRAL"}/>
    <Value label="Independent confirmations" value={pine.bias?pine.bias.confirmations+" / 7":"—"}/>
   </div>
  </Section>
  <Section title="EIGHT SOURCE COMPONENTS">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7}}>
    {moduleVotes.map((x,i)=><div key={x.name} style={{background:"#fffdf8",border:"1px solid #ded8ca",borderRadius:9,padding:9,display:"flex",gap:8,alignItems:"center"}}><div style={{fontSize:11,color:"#8a6415",fontWeight:850,width:20}}>{i+1}</div><div style={{minWidth:0}}><div style={{fontSize:11,color:"#586170"}}>{x.name}</div><div style={{fontSize:12,fontWeight:750,marginTop:3,overflowWrap:"anywhere"}}>{text(x.value)}</div></div></div>)}
   </div>
  </Section>
  <Section title="POTENTIAL PULLBACK ZONES · SOURCE FIBONACCI RANGE">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8}}>
    <Value label="Potential buy pullback zone" value={pine.zones?.buy?.low!=null?money(pine.zones.buy.low)+" – "+money(pine.zones.buy.high):"Awaiting M15 swing range"}/>
    <Value label="Potential sell pullback zone" value={pine.zones?.sell?.low!=null?money(pine.zones.sell.low)+" – "+money(pine.zones.sell.high):"Awaiting M15 swing range"}/>
   </div>
  </Section>
  <Section title="TRADE PLAN · ONLY WHEN QUALIFIED">
   <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:7}}>
    <Value label="Entry zone" value={plan.planAvailable?money(plan.entryLow)+" – "+money(plan.entryHigh):"Not qualified"}/><Value label="Invalidation" value={plan.planAvailable?plan.stop:"—"}/><Value label="TP1" value={plan.planAvailable?plan.tp1:"—"}/><Value label="TP2" value={plan.planAvailable?plan.tp2:"—"}/>
   </div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8,marginTop:8}}>
    <Value label="Final projection" value={plan.planAvailable?plan.final:"—"}/>
    <Value label="Reward : risk to TP1" value={plan.planAvailable&&plan.rewardRisk!=null?Number(plan.rewardRisk).toFixed(2)+" : 1":"—"}/>
    <Value label="TP1 probability" value={plan.planAvailable?percent(plan.probabilities?.tp1):"—"}/>
    <Value label="TP2 probability" value={plan.planAvailable?percent(plan.probabilities?.tp2):"—"}/>
    <Value label="Stop-first probability" value={plan.planAvailable?percent(plan.probabilities?.stop):"—"}/>
    <Value label="Zone confluence" value={plan.planAvailable?plan.zoneConfluence+" · "+plan.confluenceText:"—"}/>
   </div>
   <div style={{fontSize:11,color:"#586170",marginTop:9}}>{plan.reason??"The complete source-defined qualification rules have not been met."}</div>
  </Section>
  <footer style={{fontSize:10,color:"#778392",textAlign:"center",marginTop:14}}>Educational market analysis · Not a trade execution service · Last refreshed {updated?new Date(updated).toLocaleTimeString():"—"}</footer>
 </main>;
}
