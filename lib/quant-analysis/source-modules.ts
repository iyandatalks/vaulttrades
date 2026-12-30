import type { MarketDataCandle } from "../market-data/twelvedata";

type Signal = "BULLISH" | "BEARISH" | "NEUTRAL" | "UNAVAILABLE";
const finite = (v: number | null | undefined): v is number => v != null && Number.isFinite(v);
const mean = (a: number[]) => a.length ? a.reduce((s, v) => s + v, 0) / a.length : null;
const stdev = (a: number[]) => { const m = mean(a); return m == null || !a.length ? null : Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length); };
function percentileNearest(values: number[], p: number) {
  if (!values.length) return null;
  const sorted = [...values].sort((a,b)=>a-b);
  return sorted[Math.max(0, Math.min(sorted.length-1, Math.ceil(p/100*sorted.length)-1))];
}
function rma(values: number[], length: number) {
  if (values.length < length) return null;
  let v = mean(values.slice(0,length))!;
  for (let i=length;i<values.length;i++) v=(v*(length-1)+values[i])/length;
  return v;
}
function atr(c: MarketDataCandle[], length=14) {
  const tr=c.map((x,i)=>i===0?x.high-x.low:Math.max(x.high-x.low,Math.abs(x.high-c[i-1].close),Math.abs(x.low-c[i-1].close)));
  return rma(tr,length);
}
function confirmed(c: MarketDataCandle[], intervalMs: number, now=Date.now()) {
  return c.filter(x=>{const t=Date.parse(x.datetime.includes("T")?x.datetime:x.datetime.replace(" ","T")+"Z");return Number.isFinite(t)&&t+intervalMs<=now;});
}
function pivotLevels(c: MarketDataCandle[], n: number) {
  const highs:number[]=[], lows:number[]=[];
  for(let i=n;i<c.length-n;i++){
    let hi=true,lo=true;
    for(let j=1;j<=n;j++){if(c[i].high<=c[i-j].high||c[i].high<=c[i+j].high)hi=false;if(c[i].low>=c[i-j].low||c[i].low>=c[i+j].low)lo=false;}
    if(hi)highs.push(c[i].high);if(lo)lows.push(c[i].low);
  }
  const p=c.at(-1)?.close;
  return {support:p==null?null:[...lows].reverse().find(x=>x<p)??lows.at(-1)??null,resistance:p==null?null:[...highs].reverse().find(x=>x>p)??highs.at(-1)??null};
}

export function calculateBookmap(candles: MarketDataCandle[]) {
  const c=confirmed(candles,0);
  const last=c.at(-1);
  if(!last || c.length<100) return {available:false,reason:"At least 100 candles are required for the source volume-percentile lookback.",metrics:null,signals:[] as string[]};
  if(c.slice(-100).some(x=>x.volume===null)) return {available:false,reason:"The source percentile calculation requires actual volume on each of the latest 100 candles. The feed has missing volume observations in that lookback, so estimated buy/sell volume, delta, imbalance and absorption are withheld rather than filled with zero or invented values.",metrics:null,signals:[] as string[]};
  const range=Math.max(last.high-last.low,Number.EPSILON);
  const closePosition=Math.max(0,Math.min(1,(last.close-last.low)/range));
  const buy= (last.volume??0)*closePosition, sell=(last.volume??0)*(1-closePosition);
  const delta=buy-sell, total=buy+sell, deltaPercent=total>0?delta/total:0;
  const volumes=c.slice(-100).map(x=>x.volume as number);
  const spike=percentileNearest(volumes,85), extreme=percentileNearest(volumes,95);
  const highVolume=last.volume!=null&&spike!=null&&last.volume>=spike;
  const extremeVolume=last.volume!=null&&extreme!=null&&last.volume>=extreme;
  const buyImbalance=highVolume&&(sell>0?buy/sell:999)>=1.8;
  const sellImbalance=highVolume&&(buy>0?sell/buy:999)>=1.8;
  const a=atr(c,14)??0, body=Math.abs(last.close-last.open), upper=last.high-Math.max(last.open,last.close), lower=Math.min(last.open,last.close)-last.low;
  const limited=range<=a*.75, largeLower=lower>=range*.35, largeUpper=upper>=range*.35;
  const buyingAbsorption=highVolume&&deltaPercent<-.20&&limited&&largeLower&&closePosition>.50;
  const sellingAbsorption=highVolume&&deltaPercent>.20&&limited&&largeUpper&&closePosition<.50;
  const twoSided=highVolume&&Math.abs(deltaPercent)<.15&&limited;
  const bullishContinuation=last.close>(c.at(-2)?.high??Infinity)&&deltaPercent>.15&&highVolume;
  const bearishContinuation=last.close<(c.at(-2)?.low??-Infinity)&&deltaPercent<-.15&&highVolume;
  const pivots=pivotLevels(c,5);
  const signals=[buyImbalance?"ESTIMATED BUY IMBALANCE":null,sellImbalance?"ESTIMATED SELL IMBALANCE":null,buyingAbsorption?"POTENTIAL BUYING ABSORPTION":null,sellingAbsorption?"POTENTIAL SELLING ABSORPTION":null,twoSided?"POSSIBLE TWO-SIDED ACCUMULATION":null,bullishContinuation?"BULLISH CONTINUATION":null,bearishContinuation?"BEARISH CONTINUATION":null].filter((x):x is string=>Boolean(x));
  return {available:true,reason:"Source-faithful candle-location allocation proxy. Buy/sell volume and delta are estimates, not exchange-reported aggressor-side volume.",metrics:{estimatedBuyVolume:buy,estimatedSellVolume:sell,estimatedDelta:delta,deltaPercent:deltaPercent*100,volumeCondition:extremeVolume?"EXTREME":highVolume?"HIGH":"NORMAL",orderFlow:buyImbalance?"BUY IMBALANCE":sellImbalance?"SELL IMBALANCE":"NO IMBALANCE",absorption:buyingAbsorption?"BUYING":sellingAbsorption?"SELLING":twoSided?"TWO-SIDED":"NOT DETECTED",continuation:bullishContinuation?"BULLISH":bearishContinuation?"BEARISH":"NOT CONFIRMED",atr:a,liquiditySupport:pivots.support,liquidityResistance:pivots.resistance,volumeThreshold:spike,extremeThreshold:extreme},signals};
}

