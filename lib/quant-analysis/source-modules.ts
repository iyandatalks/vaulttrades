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

export function calculateBookmap(candles: MarketDataCandle[], mintick = 0.01) {
  const c=confirmed(candles,0);
  const last=c.at(-1);
  if(!last) return {available:false,reason:"No confirmed candle is available.",metrics:null,signals:[] as string[]};

  // The supplied Pine formula makes delta percentage an OHLC-only result:
  // buy=V*p, sell=V*(1-p), therefore (buy-sell)/(buy+sell)=2*p-1.
  // It remains mathematically available even when the feed omits volume.
  const range=Math.max(last.high-last.low,mintick);
  const closePosition=Math.max(0,Math.min(1,(last.close-last.low)/range));
  const deltaPercent=(2*closePosition)-1;
  const currentVolume=last.volume;
  const buy=currentVolume==null?null:currentVolume*closePosition;
  const sell=currentVolume==null?null:currentVolume*(1-closePosition);
  const delta=buy==null||sell==null?null:buy-sell;

  const volumes=c.slice(-100).map(x=>x.volume).filter((v):v is number=>v!=null&&Number.isFinite(v));
  const hasPercentileWindow=c.length>=100&&volumes.length===100;
  const spike=hasPercentileWindow?percentileNearest(volumes,85):null;
  const extreme=hasPercentileWindow?percentileNearest(volumes,95):null;
  const highVolume=currentVolume!=null&&spike!=null&&currentVolume>=spike;
  const extremeVolume=currentVolume!=null&&extreme!=null&&currentVolume>=extreme;

  const buyImbalance=buy!=null&&sell!=null&&highVolume&&(sell>0?buy/sell:999)>=1.8;
  const sellImbalance=buy!=null&&sell!=null&&highVolume&&(buy>0?sell/buy:999)>=1.8;
  const a=atr(c,14)??0, upper=last.high-Math.max(last.open,last.close), lower=Math.min(last.open,last.close)-last.low;
  const limited=range<=a*.75, largeLower=lower>=range*.35, largeUpper=upper>=range*.35;
  const buyingAbsorption=highVolume&&deltaPercent<-.20&&limited&&largeLower&&closePosition>.50;
  const sellingAbsorption=highVolume&&deltaPercent>.20&&limited&&largeUpper&&closePosition<.50;
  const twoSided=highVolume&&Math.abs(deltaPercent)<.15&&limited;
  const bullishContinuation=closePosition!=null&&last.close>(c.at(-2)?.high??Infinity)&&deltaPercent>.15&&highVolume;
  const bearishContinuation=last.close<(c.at(-2)?.low??-Infinity)&&deltaPercent<-.15&&highVolume;
  const pivots=pivotLevels(c,5);
  const signals=[buyImbalance?"ESTIMATED BUY IMBALANCE":null,sellImbalance?"ESTIMATED SELL IMBALANCE":null,buyingAbsorption?"POTENTIAL BUYING ABSORPTION":null,sellingAbsorption?"POTENTIAL SELLING ABSORPTION":null,twoSided?"POSSIBLE TWO-SIDED ACCUMULATION":null,bullishContinuation?"BULLISH CONTINUATION":null,bearishContinuation?"BEARISH CONTINUATION":null].filter((x):x is string=>Boolean(x));
  const fullVolumeReady=hasPercentileWindow&&currentVolume!=null;
  return {
    available:fullVolumeReady,
    reason:fullVolumeReady
      ?"Source-faithful candle-location allocation proxy. Buy/sell volume and delta are estimates, not exchange-reported aggressor-side volume."
      :"OHLC-derived delta percentage is calculated. Absolute estimated volume, volume-percentile conditions and absorption require actual volume observations; no volume is fabricated.",
    metrics:{
      estimatedBuyVolume:buy,estimatedSellVolume:sell,estimatedDelta:delta,deltaPercent:deltaPercent*100,
      volumeCondition:!hasPercentileWindow||currentVolume==null?"VOLUME DATA REQUIRED":extremeVolume?"EXTREME":highVolume?"HIGH":"NORMAL",
      orderFlow:!fullVolumeReady?"VOLUME DATA REQUIRED":buyImbalance?"BUY IMBALANCE":sellImbalance?"SELL IMBALANCE":"NO IMBALANCE",
      absorption:!fullVolumeReady?"VOLUME DATA REQUIRED":buyingAbsorption?"BUYING":sellingAbsorption?"SELLING":twoSided?"TWO-SIDED":"NOT DETECTED",
      continuation:!fullVolumeReady?"VOLUME DATA REQUIRED":bullishContinuation?"BULLISH":bearishContinuation?"BEARISH":"NOT CONFIRMED",
      atr:a,liquiditySupport:pivots.support,liquidityResistance:pivots.resistance,volumeThreshold:spike,extremeThreshold:extreme,
    },
    signals,
  };
}

function regression(g:number[],d:number[],y:number[]) {
  const n=g.length, mg=mean(g)!, md=mean(d)!, my=mean(y)!;
  let vd=0,vy=0,cdy=0,cgd=0,cgy=0;
  for(let i=0;i<n;i++){vd+=(d[i]-md)**2;vy+=(y[i]-my)**2;cdy+=(d[i]-md)*(y[i]-my);cgd+=(g[i]-mg)*(d[i]-md);cgy+=(g[i]-mg)*(y[i]-my);}
  vd/=n;vy/=n;cdy/=n;cgd/=n;cgy/=n;
  const det=vd*vy-cdy*cdy;
  if(!(vd>0&&vy>0&&det>vd*vy*1e-6))return null;
  const betaD=(cgd*vy-cgy*cdy)/det,betaY=(cgy*vd-cgd*cdy)/det;
  // Match the supplied TradingView IAVM: retain the fitted OLS intercept.
  const beta0=mg-betaD*md-betaY*my;
  return {beta0,betaD,betaY};
}
function timeKey(v:string) { const d=new Date(v.includes("T")?v:v.replace(" ","T")+"Z"); return Number.isFinite(d.getTime())?d.getTime():NaN; }
export function calculateIavm(gold:MarketDataCandle[], dxy:MarketDataCandle[], us02y:MarketDataCandle[], chartPrice?: number | null) {
  const goldClosed=confirmed(gold,3_600_000), dxyClosed=confirmed(dxy,3_600_000), us02yClosed=confirmed(us02y,3_600_000);
  const byD=new Map(dxyClosed.map(x=>[timeKey(x.datetime),x])), byY=new Map(us02yClosed.map(x=>[timeKey(x.datetime),x]));
  const aligned=goldClosed.map(x=>({t:timeKey(x.datetime),g:x,d:byD.get(timeKey(x.datetime)),y:byY.get(timeKey(x.datetime))})).filter(x=>Number.isFinite(x.t)&&x.d&&x.y).sort((a,b)=>a.t-b.t);
  const returns:{t:number;g:number;d:number;y:number;price:number}[]=[];
  for(let i=1;i<aligned.length;i++){const p=aligned[i-1],q=aligned[i];if(p.g.close>0&&p.d!.close>0&&q.g.close>0&&q.d!.close>0)returns.push({t:q.t,g:Math.log(q.g.close/p.g.close),d:Math.log(q.d!.close/p.d!.close),y:q.y!.close-p.y!.close,price:q.g.close});}
  if(returns.length<298)return {available:false,reason:"IAVM needs 298 aligned hourly returns to build 100 rolling OLS residuals and the 100-observation deviation calibration.",score:null,regime:"UNAVAILABLE",fairValue:null,upperBand:null,lowerBand:null,zScore:null,relativeDeviationPct:null,thresholds:{under:30,over:70},driverBetas:null,observations:returns.length,scoreHistory:[] as Array<{timestamp:number;score:number}>};
  const residuals:number[]=[];
  let latestFit:{beta0:number;betaD:number;betaY:number}|null=null;
  for(let i=99;i<returns.length;i++){
    const window=returns.slice(i-99,i+1);
    const fit=regression(window.map(x=>x.g),window.map(x=>x.d),window.map(x=>x.y));
    if(!fit)continue;
    latestFit=fit;
    const current=returns[i];
    residuals.push(current.g-(fit.beta0+fit.betaD*current.d+fit.betaY*current.y));
  }
  const deviations:number[]=[];
  for(let i=99;i<residuals.length;i++)deviations.push(residuals.slice(i-99,i+1).reduce((s,v)=>s+v,0));
  const scoreHistory:Array<{timestamp:number;score:number}>=[];
  for(let i=99;i<deviations.length;i++){
    const window=deviations.slice(i-99,i+1), wm=mean(window)!, ws=stdev(window)!;
    if(ws>0) scoreHistory.push({timestamp:returns[i+198].t+3_600_000,score:Math.max(0,Math.min(100,50+((deviations[i]-wm)/ws)*15))});
  }
  const history=deviations.slice(-100), current=history.at(-1)!, m=mean(history)!, sd=stdev(history)!;
  if(!(sd>0)||!latestFit)return {available:false,reason:"The rolling excess-return deviation has zero variance or the rolling OLS fit is singular; valuation is withheld.",score:null,regime:"UNAVAILABLE",fairValue:null,upperBand:null,lowerBand:null,zScore:null,relativeDeviationPct:null,thresholds:{under:30,over:70},driverBetas:latestFit,observations:returns.length,scoreHistory};
  const z=(current-m)/sd, score=Math.max(0,Math.min(100,50+z*15));
  const price=finite(chartPrice)?chartPrice:returns.at(-1)!.price, fair=price*Math.exp(m-current), band=2*sd;
  const under=30,over=70;
  return {available:true,reason:"Hourly two-driver OLS valuation of gold returns against DXY returns and US02Y yield changes. Each completed hourly bar uses its own rolling 100-bar OLS fit; the score uses the 100-bar rolling excess-return deviation, centred at 50 with 15 points per z-score.",score,regime:score<15?"EXTREME FEAR · DEEPLY UNDERVALUED":score<under?"FEAR · UNDERVALUED":score>85?"EXTREME GREED · DEEPLY OVERVALUED":score>over?"GREED · OVERVALUED":"FAIR-VALUE RANGE",fairValue:fair,upperBand:fair*Math.exp(band),lowerBand:fair*Math.exp(-band),zScore:z,relativeDeviationPct:(Math.exp(current-m)-1)*100,thresholds:{under,over},driverBetas:latestFit,observations:returns.length,scoreHistory};
}


