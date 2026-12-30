import { getTwelveDataTimeSeries, searchTwelveDataSymbols } from "../../../lib/market-data/twelvedata";\nimport { getYahooGoldFuturesTimeSeries } from "../../../lib/market-data/yahoo-gold";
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
    const isGold = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol);\n    let data;\n    let primaryFeedError: string | null = null;\n    try {\n      data = await getTwelveDataTimeSeries({ symbol, timeframe, outputsize, timezone: "UTC" });\n    } catch (error) {\n      primaryFeedError = error instanceof Error ? error.message : "Twelve Data request failed.";\n      if (!isGold) throw error;\n      // Keep the Analyzer usable with exchange-traded Gold volume when the\n      // account cannot access Twelve Data intraday spot commodities. The UI\n      // and API explicitly identify this as COMEX Gold futures (GC=F).\n      data = await getYahooGoldFuturesTimeSeries(timeframe, outputsize);\n    }
    const analysis = buildAnalyzerMarketContext(data.candles, data.symbol, timeframe, ["SMA", "Moving Average Channel", "EMA", "ATR", "VWAP", "RSI", "MACD", "Bollinger Bands", "ADX", "Stochastic", "MFI", "RVOL", "SMI"]);
    const bookmap = calculateBookmap(data.candles);
    const advancedMarketStructure = calculateAdvancedMarketStructure(data.candles, INTERVAL_MS[timeframe] ?? 900_000);
    const fractalTheory = calculateFractalTheory(data.candles, INTERVAL_MS[timeframe] ?? 900_000, { baseRange: 100, rangeAnchor: 0, toleranceATR: 0.2, leftBars: 5, rightBars: 5, atrLen: 14 });
    const larryWilliams = calculateLarryWilliams(data.candles, INTERVAL_MS[timeframe] ?? 900_000);
    const monteCarlo = calculateMonteCarlo(data.candles, { lookback: 250, simulations: 300, horizon: 40, samplingMode: "Block Resampling", blockLength: 5, randomSeed: 42, mintick: 0.01 });
    const [dailyProfileFeed, lowerDeltaFeed] = await Promise.all([\n      data.provider === "yahoo"\n        ? getYahooGoldFuturesTimeSeries("1D", 40).catch(() => null)\n        : getTwelveDataTimeSeries({ symbol, timeframe: "1D", outputsize: 40, timezone: "UTC", includeLivePrice: false }).catch(() => null),\n      timeframe === "1m" ? Promise.resolve(null) : data.provider === "yahoo"\n        ? getYahooGoldFuturesTimeSeries("1m", 5000).catch(() => null)\n        : getTwelveDataTimeSeries({ symbol, timeframe: "1m", outputsize: 5000, timezone: "UTC", includeLivePrice: false }).catch(() => null),\n    ]);
    const mintick = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol) ? 0.01 : /JPY/i.test(symbol) ? 0.001 : /^(EURUSD|GBPUSD)$/i.test(symbol) ? 0.00001 : 0.01;
    const sessionProfile = calculateSessionProfile(data.candles, dailyProfileFeed?.candles ?? [], { timezone: "America/New_York", sessionMode: "Daily (custom start)", dayStartHr: 0, customSession: "0800-1700", rowMode: "Auto", targetRows: 40, manualStep: 1, vaPct: 70, vwapMult: 1, mintick }, lowerDeltaFeed?.candles ?? (timeframe === "1m" ? data.candles : []));
    const isGold = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol);
    // Resolve the two macro drivers against Twelve Data's own symbol catalogue.
    // Never substitute a similarly named instrument unless its returned metadata
    // identifies the intended dollar index or US 2-year yield.
    const [dxyCandidates, yieldCandidates] = isGold ? await Promise.all([
      searchTwelveDataSymbols("DXY").catch(() => []),
      searchTwelveDataSymbols("US02Y").catch(() => []),
    ]) : [[], []];
    const dxyMatch = dxyCandidates.find(x => x.symbol.toUpperCase() === "DXY" || /dollar index/i.test(x.name));
    const yieldMatch = yieldCandidates.find(x => /^(US02Y|US2Y)$/i.test(x.symbol) || (/2.?year/i.test(x.name) && /yield|treasury/i.test(x.name)));
    const [goldValuationFeed, dxyFeed, yieldFeed] = isGold ? await Promise.all([
      data.provider === "yahoo" ? getYahooGoldFuturesTimeSeries("1H", 1500).catch(() => null) : getTwelveDataTimeSeries({ symbol: "XAUUSD", timeframe: "1H", outputsize: 1500, timezone: "UTC", includeLivePrice: false }).catch(() => null),
      dxyMatch ? getTwelveDataTimeSeries({ symbol: dxyMatch.symbol, timeframe: "1H", outputsize: 1500, timezone: "UTC", includeLivePrice: false }).catch(() => null) : Promise.resolve(null),
      yieldMatch ? getTwelveDataTimeSeries({ symbol: yieldMatch.symbol, timeframe: "1H", outputsize: 1500, timezone: "UTC", includeLivePrice: false }).catch(() => null) : Promise.resolve(null),
    ]) : [null, null, null];
    const valuationFeeds = [goldValuationFeed, dxyFeed, yieldFeed];
    const iavm = isGold && ["1m", "5m", "15m", "30m", "1H"].includes(timeframe) && valuationFeeds[0] && valuationFeeds[1] && valuationFeeds[2]
      ? calculateIavm(valuationFeeds[0].candles, valuationFeeds[1].candles, valuationFeeds[2].candles, data.candles.at(-1)?.close ?? null)
      : { available: false, reason: !isGold ? "IAVM is defined for the Gold chart only." : !["1m", "5m", "15m", "30m", "1H"].includes(timeframe) ? "The source requires the chart timeframe to be no higher than its 1-hour valuation timeframe." : !dxyMatch ? "Twelve Data symbol search did not return a verified US Dollar Index instrument." : !yieldMatch ? "Twelve Data symbol search did not return a verified US 2-year Treasury yield instrument." : "One or more hourly driver series could not be loaded. Valuation is withheld rather than estimated.", score: null, regime: "UNAVAILABLE", fairValue: null, upperBand: null, lowerBand: null, zScore: null, relativeDeviationPct: null, thresholds: { under: 30, over: 70 }, driverBetas: null, observations: 0, scoreHistory: [] };
    const iavmClassification = !iavm.available || iavm.score == null ? "UNAVAILABLE" : iavm.score < 30 ? "UNDERVALUED" : iavm.score > 70 ? "OVERVALUED" : "FAIR VALUE";
    const iavmLayer3 = iavm.available
      ? calculateIavmLayer3(data.candles, iavm.scoreHistory, INTERVAL_MS[timeframe] ?? 900_000, { pivLen: 5, atrLen: 14, zoneATR: 0.5, confirmWin: 40, underLevel: 30, overLevel: 70, fairLevel: 50, calibH: 24 })
      : { demand: null, supply: null, lastSwingHigh: null, lastSwingLow: null, longConfirmed: false, shortConfirmed: false, longReason: "IAVM valuation drivers are unavailable.", shortReason: "IAVM valuation drivers are unavailable.", calibration: { horizonBars: 24, underCount: 0, underAverageReturnPct: null, underUpPct: null, overCount: 0, overAverageReturnPct: null, overDownPct: null } };
    const goldSession = /^(XAUUSD|XAU\/USD|GOLD)$/i.test(symbol) ? goldMidnightReference(data.candles, timeframe) : null;
    return Response.json({
      success: true, data, analysis, goldSession,
      components: {
        goldMoNy: { status: goldSession?.available ? "connected" : goldSession ? "waiting_for_confirmed_candle" : "instrument_specific", source: "Confirmed 00:00 New York reference and 10-unit confirmed-close bias rule" },
        sessionVwap: { status: sessionProfile.available ? "partial" : "partial", source: sessionProfile.reason },
        valuationIavm: { status: "partial", source: iavm.available ? `${iavm.reason} Valuation score, fair value, statistical bands, valuation-qualified zones, 40-bar structure confirmation and 24-bar forward calibration are ported. Live-bar mode remains disabled in this server calculation.` : iavm.reason },
        fractalTheory: { status: fractalTheory.available ? "connected" : "partial", source: fractalTheory.reason },
        larryWilliams: { status: larryWilliams.available ? "partial" : "awaiting_source_port", source: larryWilliams.reason },
        monteCarlo: { status: monteCarlo.available ? "partial" : "awaiting_source_port", source: monteCarlo.reason },
        bookmap: { status: "partial", source: bookmap.reason },
        advancedMarketStructure: { status: advancedMarketStructure.available ? "connected" : "partial", source: advancedMarketStructure.reason },
      },
      sourceReadings: { advancedMarketStructure, bookmap, fractalTheory, iavm: { ...iavm, classification: iavmClassification }, iavmLayer3, larryWilliams, monteCarlo, sessionProfile, dataFeeds: { provider: data.provider === "yahoo" ? "Yahoo Finance · COMEX Gold Futures" : "Twelve Data", requestedInstrument: symbol, gold: data.symbol, marketBasis: data.provider === "yahoo" ? "COMEX Gold Futures (GC=F), not spot XAU/USD" : "Twelve Data instrument as returned by provider", twelveDataPrimaryError: primaryFeedError, goldVolumeBars: data.candles.filter(c => c.volume != null).length, goldBars: data.candles.length, iavmDrivers: { dxy: dxyFeed?.symbol ?? null, us02y: yieldFeed?.symbol ?? null } } },
      tradePlan: { status: "no_validated_setup", reason: "The original setup-specific entry, confirmation, invalidation and target rules are not all active in this runtime. No trade levels are published." },
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to run Quant Analyzer.";
    console.error("Quant Analyzer error", error);
    return Response.json({ success: false, error: message }, { status: 502 });
  }
}
