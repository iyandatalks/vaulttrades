import { getTwelveDataTimeSeries, searchTwelveDataSymbols } from "../../../lib/market-data/twelvedata";
import { calculatePineMarketAnalyzer } from "../../../lib/quant-analysis/pine-market-analyzer";
import { buildAnalyzerMarketContext } from "../../../lib/market-data/indicators";
import { calculateAdvancedMarketStructure, calculateBookmap, calculateFractalTheory, calculateIavm, calculateIavmLayer3, calculateLarryWilliams, calculateMonteCarlo, calculateSessionProfile } from "../../../lib/quant-analysis/source-modules";

export const runtime = "nodejs";
const INTERVAL_MS: Record<string, number> = {
  "1m": 60_000, "5m": 300_000, "15m": 900_000, "30m": 1_800_000,
  "1H": 3_600_000, "4H": 14_400_000, "1D": 86_400_000,
};
const asUtcDate = (value: string) => new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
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
    const [m5Data,m15Data,h1Data] = await Promise.all([
      timeframe==="5m"?Promise.resolve(data):getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"5m",outputsize:1800,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
      timeframe==="15m"?Promise.resolve(data):getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"15m",outputsize:1800,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
      timeframe==="1H"?Promise.resolve(data):getTwelveDataTimeSeries({symbol:isGold?"XAU/USD":symbol,timeframe:"1H",outputsize:1500,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}),
    ]);
    // Resolve exact economic drivers from Twelve Data by instrument identity.
    const [dxyMatches,yieldMatches]=isGold?await Promise.all([
      searchTwelveDataSymbols("US Dollar Index").catch(()=>[]),
      searchTwelveDataSymbols("US 2 Year Treasury Yield").catch(()=>[]),
    ]):[[],[]];
    const dxySymbol=dxyMatches.find(x=>/^DXY$/i.test(x.symbol.replace(/[^A-Z0-9]/gi,""))||/U\.?S\.? Dollar Index/i.test(x.name))?.symbol??null;
    const yieldSymbol=yieldMatches.find(x=>/^US02Y$/i.test(x.symbol.replace(/[^A-Z0-9]/gi,""))||/2.?Year Treasury Yield/i.test(x.name))?.symbol??null;
    const [dxyData,yieldData]=isGold&&dxySymbol&&yieldSymbol?await Promise.all([
      getTwelveDataTimeSeries({symbol:dxySymbol,timeframe:"1H",outputsize:1500,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}).catch(()=>null),
      getTwelveDataTimeSeries({symbol:yieldSymbol,timeframe:"1H",outputsize:1500,normalizeToUtc:true,includeLivePrice:false,timezone:"UTC"}).catch(()=>null),
    ]):[null,null];
    const analysis = buildAnalyzerMarketContext(data.candles, data.symbol, timeframe, ["SMA", "Moving Average Channel", "EMA", "ATR", "VWAP", "RSI", "MACD", "Bollinger Bands", "ADX", "Stochastic", "MFI", "RVOL", "SMI"]);
    const calculatedBookmap = calculateBookmap(data.candles);
    const bookmap = (indicatorReadings.bookmap?.values as typeof calculatedBookmap | undefined) ?? calculatedBookmap;
    const advancedMarketStructure = calculateAdvancedMarketStructure(data.candles, INTERVAL_MS[timeframe] ?? 900_000);
    const fractalTheory = calculateFractalTheory(data.candles, INTERVAL_MS[timeframe] ?? 900_000, { baseRange: 100, rangeAnchor: 0, toleranceATR: 0.2, leftBars: 5, rightBars: 5, atrLen: 14 });
    const larryWilliams = calculateLarryWilliams(data.candles, INTERVAL_MS[timeframe] ?? 900_000);
    const monteCarlo = calculateMonteCarlo(data.candles, { lookback: 250, simulations: 300, horizon: 40, samplingMode: "Block Resampling", blockLength: 5, randomSeed: 42, mintick: 0.01 });
    // The selected Twelve Data spot candles remain sufficient for baseline profile
    // and candle-direction delta context when optional TradingView sub-timeframe
    // exports have not been connected.
    const dailyProfileFeed = [];
    const lowerDeltaFeed = m5Data.candles;
    const mintick = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol) ? 0.01 : /JPY/i.test(symbol) ? 0.001 : /^(EURUSD|GBPUSD)$/i.test(symbol) ? 0.00001 : 0.01;
    const calculatedSessionProfile = calculateSessionProfile(data.candles, dailyProfileFeed, { timezone: "America/New_York", sessionMode: "Daily (custom start)", dayStartHr: 0, customSession: "0800-1700", rowMode: "Auto", targetRows: 40, manualStep: 1, vaPct: 70, vwapMult: 1, mintick }, lowerDeltaFeed.length ? lowerDeltaFeed : (timeframe === "1m" ? data.candles : []));
    const sessionProfile = (indicatorReadings.session_profile?.values as typeof calculatedSessionProfile | undefined) ?? calculatedSessionProfile;
    // IAVM uses the exact TradingView source drivers specified by the model.
    // Preserve Twelve Data for Gold OHLC; TradingView supplies only missing volume and exact macro drivers.
    const calculatedIavm = isGold && ["1m","5m","15m","30m","1H"].includes(timeframe) && dxyData && yieldData
      ? calculateIavm(h1Data.candles,dxyData.candles,yieldData.candles,data.currentPrice??data.candles.at(-1)?.close??null)
      : { available:false,reason:!isGold?"IAVM is defined for the Gold chart only.":!dxySymbol?"Twelve Data did not return an exact US Dollar Index instrument match.":!yieldSymbol?"Twelve Data did not return an exact US 2-Year Treasury Yield instrument match.":"Exact macro driver history is insufficient for the original rolling valuation calculation.",score:null,regime:"UNAVAILABLE",fairValue:null,upperBand:null,lowerBand:null,zScore:null,relativeDeviationPct:null,thresholds:{under:30,over:70},driverBetas:null,observations:0,scoreHistory:[] };
    const iavmReading = indicatorReadings.iavm?.values;
    const iavm = (iavmReading?.iavm as typeof calculatedIavm | undefined) ?? calculatedIavm;
    const iavmClassification = !iavm.available || iavm.score == null ? "UNAVAILABLE" : iavm.score < 30 ? "UNDERVALUED" : iavm.score > 70 ? "OVERVALUED" : "FAIR VALUE";
    const calculatedIavmLayer3 = iavm.available
      ? calculateIavmLayer3(data.candles, iavm.scoreHistory, INTERVAL_MS[timeframe] ?? 900_000, { pivLen: 5, atrLen: 14, zoneATR: 0.5, confirmWin: 40, underLevel: 30, overLevel: 70, fairLevel: 50, calibH: 24 })
      : { demand: null, supply: null, lastSwingHigh: null, lastSwingLow: null, longConfirmed: false, shortConfirmed: false, longReason: "IAVM valuation drivers are unavailable.", shortReason: "IAVM valuation drivers are unavailable.", calibration: { horizonBars: 24, underCount: 0, underAverageReturnPct: null, underUpPct: null, overCount: 0, overAverageReturnPct: null, overDownPct: null } };
    const iavmLayer3 = (iavmReading?.iavmLayer3 as typeof calculatedIavmLayer3 | undefined) ?? calculatedIavmLayer3;
    const goldSession = /^(XAUUSD|XAU\/USD|GOLD)$/i.test(symbol) ? goldMidnightReference(data.candles, timeframe) : null;
    const pineSource = isGold ? calculatePineMarketAnalyzer({m5:m5Data.candles,m15:m15Data.candles,h1:h1Data.candles,valuationScore:iavm.score,valuationAvailable:iavm.available}) : null;
    return Response.json({
      success: true, data, analysis, goldSession, pineSource,
      components: {
        goldMoNy: { status: goldSession?.available ? "connected" : goldSession ? "waiting_for_confirmed_candle" : "instrument_specific", source: "Confirmed 00:00 New York reference and 10-unit confirmed-close bias rule" },
        sessionVwap: { status: indicatorReadings.session_profile ? (sessionProfile.available ? "connected" : "withheld") : "awaiting_source_export", source: indicatorReadings.session_profile ? sessionProfile.reason : "Server-side profile is retained as fallback only. Waiting for the original Session Volume Profile & VWAP Pine source to publish its own calculated reading." },
        valuationIavm: { status: indicatorReadings.iavm ? (iavm.available ? "connected" : "withheld") : "awaiting_source_export", source: indicatorReadings.iavm ? iavm.reason : "Waiting for the original IAVM Pine source to publish its own valuation, fair-value bands and valuation-qualified structure readings. Exact TVC:DXY and TVC:US02Y candle feeds remain separately available." },
        fractalTheory: { status: fractalTheory.available ? "connected" : "partial", source: fractalTheory.reason },
        larryWilliams: { status: larryWilliams.available ? "partial" : "awaiting_source_port", source: larryWilliams.reason },
        monteCarlo: { status: monteCarlo.available ? "partial" : "awaiting_source_port", source: monteCarlo.reason },
        bookmap: { status: indicatorReadings.bookmap ? (bookmap.available ? "connected" : "withheld") : "awaiting_source_export", source: indicatorReadings.bookmap ? bookmap.reason : "Server-side candle-volume calculation is retained as fallback only. Waiting for the original Bookmap Pine source to publish its own calculated volume, delta, imbalance, absorption and continuation reading." },
        advancedMarketStructure: { status: advancedMarketStructure.available ? "connected" : "partial", source: advancedMarketStructure.reason },
      },
      sourceReadings: { advancedMarketStructure, bookmap, fractalTheory, iavm: { ...iavm, classification: iavmClassification }, iavmLayer3, larryWilliams, monteCarlo, sessionProfile, dataFeeds: { provider: "Twelve Data", requestedInstrument: symbol, gold: data.symbol, marketBasis: isGold ? "Spot Gold (XAU/USD) · Twelve Data" : "Selected instrument · Twelve Data", goldVolumeBars: data.candles.filter(c => c.volume != null && c.volume > 0).length, goldBars: data.candles.length, macroDrivers: { dxy: dxySymbol, dxyBars: dxyData?.candles.length??0, us02y: yieldSymbol, us02yBars: yieldData?.candles.length??0 } } },
      marketOverview: {
        instrument: data.symbol,
        currentPrice: data.currentPrice,
        priceTimestamp: data.currentPriceTimestamp,
        fetchedAt: data.fetchedAt,
        provider: "Twelve Data · spot XAU/USD",
        swingHigh: advancedMarketStructure.swingHigh,
        swingLow: advancedMarketStructure.swingLow,
        internalHigh: advancedMarketStructure.internalHigh,
        internalLow: advancedMarketStructure.internalLow,
        structure: advancedMarketStructure.swingTrend,
        probableHigh: larryWilliams.available ? larryWilliams.probableHigh : null,
        probableLow: larryWilliams.available ? larryWilliams.probableLow : null,
        overshootHigh: larryWilliams.available ? larryWilliams.overshootHigh : null,
        overshootLow: larryWilliams.available ? larryWilliams.overshootLow : null,
        fairValueProjection: larryWilliams.available ? larryWilliams.fairValue : null,
        fractalHigh: fractalTheory.lastFractalHigh,
        fractalLow: fractalTheory.lastFractalLow,
        valuation: { score: iavm.score, classification: iavmClassification, fairValue: iavm.fairValue, upperBand: iavm.upperBand, lowerBand: iavm.lowerBand },
        probabilities: {
          model: "Monte Carlo · source module",
          simulations: monteCarlo.simulations,
          horizon: monteCarlo.horizon,
          finishHigher: monteCarlo.finishHigherProbability,
          finishLower: monteCarlo.finishLowerProbability,
          touch90Upper: monteCarlo.touch90UpperProbability,
          touch90Lower: monteCarlo.touch90LowerProbability,
          touch95Upper: monteCarlo.touch95UpperProbability,
          touch95Lower: monteCarlo.touch95LowerProbability,
          finalBands: monteCarlo.finalBands,
          expectedReturnPct: monteCarlo.expectedReturnPct,
          meanDirection: monteCarlo.meanDirection,
          available: monteCarlo.available,
          reason: monteCarlo.reason,
        },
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