export type MonteCarloProjection = {
  available: boolean; reason: string; simulations: number; horizon: number; returnCount: number;
  meanPrice: number | null; expectedReturnPct: number | null; meanDirection: string;
  bands: Array<{ step: number; mean: number; lower68: number; upper68: number; lower90: number; upper90: number; lower95: number; upper95: number }>;
  finishHigherProbability: number | null; finishLowerProbability: number | null;
  finishBeyond95UpperProbability: number | null; finishBelow95LowerProbability: number | null;
  touch90UpperProbability: number | null; touch90LowerProbability: number | null;
  touch95UpperProbability: number | null; touch95LowerProbability: number | null;
  finalBands: { lower68: number; upper68: number; lower90: number; upper90: number; lower95: number; upper95: number } | null;
  samplingMode: string; blockLength: number; randomSeed: number; valuation: string;
};

function seededUnit(seed: number) {
  // Stable per-draw seed so a market snapshot can be reproduced.
  let x = seed | 0;
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
  x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}
function seededIndex(count: number, seed: number) {
  return Math.min(count - 1, Math.floor(seededUnit(seed) * count));
}

export function calculateMonteCarlo(
  candles: MarketDataCandle[],
  options: { lookback?: number; simulations?: number; horizon?: number; samplingMode?: "Block Resampling" | "Individual Returns"; blockLength?: number; randomSeed?: number; mintick?: number } = {},
): MonteCarloProjection {
  const lookback = options.lookback ?? 250;
  const simulations = options.simulations ?? 300;
  const horizon = options.horizon ?? 40;
  const samplingMode = options.samplingMode ?? "Block Resampling";
  const blockLength = options.blockLength ?? 5;
  const randomSeed = options.randomSeed ?? 42;
  const mintick = options.mintick ?? 0.01;
  const close = candles.at(-1)?.close;
  const historical = candles.slice(-Math.min(candles.length, lookback + 1));
  const returns: number[] = [];
  for (let i = historical.length - 1; i > 0; i--) {
    const current = historical[i].close;
    const previous = historical[i - 1].close;
    if (current > 0 && previous > 0) returns.push(Math.log(current / previous));
  }
  if (!finite(close) || returns.length < 30) {
    return {
      available: false, reason: "The source requires at least 30 valid historical log returns. It uses a 250-bar lookback, 300 simulations, a 40-bar horizon, block resampling with block length 5 and seed 42 by default.",
      simulations, horizon, returnCount: returns.length, meanPrice: null, expectedReturnPct: null, meanDirection: "UNAVAILABLE", bands: [],
      finishHigherProbability: null, finishLowerProbability: null, finishBeyond95UpperProbability: null, finishBelow95LowerProbability: null,
      touch90UpperProbability: null, touch90LowerProbability: null, touch95UpperProbability: null, touch95LowerProbability: null,
      finalBands: null, samplingMode, blockLength, randomSeed, valuation: "NOT ASSESSED",
    };
  }

  const paths: number[][] = Array.from({ length: simulations }, () => []);
  const finals: number[] = [];
  const pathMax: number[] = [];
  const pathMin: number[] = [];
  const barsIndex = candles.length - 1;

  for (let path = 0; path < simulations; path++) {
    let price = close;
    let blockStart = 0;
    let maximum = close;
    let minimum = close;
    for (let step = 0; step < horizon; step++) {
      const seedValue = randomSeed + barsIndex + path * 1009 + step * 9176;
      let sampleIndex: number;
      if (samplingMode === "Block Resampling") {
        if (step % blockLength === 0) blockStart = seededIndex(returns.length, seedValue);
        sampleIndex = (blockStart + (step % blockLength)) % returns.length;
      } else {
        sampleIndex = seededIndex(returns.length, seedValue);
      }
      price *= Math.exp(returns[sampleIndex]);
      maximum = Math.max(maximum, price);
      minimum = Math.min(minimum, price);
      paths[path].push(price);
    }
    finals.push(price);
    pathMax.push(maximum);
    pathMin.push(minimum);
  }

  const bands: MonteCarloProjection["bands"] = [];
  for (let step = 0; step < horizon; step++) {
    const values = paths.map(path => path[step]);
    const average = values.reduce((sum, value) => sum + value, 0) / simulations;
    const deviation = Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / simulations);
    bands.push({
      step: step + 1, mean: average,
      lower68: Math.max(mintick, average - deviation), upper68: average + deviation,
      lower90: Math.max(mintick, average - deviation * 1.645), upper90: average + deviation * 1.645,
      lower95: Math.max(mintick, average - deviation * 1.96), upper95: average + deviation * 1.96,
    });
  }
  const finalBands = bands.at(-1)!;
  const count = (test: (path: number, final: number) => boolean) => finals.filter((value, i) => test(i, value)).length * 100 / simulations;
  const meanPrice = finals.reduce((sum, value) => sum + value, 0) / simulations;
  return {
    available: true,
    reason: "Source model: historical log returns; 300 seeded paths over 40 bars; block resampling selects a new start every 5 steps and then walks contiguous wrapped return indices. The mean and population deviation are calculated at each horizon step; bands use ±1, ±1.645 and ±1.96 standard deviations. Finish and touch probabilities are path counts divided by simulations. The source seed expression is preserved; the server-side pseudo-random generator and available bar index are not bit-for-bit TradingView equivalents, so exact path-level parity remains unverified.",
    simulations, horizon, returnCount: returns.length, meanPrice,
    expectedReturnPct: (meanPrice / close - 1) * 100,
    meanDirection: meanPrice > close ? "HIGHER" : meanPrice < close ? "LOWER" : "FLAT",
    bands,
    finishHigherProbability: count((_i, value) => value > close),
    finishLowerProbability: count((_i, value) => value < close),
    finishBeyond95UpperProbability: count((_i, value) => value >= finalBands.upper95),
    finishBelow95LowerProbability: count((_i, value) => value <= finalBands.lower95),
    touch90UpperProbability: pathMax.filter(value => value >= finalBands.upper90).length * 100 / simulations,
    touch90LowerProbability: pathMin.filter(value => value <= finalBands.lower90).length * 100 / simulations,
    touch95UpperProbability: pathMax.filter(value => value >= finalBands.upper95).length * 100 / simulations,
    touch95LowerProbability: pathMin.filter(value => value <= finalBands.lower95).length * 100 / simulations,
    finalBands, samplingMode, blockLength, randomSeed, valuation: "NOT ASSESSED",
  };
}