function regression(g:number[],d:number[],y:number[]) {
  const n=g.length, mg=mean(g)!, md=mean(d)!, my=mean(y)!;
  let vd=0,vy=0,cdy=0,cgd=0,cgy=0;
  for(let i=0;i<n;i++){vd+=(d[i]-md)**2;vy+=(y[i]-my)**2;cdy+=(d[i]-md)*(y[i]-my);cgd+=(g[i]-mg)*(d[i]-md);cgy+=(g[i]-mg)*(y[i]-my);}
  vd/=n;vy/=n;cdy/=n;cgd/=n;cgy/=n;
  const det=vd*vy-cdy*cdy;
  if(!(vd>0&&vy>0&&det>vd*vy*1e-6))return null;
  return {betaD:(cgd*vy-cgy*cdy)/det,betaY:(cgy*vd-cgd*cdy)/det};
}
function timeKey(v:string) { const d=new Date(v.includes("T")?v:v.replace(" ","T")+"Z"); return Number.isFinite(d.getTime())?d.getTime():NaN; }
export function calculateIavm(gold:MarketDataCandle[], dxy:MarketDataCandle[], us02y:MarketDataCandle[], chartPrice?: number | null) {
  const goldClosed=confirmed(gold,3_600_000), dxyClosed=confirmed(dxy,3_600_000), us02yClosed=confirmed(us02y,3_600_000);
  const byD=new Map(dxyClosed.map(x=>[timeKey(x.datetime),x])), byY=new Map(us02yClosed.map(x=>[timeKey(x.datetime),x]));
  const aligned=goldClosed.map(x=>({t:timeKey(x.datetime),g:x,d:byD.get(timeKey(x.datetime)),y:byY.get(timeKey(x.datetime))})).filter(x=>Number.isFinite(x.t)&&x.d&&x.y).sort((a,b)=>a.t-b.t);
  const returns:{t:number;g:number;d:number;y:number;price:number}[]=[];
  for(let i=1;i<aligned.length;i++){const p=aligned[i-1],q=aligned[i];if(p.g.close>0&&p.d!.close>0&&q.g.close>0&&q.d!.close>0)returns.push({t:q.t,g:Math.log(q.g.close/p.g.close),d:Math.log(q.d!.close/p.d!.close),y:q.y!.close-p.y!.close,price:q.g.close});}
  if(returns.length<298)return {available:false,reason:"IAVM needs 298 aligned hourly returns to build 100 rolling OLS residuals and the 100-observation deviation calibration.",score:null,regime:"UNAVAILABLE",fairValue:null,upperBand:null,lowerBand:null,zScore:null,relativeDeviationPct:null,thresholds:{under:30,over:70},driverBetas:null,observations:returns.length};
  const residuals:number[]=[];
  let latestFit:{betaD:number;betaY:number}|null=null;
  for(let i=99;i<returns.length;i++){
    const window=returns.slice(i-99,i+1);
    const fit=regression(window.map(x=>x.g),window.map(x=>x.d),window.map(x=>x.y));
    if(!fit)continue;
    latestFit=fit;
    const current=returns[i];
    residuals.push(current.g-(fit.betaD*current.d+fit.betaY*current.y));
  }
  const deviations:number[]=[];
  for(let i=99;i<residuals.length;i++)deviations.push(residuals.slice(i-99,i+1).reduce((s,v)=>s+v,0));
  const history=deviations.slice(-100), current=history.at(-1)!, m=mean(history)!, sd=stdev(history)!;
  if(!(sd>0)||!latestFit)return {available:false,reason:"The rolling excess-return deviation has zero variance or the rolling OLS fit is singular; valuation is withheld.",score:null,regime:"UNAVAILABLE",fairValue:null,upperBand:null,lowerBand:null,zScore:null,relativeDeviationPct:null,thresholds:{under:30,over:70},driverBetas:latestFit,observations:returns.length};
  const z=(current-m)/sd, score=Math.max(0,Math.min(100,50+z*15));
  const price=finite(chartPrice)?chartPrice:returns.at(-1)!.price, fair=price*Math.exp(m-current), band=2*sd;
  const under=30,over=70;
  return {available:true,reason:"Hourly two-driver OLS valuation of gold returns against DXY returns and US02Y yield changes. Each completed hourly bar uses its own rolling 100-bar OLS fit; the score uses the 100-bar rolling excess-return deviation, centred at 50 with 15 points per z-score.",score,regime:score<15?"EXTREME FEAR · DEEPLY UNDERVALUED":score<under?"FEAR · UNDERVALUED":score>85?"EXTREME GREED · DEEPLY OVERVALUED":score>over?"GREED · OVERVALUED":"FAIR-VALUE RANGE",fairValue:fair,upperBand:fair*Math.exp(band),lowerBand:fair*Math.exp(-band),zScore:z,relativeDeviationPct:(Math.exp(current-m)-1)*100,thresholds:{under,over},driverBetas:latestFit,observations:returns.length};
}
