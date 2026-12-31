import { getTwelveDataTimeSeries, searchTwelveDataSymbols } from "../../../lib/market-data/twelvedata";
import { loadTradingViewBars, loadTradingViewIndicatorReadings, type BridgeTimeframe } from "../../../lib/market-data/tradingview-bridge";
import { calculatePineMarketAnalyzer } from "../../../lib/quant-analysis/pine-market-analyzer";
import { buildAnalyzerMarketContext } from "../../../lib/market-data/indicators";
import { calculateAdvancedMarketStructure, calculateBookmap, calculateFractalTheory, calculateIavm, calculateIavmLayer3, calculateLarryWilliams, calculateMonteCarlo, calculateSessionProfile } from "../../../lib/quant-analysis/source-modules";

export const runtime = "nodejs";
const INTERVAL_MS: Record<string, number> = {
  "1m": 60_000, "5m": 300_000, "15m": 900_000, "30m": 1_800_000,
  "1H": 3_600_000, "4H": 14_400_000, "1D": 86_400_000,
};

const asUtcDate = (value: string) => new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
type SourceValues = Record<string, unknown>;
const sourceNumber = (values:SourceValues,key:string):number|null => {
  const value=values[key];
  if(value===null||value===undefined||value==="")return null;
  const parsed=Number(value);
  return Number.isFinite(parsed)?parsed:null;
};
const sourceBoolean = (values:SourceValues,key:string):boolean|null => {
  const value=values[key];
  return typeof value==="boolean"?value:null;
};
function applyBookmapSource(base:ReturnType<typeof calculateBookmap>,values?:SourceValues) {
  if(!values)return base;
  const metrics={
    ...(base.metrics??{}),
    estimatedBuyVolume:sourceNumber(values,"estimatedBuyVolume"),
    estimatedSellVolume:sourceNumber(values,"estimatedSellVolume"),
    estimatedDelta:sourceNumber(values,"estimatedDelta"),
    deltaPercent:sourceNumber(values,"deltaPercent"),
    volumeCondition:sourceBoolean(values,"extremeVolume")===true?"EXTREME":sourceBoolean(values,"highVolume")===true?"HIGH":"SOURCE READING",
    orderFlow:sourceBoolean(values,"buyImbalance")===true?"BUY IMBALANCE":sourceBoolean(values,"sellImbalance")===true?"SELL IMBALANCE":"NO IMBALANCE",
    absorption:sourceBoolean(values,"buyingAbsorption")===true?"BUYING":sourceBoolean(values,"sellingAbsorption")===true?"SELLING":sourceBoolean(values,"possibleTwoSidedAccumulation")===true?"TWO-SIDED":"NOT DETECTED",
    continuation:sourceBoolean(values,"bullishContinuation")===true?"BULLISH":sourceBoolean(values,"bearishContinuation")===true?"BEARISH":"NOT CONFIRMED",
    source:"TradingView · VaultTrades Bookmap Engine V1",
  };
  const hasCore=["estimatedBuyVolume","estimatedSellVolume","estimatedDelta","deltaPercent"].some(key=>sourceNumber(values,key)!==null);
  return {...base,available:hasCore,reason:hasCore?"Source-native VaultTrades Bookmap Engine V1 readings received from TradingView.":base.reason,metrics};
}
function applySessionProfileSource(base:ReturnType<typeof calculateSessionProfile>,values?:SourceValues) {
  if(!values)return base;
  const map:Record<string,string>={poc:"developing_poc",vwap:"session_vwap",cvd:"session_cvd",sessionVolume:"session_volume",buyVolume:"session_buy_volume",sellVolume:"session_sell_volume",vah:"previous_vah",val:"previous_val"};
  const patch:Record<string,number|null>={};
  for(const [target,source] of Object.entries(map)){const value=sourceNumber(values,source);if(value!==null)patch[target]=value;}
  const hasCore=Object.keys(patch).length>0;
  return {...base,...patch,available:hasCore||base.available,reason:hasCore?"Source-native Session Volume Profile & VWAP readings received from TradingView.":base.reason,source:"TradingView · Session Volume Profile & VWAP"};
}
let macroSymbolsCache: {expiresAt:number;dxy:string|null;us02y:string|null}|null=null;
async function resolveMacroSymbols(){
  if(macroSymbolsCache&&macroSymbolsCache.expiresAt>Date.now())return macroSymbolsCache;
  const [dxyByName,dxyByTicker,yieldByName,yieldByTicker,yieldByLongName]=await Promise.all([
    searchTwelveDataSymbols("US Dollar Index").catch(()=>[]),
    searchTwelveDataSymbols("DXY").catch(()=>[]),
    searchTwelveDataSymbols("US 2 Year Treasury Yield").catch(()=>[]),
    searchTwelveDataSymbols("US02Y").catch(()=>[]),
    searchTwelveDataSymbols("United States 2 Year Government Bond Yield").catch(()=>[]),
  ]);
  const dxyMatches=[...dxyByName,...dxyByTicker];
  const yieldMatches=[...yieldByName,...yieldByTicker,...yieldByLongName];
  const dxy=dxyMatches.find(x=>/^DXY$/i.test(x.symbol.replace(/[^A-Z0-9]/gi,""))||/U\.?S\.? Dollar Index/i.test(x.name))?.symbol??null;
  const us02y=yieldMatches.find(x=>/^US0?2Y$/i.test(x.symbol.replace(/[^A-Z0-9]/gi,""))||(/2.?Year/i.test(x.name)&&/yield/i.test(x.name)&&/(United States|U\.?S\.?|Treasury|Government Bond)/i.test(x.name)))?.symbol??null;
  macroSymbolsCache={expiresAt:Date.now()+6*60*60*1000,dxy,us02y};
  return macroSymbolsCache;
}