function sumDelta(bars:MarketDataCandle[]) {
  if(!bars.length||bars.some(x=>x.volume===null))return {available:false,buy:0,sell:0,cvd:0};
  let buy=0,sell=0;
  for(const bar of bars){if(bar.close>bar.open)buy+=bar.volume??0;else if(bar.close<bar.open)sell+=bar.volume??0;}
  return {available:true,buy,sell,cvd:buy-sell};
}

export type SessionProfileReading = {
  available: boolean; reason: string; sessionLabel: string | null; rowStep: number | null;
  poc: number | null; vah: number | null; val: number | null;
  previousPoc: number | null; previousVah: number | null; previousVal: number | null;
  vwap: number | null; vwapUpper: number | null; vwapLower: number | null;
  valueAreaState: string; hvn: number[]; lvn: number[]; singlePrints: number[];
  singlePrintZones: Array<{bottom:number;top:number}>; buyVolume: number | null; sellVolume: number | null; cvd: number | null; vwapBias: "BULLISH" | "BEARISH" | "AT VWAP" | "UNAVAILABLE";
};

function sessionParts(value: string, timezone: string) {
  const date = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  const p = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const out = Object.fromEntries(p.map(x => [x.type, x.value]));
  return { date, year: Number(out.year), month: Number(out.month), day: Number(out.day), hour: Number(out.hour), minute: Number(out.minute) };
}

function makeProfile(bars: MarketDataCandle[], rowStep: number, vaPct: number, hvnMult=1.5, lvnMult=0.5, spFrac=0.35, spBound=1, spMinRows=2) {
  const rows = new Map<number, number>();
  let totalVolume = 0;
  let weightedPrice = 0;
  for (const bar of bars) {
    const volume = bar.volume;
    if (volume == null) continue;
    totalVolume += volume;
    const typical = (bar.high + bar.low + bar.close) / 3;
    weightedPrice += typical * volume;
    const lowRow = Math.floor(bar.low / rowStep);
    const highRow = Math.floor(bar.high / rowStep);
    const count = highRow - lowRow + 1;
    if (count > 300) {
      const closeRow = Math.floor(bar.close / rowStep);
      rows.set(closeRow, (rows.get(closeRow) ?? 0) + volume);
    } else {
      const allocation = volume / Math.max(1, count);
      for (let row = lowRow; row <= highRow; row++) rows.set(row, (rows.get(row) ?? 0) + allocation);
    }
  }
  if (!rows.size || totalVolume <= 0) return null;
  const minProfileRow=Math.min(...rows.keys()), maxProfileRow=Math.max(...rows.keys());
  const rowEntries=Array.from({length:maxProfileRow-minProfileRow+1},(_,i)=>[minProfileRow+i,rows.get(minProfileRow+i)??0] as [number,number]);
  let pocRow = rowEntries[0][0], maxVolume = -Infinity;
  for (const [row, volume] of rowEntries) if (volume > maxVolume) { maxVolume = volume; pocRow = row; }
  let lowRow = pocRow, highRow = pocRow;
  let accumulated = rows.get(pocRow) ?? 0;
  const target = totalVolume * vaPct / 100;
  const minRow = rowEntries[0][0], maxRow = rowEntries.at(-1)![0];
  while (accumulated < target && (lowRow > minRow || highRow < maxRow)) {
    const below = lowRow > minRow ? rows.get(lowRow - 1) ?? 0 : -1;
    const above = highRow < maxRow ? rows.get(highRow + 1) ?? 0 : -1;
    if (above > below) { highRow++; accumulated += Math.max(0, above); }
    else { lowRow--; accumulated += Math.max(0, below); }
  }
  const averageRowVolume = totalVolume / rowEntries.length;
  const hvn: number[] = [], lvn: number[] = [], singlePrints: number[] = [];
  const singlePrintZones: Array<{bottom:number;top:number}> = [];
  const minIndex=rowEntries[0][0], maxIndex=rowEntries.at(-1)![0], rowVolumes:number[]=[];
  for(let row=minIndex;row<=maxIndex;row++) rowVolumes.push(rows.get(row)??0);
  const prefixMax:number[]=[], suffixMax:number[]=[]; let running=0;
  for(let i=0;i<rowVolumes.length;i++){running=Math.max(running,rowVolumes[i]);prefixMax[i]=running;}
  running=0; for(let i=rowVolumes.length-1;i>=0;i--){running=Math.max(running,rowVolumes[i]);suffixMax[i]=running;}
  let spStart=-1;
  for(let i=0;i<rowVolumes.length;i++){
    const volume=rowVolumes[i], row=minIndex+i, level=row*rowStep;
    const interior=i>0&&i<rowVolumes.length-1, prev=rowVolumes[Math.max(0,i-1)], next=rowVolumes[Math.min(rowVolumes.length-1,i+1)];
    const isHvn=interior&&volume>=averageRowVolume*hvnMult&&volume>=prev&&volume>=next;
    const isLvn=interior&&volume<=averageRowVolume*lvnMult&&volume<=prev&&volume<=next;
    const isSp=interior&&volume<averageRowVolume*spFrac&&prefixMax[i-1]>=averageRowVolume*spBound&&suffixMax[i+1]>=averageRowVolume*spBound;
    if(isHvn)hvn.push(level); if(isLvn)lvn.push(level); if(isSp){singlePrints.push(level);if(spStart<0)spStart=i;}
    else if(spStart>=0){if(i-spStart>=spMinRows)singlePrintZones.push({bottom:(minIndex+spStart)*rowStep,top:(minIndex+i)*rowStep});spStart=-1;}
  }
  const vwap = weightedPrice / totalVolume;
  const weightedVariance = bars.reduce((sum, bar) => {
    const volume = bar.volume ?? 0;
    const typical = (bar.high + bar.low + bar.close) / 3;
    return sum + volume * (typical - vwap) ** 2;
  }, 0) / totalVolume;
  const band = Math.sqrt(Math.max(0, weightedVariance));
  const lastClose = bars.at(-1)!.close;
  const vah = (highRow + 1) * rowStep;
  const val = lowRow * rowStep;
  return {
    poc: pocRow * rowStep, vah, val, vwap, vwapUpper: vwap + band, vwapLower: vwap - band,
    hvn, lvn, singlePrints, singlePrintZones,
    valueAreaState: lastClose > vah ? "ABOVE VALUE" : lastClose < val ? "BELOW VALUE" : "INSIDE VALUE",
  };
}

