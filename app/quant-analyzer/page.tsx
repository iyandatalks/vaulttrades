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
function Value({label,value,accent}:{label:string;value:unknown;accent?:string}){return <div style={{background:"#121923",border:"1px solid #1f2a37",borderRadius:10,padding:"10px 11px",minWidth:0}}><div style={{fontSize:10,color:"#8b98a8",letterSpacing:".06em",textTransform:"uppercase"}}>{label}</div><div style={{fontSize:15,fontWeight:750,color:accent??"#e8edf3",marginTop:5,overflowWrap:"anywhere"}}>{text(value)}</div></div>}
function Section({title,children}:{title:string;children:React.ReactNode}){return <section style={{background:"#0e151e",border:"1px solid #202b38",borderRadius:12,padding:13,marginTop:12}}><div style={{fontSize:11,fontWeight:850,color:"#f2b632",letterSpacing:".08em",marginBottom:10}}>{title}</div>{children}</section>}
function Trend({tf,reading,note}:{tf:string;reading:unknown;note?:string}){const value=String(reading??"WAIT").toUpperCase();const bullish=/BULL|BUY/.test(value),bearish=/BEAR|SELL/.test(value);return <div style={{background:"#121923",border:"1px solid #1f2a37",borderRadius:10,padding:11}}><div style={{fontSize:10,color:"#8b98a8"}}>{tf}</div><div style={{fontSize:14,fontWeight:850,color:bullish?"#2ecc71":bearish?"#e5484d":"#f2b632",marginTop:4}}>{value}</div><div style={{fontSize:11,color:"#9aa7b6",marginTop:5,lineHeight:1.4}}>{note||"Structure reference"}</div></div>}
export default function QuantAnalyzerPage(){
 const [timeframe,setTimeframe]=useState("5m"),[result,setResult]=useState<Payload|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(""),[updated,setUpdated]=useState<string|null>(null);
 const refresh=useCallback(async()=>{setLoading(true);try{const r=await fetch("/api/quant-analysis?symbol=XAUUSD&timeframe="+encodeURIComponent(timeframe)+"&outputsize=1800",{cache:"no-store"});const j=await r.json();if(!r.ok||!j.success)throw new Error(j.error||"Market analysis is unavailable.");setResult(j);setError("");setUpdated(new Date().toISOString());}catch(e){setError(e instanceof Error?e.message:"Unable to refresh market analysis.");}finally{setLoading(false);}},[timeframe]);
 useEffect(()=>{void refresh();const t=window.setInterval(()=>void refresh(),60000);return()=>window.clearInterval(t);},[refresh]);
 const o=result?.marketOverview,src=result?.sourceReadings??{},structure=src.advancedMarketStructure??{},valuation=src.iavm??{},prob=src.monteCarlo??{},levels=src.larryWilliams??{},fractal=src.fractalTheory??{},sd=src.iavmLayer3??{},volume=src.bookmap??{},profile=src.sessionProfile??{},session=result?.goldSession??{};
 const candles=result?.data?.candles??[];
 const last=candles.at(-1),current=o?.currentPrice??result?.data?.currentPrice??last?.close??null;
 const swingHigh=structure.swingHigh??o?.swingHigh,swingLow=structure.swingLow??o?.swingLow;
 const bands=prob.finalBands??o?.probabilities?.finalBands;
 const moduleVotes=[
  {name:"Valuation",value:valuation.score==null?"AWAITING DRIVER DATA":valuation.classification??"—"},
  {name:"Midnight open",value:session.bias??"WAITING"},
  {name:"Probable levels",value:levels.state??"—"},
  {name:"Path projection",value:prob.meanDirection??"—"},
  {name:"Fractal grid",value:fractal.nearestLevel??"—"},
  {name:"Market structure",value:structure.swingTrend??"—"},
  {name:"Supply & demand",value:sd.demand||sd.supply?"ZONES CALCULATED":"AWAITING QUALIFIED ZONES"},
  {name:"Volume",value:volume.metrics?.orderFlow??"—"},
 ];
 const zoneText=levels.available?{high:levels.probableHigh,low:levels.probableLow,upper:levels.overshootHigh,lower:levels.overshootLow}:{high:o?.probableHigh,low:o?.probableLow,upper:o?.overshootHigh,lower:o?.overshootLow};
 const chartLevels=useMemo(()=>({buySide:null,sellSide:null}),[]);
 return <main style={{maxWidth:900,margin:"0 auto",padding:"14px 12px 38px",color:"#e8edf3"}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"}}>
   <div><div style={{fontSize:12,fontWeight:850,letterSpacing:".09em",color:"#f2b632"}}>VAULTTRADES</div><div style={{fontSize:11,color:"#8b98a8"}}>QUANT ANALYZER · TRADE IDEA</div></div>
   <div style={{display:"flex",gap:7,alignItems:"center"}}><select aria-label="Analysis timeframe" value={timeframe} onChange={e=>setTimeframe(e.target.value)} style={{background:"#121923",color:"#e8edf3",border:"1px solid #344151",borderRadius:8,padding:"8px 9px"}}>{["1m","5m","15m","30m","1H"].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>void refresh()} disabled={loading} style={{background:"#f2b632",color:"#10151c",border:0,borderRadius:8,padding:"9px 13px",fontWeight:850}}>{loading?"Refreshing…":"Refresh"}</button></div>
  </div>
  {error&&<div style={{marginTop:12,padding:10,borderRadius:9,background:"#3a2025",color:"#ffd6d6",fontSize:12}}>{error}</div>}
  <section style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",gap:10,marginTop:15}}>
   <div><div style={{fontSize:36,fontWeight:900,lineHeight:1.05}}>XAUUSD</div><div style={{fontSize:12,color:"#8b98a8",marginTop:4}}>Gold vs US Dollar · Spot</div><div style={{fontSize:11,color:"#8b98a8",marginTop:4}}>As of {o?.priceTimestamp??result?.data?.currentPriceTimestamp??last?.datetime??"—"}</div></div>
   <div style={{textAlign:"right"}}><div style={{fontSize:10,color:"#8b98a8",letterSpacing:".07em"}}>CURRENT PRICE</div><div style={{fontSize:29,fontWeight:900}}>{money(current)}</div></div>
  </section>
  <section style={{marginTop:13,background:"#121923",border:"1px solid #344151",borderRadius:12,padding:14,display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}>
   <div><div style={{fontSize:10,color:"#8b98a8",letterSpacing:".08em"}}>COLLECTIVE MARKET VERDICT</div><div style={{fontSize:25,fontWeight:950,color:"#f2b632",marginTop:3}}>NO TRADE</div><div style={{fontSize:11,color:"#aab4c2",marginTop:4,maxWidth:550}}>{result?.tradePlan?.reason??"Market context remains available while the complete trade conditions are evaluated."}</div></div>
   <div style={{fontSize:10,color:"#8b98a8",textAlign:"right",whiteSpace:"nowrap"}}>H1 · M15 · M5<br/>Multi-timeframe</div>
  </section>
  <Section title="MARKET CHART · LIVE SPOT PRICE">
   {candles.length?<LiveMarketChart symbol="XAUUSD" candles={candles} liquidityTargets={chartLevels}/>:<div style={{padding:22,color:"#9aa7b6",textAlign:"center"}}>Waiting for spot candles…</div>}
   <div style={{fontSize:10,color:"#8b98a8",marginTop:7}}>Candles are market data. Model references are shown separately below.</div>
  </Section>
  <Section title="MARKET STRUCTURE">
   <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:8}}>
    <Trend tf="H1" reading={structure.h1Trend??structure.swingTrend??"—"} note={"Swing high "+money(structure.h1SwingHigh??swingHigh)+" · low "+money(structure.h1SwingLow??swingLow)}/>
    <Trend tf="M15" reading={structure.m15Trend??"—"} note={"Swing high "+money(structure.m15SwingHigh)+" · low "+money(structure.m15SwingLow)}/>
    <Trend tf="M5" reading={structure.m5Trend??"—"} note={"Latest trigger context "+String(structure.m5Trigger??"WAIT")}/>
   </div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8,marginTop:8}}><Value label="Confirmed swing high" value={swingHigh}/><Value label="Confirmed swing low" value={swingLow}/></div>
  </Section>
  <Section title="EXPECTED PRICE ZONES · MODEL OUTPUT">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8}}>
    <Value label="Probable high" value={zoneText.high}/><Value label="Probable low" value={zoneText.low}/>
    <Value label="Upper overshoot" value={zoneText.upper}/><Value label="Lower overshoot" value={zoneText.lower}/>
    <Value label="IAVM fair value" value={valuation.fairValue}/><Value label="IAVM valuation score" value={valuation.score}/>
    <Value label="Upper valuation band" value={valuation.upperBand}/><Value label="Lower valuation band" value={valuation.lowerBand}/>
   </div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8,marginTop:8}}>
    <Value label="Demand zone" value={sd.demand?money(sd.demand.bottom)+" – "+money(sd.demand.top):"—"}/>
    <Value label="Supply zone" value={sd.supply?money(sd.supply.bottom)+" – "+money(sd.supply.top):"—"}/>
    <Value label="Fractal grid below" value={fractal.gridBelow??fractal.nearestLevel}/>
    <Value label="Fractal grid above" value={fractal.gridAbove??fractal.nextLevel}/>
   </div>
  </Section>
  <Section title="PROBABILITY & PATH PROJECTION">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8}}>
    <Value label="Simulated paths" value={prob.simulations}/><Value label="Projection horizon" value={prob.horizon}/>
    <Value label="Finish higher" value={percent(prob.finishHigherProbability)}/><Value label="Finish lower" value={percent(prob.finishLowerProbability)}/>
    <Value label="Projected 68% range" value={bands?money(bands.lower68)+" – "+money(bands.upper68):"—"}/>
    <Value label="Projected 90% range" value={bands?money(bands.lower90)+" – "+money(bands.upper90):"—"}/>
    <Value label="Expected return" value={percent(prob.expectedReturnPct)}/><Value label="Projected direction" value={prob.meanDirection}/>
   </div>
   {prob.reason&&<div style={{fontSize:10,color:"#8b98a8",marginTop:8,lineHeight:1.45}}>{prob.reason}</div>}
  </Section>
  <Section title="EIGHT SOURCE COMPONENTS">
   <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:7}}>
    {moduleVotes.map((x,i)=><div key={x.name} style={{background:"#121923",border:"1px solid #1f2a37",borderRadius:9,padding:9,display:"flex",gap:8,alignItems:"center"}}><div style={{fontSize:11,color:"#f2b632",fontWeight:850,width:20}}>{i+1}</div><div style={{minWidth:0}}><div style={{fontSize:11,color:"#9aa7b6"}}>{x.name}</div><div style={{fontSize:12,fontWeight:750,marginTop:3,overflowWrap:"anywhere"}}>{text(x.value)}</div></div></div>)}
   </div>
  </Section>
  <Section title="TRADE PLAN · ONLY WHEN QUALIFIED">
   <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:7}}>
    <Value label="Entry zone" value="—"/><Value label="Invalidation" value="—"/><Value label="TP1" value="—"/><Value label="TP2" value="—"/>
   </div>
   <div style={{fontSize:11,color:"#9aa7b6",marginTop:9}}>No entry, stop or target is published while the complete source-defined qualification rules remain unmet.</div>
  </Section>
  <footer style={{fontSize:10,color:"#778392",textAlign:"center",marginTop:14}}>Educational market analysis · Not a trade execution service · Last refreshed {updated?new Date(updated).toLocaleTimeString():"—"}</footer>
 </main>;
}
