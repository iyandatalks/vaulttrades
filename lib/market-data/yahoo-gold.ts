import type { MarketDataCandle, MarketDataSnapshot } from "./twelvedata";

const YAHOO_INTERVALS: Record<string, { interval: string; range: string; aggregate?: number }> = {
  "1m": { interval: "1m", range: "1d" },
  "5m": { interval: "5m", range: "5d" },
  "15m": { interval: "15m", range: "1mo" },
  "30m": { interval: "30m", range: "1mo" },
  "1H": { interval: "60m", range: "3mo" },
  "4H": { interval: "60m", range: "6mo", aggregate: 4 },
  "1D": { interval: "1d", range: "1y" },
};

function finite(value: unknown): number | null {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Gold futures fallback for when the configured Twelve Data account cannot
 * access intraday XAU/USD. This is explicitly GC=F futures, never relabelled
 * as spot. Yahoo's chart feed supplies exchange-traded futures volume.
 */
export async function getYahooGoldFuturesTimeSeries(timeframe: string, outputsize = 1800): Promise<MarketDataSnapshot> {
  const config = YAHOO_INTERVALS[timeframe];
  if (!config) throw new Error(`Yahoo fallback does not support the ${timeframe} timeframe.`);
  const url = new URL("https://query1.finance.yahoo.com/v8/finance/chart/GC=F");
  url.searchParams.set("range", config.range);
  url.searchParams.set("interval", config.interval);
  url.searchParams.set("events", "history");
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 VaultTradesQuantAnalyzer/1.0" },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Yahoo Finance Gold futures feed returned HTTP ${response.status}.`);
  const result = payload?.chart?.result?.[0];
  if (payload?.chart?.error || !result) throw new Error(payload?.chart?.error?.description || "Yahoo Finance did not return Gold futures candles.");
  const quote = result.indicators?.quote?.[0];
  const timestamps: number[] = Array.isArray(result.timestamp) ? result.timestamp : [];
  const candles: MarketDataCandle[] = timestamps.flatMap((stamp, i) => {
    const open = finite(quote?.open?.[i]), high = finite(quote?.high?.[i]);
    const low = finite(quote?.low?.[i]), close = finite(quote?.close?.[i]);
    if (open == null || high == null || low == null || close == null) return [];
    return [{
      datetime: new Date(stamp * 1000).toISOString(),
      open, high, low, close, volume: finite(quote?.volume?.[i]),
    }];
  });
  let normalized = candles;
  if (config.aggregate) {
    const bucketMs = config.aggregate * 60 * 60 * 1000;
    const buckets = new Map<number, MarketDataCandle[]>();
    for (const candle of candles) {
      const key = Math.floor(Date.parse(candle.datetime) / bucketMs) * bucketMs;
      const group = buckets.get(key) ?? [];
      group.push(candle);
      buckets.set(key, group);
    }
    normalized = Array.from(buckets.entries()).sort((a, b) => a[0] - b[0]).flatMap(([key, group]) => {
      if (group.length !== config.aggregate) return [];
      return [{
        datetime: new Date(key).toISOString(),
        open: group[0].open,
        high: Math.max(...group.map(x => x.high)),
        low: Math.min(...group.map(x => x.low)),
        close: group[group.length - 1].close,
        volume: group.some(x => x.volume == null) ? null : group.reduce((sum, x) => sum + (x.volume ?? 0), 0),
      }];
    });
  }
  normalized = normalized.slice(-Math.min(Math.max(outputsize, 20), 5000));
  if (!normalized.length) throw new Error("Yahoo Finance returned no usable Gold futures OHLC candles.");
  const last = normalized[normalized.length - 1];
  return {
    provider: "yahoo" as MarketDataSnapshot["provider"],
    symbol: "GC=F",
    exchange: result.meta?.exchangeName || null,
    interval: timeframe === "1H" || timeframe === "4H" ? "1h" : timeframe === "1D" ? "1day" : timeframe === "1m" ? "1min" : timeframe === "5m" ? "5min" : timeframe === "15m" ? "15min" : "30min",
    exchangeTimezone: result.meta?.exchangeTimezoneName || "America/New_York",
    candles: normalized,
    currentPrice: last.close,
    currentPriceTimestamp: last.datetime,
    fetchedAt: new Date().toISOString(),
  };
}