export function calculateSessionProfile(
  candles: MarketDataCandle[],
  dailyCandles: MarketDataCandle[] = [],
  options: { timezone?: string; sessionMode?: "Daily (custom start)" | "Custom session"; dayStartHr?: number; customSession?: string; targetRows?: number; manualStep?: number; rowMode?: "Auto" | "Manual"; vaPct?: number; vwapMult?: number; mintick?: number } = {},
  lowerTimeframeCandles: MarketDataCandle[] = [],
): SessionProfileReading {
  const timezone = options.timezone ?? "America/New_York";
  const sessionMode = options.sessionMode ?? "Daily (custom start)";
  const dayStartHr = options.dayStartHr ?? 0;
  const customSession = options.customSession ?? "0800-1700";
  const targetRows = options.targetRows ?? 40;
  const manualStep = options.manualStep ?? 1;
  const rowMode = options.rowMode ?? "Auto";
  const vaPct = options.vaPct ?? 70;
  const vwapMult = options.vwapMult ?? 1;
  const mintick = options.mintick ?? 0.01;
  const localAtr = atr(candles, 14);
  const completedDaily = confirmed(dailyCandles, 86_400_000);
  const dailyAtr = completedDaily.length >= 15 ? atr(completedDaily, 14) : null;
  const baseAtr = dailyAtr ?? (localAtr == null ? null : localAtr * 5);
  if (rowMode === "Auto" && !finite(baseAtr)) return {
    available:false, reason:"The source auto row size requires prior daily ATR(14), falling back to local ATR(14) × 5 when the daily value is unavailable. No valid ATR history is available.",
    sessionLabel:null,rowStep:null,poc:null,vah:null,val:null,previousPoc:null,previousVah:null,previousVal:null,
    vwap:null,vwapUpper:null,vwapLower:null,valueAreaState:"UNAVAILABLE",hvn:[],lvn:[],singlePrints:[],singlePrintZones:[],buyVolume:null,sellVolume:null,cvd:null,vwapBias:"UNAVAILABLE",
  };
  const rawStep = rowMode === "Auto" ? (baseAtr as number) / targetRows : manualStep;
  const rowStep = Math.max(1, Math.round(rawStep / mintick)) * mintick;
  const groups = new Map<string, MarketDataCandle[]>();
  const groupTimes = new Map<string, number>();
  const [startText, endText] = customSession.split("-");
  const startMinute = Number(startText?.slice(0,2))*60 + Number(startText?.slice(2,4));
  const endMinute = Number(endText?.slice(0,2))*60 + Number(endText?.slice(2,4));
  for (const candle of candles) {
    const p = sessionParts(candle.datetime, timezone);
    const minuteOfDay = p.hour * 60 + p.minute;
    let key: string;
    if (sessionMode === "Custom session") {
      if (!(minuteOfDay >= startMinute && minuteOfDay < endMinute)) continue;
      key = `${p.year}-${String(p.month).padStart(2,"0")}-${String(p.day).padStart(2,"0")}`;
    } else {
      const localDate = new Date(Date.UTC(p.year, p.month - 1, p.day));
      if (minuteOfDay < dayStartHr * 60) localDate.setUTCDate(localDate.getUTCDate() - 1);
      key = localDate.toISOString().slice(0,10);
    }
    const list = groups.get(key) ?? [];
    list.push(candle);
    groups.set(key, list);
    groupTimes.set(key, Math.min(groupTimes.get(key) ?? Infinity, p.date.getTime()));
  }
  const ordered = [...groups.entries()].sort((a,b)=>(groupTimes.get(a[0])??0)-(groupTimes.get(b[0])??0));
  const current = ordered.at(-1);
  const previous = ordered.at(-2);
  if (!current?.[1].length) return {
    available:false,reason:sessionMode==="Custom session"?"No candles fall inside the configured 08:00–17:00 America/New_York session.":"No candles are available in the current custom-start daily profile.",
    sessionLabel:null,rowStep,poc:null,vah:null,val:null,previousPoc:null,previousVah:null,previousVal:null,
    vwap:null,vwapUpper:null,vwapLower:null,valueAreaState:"UNAVAILABLE",hvn:[],lvn:[],singlePrints:[],singlePrintZones:[],buyVolume:null,sellVolume:null,cvd:null,vwapBias:"UNAVAILABLE",
  };
  const currentBars = current[1];
  if (currentBars.some(x=>x.volume===null)) return {
    available:false,reason:"The source profile and anchored VWAP require actual volume for every candle in the active session. The feed contains missing volume observations; POC, value area, VWAP, delta and CVD are withheld.",
    sessionLabel:current[0],rowStep,poc:null,vah:null,val:null,previousPoc:null,previousVah:null,previousVal:null,
    vwap:null,vwapUpper:null,vwapLower:null,valueAreaState:"UNAVAILABLE",hvn:[],lvn:[],singlePrints:[],singlePrintZones:[],buyVolume:null,sellVolume:null,cvd:null,vwapBias:"UNAVAILABLE",
  };
  const profile = makeProfile(currentBars,rowStep,vaPct);
  if (!profile) return {
    available:false,reason:"No positive session volume is available for profile construction.",
    sessionLabel:current[0],rowStep,poc:null,vah:null,val:null,previousPoc:null,previousVah:null,previousVal:null,
    vwap:null,vwapUpper:null,vwapLower:null,valueAreaState:"UNAVAILABLE",hvn:[],lvn:[],singlePrints:[],singlePrintZones:[],buyVolume:null,sellVolume:null,cvd:null,vwapBias:"UNAVAILABLE",
  };
  const previousProfile = previous?.[1].every(x=>x.volume!==null) ? makeProfile(previous[1],rowStep,vaPct) : null;
  const sessionStart=timeKey(currentBars[0].datetime), sessionEnd=timeKey(currentBars.at(-1)!.datetime);
  const intrabars=lowerTimeframeCandles.filter(x=>timeKey(x.datetime)>=sessionStart&&timeKey(x.datetime)<=sessionEnd&&x.volume!==null);
  const deltaBars=intrabars.length?intrabars:currentBars.length&&currentBars.every(x=>x.volume!==null)?currentBars:[];
  const delta=sumDelta(deltaBars);
  return {
    available:true,
    reason:`Source settings: ${sessionMode}; timezone ${timezone}; daily start ${dayStartHr}:00 or custom session ${customSession}; target rows ${targetRows}; row mode ${rowMode}; manual step ${manualStep}; value area ${vaPct}%; VWAP band multiplier ${vwapMult}. Profile volume is evenly allocated across each candle's touched price rows; ranges over 300 rows fall back to the close row. VWAP uses HLC3 anchored to the same session start. CVD uses lower-timeframe candle direction when that feed is supplied; it remains an approximation, not exchange-reported aggressor flow.`,
    sessionLabel:current[0],rowStep,poc:profile.poc,vah:profile.vah,val:profile.val,
    previousPoc:previousProfile?.poc??null,previousVah:previousProfile?.vah??null,previousVal:previousProfile?.val??null,
    vwap:profile.vwap,vwapUpper:profile.vwap + (profile.vwapUpper-profile.vwap)*vwapMult,
    vwapLower:profile.vwap - (profile.vwap-profile.vwapLower)*vwapMult,
    valueAreaState:profile.valueAreaState,hvn:profile.hvn,lvn:profile.lvn,singlePrints:profile.singlePrints,singlePrintZones:profile.singlePrintZones,
    buyVolume:delta.available?delta.buy:null,sellVolume:delta.available?delta.sell:null,cvd:delta.available?delta.cvd:null,
    vwapBias:currentBars.at(-1)!.close>profile.vwap?"BULLISH":currentBars.at(-1)!.close<profile.vwap?"BEARISH":"AT VWAP",
  };
}


export type IavmZone = { bottom:number; top:number; pivotPrice:number; pivotTime:string; ageBars:number; active:boolean; valuationScore:number };
export type IavmLayer3Reading = {
  demand: IavmZone | null; supply: IavmZone | null; lastSwingHigh:number|null; lastSwingLow:number|null;
  longConfirmed:boolean; shortConfirmed:boolean; longReason:string; shortReason:string;
  calibration:{ horizonBars:number; underCount:number; underAverageReturnPct:number|null; underUpPct:number|null; overCount:number; overAverageReturnPct:number|null; overDownPct:number|null };
};

