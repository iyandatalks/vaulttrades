import { getTwelveDataTimeSeries } from "../../../lib/market-data/twelvedata";
import { buildAnalyzerMarketContext } from "../../../lib/market-data/indicators";
import { calculateBookmap, calculateIavm } from "../../../lib/quant-analysis/source-modules";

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
  const confirmed = candles.map(c => ({ candle: c, start: asUtcDate(c.datetime) }))
    .filter(x => Number.isFinite(x.start.getTime()) && x.start.getTime() + duration <= now.getTime())
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const midnight = confirmed.find(x => {
    const p = nyParts(x.start);
    return `${p.year}-${p.month}-${p.day}` === todayKey && p.hour === "00" && p.minute === "00";
  });
  if (!midnight) return { available: false, referenceOpen: null, initialBias: "UNAVAILABLE", bias: "UNAVAILABLE", reason: "The confirmed 00:00 New York candle for the current New York day is not present in the returned history." };
  const referenceOpen = midnight.candle.open;
  const initialBias = midnight.candle.close > referenceOpen ? "BULLISH" : midnight.candle.close < referenceOpen ? "BEARISH" : "NEUTRAL";
  let bias = initialBias;
  let biasFlipUsed = false;
  // The source allows one confirmed acceptance flip to the opposite side.
  // Once that flip occurs, later closes cannot toggle the bias back and forth.
  for (const item of confirmed) {
    if (item.start.getTime() <= midnight.start.getTime() || biasFlipUsed) continue;
    if (bias === "BULLISH" && item.candle.close <= referenceOpen - 10) {
      bias = "BEARISH";
      biasFlipUsed = true;
    } else if (bias === "BEARISH" && item.candle.close >= referenceOpen + 10) {
      bias = "BULLISH";
      biasFlipUsed = true;
    } else if (bias === "NEUTRAL" && item.candle.close >= referenceOpen + 10) {
      bias = "BULLISH";
    } else if (bias === "NEUTRAL" && item.candle.close <= referenceOpen - 10) {
      bias = "BEARISH";
    }
  }
  return {
    available: true, referenceOpen, initialBias, bias, biasFlipUsed,
    confirmedAt: new Date(midnight.start.getTime() + duration).toISOString(),
    reason: "The confirmed 00:00 New York candle open is the fixed reference. Initial bias comes from that candle's close. One confirmed close at least 10 price units beyond the opposite side may flip the bias once; the bias does not repeatedly toggle afterward.",
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const symbol = (url.searchParams.get("symbol") || "XAUUSD").trim();
    const timeframe = (url.searchParams.get("timeframe") || "15m").trim();
    const outputsize = Math.min(Math.max(Number(url.searchParams.get("outputsize") || 1800), 100), 5000);
    const data = await getTwelveDataTimeSeries({ symbol, timeframe, outputsize, timezone: "UTC" });
    const analysis = buildAnalyzerMarketContext(data.candles, data.symbol, timeframe, ["SMA", "Moving Average Channel", "EMA", "ATR", "VWAP", "RSI", "MACD", "Bollinger Bands", "ADX", "Stochastic", "MFI", "RVOL", "SMI"]);
    const bookmap = calculateBookmap(data.candles);
    const isGold = new RegExp("^(XAUUSD|XAU/USD|GOLD)$", "i").test(symbol);
    const valuationFeeds = isGold ? await Promise.all([
      getTwelveDataTimeSeries({ symbol: "XAUUSD", timeframe: "1H", outputsize: 1500, timezone: "UTC", includeLivePrice: false }).catch(() => null),
      getTwelveDataTimeSeries({ symbol: "DXY", timeframe: "1H", outputsize: 1500, timezone: "UTC" }).catch(() => null),
      getTwelveDataTimeSeries({ symbol: "US02Y", timeframe: "1H", outputsize: 1500, timezone: "UTC" }).catch(() => null),
    ]) : [null, null, null];
    const iavm = isGold && ["1m", "5m", "15m", "30m", "1H"].includes(timeframe) && valuationFeeds[0] && valuationFeeds[1] && valuationFeeds[2]
      ? calculateIavm(valuationFeeds[0].candles, valuationFeeds[1].candles, valuationFeeds[2].candles, data.candles.at(-1)?.close ?? null)
      : { available: false, reason: !isGold ? "IAVM is defined for the Gold chart only." : !["1m", "5m", "15m", "30m", "1H"].includes(timeframe) ? "The source requires the chart timeframe to be no higher than its 1-hour valuation timeframe." : "The DXY or US 2-year yield hourly driver series could not be retrieved; IAVM is withheld.", score: null, regime: "UNAVAILABLE", fairValue: null, upperBand: null, lowerBand: null, zScore: null, relativeDeviationPct: null, thresholds: { under: 30, over: 70 }, driverBetas: null, observations: 0 };
    const goldSession = /^(XAUUSD|XAU\/USD|GOLD)$/i.test(symbol) ? goldMidnightReference(data.candles, timeframe) : null;
    return Response.json({
      success: true, data, analysis, goldSession,
      components: {
        marketStructure: { status: "connected", source: "Live candle structure and existing market-context calculations" },
        goldMoNy: { status: goldSession?.available ? "connected" : goldSession ? "waiting_for_confirmed_candle" : "instrument_specific", source: "Confirmed 00:00 New York reference and 10-unit confirmed-close bias rule" },
        sessionVwap: { status: "partial", source: "Available-volume VWAP context; original session profile source rules still require validation" },
        valuationIavm: { status: "partial", source: iavm.available ? `${iavm.reason} Valuation score, fair value and statistical bands are active; source-qualified supply/demand zones and structure-break confirmations remain to be ported.` : iavm.reason },
        fractalTheory: { status: "awaiting_source_port", source: "Original source conditions have not yet been ported into this runtime" },
        larryWilliams: { status: "awaiting_source_port", source: "Original probable-high/low and overshoot conditions have not yet been ported into this runtime" },
        monteCarlo: { status: "awaiting_source_port", source: "Original simulation configuration and calibration must be preserved before publishing probabilities" },
        bookmap: { status: bookmap.available ? "connected" : "partial", source: bookmap.reason },
        advancedMarketStructure: { status: "partial", source: "Current pivot and EMA context is available; original structure rules remain to be ported" },
      },
      sourceReadings: { bookmap, iavm },
      tradePlan: { status: "no_validated_setup", reason: "The original setup-specific entry, confirmation, invalidation and target rules are not all active in this runtime. No trade levels are published." },
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to run Quant Analyzer.";
    console.error("Quant Analyzer error", error);
    return Response.json({ success: false, error: message }, { status: 502 });
  }
}
