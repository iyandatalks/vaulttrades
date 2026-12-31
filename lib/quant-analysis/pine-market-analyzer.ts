import type { MarketDataCandle } from "../market-data/twelvedata";

type TrendReading={trend:number;high:number|null;low:number|null};
type PinePlanInput={
 m5:MarketDataCandle[];m15:MarketDataCandle[];h1:MarketDataCandle[];
 valuationScore:number|null; valuationAvailable:boolean;
 priorDayProjection?:{fairValue:number|null;probableHigh:number|null;probableLow:number|null;upperOvershoot:number|null;lowerOvershoot:number|null};
 sourceStructure?:{h1?:{swingTrend:string;swingHigh:number|null;swingLow:number|null};m15?:{swingTrend:string;swingHigh:number|null;swingLow:number|null};m5?:{internalTrend:string;internalHigh:number|null;internalLow:number|null};m5Previous?:{internalTrend:string}};
 fractal?:{available:boolean;quarterSize:number;rangeAnchor:number;nearestLevel:number|null};
 monteCarlo?:{available:boolean;meanPrice:number|null;finalBands:{lower68:number;upper68:number;lower90:number;upper90:number;lower95:number;upper95:number}|null};
 bookmap?:{available:boolean;metrics:{estimatedDelta:number;deltaPercent:number;absorption:string;orderFlow:string}|null};
 sessionProfile?:{available:boolean;vwap:number|null;cvd:number|null};
 iavmZones?:{demand:{bottom:number;top:number}|null;supply:{bottom:number;top:number}|null};
};
const finite=(v:number|null|undefined):v is number=>typeof v==="number"&&Number.isFinite(v);
const ts=(s:string)=>{const d=new Date(s.includes("T")?s:s.replace(" ","T")+"Z");return d.getTime();};
function mean(a:number[]){return a.length?a.reduce((x,y)=>x+y,0)/a.length:null;}
function rma(values:number[],length:number){let seed=0,count=0,out:number|null=null;for(const v of values){if(!Number.isFinite(v))continue;if(out===null){seed+=v;count++;if(count===length)out=seed/length;}else out=(out*(length-1)+v)/length;}return out;}
function atr(c:MarketDataCandle[],length=14){if(c.length<length+1)return null;const tr=c.map((b,i)=>i===0?b.high-b.low:Math.max(b.high-b.low,Math.abs(b.high-c[i-1].close),Math.abs(b.low-c[i-1].close)));return rma(tr.slice(1),length);}
function trend(c:MarketDataCandle[],length:number):TrendReading{
 let hi:number|null=null,lo:number|null=null,t=0,hiLive=false,loLive=false;
 for(let i=length;i<c.length-length;i++){
  const b=c[i];let ph=true,pl=true;
  for(let j=1;j<=length;j++){if(b.high<=c[i-j].high||b.high<=c[i+j].high)ph=false;if(b.low>=c[i-j].low||b.low>=c[i+j].low)pl=false;}
  if(ph){hi=b.high;hiLive=true;}if(pl){lo=b.low;loLive=true;}
  const close=c[i+length]?.close??b.close;
  if(hiLive&&hi!==null&&close>hi){t=1;hiLive=false;}if(loLive&&lo!==null&&close<lo){t=-1;loLive=false;}
 }
 const last=c.at(-1);if(last){if(hiLive&&last.close>hi!){t=1;hiLive=false;}if(loLive&&last.close<lo!){t=-1;loLive=false;}}
 return {trend:t,high:hi,low:lo};
}
function nyDate(s:string){const d=new Date(ts(s));const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);return p;}
function nyHourMinute(s:string){const d=new Date(ts(s));const p=new Intl.DateTimeFormat("en-GB",{timeZone:"America/New_York",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(d);return {h:p.find(x=>x.type==="hour")?.value,m:p.find(x=>x.type==="minute")?.value};}
function mcBands(returns:number[],start:number,paths=200,steps=12){
 if(returns.length<50||!finite(start))return {low:null,median:null,high:null,finishHigher:null,finishLower:null};
 const finals:number[]=[];let seed=12345;
 for(let p=0;p<paths;p++){let cum=0;for(let s=0;s<steps;s++){seed=(seed*16807)%2147483647;const idx=Math.min(returns.length-1,Math.floor(seed/2147483647*returns.length));cum+=returns[idx];}finals.push(cum);}
 finals.sort((a,b)=>a-b);const q=(p:number)=>finals[Math.max(0,Math.min(finals.length-1,Math.ceil(p*finals.length)-1))];
 return {low:start*Math.exp(q(.16)),median:start*Math.exp(finals[Math.floor(finals.length/2)]),high:start*Math.exp(q(.84)),finishHigher:finals.filter(x=>x>0).length*100/finals.length,finishLower:finals.filter(x=>x<0).length*100/finals.length};
}
function mcProb(returns:number[],start:number,stop:number,tp1:number,tp2:number,isSell:boolean,paths=200,steps=12){
 if(returns.length<50)return {tp1:null,tp2:null,stop:null};
 let c1=0,c2=0,cs=0,seed=98765;
 for(let p=0;p<paths;p++){let cum=0,dead=false,h1=false,h2=false;for(let s=0;s<steps;s++){if(dead)break;seed=(seed*16807)%2147483647;const idx=Math.min(returns.length-1,Math.floor(seed/2147483647*returns.length));cum+=returns[idx];const px=start*Math.exp(cum);const hs=isSell?px>=stop:px<=stop,one=isSell?px<=tp1:px>=tp1,two=isSell?px<=tp2:px>=tp2;if(hs){dead=true;if(!h1)cs++;}else{if(one)h1=true;if(two)h2=true;}}if(h1)c1++;if(h2)c2++;}
 return {tp1:c1*100/paths,tp2:c2*100/paths,stop:cs*100/paths};
}
export function calculatePineMarketAnalyzer({m5,m15,h1,valuationScore,valuationAvailable,priorDayProjection,sourceStructure,fractal,monteCarlo,bookmap,sessionProfile,iavmZones}:PinePlanInput){
 const last=m5.at(-1);if(!last)return {available:false,reason:"No M5 spot candles are available."};
 const mapTrend=(v:string,high:number|null,low:number|null):TrendReading=>({trend:v==="BULLISH"?1:v==="BEARISH"?-1:0,high,low});
 const t60=sourceStructure?.h1?mapTrend(sourceStructure.h1.swingTrend,sourceStructure.h1.swingHigh,sourceStructure.h1.swingLow):trend(h1,5);
 const t15=sourceStructure?.m15?mapTrend(sourceStructure.m15.swingTrend,sourceStructure.m15.swingHigh,sourceStructure.m15.swingLow):trend(m15,5);
 const t5=sourceStructure?.m5?mapTrend(sourceStructure.m5.internalTrend,sourceStructure.m5.internalHigh,sourceStructure.m5.internalLow):trend(m5,3);
 const atr15=atr(m15,14),atr5=atr(m5,14),atrRef=atr15??(atr5??0)*3;
 const daily=new Map<string,{h:number;l:number;c:number;open:number;first:string}>();
 for(const b of m5){const k=nyDate(b.datetime);const d=daily.get(k);if(!d)daily.set(k,{h:b.high,l:b.low,c:b.close,open:b.open,first:b.datetime});else{d.h=Math.max(d.h,b.high);d.l=Math.min(d.l,b.low);d.c=b.close;}}
 const days=[...daily.entries()].sort((a,b)=>ts(a[1].first)-ts(b[1].first));
 const prev=days.at(-2)?.[1];const todayKey=last?nyDate(last.datetime):"";const todayBars=m5.filter(b=>nyDate(b.datetime)===todayKey);
 const midnight=todayBars.find(b=>{const hm=nyHourMinute(b.datetime);return hm.h==="00"&&hm.m==="00";});
 const moPx=midnight?.open??null;
 // Larry Williams levels are supplied by the dedicated source module.
 // Do not recalculate them from this analyzer's NY calendar-day aggregation:
 // that creates a second, mathematically divergent projection.
 const fairLvl=priorDayProjection?.fairValue??null;
 const phLvl=priorDayProjection?.probableHigh??null;
 const plLvl=priorDayProjection?.probableLow??null;
 const ohLvl=priorDayProjection?.upperOvershoot??null;
 const olLvl=priorDayProjection?.lowerOvershoot??null;
 const vw=sessionProfile?.available?sessionProfile.vwap:null;
 const delta12=bookmap?.available?bookmap.metrics?.estimatedDelta??null:null;
 const deltaPercent=bookmap?.available?bookmap.metrics?.deltaPercent??null:null;
 const absorption=bookmap?.available?bookmap.metrics?.absorption??"UNAVAILABLE":"UNAVAILABLE";
 const sellAbsorbed=absorption==="BUYING",buyAbsorbed=absorption==="SELLING";
 const absUp=sellAbsorbed,absDn=buyAbsorbed;
 const vVal=valuationAvailable&&finite(valuationScore)?valuationScore>70?-1:valuationScore<30?1:0:0;
 const vMO=moPx===null?0:last.close>moPx+.25*atrRef?1:last.close<moPx-.25*atrRef?-1:0;
 const vPL=phLvl===null?0:last.close>=phLvl-.25*atrRef?-1:plLvl!==null&&last.close<=plLvl+.25*atrRef?1:0;
 const demand=iavmZones?.demand??null,supply=iavmZones?.supply??null;
 const inDemand=!!demand&&last.close>=demand.bottom&&last.close<=demand.top;
 const inSupply=!!supply&&last.close>=supply.bottom&&last.close<=supply.top;
 const vSD=inDemand&&!inSupply?1:inSupply&&!inDemand?-1:0;
 const vVW=vw===null?0:last.close>vw?1:-1,vDL=deltaPercent==null?0:deltaPercent>0?1:deltaPercent<0?-1:0,vVol=vVW+vDL>0?1:vVW+vDL<0?-1:0;
 const vStruct=t60.trend+t15.trend>0?1:t60.trend+t15.trend<0?-1:0;
 const mc={low:monteCarlo?.available?monteCarlo.finalBands?.lower68??null:null,high:monteCarlo?.available?monteCarlo.finalBands?.upper68??null:null,median:monteCarlo?.available?monteCarlo.meanPrice:null};
 const vMC=mc.median===null?0:(mc.median-last.close)/Math.max(atrRef,1e-9)>.25?1:(mc.median-last.close)/Math.max(atrRef,1e-9)<-.25?-1:0;
 const biasSum=vVal*2+t60.trend*2+t15.trend+vMO+vVW+vDL+vPL+vSD+vMC;
 const dir=biasSum>=3?1:biasSum<=-3?-1:0;
 const nConf=[vVal,vMO,vPL,vMC,vStruct,vSD,vVol].filter(x=>x===dir&&dir!==0).length;
 const rng15=t15.high!==null&&t15.low!==null?t15.high-t15.low:0,rangeOK=rng15>0;
 const fibLo=.618,fibHi=.786;
 const sellZLo=rangeOK?t15.low!+fibLo*rng15:null,sellZHi=rangeOK?t15.low!+fibHi*rng15:null;
 const buyZLo=rangeOK?t15.high!-fibHi*rng15:null,buyZHi=rangeOK?t15.high!-fibLo*rng15:null;
 const zone=dir<0?{low:sellZLo,high:sellZHi}:dir>0?{low:buyZLo,high:buyZHi}:{buy:{low:buyZLo,high:buyZHi},sell:{low:sellZLo,high:sellZHi}};
 const why= !valuationAvailable||!finite(valuationScore)?"Valuation inputs unavailable":dir===0?"Bias score below minimum":(dir===1&&vVal===-1)||(dir===-1&&vVal===1)?"Valuation extreme opposes the idea":(dir===1&&t60.trend===-1)||(dir===-1&&t60.trend===1)?"H1 structure opposes the idea":nConf<3?"Not enough independent confirmations":!rangeOK?"No clean M15 swing range":"";
 const isSell=dir===-1,zoneLow=isSell?sellZLo:buyZLo,zoneHigh=isSell?sellZHi:buyZHi;
 let planOK=false,stop:number|null=null,tp1:number|null=null,tp2:number|null=null,final:number|null=null,rr:number|null=null,prob={tp1:null as number|null,tp2:null as number|null,stop:null as number|null},zoneConf=0,confTxt="";
 if(!why&&dir!==0&&zoneLow!==null&&zoneHigh!==null){
  const entry=(zoneLow+zoneHigh)/2,tol=.25*atrRef;stop=isSell?t15.high!+.15*atrRef:t15.low!-.15*atrRef;
  const cPL=fairLvl!==null&&[fairLvl,phLvl,plLvl,ohLvl,olLvl].some(x=>x!==null&&x>=zoneLow-tol&&x<=zoneHigh+tol);
  const step=fractal?.available?fractal.quarterSize:25,anchor=fractal?.rangeAnchor??0,scaled=(entry-anchor)/step;
   const grid=anchor+Math.sign(scaled)*Math.floor(Math.abs(scaled)+.5)*step,cFR=!!fractal?.available&&grid>=zoneLow-tol&&grid<=zoneHigh+tol;
  const cSD=isSell?((t15.high!==null&&t15.high>=zoneLow-tol&&t15.high-.5*atrRef<=zoneHigh+tol)||(t60.high!==null&&t60.high>=zoneLow-tol&&t60.high-.5*atrRef<=zoneHigh+tol)):((t15.low!==null&&t15.low<=zoneHigh+tol&&t15.low+.5*atrRef>=zoneLow-tol)||(t60.low!==null&&t60.low<=zoneHigh+tol&&t60.low+.5*atrRef>=zoneLow-tol));
  const cVW=vw!==null&&vw>=zoneLow-tol&&vw<=zoneHigh+tol,cMO=moPx!==null&&moPx>=zoneLow-tol&&moPx<=zoneHigh+tol,edge=isSell?mc.high:mc.low,cMC=edge!==null&&edge>=zoneLow-tol&&edge<=zoneHigh+tol;
  zoneConf=[cPL,cFR,cSD,cVW,cMO,cMC].filter(Boolean).length;confTxt=[cPL?"Levels":null,cFR?"Fractal":null,cSD?"S&D":null,cVW?"VWAP":null,cMO?"Open":null,cMC?"Projection":null].filter(Boolean).join(" ");
  if(zoneConf>=1){
   const cand:number[]=[],lim=isSell?zoneLow-.1*atrRef:zoneHigh+.1*atrRef;
   const add=(v:number|null)=>{if(v!==null&&(isSell?v<lim:v>lim))cand.push(v);};
   const gridBelow=anchor+Math.floor((zoneLow-anchor)/step)*step,gridAbove=anchor+Math.ceil((zoneHigh-anchor)/step)*step;
   if(isSell){[plLvl,olLvl,t15.low,t60.low,gridBelow-step,gridBelow-2*step,mc.low].forEach(add);cand.sort((a,b)=>b-a);}
   else{[phLvl,ohLvl,t15.high,t60.high,gridAbove+step,gridAbove+2*step,mc.high].forEach(add);cand.sort((a,b)=>a-b);}
   if(cand.length>=2){tp1=cand[0];tp2=cand[1];const edgePx=isSell?mc.low:mc.high;final=edgePx!==null&&(isSell?edgePx<tp2:edgePx>tp2)?edgePx:cand[2]??null;const risk=Math.abs(stop-entry);rr=risk>0?Math.abs(entry-tp1)/risk:null;prob={tp1:null,tp2:null,stop:null};planOK=true;}
  }
 }
 const trigWindow=24,zoneTouch=(zlo:number|null,zhi:number|null)=>zlo!==null&&zhi!==null&&m5.slice(-trigWindow).some(b=>b.high>=zlo&&b.low<=zhi);
 const previousM5Trend=sourceStructure?.m5Previous?(sourceStructure.m5Previous.internalTrend==="BULLISH"?1:sourceStructure.m5Previous.internalTrend==="BEARISH"?-1:0):trend(m5.slice(0,-1),3).trend;
 const currentFlip=isSell?(t5.trend===-1&&previousM5Trend!==-1):(t5.trend===1&&previousM5Trend!==1);
 const trigger=planOK&&zoneTouch(zoneLow,zoneHigh)&&currentFlip;
 const state=trigger?(isSell?"SELL · M5 TRIGGER PRINTED":"BUY · M5 TRIGGER PRINTED"):"NO TRADE";
 const gridStep=fractal?.available?fractal.quarterSize:25,anchor=fractal?.rangeAnchor??0,gridBelow=fractal?.available?anchor+Math.floor((last.close-anchor)/gridStep)*gridStep:null,gridAbove=fractal?.available?anchor+Math.ceil((last.close-anchor)/gridStep)*gridStep:null;
 return {available:true,currentPrice:last.close,time:last.datetime,trend:{h1:t60,m15:t15,m5:t5},midnightOpen:moPx,supplyDemand:{demand,supply,inDemand,inSupply},priorDay:{fairValue:fairLvl,probableHigh:phLvl,probableLow:plLvl,upperOvershoot:ohLvl,lowerOvershoot:olLvl},volume:{vwap:vw,delta12,deltaPercent,cvd:sessionProfile?.cvd??null,sellAbsorbed,buyAbsorbed,absUp,absDn,orderFlow:bookmap?.metrics?.orderFlow??"UNAVAILABLE",absorption},fractal:{step:gridStep,below:gridBelow,above:gridAbove},monteCarlo:{...mc,paths:monteCarlo?.simulations??300,horizon:monteCarlo?.horizon??40,probabilities:prob},votes:{valuation:vVal,midnightOpen:vMO,probableLevels:vPL,pathProjection:vMC,marketStructure:vStruct,supplyDemand:vSD,volume:vVol},bias:{score:biasSum,direction:dir,confirmations:nConf,minimum:3},zones:{buy:{low:buyZLo,high:buyZHi},sell:{low:sellZLo,high:sellZHi},selected:zone},tradePlan:{status:state,reason:why||(!planOK?"Zone confluence or target requirements not met":trigger?"M5 trigger confirmed":"Pullback and M5 trigger conditions not yet confirmed"),direction:dir,entryLow:planOK?zoneLow:null,entryHigh:planOK?zoneHigh:null,stop:planOK?stop:null,tp1:planOK?tp1:null,tp2:planOK?tp2:null,final:planOK?final:null,rewardRisk:planOK?rr:null,probabilities:planOK?prob:null,zoneConfluence:planOK?zoneConf:null,confluenceText:planOK?confTxt:null,planAvailable:planOK,triggerConfirmed:trigger},settings:{fibLow:fibLo,fibHigh:fibHi,stopBufferAtr:.15,confluenceToleranceAtr:.25,biasMinimum:3,confirmationMinimum:3,zoneConfluenceMinimum:1}};
}