export function calculateIavmLayer3(
  candles: MarketDataCandle[],
  scoreHistory: Array<{timestamp:number;score:number}>,
  intervalMs: number,
  options:{pivLen?:number;atrLen?:number;zoneATR?:number;confirmWin?:number;underLevel?:number;overLevel?:number;fairLevel?:number;calibH?:number}={},
): IavmLayer3Reading {
  const pivLen=options.pivLen??5, atrLen=options.atrLen??14, zoneATR=options.zoneATR??0.5;
  const confirmWin=options.confirmWin??40, underLevel=options.underLevel??30, overLevel=options.overLevel??70;
  const fairLevel=options.fairLevel??50, calibH=options.calibH??24;
  const c=confirmed(candles,intervalMs);
  const emptyCalibration={horizonBars:calibH,underCount:0,underAverageReturnPct:null,underUpPct:null,overCount:0,overAverageReturnPct:null,overDownPct:null};
  if(c.length<Math.max(atrLen+2,pivLen*2+2)||!scoreHistory.length) return {
    demand:null,supply:null,lastSwingHigh:null,lastSwingLow:null,longConfirmed:false,shortConfirmed:false,
    longReason:"Insufficient confirmed chart bars or hourly valuation history for source-qualified zones.",
    shortReason:"Insufficient confirmed chart bars or hourly valuation history for source-qualified zones.",calibration:emptyCalibration,
  };
  const scoreAt=(timestamp:number)=>{
    let value:number|null=null;
    for(const point of scoreHistory){if(point.timestamp<=timestamp)value=point.score;else break;}
    return value;
  };
  type ZoneRecord={bottom:number;top:number;pivotPrice:number;pivotIndex:number;pivotTime:string;valuationScore:number;active:boolean};
  const demands:ZoneRecord[]=[], supplies:ZoneRecord[]=[];
  let lastSwingHigh:number|null=null,lastSwingLow:number|null=null;
  let previousSwingHigh:number|null=null,previousSwingLow:number|null=null;
  let previousClose:number|null=null,lastPreviousClose:number|null=null;
  let currentScore:number|null=null,previousScore:number|null=null;
  const underEvents:Array<{index:number;price:number;done?:boolean;returnPct?:number}>=[];
  const overEvents:Array<{index:number;price:number;done?:boolean;returnPct?:number}>=[];
  let underSum=0,underCount=0,underUp=0,overSum=0,overCount=0,overDown=0;

  for(let i=0;i<c.length;i++){
    const bar=c[i];
    const ts=timeKey(bar.datetime);
    previousSwingHigh=lastSwingHigh; previousSwingLow=lastSwingLow;
    previousScore=currentScore; currentScore=scoreAt(ts);
    const center=i-pivLen;
    if(center>=pivLen){
      let isHigh=true,isLow=true;
      for(let j=1;j<=pivLen;j++){
        if(c[center].high<=c[center-j].high||c[center].high<=c[center+j].high)isHigh=false;
        if(c[center].low>=c[center-j].low||c[center].low>=c[center+j].low)isLow=false;
      }
      if(isHigh){
        lastSwingHigh=c[center].high;
        const score=scoreAt(timeKey(c[center].datetime));
        const tr=c.slice(0,center+1).map((x,k)=>k===0?x.high-x.low:Math.max(x.high-x.low,Math.abs(x.high-c[k-1].close),Math.abs(x.low-c[k-1].close)));
        const atrAtPivot=rma(tr,atrLen);
        if(score!=null&&score>overLevel&&atrAtPivot!=null){
          supplies.push({bottom:c[center].high-atrAtPivot*zoneATR,top:c[center].high,pivotPrice:c[center].high,pivotIndex:center,pivotTime:c[center].datetime,valuationScore:score,active:true});
        }
      }
      if(isLow){
        lastSwingLow=c[center].low;
        const score=scoreAt(timeKey(c[center].datetime));
        const tr=c.slice(0,center+1).map((x,k)=>k===0?x.high-x.low:Math.max(x.high-x.low,Math.abs(x.high-c[k-1].close),Math.abs(x.low-c[k-1].close)));
        const atrAtPivot=rma(tr,atrLen);
        if(score!=null&&score<underLevel&&atrAtPivot!=null){
          demands.push({bottom:c[center].low,top:c[center].low+atrAtPivot*zoneATR,pivotPrice:c[center].low,pivotIndex:center,pivotTime:c[center].datetime,valuationScore:score,active:true});
        }
      }
    }
    for(const zone of demands)if(zone.active&&i>zone.pivotIndex&&bar.close<zone.bottom)zone.active=false;
    for(const zone of supplies)if(zone.active&&i>zone.pivotIndex&&bar.close>zone.top)zone.active=false;

    if(currentScore!=null&&previousScore!=null&&previousScore>=underLevel&&currentScore<underLevel)underEvents.push({index:i,price:bar.close});
    if(currentScore!=null&&previousScore!=null&&previousScore<=overLevel&&currentScore>overLevel)overEvents.push({index:i,price:bar.close});
    for(const event of underEvents)if(!event.done&&i-event.index>=calibH){const r=bar.close/event.price-1;event.done=true;event.returnPct=r*100;underSum+=r;underCount++;if(r>0)underUp++;}
    for(const event of overEvents)if(!event.done&&i-event.index>=calibH){const r=bar.close/event.price-1;event.done=true;event.returnPct=r*100;overSum+=r;overCount++;if(r<0)overDown++;}

    lastPreviousClose=previousClose;
    previousClose=bar.close;
  }

  const latestIndex=c.length-1, latest=c.at(-1)!;
  const activeDemand=[...demands].reverse().find(z=>z.active&&latestIndex-z.pivotIndex<=confirmWin)??null;
  const activeSupply=[...supplies].reverse().find(z=>z.active&&latestIndex-z.pivotIndex<=confirmWin)??null;
  const brkUp=lastSwingHigh!=null&&previousSwingHigh!=null&&lastPreviousClose!=null&&lastPreviousClose<=previousSwingHigh&&latest.close>lastSwingHigh;
  const brkDn=lastSwingLow!=null&&previousSwingLow!=null&&lastPreviousClose!=null&&lastPreviousClose>=previousSwingLow&&latest.close<lastSwingLow;
  const longConfirmed=!!activeDemand&&brkUp&&currentScore!=null&&currentScore<fairLevel;
  const shortConfirmed=!!activeSupply&&brkDn&&currentScore!=null&&currentScore>fairLevel;
  const toZone=(z:ZoneRecord|null):IavmZone|null=>z?({bottom:z.bottom,top:z.top,pivotPrice:z.pivotPrice,pivotTime:z.pivotTime,ageBars:latestIndex-z.pivotIndex,active:z.active,valuationScore:z.valuationScore}):null;
  return {
    demand:toZone(activeDemand),supply:toZone(activeSupply),lastSwingHigh,lastSwingLow,longConfirmed,shortConfirmed,
    longReason:longConfirmed?"Active valuation-qualified demand zone, age within 40 bars, bullish break of the latest confirmed swing high, and valuation score below the fair-value level.":"Long confirmation requires an active demand zone, a bullish break of the latest confirmed swing high within 40 bars, and score below 50.",
    shortReason:shortConfirmed?"Active valuation-qualified supply zone, age within 40 bars, bearish break of the latest confirmed swing low, and valuation score above the fair-value level.":"Short confirmation requires an active supply zone, a bearish break of the latest confirmed swing low within 40 bars, and score above 50.",
    calibration:{horizonBars:calibH,underCount:underCount,underAverageReturnPct:underCount?underSum/underCount*100:null,underUpPct:underCount?underUp/underCount*100:null,overCount:overCount,overAverageReturnPct:overCount?overSum/overCount*100:null,overDownPct:overCount?overDown/overCount*100:null},
  };
}