const nyParts = (date: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
}).formatToParts(date).map(part => [part.type, part.value]));

function goldMidnightReference(candles: Awaited<ReturnType<typeof getTwelveDataTimeSeries>>["candles"], interval: string, now = new Date()) {
  const today = nyParts(now);
  const todayKey = `${today.year}-${today.month}-${today.day}`;
  const duration = INTERVAL_MS[interval] ?? 0;
  const allBars = candles.map((c, index) => ({ candle: c, start: asUtcDate(c.datetime), index }))
    .filter(x => Number.isFinite(x.start.getTime()))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const confirmed = allBars.filter(x => x.start.getTime() + duration <= now.getTime());
  const midnight = confirmed.find(x => {
    const p = nyParts(x.start);
    return `${p.year}-${p.month}-${p.day}` === todayKey && p.hour === "00" && p.minute === "00";
  });
  if (!midnight) return {
    available: false, referenceOpen: null, initialBias: "UNAVAILABLE", bias: "UNAVAILABLE",
    displacement: "NOT AVAILABLE", retest: "NOT AVAILABLE", phase: "WAITING FOR CONFIRMED MIDNIGHT CANDLE",
    breakevenHint: false, favorableMove: null, biasFlipUsed: false,
    reason: "The exact 00:00 America/New_York candle must close before its open can become the reference. That confirmed candle is not yet available in the returned history.",
  };

  const referenceOpen = midnight.candle.open;
  const initialBias = midnight.candle.close > referenceOpen ? "BULLISH" : midnight.candle.close < referenceOpen ? "BEARISH" : "NEUTRAL";
  let bias = initialBias;
  let biasFlipUsed = false;
  let displacementBar: number | null = null;
  let displacementAt: string | null = null;
  let displacement = "NOT CONFIRMED";
  let retestAt: string | null = null;

  // Original defaults: impulse 10, retest window 3, flip distance 10, breakeven distance 10.
  for (const item of allBars) {
    if (item.start.getTime() <= midnight.start.getTime()) continue;
    const bar = item.candle;
    if (displacementBar === null) {
      if (initialBias === "BULLISH" && bar.high >= referenceOpen + 10) {
        displacementBar = item.index;
        displacementAt = item.start.toISOString();
        displacement = "BULLISH DISPLACEMENT";
      } else if (initialBias === "BEARISH" && bar.low <= referenceOpen - 10) {
        displacementBar = item.index;
        displacementAt = item.start.toISOString();
        displacement = "BEARISH DISPLACEMENT";
      }
    }
    if (displacementBar !== null && retestAt === null && item.index > displacementBar &&
        bar.low <= referenceOpen + 3 && bar.high >= referenceOpen - 3) {
      retestAt = item.start.toISOString();
    }

    // One confirmed acceptance in the opposite direction permanently locks the flip.
    const isConfirmed = item.start.getTime() + duration <= now.getTime();
    if (isConfirmed && !biasFlipUsed) {
      if (bias === "BULLISH" && bar.close <= referenceOpen - 10) {
        bias = "BEARISH";
        biasFlipUsed = true;
      } else if (bias === "BEARISH" && bar.close >= referenceOpen + 10) {
        bias = "BULLISH";
        biasFlipUsed = true;
      }
    }
  }

  const latest = allBars.filter(x => x.start.getTime() > midnight.start.getTime()).at(-1)?.candle ?? midnight.candle;
  const favorableMove = bias === "BULLISH" ? latest.high - referenceOpen : bias === "BEARISH" ? referenceOpen - latest.low : 0;
  const breakevenHint = favorableMove >= 10;
  const retest = retestAt ? "MIDNIGHT OPEN RETESTED" : displacementBar === null ? "WAITING FOR DISPLACEMENT" : "WAITING FOR RETEST";
  const phase = biasFlipUsed ? "ONE-TIME BIAS FLIP LOCKED" : retestAt ? "RETEST CONFIRMED" : displacementBar !== null ? "DISPLACEMENT · WAIT FOR RETEST" : "WAIT FOR DISPLACEMENT";
  const latestClose = latest.close;
  const view = latestClose > referenceOpen ? "ABOVE MIDNIGHT OPEN" : latestClose < referenceOpen ? "BELOW MIDNIGHT OPEN" : "AT MIDNIGHT OPEN";

  return {
    available: true, referenceOpen, initialBias, bias, biasFlipUsed,
    displacement, displacementAt, retest, retestAt, phase, view,
    impulseDistance: 10, retestWindow: 3, flipDistance: 10, breakevenDistance: 10,
    favorableMove, breakevenHint,
    confirmedAt: new Date(midnight.start.getTime() + duration).toISOString(),
    reason: "Source rules: the confirmed 00:00 New York candle open is fixed as the reference; initial bias comes from its close. Displacement requires a 10-unit high/low extension. Retest requires a later bar to overlap the ±3-unit reference window. One confirmed opposite close beyond 10 units may flip bias once and permanently locks that reversal. Breakeven is a distance hint after a 10-unit favorable move from the midnight open; it is not an order or stop instruction.",
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const symbol = (url.searchParams.get("symbol") || "XAUUSD").trim();
    const timeframe = (url.searchParams.get("timeframe") || "15m").trim();
    const outputsize = Math.min(Math.max(Number(url.searchParams.get("outputsize") || 1800), 100), 5000);
    const isGold = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol);
    // Twelve Data is the sole live-data provider for the customer Analyzer.
    // The supplied Pine calculations are ported into the application itself.
    const data = await getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe,outputsize,normalizeToUtc:true,includeLivePrice:true,timezone:"UTC"});
    const [m5Data,m15Data,h1Data,dailyData] = await Promise.all([
      timeframe==="5m"?Promise.resolve(data):getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"5m",outputsize:1800,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
      timeframe==="15m"?Promise.resolve(data):getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"15m",outputsize:1800,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
      timeframe==="1H"?Promise.resolve(data):getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"1H",outputsize:1500,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
      getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"1D",outputsize:100,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
    ]);
    // Resolve exact economic drivers from Twelve Data by instrument identity.
    const macroSymbols=isGold?await resolveMacroSymbols():{dxy:null,us02y:null};
    const dxySymbol=macroSymbols.dxy;
    const yieldSymbol=macroSymbols.us02y;
    const [dxyData,yieldData]=isGold&&dxySymbol&&yieldSymbol?await Promise.all([
      getTwelveDataTimeSeries({symbol:dxySymbol,timeframe:"1H",outputsize:1500,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}).catch(()=>null),
      getTwelveDataTimeSeries({symbol:yieldSymbol,timeframe:"1H",outputsize:1500,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}).catch(()=>null),
    ]):[null,null];
    // Prefer the existing TradingView spot/macro bridge when its complete
    // three-series history is present. Twelve Data remains a fallback.
    const [tvGoldH1,tvDxyH1,tvUs02yH1]=isGold?await Promise.all([
      loadTradingViewBars("XAUUSD","1H",1500),
      loadTradingViewBars("TVC:DXY","1H",1500),
      loadTradingViewBars("TVC:US02Y","1H",1500),
    ]):[[],[],[]];
    const [tvSourceReadings,tvSourceReadingsM5]=isGold?await Promise.all([
      loadTradingViewIndicatorReadings("XAUUSD",timeframe as BridgeTimeframe),
      loadTradingViewIndicatorReadings("XAUUSD","5m"),
    ]):[{},{}];
    const tradingViewValuationReady=tvGoldH1.length>=299&&tvDxyH1.length>=299&&tvUs02yH1.length>=299;
    const valuationGold=tradingViewValuationReady?tvGoldH1:h1Data.candles;
    const valuationDxy=tradingViewValuationReady?tvDxyH1:(dxyData?.candles??[]);
    const valuationUs02y=tradingViewValuationReady?tvUs02yH1:(yieldData?.candles??[]);
    const valuationFeedSource=tradingViewValuationReady
      ?"TradingView spot XAUUSD + TVC:DXY + TVC:US02Y"
      :dxyData&&yieldData?"Twelve Data spot/macro fallback":"Unavailable";
    const analysis = buildAnalyzerMarketContext(data.candles, data.symbol, timeframe, ["SMA", "Moving Average Channel", "EMA", "ATR", "VWAP", "RSI", "MACD", "Bollinger Bands", "ADX", "Stochastic", "MFI", "RVOL", "SMI"]);
    const calculatedBookmap = calculateBookmap(data.candles, 0.01);
    const bookmap = applyBookmapSource(calculatedBookmap,tvSourceReadings.bookmap?.values);
    const advancedMarketStructure = calculateAdvancedMarketStructure(data.candles, INTERVAL_MS[timeframe] ?? 900_000);
    const fractalTheory = calculateFractalTheory(data.candles, INTERVAL_MS[timeframe] ?? 900_000, { baseRange: 100, rangeAnchor: 0, toleranceATR: 0.2, leftBars: 5, rightBars: 5, atrLen: 14 });
    const fractalM15 = calculateFractalTheory(m15Data.candles, INTERVAL_MS["15m"], { baseRange: 100, rangeAnchor: 0, toleranceATR: 0.2, leftBars: 5, rightBars: 5, atrLen: 14 });
    const structureByTimeframe = {
      h1: calculateAdvancedMarketStructure(h1Data.candles, INTERVAL_MS["1H"]),
      m15: calculateAdvancedMarketStructure(m15Data.candles, INTERVAL_MS["15m"]),
      m5: calculateAdvancedMarketStructure(m5Data.candles, INTERVAL_MS["5m"]),
      m5Previous: calculateAdvancedMarketStructure(m5Data.candles.slice(0, -1), INTERVAL_MS["5m"]),
    };
    const bookmapM5 = applyBookmapSource(calculateBookmap(m5Data.candles, 0.01),tvSourceReadingsM5.bookmap?.values);
    const larryWilliams = calculateLarryWilliams(h1Data.candles, INTERVAL_MS["1H"], new Date(), { model: "Classic Pivot Projection", sourceTimeframe: "D", overshootHighMultiplier: 1, overshootLowMultiplier: 1 });
    const monteCarlo = calculateMonteCarlo(data.candles, { lookback: 250, simulations: 300, horizon: 40, samplingMode: "Block Resampling", blockLength: 5, randomSeed: 42, mintick: 0.01 });
    const monteCarloM5 = calculateMonteCarlo(m5Data.candles, { lookback: 250, simulations: 300, horizon: 40, samplingMode: "Block Resampling", blockLength: 5, randomSeed: 42, mintick: 0.01 });
    // Session VWAP and candle-volume context are calculated from Twelve Data spot candles.
    const dailyProfileFeed = dailyData.candles;
    const lowerDeltaFeed = timeframe === "1m" ? [] : m5Data.candles;
    const mintick = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol) ? 0.01 : /JPY/i.test(symbol) ? 0.001 : /^(EURUSD|GBPUSD)$/i.test(symbol) ? 0.00001 : 0.01;
    const calculatedSessionProfile = calculateSessionProfile(data.candles, dailyProfileFeed, { timezone: "America/New_York", sessionMode: "Daily (custom start)", dayStartHr: 0, customSession: "0800-1700", rowMode: "Auto", targetRows: 40, manualStep: 1, vaPct: 70, vwapMult: 1, mintick }, lowerDeltaFeed.length ? lowerDeltaFeed : (timeframe === "1m" ? data.candles : []));
    const sessionProfile = applySessionProfileSource(calculatedSessionProfile,tvSourceReadings.session_profile?.values);
    const sessionProfileM5 = applySessionProfileSource(calculateSessionProfile(m5Data.candles, dailyProfileFeed, { timezone: "America/New_York", sessionMode: "Daily (custom start)", dayStartHr: 0, customSession: "0800-1700", rowMode: "Auto", targetRows: 40, manualStep: 1, vaPct: 70, vwapMult: 1, mintick }, m5Data.candles),tvSourceReadingsM5.session_profile?.values);
    // IAVM uses the exact US Dollar Index and US 2-Year yield series resolved from Twelve Data.
    const calculatedIavm = isGold && ["1m","5m","15m","30m","1H"].includes(timeframe) && valuationDxy.length>0 && valuationUs02y.length>0
      ? calculateIavm(valuationGold,valuationDxy,valuationUs02y,data.currentPrice??data.candles.at(-1)?.close??null)
      : { available:false,reason:!isGold?"IAVM is defined for the Gold chart only.":!valuationDxy.length?"The existing TradingView bridge has not supplied TVC:DXY history and Twelve Data did not provide a usable fallback.":!valuationUs02y.length?"The existing TradingView bridge has not supplied TVC:US02Y history and Twelve Data did not provide a usable fallback.":"Exact macro driver history is insufficient for the original rolling valuation calculation.",score:null,regime:"UNAVAILABLE",fairValue:null,upperBand:null,lowerBand:null,zScore:null,relativeDeviationPct:null,thresholds:{under:30,over:70},driverBetas:null,observations:0,scoreHistory:[] };
    const iavm = calculatedIavm;
    const iavmClassification = !iavm.available || iavm.score == null ? "UNAVAILABLE" : iavm.score < 30 ? "UNDERVALUED" : iavm.score > 70 ? "OVERVALUED" : "FAIR VALUE";
    const calculatedIavmLayer3 = iavm.available
      ? calculateIavmLayer3(data.candles, iavm.scoreHistory, INTERVAL_MS[timeframe] ?? 900_000, { pivLen: 5, atrLen: 14, zoneATR: 0.5, confirmWin: 40, underLevel: 30, overLevel: 70, fairLevel: 50, calibH: 24 })
      : { demand: null, supply: null, lastSwingHigh: null, lastSwingLow: null, longConfirmed: false, shortConfirmed: false, longReason: "IAVM valuation drivers are unavailable.", shortReason: "IAVM valuation drivers are unavailable.", calibration: { horizonBars: 24, underCount: 0, underAverageReturnPct: null, underUpPct: null, overCount: 0, overAverageReturnPct: null, overDownPct: null } };
    const iavmLayer3 = calculatedIavmLayer3;
    const iavmLayer3M15 = iavm.available
      ? calculateIavmLayer3(m15Data.candles, iavm.scoreHistory, INTERVAL_MS["15m"], { pivLen: 5, atrLen: 14, zoneATR: 0.5, confirmWin: 40, underLevel: 30, overLevel: 70, fairLevel: 50, calibH: 24 })
      : { demand: null, supply: null, lastSwingHigh: null, lastSwingLow: null, longConfirmed: false, shortConfirmed: false, longReason: "IAVM valuation drivers are unavailable.", shortReason: "IAVM valuation drivers are unavailable.", calibration: { horizonBars: 24, underCount: 0, underAverageReturnPct: null, underUpPct: null, overCount: 0, overAverageReturnPct: null, overDownPct: null } };
    const goldSession = /^(XAUUSD|XAU\/USD|GOLD)$/i.test(symbol) ? goldMidnightReference(data.candles, timeframe) : null;
    const pineSource = isGold ? calculatePineMarketAnalyzer({
      m5:m5Data.candles,m15:m15Data.candles,h1:h1Data.candles,
      valuationScore:iavm.score,valuationAvailable:iavm.available,
      priorDayProjection:larryWilliams.available?{fairValue:larryWilliams.fairValue,probableHigh:larryWilliams.probableHigh,probableLow:larryWilliams.probableLow,upperOvershoot:larryWilliams.overshootHigh,lowerOvershoot:larryWilliams.overshootLow}:undefined,
      sourceStructure:structureByTimeframe,
      fractal:fractalM15,
      monteCarlo:monteCarloM5,
      bookmap:bookmapM5,
      sessionProfile:sessionProfileM5,
      iavmZones:{demand:iavmLayer3M15.demand,supply:iavmLayer3M15.supply},
    }) : null;
    return Response.json({
      success: true, data, analysis, goldSession, pineSource,
      components: {
        goldMoNy: { status: goldSession?.available ? "connected" : goldSession ? "waiting_for_confirmed_candle" : "instrument_specific", source: "Confirmed 00:00 New York reference and 10-unit confirmed-close bias rule" },
        sessionVwap: { status: sessionProfile.available ? "connected" : "withheld", source: sessionProfile.reason },
        valuationIavm: { status: iavm.available ? "connected" : "withheld", source: iavm.reason },
        fractalTheory: { status: fractalTheory.available ? "connected" : "partial", source: fractalTheory.reason },
        larryWilliams: { status: larryWilliams.available ? "partial" : "awaiting_source_port", source: larryWilliams.reason },
        monteCarlo: { status: monteCarlo.available ? "partial" : "awaiting_source_port", source: monteCarlo.reason },
        bookmap: { status: bookmap.available ? "connected" : "withheld", source: bookmap.reason },
        advancedMarketStructure: { status: advancedMarketStructure.available ? "connected" : "partial", source: advancedMarketStructure.reason },
      },
      sourceReadings: { pineSource, advancedMarketStructure, bookmap, fractalTheory, iavm: { ...iavm, classification: iavmClassification }, iavmLayer3, larryWilliams, monteCarlo, sessionProfile, dataFeeds: { provider: "Twelve Data · spot XAU/USD", requestedInstrument: symbol, gold: data.symbol, marketBasis: isGold ? "Spot Gold (XAU/USD)" : "Selected instrument · Twelve Data", goldVolumeBars: data.candles.filter(c => c.volume != null && c.volume > 0).length, goldBars: data.candles.length, valuationFeedSource, tradingViewIndicatorModules:Object.keys(tvSourceReadings), tradingViewIndicatorCapturedAt:Object.fromEntries(Object.entries(tvSourceReadings).map(([key,value])=>[key,value?.captured_at??null])), tradingViewSpotH1Bars:tvGoldH1.length, tradingViewDxyH1Bars:tvDxyH1.length, tradingViewUs02yH1Bars:tvUs02yH1.length, macroDrivers: { dxy: tradingViewValuationReady?"TVC:DXY":dxySymbol, dxyBars: valuationDxy.length, us02y: tradingViewValuationReady?"TVC:US02Y":yieldSymbol, us02yBars: valuationUs02y.length } } },
      marketOverview: {
        instrument: data.symbol,
        currentPrice: data.currentPrice,
        priceTimestamp: data.currentPriceTimestamp,
        fetchedAt: data.fetchedAt,
        provider: "Twelve Data · spot XAU/USD",
        swingHigh: pineSource ? pineSource.trend?.h1?.high ?? null : advancedMarketStructure.swingHigh,
        swingLow: pineSource ? pineSource.trend?.h1?.low ?? null : advancedMarketStructure.swingLow,
        internalHigh: advancedMarketStructure.internalHigh,
        internalLow: advancedMarketStructure.internalLow,
        structure: pineSource?.trend?.h1?.trend===1?"BULLISH":pineSource?.trend?.h1?.trend===-1?"BEARISH":"NEUTRAL",
        probableHigh: larryWilliams.probableHigh,
        probableLow: larryWilliams.probableLow,
        overshootHigh: larryWilliams.overshootHigh,
        overshootLow: larryWilliams.overshootLow,
        fairValueProjection: larryWilliams.available ? larryWilliams.fairValue : null,
        fractalHigh: fractalTheory.available ? fractalTheory.rangeAnchor + Math.ceil(((data.currentPrice??0)-fractalTheory.rangeAnchor)/fractalTheory.quarterSize)*fractalTheory.quarterSize : null,
        fractalLow: fractalTheory.available ? fractalTheory.rangeAnchor + Math.floor(((data.currentPrice??0)-fractalTheory.rangeAnchor)/fractalTheory.quarterSize)*fractalTheory.quarterSize : null,
        valuation: { score: iavm.score, classification: iavmClassification, fairValue: iavm.fairValue, upperBand: iavm.upperBand, lowerBand: iavm.lowerBand },
        probabilities: monteCarlo,
      },
      tradePlan: pineSource?.tradePlan ?? { status: "NO TRADE", reason: "The source-defined Gold Analyzer is unavailable for this instrument." },
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to run Quant Analyzer.";
    console.error("Quant Analyzer error", error);
    return Response.json({ success: false, error: message }, { status: 502 });
  }
}
