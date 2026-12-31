import { getTwelveDataTimeSeries } from "../../../lib/market-data/twelvedata";
import { loadTradingViewBars, loadTradingViewIndicatorReadings, type BridgeTimeframe } from "../../../lib/market-data/tradingview-bridge";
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
    // Analyse the selected instrument itself. For XAUUSD, keep every
    // module on spot Gold; futures-derived methodology is adapted to spot
    // candles and never triggers a silent COMEX/futures instrument switch.
    // Gold is sourced exclusively from TradingView. Other supported instruments retain their existing provider path.
    const supportedBridgeTimeframes = ["1m","5m","15m","30m","1H","4H","1D"];
    const [bridgeGold, bridgeDaily, bridgeLower, dxyFeed, yieldFeed, bridgeGoldHourly] = isGold
      ? await Promise.all([
          supportedBridgeTimeframes.includes(timeframe) ? loadTradingViewBars("XAUUSD", timeframe as BridgeTimeframe, outputsize) : Promise.resolve([]),
          loadTradingViewBars("XAUUSD", "1D", 40),
          loadTradingViewBars("XAUUSD", "1m", 5000),
          loadTradingViewBars("TVC:DXY", "1H", 1500),
          loadTradingViewBars("TVC:US02Y", "1H", 1500),
          loadTradingViewBars("XAUUSD", "1H", 1500),
        ])
      : [[], [], [], [], [], []];
    // Twelve Data is the primary spot-Gold OHLC/current-price source.
    // TradingView remains an optional source-native indicator/macro bridge only;
    // the Analyzer does not wait for a TradingView alert to populate market context.
    const data = await getTwelveDataTimeSeries({
      symbol: isGold ? "XAU/USD" : symbol,
      timeframe,
      outputsize,
      normalizeToUtc: true,
      includeLivePrice: true,
      timezone: "UTC",
    });
    const indicatorReadings = isGold && supportedBridgeTimeframes.includes(timeframe)
      ? await loadTradingViewIndicatorReadings("XAUUSD", timeframe as BridgeTimeframe)
      : {};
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
    const dailyProfileFeed = isGold ? bridgeDaily : [];
    const lowerDeltaFeed = isGold ? (bridgeLower.length ? bridgeLower : data.candles) : [];
    const mintick = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol) ? 0.01 : /JPY/i.test(symbol) ? 0.001 : /^(EURUSD|GBPUSD)$/i.test(symbol) ? 0.00001 : 0.01;
    const calculatedSessionProfile = calculateSessionProfile(data.candles, dailyProfileFeed, { timezone: "America/New_York", sessionMode: "Daily (custom start)", dayStartHr: 0, customSession: "0800-1700", rowMode: "Auto", targetRows: 40, manualStep: 1, vaPct: 70, vwapMult: 1, mintick }, lowerDeltaFeed.length ? lowerDeltaFeed : (timeframe === "1m" ? data.candles : []));
    const sessionProfile = (indicatorReadings.session_profile?.values as typeof calculatedSessionProfile | undefined) ?? calculatedSessionProfile;
    // IAVM uses the exact TradingView source drivers specified by the model.
    // Preserve Twelve Data for Gold OHLC; TradingView supplies only missing volume and exact macro drivers.
    const valuationFeeds = [bridgeGoldHourly.length ? { candles: bridgeGoldHourly } : null, dxyFeed.length ? { candles: dxyFeed } : null, yieldFeed.length ? { candles: yieldFeed } : null];
    const calculatedIavm = isGold && ["1m", "5m", "15m", "30m", "1H"].includes(timeframe) && valuationFeeds[0] && valuationFeeds[1] && valuationFeeds[2]
      ? calculateIavm(valuationFeeds[0].candles, valuationFeeds[1].candles, valuationFeeds[2].candles, data.candles.at(-1)?.close ?? null)
      : { available: false, reason: !isGold ? "IAVM is defined for the Gold chart only." : !["1m", "5m", "15m", "30m", "1H"].includes(timeframe) ? "The source requires the chart timeframe to be no higher than its 1-hour valuation timeframe." : !dxyFeed.length ? "Waiting for completed 1-hour bars from the exact TVC:DXY source through the TradingView data bridge." : !yieldFeed.length ? "Waiting for completed 1-hour bars from the exact TVC:US02Y source through the TradingView data bridge." : "The captured driver history is not yet sufficient for the original rolling valuation calculation.", score: null, regime: "UNAVAILABLE", fairValue: null, upperBand: null, lowerBand: null, zScore: null, relativeDeviationPct: null, thresholds: { under: 30, over: 70 }, driverBetas: null, observations: 0, scoreHistory: [] };
    const iavmReading = indicatorReadings.iavm?.values;
    const iavm = (iavmReading?.iavm as typeof calculatedIavm | undefined) ?? calculatedIavm;
    const iavmClassification = !iavm.available || iavm.score == null ? "UNAVAILABLE" : iavm.score < 30 ? "UNDERVALUED" : iavm.score > 70 ? "OVERVALUED" : "FAIR VALUE";
    const calculatedIavmLayer3 = iavm.available
      ? calculateIavmLayer3(data.candles, iavm.scoreHistory, INTERVAL_MS[timeframe] ?? 900_000, { pivLen: 5, atrLen: 14, zoneATR: 0.5, confirmWin: 40, underLevel: 30, overLevel: 70, fairLevel: 50, calibH: 24 })
      : { demand: null, supply: null, lastSwingHigh: null, lastSwingLow: null, longConfirmed: false, shortConfirmed: false, longReason: "IAVM valuation drivers are unavailable.", shortReason: "IAVM valuation drivers are unavailable.", calibration: { horizonBars: 24, underCount: 0, underAverageReturnPct: null, underUpPct: null, overCount: 0, overAverageReturnPct: null, overDownPct: null } };
    const iavmLayer3 = (iavmReading?.iavmLayer3 as typeof calculatedIavmLayer3 | undefined) ?? calculatedIavmLayer3;
    const goldSession = /^(XAUUSD|XAU\/USD|GOLD)$/i.test(symbol) ? goldMidnightReference(data.candles, timeframe) : null;
    return Response.json({
      success: true, data, analysis, goldSession,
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
      sourceReadings: { advancedMarketStructure, bookmap, fractalTheory, iavm: { ...iavm, classification: iavmClassification }, iavmLayer3, larryWilliams, monteCarlo, sessionProfile, dataFeeds: { provider: isGold ? "TradingView" : "Twelve Data", requestedInstrument: symbol, gold: data.symbol, marketBasis: isGold ? "Spot Gold (XAU/USD) · TradingView primary feed · no futures substitution" : "Selected instrument · provider-native market", goldVolumeBars: data.candles.filter(c => c.volume != null && c.volume > 0).length, goldBars: data.candles.length, tradingViewBridge: { spotVolumeBars: bridgeGold.filter(c => c.volume != null && c.volume > 0).length, spotCapturedBars: bridgeGold.length, dailyBars: bridgeDaily.length, lowerTimeframeBars: bridgeLower.length, goldHourlyBars: bridgeGoldHourly.length, dxyHourlyBars: dxyFeed.length, us02yHourlyBars: yieldFeed.length, sourceIndicatorReadings: Object.fromEntries(Object.entries(indicatorReadings).map(([module, reading]) => [module, reading ? { barTime: reading.bar_time, capturedAt: reading.captured_at, sourceSymbol: reading.source_symbol } : null])) }, iavmDrivers: { dxy: dxyFeed.length ? "TVC:DXY" : null, us02y: yieldFeed.length ? "TVC:US02Y" : null } } },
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
      tradePlan: { status: "NO TRADE", reason: "No setup has passed the complete source-defined trade qualification. Market context, swing structure, valuation, expected zones and probability projections remain available; execution levels are withheld until the entry rules confirm." },
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to run Quant Analyzer.";
    console.error("Quant Analyzer error", error);
    return Response.json({ success: false, error: message }, { status: 502 });
  }
}