export type LarryWilliamsReading = {
  available:boolean; reason:string; model:string; sourceTimeframe:string; sessionBoundary:string;
  sourceOpen:number|null; sourceHigh:number|null; sourceLow:number|null; sourceClose:number|null;
  fairValue:number|null; probableHigh:number|null; probableLow:number|null; overshootHigh:number|null; overshootLow:number|null;
  touchMode:string; cleanupMode:string; touchedHigh:boolean; touchedLow:boolean; rejectedHigh:boolean; rejectedLow:boolean;
  stretchHigh:boolean; stretchLow:boolean; state:string;
};

function nySessionKey(value:string) {
  const p=sessionParts(value,"America/New_York");
  const d=new Date(Date.UTC(p.year,p.month-1,p.day));
  if(p.hour<17)d.setUTCDate(d.getUTCDate()-1);
  return d.toISOString().slice(0,10);
}
export function calculateLarryWilliams(
  candles:MarketDataCandle[],
  intervalMs:number,
  now=new Date(),
  options:{model?:"Classic Pivot Projection"|"Open Range Expansion";touchMode?:"Wick Touch"|"Close Beyond";cleanupMode?:"Once Per Session"|"Every Touch";overshootHighMultiplier?:number;overshootLowMultiplier?:number;sourceTimeframe?:string}={},
):LarryWilliamsReading{
  const model=options.model??"Classic Pivot Projection";
  const touchMode=options.touchMode??"Wick Touch";
  const cleanupMode=options.cleanupMode??"Once Per Session";
  const highMult=options.overshootHighMultiplier??1;
  const lowMult=options.overshootLowMultiplier??1;
  const sourceTimeframe=options.sourceTimeframe??"D";
  const c=confirmed(candles,intervalMs);
  const currentKey=nySessionKey(now.toISOString());
  const groups=new Map<string,MarketDataCandle[]>();
  for(const bar of c){const key=nySessionKey(bar.datetime);const list=groups.get(key)??[];list.push(bar);groups.set(key,list);}
  const previousSession=[...groups.entries()].filter(([key])=>key<currentKey).sort((a,b)=>a[0].localeCompare(b[0])).at(-1);
  if(!previousSession||previousSession[1].length===0||c.length<2){
    return {available:false,reason:"The prior completed New York 17:00 session is not present in the selected chart history.",model,sourceTimeframe,sessionBoundary:"17:00 America/New_York",sourceOpen:null,sourceHigh:null,sourceLow:null,sourceClose:null,fairValue:null,probableHigh:null,probableLow:null,overshootHigh:null,overshootLow:null,touchMode,cleanupMode,touchedHigh:false,touchedLow:false,rejectedHigh:false,rejectedLow:false,stretchHigh:false,stretchLow:false,state:"WAITING FOR PRIOR SESSION"};
  }
  const source=previousSession[1];
  const sourceOpen=source[0].open;
  const sourceHigh=Math.max(...source.map(x=>x.high));
  const sourceLow=Math.min(...source.map(x=>x.low));
  const sourceClose=source.at(-1)!.close;
  const sourceRange=sourceHigh-sourceLow;
  let fairValue:number,probableHigh:number,probableLow:number,overshootHigh:number,overshootLow:number;
  if(model==="Classic Pivot Projection"){
    const pivot=(sourceHigh+sourceLow+sourceClose)/3;
    fairValue=pivot;
    probableHigh=2*pivot-sourceLow;
    probableLow=2*pivot-sourceHigh;
    overshootHigh=probableHigh+(probableHigh-pivot)*highMult;
    overshootLow=probableLow-(pivot-probableLow)*lowMult;
  }else{
    fairValue=sourceOpen;
    probableHigh=sourceOpen+sourceRange*0.5;
    probableLow=sourceOpen-sourceRange*0.5;
    overshootHigh=probableHigh+sourceRange*0.5*highMult;
    overshootLow=probableLow-sourceRange*0.5*lowMult;
  }
  const currentBars=candles.slice().sort((a,b)=>timeKey(a.datetime)-timeKey(b.datetime)).filter(x=>nySessionKey(x.datetime)===currentKey);
  const latest=currentBars.at(-1)??null;
  const prior=currentBars.length>1?currentBars.at(-2)!:null;
  const touchedHigh=!!latest&&(touchMode==="Wick Touch"?latest.high>=probableHigh:latest.close>=probableHigh);
  const touchedLow=!!latest&&(touchMode==="Wick Touch"?latest.low<=probableLow:latest.close<=probableLow);
  const rejectedHigh=!!latest&&(touchMode==="Wick Touch"?(latest.high>=probableHigh&&latest.close<probableHigh):(!!prior&&prior.close>=probableHigh&&latest.close<probableHigh));
  const rejectedLow=!!latest&&(touchMode==="Wick Touch"?(latest.low<=probableLow&&latest.close>probableLow):(!!prior&&prior.close<=probableLow&&latest.close>probableLow));
  const stretchHigh=!!latest&&latest.high>=overshootHigh;
  const stretchLow=!!latest&&latest.low<=overshootLow;
  const state=!latest?"WAITING FOR CURRENT SESSION BAR":stretchHigh?"UPPER OVERSHOOT · STRETCH":stretchLow?"LOWER OVERSHOOT · STRETCH":rejectedHigh?"PROBABLE HIGH REJECTION":rejectedLow?"PROBABLE LOW REJECTION":touchedHigh?"PROBABLE HIGH TOUCHED":touchedLow?"PROBABLE LOW TOUCHED":"WAITING FOR PROBABLE LEVEL";
  return {
    available:true,reason:"The previous completed source session is used. Projection levels update on the New York 17:00 boundary. Probable highs/lows are projection references, not automatic trade entries or guaranteed targets.",
    model,sourceTimeframe,sessionBoundary:"17:00 America/New_York",sourceOpen,sourceHigh,sourceLow,sourceClose,
    fairValue,probableHigh,probableLow,overshootHigh,overshootLow,touchMode,cleanupMode,
    touchedHigh,touchedLow,rejectedHigh,rejectedLow,stretchHigh,stretchLow,state,
  };
}


export type FractalTheoryReading = {
  available:boolean; reason:string; baseRange:number; rangeAnchor:number; quarterSize:number;
  nearestLevel:number|null; nearestIndex:number|null; subdivision:string;
  lastFractalHigh:number|null; lastFractalLow:number|null; cycleDistance:number|null;
  tolerance:number|null; highReaction:boolean; lowReaction:boolean;
  downTrendline:number|null; upTrendline:number|null; downBreak:boolean; upBreak:boolean; trendlineStatus:string;
  showFull:boolean; showHalf:boolean; showQuarter:boolean; showTrendlines:boolean; showPanel:boolean;
};

function roundHalfAway(value:number){return Math.sign(value)*Math.floor(Math.abs(value)+0.5);}
export function calculateFractalTheory(
  candles:MarketDataCandle[],
  intervalMs:number,
  options:{baseRange?:number;rangeAnchor?:number;toleranceATR?:number;leftBars?:number;rightBars?:number;atrLen?:number;showFull?:boolean;showHalf?:boolean;showQuarter?:boolean;showTrendlines?:boolean;showPanel?:boolean}={},
):FractalTheoryReading{
  const baseRange=options.baseRange??100, rangeAnchor=options.rangeAnchor??0, toleranceATR=options.toleranceATR??0.2;
  const leftBars=options.leftBars??5,rightBars=options.rightBars??5,atrLen=options.atrLen??14;
  const showFull=options.showFull??true,showHalf=options.showHalf??true,showQuarter=options.showQuarter??true;
  const showTrendlines=options.showTrendlines??true,showPanel=options.showPanel??true;
  const c=confirmed(candles,intervalMs), quarterSize=baseRange/4;
  const empty=(reason:string):FractalTheoryReading=>({available:false,reason,baseRange,rangeAnchor,quarterSize,nearestLevel:null,nearestIndex:null,subdivision:"UNAVAILABLE",lastFractalHigh:null,lastFractalLow:null,cycleDistance:null,tolerance:null,highReaction:false,lowReaction:false,downTrendline:null,upTrendline:null,downBreak:false,upBreak:false,trendlineStatus:"UNAVAILABLE",showFull,showHalf,showQuarter,showTrendlines,showPanel});
  if(c.length<Math.max(leftBars+rightBars+2,atrLen+2)||!(quarterSize>0))return empty("Insufficient confirmed bars or invalid range settings for the source fractal calculation.");
  const levelAt=(price:number)=>{const idx=roundHalfAway((price-rangeAnchor)/quarterSize);return {index:idx,level:rangeAnchor+idx*quarterSize,subdivision:Math.abs(idx)%4};};
  const last=c.at(-1)!,previous=c.at(-2)!;
  const nearest=levelAt(last.close);
  const highs:Array<{price:number;index:number;time:string;tolerance:number;reaction:boolean}>=[];
  const lows:Array<{price:number;index:number;time:string;tolerance:number;reaction:boolean}>=[];
  for(let i=leftBars;i<c.length-rightBars;i++){
    let isHigh=true,isLow=true;
    for(let j=1;j<=leftBars;j++){if(c[i].high<=c[i-j].high)isHigh=false;if(c[i].low>=c[i-j].low)isLow=false;}
    for(let j=1;j<=rightBars;j++){if(c[i].high<=c[i+j].high)isHigh=false;if(c[i].low>=c[i+j].low)isLow=false;}
    if(!isHigh&&!isLow)continue;
    const tr=c.slice(0,i+1).map((x,k)=>k===0?x.high-x.low:Math.max(x.high-x.low,Math.abs(x.high-c[k-1].close),Math.abs(x.low-c[k-1].close)));
    const pivotAtr=rma(tr,atrLen);
    if(pivotAtr==null)continue;
    const tolerance=pivotAtr*toleranceATR;
    if(isHigh){const level=levelAt(c[i].high);highs.push({price:c[i].high,index:i,time:c[i].datetime,tolerance,reaction:Math.abs(c[i].high-level.level)<=tolerance});}
    if(isLow){const level=levelAt(c[i].low);lows.push({price:c[i].low,index:i,time:c[i].datetime,tolerance,reaction:Math.abs(c[i].low-level.level)<=tolerance});}
  }
  const reactionHighs=highs.filter(x=>x.reaction),reactionLows=lows.filter(x=>x.reaction);
  const h1=reactionHighs.at(-2),h2=reactionHighs.at(-1),l1=reactionLows.at(-2),l2=reactionLows.at(-1);
  let downTrendline:number|null=null,upTrendline:number|null=null,downBreak=false,upBreak=false;
  let downPrevious:number|null=null,upPrevious:number|null=null;
  if(h1&&h2&&h2.price<h1.price&&h2.index>h1.index){
    const slope=(h2.price-h1.price)/(h2.index-h1.index);
    downTrendline=h2.price+slope*((c.length-1)-h2.index);
    downPrevious=h2.price+slope*((c.length-2)-h2.index);
    downBreak=last.close>downTrendline&&previous.close<=downPrevious;
  }
  if(l1&&l2&&l2.price>l1.price&&l2.index>l1.index){
    const slope=(l2.price-l1.price)/(l2.index-l1.index);
    upTrendline=l2.price+slope*((c.length-1)-l2.index);
    upPrevious=l2.price+slope*((c.length-2)-l2.index);
    upBreak=last.close<upTrendline&&previous.close>=upPrevious;
  }
  const trendlineStatus=downBreak?"DOWN TRENDLINE BROKEN UP":upBreak?"UP TRENDLINE BROKEN DOWN":downTrendline!=null?"LOWER-HIGH TRENDLINE":upTrendline!=null?"HIGHER-LOW TRENDLINE":"NO CONFIRMED REACTION TRENDLINE";
  const lastHigh=highs.at(-1)?.price??null,lastLow=lows.at(-1)?.price??null;
  const cycleDistance=lastHigh!=null&&lastLow!=null?Math.abs(lastHigh-lastLow):null;
  const pivotTolerance=Math.max(highs.at(-1)?.tolerance??0,lows.at(-1)?.tolerance??0)||null;
  const subdivision=nearest.subdivision===0?"FULL":nearest.subdivision===2?"HALF":"QUARTER";
  return {
    available:true,reason:"Confirmed 5×5 fractal pivots use ATR(14) at the pivot confirmation offset with a 0.20 ATR reaction tolerance. Range subdivisions use baseRange 100, anchor 0, quarter size 25 and rounded index modulo four. Trendlines connect successive lower reaction highs or higher reaction lows; breaks require a confirmed close crossing the projected line versus the prior close.",
    baseRange,rangeAnchor,quarterSize,nearestLevel:nearest.level,nearestIndex:nearest.index,subdivision,
    lastFractalHigh:lastHigh,lastFractalLow:lastLow,cycleDistance,tolerance:pivotTolerance,
    highReaction:!!reactionHighs.at(-1),lowReaction:!!reactionLows.at(-1),
    downTrendline:showTrendlines?downTrendline:null,upTrendline:showTrendlines?upTrendline:null,
    downBreak,upBreak,trendlineStatus,showFull,showHalf,showQuarter,showTrendlines,showPanel,
  };
}


export type StructureEvent = { kind:string; level:number; time:string; label:string };
export type AdvancedMarketStructureReading = {
  available:boolean; reason:string; swingTrend:string; internalTrend:string;
  swingHigh:number|null; swingLow:number|null; rangeHigh:number|null; rangeLow:number|null; internalHigh:number|null; internalLow:number|null;
  swingHighLabel:string; swingLowLabel:string; internalHighLabel:string; internalLowLabel:string;
  swingEvent:StructureEvent|null; internalEvent:StructureEvent|null;
  lw123Status:string; lw123BreakLevel:number|null; lw123Invalidation:number|null;
  fib:{top:number|null;bottom:number|null;equilibrium:number|null;premiumTop:number|null;premiumBottom:number|null;discountTop:number|null;discountBottom:number|null;goldenTop:number|null;goldenBottom:number|null;levels:Record<string,number|null>};
};

type StructurePivot={type:"H"|"L";price:number;index:number;time:string;label:string};
type StructureState={hi:number|null;lo:number|null;hiLive:boolean;loLive:boolean;trend:number;lastHigh:number|null;lastLow:number|null;highLabel:string;lowLabel:string;event:StructureEvent|null;pivots:StructurePivot[]};
function emptyStructure():StructureState{return {hi:null,lo:null,hiLive:false,loLive:false,trend:0,lastHigh:null,lastLow:null,highLabel:"—",lowLabel:"—",event:null,pivots:[]};}
function coherentSwingRange(pivots:StructurePivot[]){
  // Only the latest two alternating confirmed pivots define the active range.
  // Falling back to an older pair would silently publish stale structure.
  if(pivots.length<2)return {high:null,low:null};
  const a=pivots[pivots.length-2],b=pivots[pivots.length-1];
  if(a.type===b.type)return {high:null,low:null};
  const high=a.type==="H"?a:b,low=a.type==="L"?a:b;
  return high.price>low.price?{high,low}:{high:null,low:null};
}
function updateStructure(state:StructureState,c:MarketDataCandle[],i:number,len:number,prefix=""){
  const center=i-len;
  if(center>=len){
    let isHigh=true,isLow=true;
    for(let j=1;j<=len;j++){if(c[center].high<=c[center-j].high||c[center].high<=c[center+j].high)isHigh=false;if(c[center].low>=c[center-j].low||c[center].low>=c[center+j].low)isLow=false;}
    // A single outside candle can satisfy both tests; its intrabar pivot order is unknowable,
    // so do not fabricate an H/L sequence from that bar.
    if(isHigh!==isLow){
      const pivot:StructurePivot=isHigh
        ?{type:"H",price:c[center].high,index:center,time:c[center].datetime,label:prefix+(state.lastHigh==null?"H":c[center].high>state.lastHigh?"HH":c[center].high<state.lastHigh?"LH":"EH")}
        :{type:"L",price:c[center].low,index:center,time:c[center].datetime,label:prefix+(state.lastLow==null?"L":c[center].low>state.lastLow?"HL":c[center].low<state.lastLow?"LL":"EL")};
      const previous=state.pivots.at(-1);
      if(previous?.type===pivot.type){
        if((pivot.type==="H"&&pivot.price>previous.price)||(pivot.type==="L"&&pivot.price<previous.price))state.pivots[state.pivots.length-1]=pivot;
      }else state.pivots.push(pivot);
      if(state.pivots.length>64)state.pivots.shift();
    }
    if(isHigh){const value=c[center].high;state.highLabel=prefix+(state.lastHigh==null?"H":value>state.lastHigh?"HH":value<state.lastHigh?"LH":"EH");state.lastHigh=value;state.hi=value;state.hiLive=true;}
    if(isLow){const value=c[center].low;state.lowLabel=prefix+(state.lastLow==null?"L":value>state.lastLow?"HL":value<state.lastLow?"LL":"EL");state.lastLow=value;state.lo=value;state.loLive=true;}
  }
  const bar=c[i];
  if(state.hiLive&&state.hi!=null&&bar.close>state.hi){
    const kind=state.trend===-1?"CHoCH Bull":"BOS Bull";
    state.event={kind,level:state.hi,time:bar.datetime,label:kind};
    state.hiLive=false;state.trend=1;
  }
  if(state.loLive&&state.lo!=null&&bar.close<state.lo){
    const kind=state.trend===1?"CHoCH Bear":"BOS Bear";
    state.event={kind,level:state.lo,time:bar.datetime,label:kind};
    state.loLive=false;state.trend=-1;
  }
}

export function calculateAdvancedMarketStructure(candles:MarketDataCandle[],intervalMs:number):AdvancedMarketStructureReading{
  const c=confirmed(candles,intervalMs);
  const noFib={top:null,bottom:null,equilibrium:null,premiumTop:null,premiumBottom:null,discountTop:null,discountBottom:null,goldenTop:null,goldenBottom:null,levels:{"0":null,"0.236":null,"0.382":null,"0.5":null,"0.618":null,"0.786":null,"1":null}} as AdvancedMarketStructureReading["fib"];
  if(c.length<40)return {available:false,reason:"At least 40 confirmed candles are required to establish the source swing, internal and 1-2-3 pivot sequences.",swingTrend:"UNAVAILABLE",internalTrend:"UNAVAILABLE",swingHigh:null,swingLow:null,rangeHigh:null,rangeLow:null,internalHigh:null,internalLow:null,swingHighLabel:"—",swingLowLabel:"—",internalHighLabel:"—",internalLowLabel:"—",swingEvent:null,internalEvent:null,lw123Status:"WAITING",lw123BreakLevel:null,lw123Invalidation:null,fib:noFib};
  const swing=emptyStructure(),internal=emptyStructure();
  const lwPivots:Array<{type:"H"|"L";price:number;index:number;time:string}>=[];
  let lw123Status="Waiting",lw123BreakLevel:number|null=null,lw123Invalidation:number|null=null,lw123Direction:"bull"|"bear"|null=null;
  for(let i=0;i<c.length;i++){
    updateStructure(swing,c,i,10);
    updateStructure(internal,c,i,3,"i");
    const center=i-5;
    if(center>=5){
      let isHigh=true,isLow=true;
      for(let j=1;j<=5;j++){if(c[center].high<=c[center-j].high||c[center].high<=c[center+j].high)isHigh=false;if(c[center].low>=c[center-j].low||c[center].low>=c[center+j].low)isLow=false;}
      if(isHigh){
        const pivot={type:"H" as const,price:c[center].high,index:center,time:c[center].datetime};
        if(lwPivots.at(-1)?.type==="H"){if(pivot.price>lwPivots.at(-1)!.price)lwPivots[lwPivots.length-1]=pivot;}
        else lwPivots.push(pivot);
      }
      if(isLow){
        const pivot={type:"L" as const,price:c[center].low,index:center,time:c[center].datetime};
        if(lwPivots.at(-1)?.type==="L"){if(pivot.price<lwPivots.at(-1)!.price)lwPivots[lwPivots.length-1]=pivot;}
        else lwPivots.push(pivot);
      }
      if(lwPivots.length>12)lwPivots.shift();
      const p=lwPivots.slice(-3);
      if(p.length===3&&p[0].type==="H"&&p[1].type==="L"&&p[2].type==="H"&&p[2].price<p[0].price&&p[2].price>p[1].price){
        lw123Direction="bear";lw123BreakLevel=p[1].price;lw123Invalidation=p[2].price;lw123Status="Armed bear · break "+p[1].price;
      }else if(p.length===3&&p[0].type==="L"&&p[1].type==="H"&&p[2].type==="L"&&p[2].price>p[0].price&&p[2].price<p[1].price){
        lw123Direction="bull";lw123BreakLevel=p[1].price;lw123Invalidation=p[2].price;lw123Status="Armed bull · break "+p[1].price;
      }
    }
    const bar=c[i];
    if(lw123Direction==="bull"&&lw123BreakLevel!=null&&lw123Invalidation!=null){
      if(bar.close<lw123Invalidation){lw123Status="Waiting";lw123Direction=null;lw123BreakLevel=null;lw123Invalidation=null;}
      else if(bar.close>lw123BreakLevel){lw123Status="Bull break";}
    }else if(lw123Direction==="bear"&&lw123BreakLevel!=null&&lw123Invalidation!=null){
      if(bar.close>lw123Invalidation){lw123Status="Waiting";lw123Direction=null;lw123BreakLevel=null;lw123Invalidation=null;}
      else if(bar.close<lw123BreakLevel){lw123Status="Bear break";}
    }
  }
  const activeSwingRange=coherentSwingRange(swing.pivots);
  const top=activeSwingRange.high?.price??null,bottom=activeSwingRange.low?.price??null;
  let fib=noFib;
  if(top!=null&&bottom!=null&&top>bottom){
    const bear=swing.trend===-1,span=top-bottom;
    const px=(ratio:number)=>bear?bottom+ratio*span:top-ratio*span;
    const values={"0":px(0),"0.236":px(0.236),"0.382":px(0.382),"0.5":px(0.5),"0.618":px(0.618),"0.786":px(0.786),"1":px(1)};
    const g1=values["0.618"],g2=values["0.786"],mid=values["0.5"];
    fib={top,bottom,equilibrium:mid,premiumTop:top,premiumBottom:mid,discountTop:mid,discountBottom:bottom,goldenTop:Math.max(g1,g2),goldenBottom:Math.min(g1,g2),levels:values};
  }
  const trend=(v:number)=>v===1?"BULLISH":v===-1?"BEARISH":"NEUTRAL";
  return {
    available:true,reason:"Source defaults: swing pivots 10×10, internal pivots 3×3 and LW 1-2-3 pivots 5×5. All updates run on confirmed bars. Each structure state updates pivots before checking close breaks; an opposite prior trend makes the break CHoCH, otherwise BOS. Fibonacci levels use the last swing high/low with the source direction-dependent formula.",
    swingTrend:trend(swing.trend),internalTrend:trend(internal.trend),
    swingHigh:top,swingLow:bottom,
    rangeHigh:top,rangeLow:bottom,
    internalHigh:internal.hi,internalLow:internal.lo,
    swingHighLabel:activeSwingRange.high?.label??"—",swingLowLabel:activeSwingRange.low?.label??"—",internalHighLabel:internal.highLabel,internalLowLabel:internal.lowLabel,
    swingEvent:swing.event,internalEvent:internal.event,lw123Status,lw123BreakLevel,lw123Invalidation,fib,
  };
}
