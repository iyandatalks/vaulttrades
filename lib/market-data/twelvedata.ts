export type TwelveDataInterval =
  | "1min" | "5min" | "10min" | "15min" | "30min" | "1h" | "4h" | "1day" | "1week" | "1month";
export type MarketDataCandle = { datetime: string; open: number; high: number; low: number; close: number; volume: number | null };
export type MarketInstrument = { symbol: string; name: string; type: string; exchange?: string; currency?: string };
export type MarketDataSnapshot = { provider: "twelvedata" | "oanda" | "yahoo"; symbol: string; exchange: string | null; interval: TwelveDataInterval; exchangeTimezone: string; candles: MarketDataCandle[]; currentPrice: number | null; currentPriceTimestamp: string | null; fetchedAt: string };

const BASE_URL = "https://api.twelvedata.com";
const INTERVALS: Record<string, TwelveDataInterval> = { "1m": "1min", "5m": "5min", "15m": "15min", "30m": "30min", "1H": "1h", "4H": "4h", "1D": "1day", "1W": "1week", "1M": "1month" };
export function toTwelveDataInterval(timeframe: string): TwelveDataInterval | null { return INTERVALS[timeframe] ?? null; }
function finiteNumber(value: unknown): number | null { if (value === null || value === undefined || value === "") return null; const number = typeof value === "number" ? value : Number(value); return Number.isFinite(number) ? number : null; }

async function twelveDataJson(path: string, params: Record<string, string>) {
  const apiKey = process.env.TWELVEDATA_API_KEY;
  if (!apiKey) throw new Error("TWELVEDATA_API_KEY is not configured.");
  const url = new URL(`${BASE_URL}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("apikey", apiKey);
  const response = await fetch(url, { method: "GET", headers: { Accept: "application/json" }, next: { revalidate: 60 } });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.status === "error") {
    const message = typeof payload?.message === "string" ? payload.message : `Twelve Data request failed with HTTP ${response.status}.`;
    throw new Error(message);
  }
  return payload;
}

export async function getTwelveDataLatestPrice(symbol: string, exchange?: string): Promise<{ price: number | null; timestamp: string | null }> {
  const params: Record<string, string> = { symbol: symbol.trim().toUpperCase() };
  if (exchange) params.exchange = exchange;
  const payload = await twelveDataJson("price", params);
  return { price: finiteNumber(payload?.price), timestamp: typeof payload?.datetime === "string" ? payload.datetime : null };
}

export async function resolveTwelveDataSymbol(marketType: "FOREX" | "INDICES" | "CRYPTO" | "STOCKS", requested: string): Promise<string> {
  const value = requested.trim().toUpperCase();
  const exactAliases: Record<string, string> = { "XAU": "XAU/USD", "GOLD": "XAU/USD", "GOLD/USD": "XAU/USD", "XAUUSD": "XAU/USD", "XAG": "XAG/USD", "SILVER": "XAG/USD", "XAGUSD": "XAG/USD", "BTCUSD": "BTC/USD", "ETHUSD": "ETH/USD", "SOLUSD": "SOL/USD" };
  if (exactAliases[value]) return exactAliases[value];
  if (marketType === "FOREX" || marketType === "CRYPTO" || marketType === "STOCKS") return value;
  const aliases: Record<string, string> = { NASDAQ: "NASDAQ 100", NAS100: "NASDAQ 100", NDX: "NASDAQ 100", SPX: "S&P 500", SP500: "S&P 500", "S&P500": "S&P 500", DOW: "Dow Jones Industrial Average", DJIA: "Dow Jones Industrial Average", FTSE: "FTSE 100", UK100: "FTSE 100" };
  const query = aliases[value] ?? requested.trim();
  const payload = await twelveDataJson("symbol_search", { symbol: query, outputsize: "30" });
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  const candidates = rows.filter((row: Record<string, unknown>) => /index/i.test(String(row.instrument_type ?? "")) || /index/i.test(String(row.instrument_name ?? "")));
  const first = candidates[0] ?? rows[0];
  if (typeof first?.symbol !== "string" || !first.symbol) throw new Error(`Twelve Data could not resolve the selected ${marketType.toLowerCase()} instrument.`);
  return first.symbol;
}

export async function getTwelveDataInstruments(marketType: "FOREX" | "INDICES" | "CRYPTO" | "STOCKS"): Promise<MarketInstrument[]> {
  if (marketType === "FOREX") {
    const payload = await twelveDataJson("forex_pairs", { outputsize: "5000" });
    return (Array.isArray(payload?.data) ? payload.data : []).map((item: Record<string, unknown>) => ({ symbol: String(item.symbol ?? ""), name: String(item.symbol ?? ""), type: "Forex", currency: `${String(item.currency_base ?? "")} / ${String(item.currency_quote ?? "")}` })).filter((item: MarketInstrument) => item.symbol);
  }
  if (marketType === "CRYPTO") {
    const payload = await twelveDataJson("cryptocurrencies", { outputsize: "5000" });
    return (Array.isArray(payload?.data) ? payload.data : []).map((item: Record<string, unknown>) => ({ symbol: String(item.symbol ?? ""), name: String(item.symbol ?? ""), type: "Cryptocurrency" })).filter((item: MarketInstrument) => item.symbol);
  }
  if (marketType === "STOCKS") {
    const payload = await twelveDataJson("stocks", { outputsize: "5000" });
    return (Array.isArray(payload?.data) ? payload.data : []).map((item: Record<string, unknown>) => ({ symbol: String(item.symbol ?? ""), name: String(item.name ?? item.symbol ?? ""), type: String(item.type ?? "Stock"), exchange: String(item.exchange ?? ""), currency: String(item.currency ?? "") })).filter((item: MarketInstrument) => item.symbol);
  }
  const queries = ["NASDAQ 100", "S&P 500", "Dow Jones Industrial Average", "FTSE 100"];
  const results = await Promise.all(queries.map(async query => { try { const payload = await twelveDataJson("symbol_search", { symbol: query, outputsize: "30" }); return Array.isArray(payload?.data) ? payload.data : []; } catch { return []; } }));
  const unique = new Map<string, MarketInstrument>();
  for (const row of results.flat() as Record<string, unknown>[]) {
    const item: MarketInstrument = { symbol: String(row.symbol ?? ""), name: String(row.instrument_name ?? row.symbol ?? ""), type: String(row.instrument_type ?? ""), exchange: String(row.exchange ?? ""), currency: String(row.currency ?? "") };
    if (item.symbol && (/index/i.test(item.type) || /index/i.test(item.name))) unique.set(`${item.symbol}|${item.exchange ?? ""}`, item);
  }
  return Array.from(unique.values());
}

export async function getTwelveDataTimeSeries({ symbol, timeframe, outputsize = 120, normalizeToUtc = false, includeLivePrice = true, timezone }: { symbol: string; timeframe: string; outputsize?: number; normalizeToUtc?: boolean; includeLivePrice?: boolean; timezone?: string }): Promise<MarketDataSnapshot> {
  const interval = timeframe === "10m" ? "10min" : toTwelveDataInterval(timeframe);
  if (!interval) throw new Error(`Unsupported Twelve Data timeframe: ${timeframe}`);
  // Twelve Data has no native 10-minute interval. Build completed M10 bars
  // from consecutive M5 bars so the Analyzer never requests an unsupported interval.
  const requestInterval = timeframe === "10m" ? "5min" : interval;
  const requestedSymbol = symbol.trim().toUpperCase();
  if (!requestedSymbol) throw new Error("A market symbol is required.");

  // Convert customer-facing labels into Twelve Data's canonical reference
  // symbols before calling time_series or price. The UI intentionally uses
  // compact labels (EURUSD, XAUUSD, BTCUSD), while Twelve Data expects pairs
  // such as EUR/USD, XAU/USD and BTC/USD.
  const directAliases: Record<string, string> = {
    XAU: "XAU/USD", GOLD: "XAU/USD", "GOLD/USD": "XAU/USD", XAUUSD: "XAU/USD",
    XAG: "XAG/USD", SILVER: "XAG/USD", XAGUSD: "XAG/USD",
    BTCUSD: "BTC/USD", ETHUSD: "ETH/USD", SOLUSD: "SOL/USD",
  };
  const forexPair = /^[A-Z]{6}$/.test(requestedSymbol)
    ? `${requestedSymbol.slice(0, 3)}/${requestedSymbol.slice(3)}`
    : null;
  const aliases: Record<string, string> = {
    NASDAQ: "NASDAQ 100", NAS100: "NASDAQ 100", SPX: "S&P 500",
    SP500: "S&P 500", "S&P500": "S&P 500",
    DOW: "Dow Jones Industrial Average", DJIA: "Dow Jones Industrial Average",
    US30: "Dow Jones Industrial Average", DJ30: "Dow Jones Industrial Average",
    DOW30: "Dow Jones Industrial Average", FTSE: "FTSE 100",
  };
  let normalizedSymbol = directAliases[requestedSymbol] ?? forexPair ?? requestedSymbol;
  if (aliases[requestedSymbol]) {
    const payload = await twelveDataJson("symbol_search", { symbol: aliases[requestedSymbol], outputsize: "30" });
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    const candidates = rows.filter((row: Record<string, unknown>) =>
      /index/i.test(String(row.instrument_type ?? "")) || /index/i.test(String(row.instrument_name ?? ""))
    );
    const resolved = candidates[0]?.symbol ?? rows[0]?.symbol;
    if (typeof resolved !== "string" || !resolved) {
      throw new Error(`Unable to resolve ${requestedSymbol} to a supported market instrument.`);
    }
    normalizedSymbol = resolved;
  }

  const requestSize = timeframe === "10m" ? Math.min(Math.max(outputsize * 2, 20), 5000) : Math.min(Math.max(outputsize, 20), 5000);
  // Normalize timestamps to UTC only for Nexus, whose daily limiter must use
  // the exchange's actual calendar date. Other Analyzer strategies retain
  // their existing provider timestamp convention.
  // XAU/USD is listed on Twelve Data's Commodity exchange. Pin the exchange
  // explicitly so the API cannot resolve the pair through a generic FX route.
  const marketExchange = normalizedSymbol === "XAU/USD" ? "COMMODITY" : undefined;
  const seriesParams: Record<string, string> = { symbol: normalizedSymbol, interval: requestInterval, outputsize: String(requestSize), format: "JSON" };
  if (marketExchange) seriesParams.exchange = marketExchange;
  if (timezone) seriesParams.timezone = timezone;
  else if (normalizeToUtc) seriesParams.timezone = "UTC";
  const payload = await twelveDataJson("time_series", seriesParams);
  const values = Array.isArray(payload?.values) ? payload.values : [];
  const baseCandles: MarketDataCandle[] = values
    .map((row: Record<string, unknown>) => ({ datetime: String(row.datetime ?? ""), open: finiteNumber(row.open), high: finiteNumber(row.high), low: finiteNumber(row.low), close: finiteNumber(row.close), volume: finiteNumber(row.volume) }))
    .filter((row: MarketDataCandle) => Boolean(row.datetime) && row.open !== null && row.high !== null && row.low !== null && row.close !== null)
    .map((row: MarketDataCandle) => ({ ...row, open: row.open as number, high: row.high as number, low: row.low as number, close: row.close as number }))
    .sort((a: MarketDataCandle, b: MarketDataCandle) => { const aTime = Date.parse(a.datetime); const bTime = Date.parse(b.datetime); if (Number.isFinite(aTime) && Number.isFinite(bTime)) return aTime - bTime; return a.datetime.localeCompare(b.datetime); });
  let candles = baseCandles;
  if (timeframe === "10m") {
    const buckets = new Map<number, MarketDataCandle[]>();
    for (const candle of baseCandles) {
      const timestamp = Date.parse(candle.datetime.includes("T") ? candle.datetime : candle.datetime.replace(" ", "T") + "Z");
      if (!Number.isFinite(timestamp)) continue;
      const key = Math.floor(timestamp / 600_000);
      const group = buckets.get(key) ?? [];
      group.push(candle);
      buckets.set(key, group);
    }
    candles = Array.from(buckets.entries()).sort((a, b) => a[0] - b[0]).flatMap(([, group]) => {
      if (group.length !== 2) return [];
      const firstTime = Date.parse(group[0].datetime.includes("T") ? group[0].datetime : group[0].datetime.replace(" ", "T") + "Z");
      const secondTime = Date.parse(group[1].datetime.includes("T") ? group[1].datetime : group[1].datetime.replace(" ", "T") + "Z");
      if (secondTime - firstTime !== 300_000) return [];
      return [{
        datetime: group[0].datetime,
        open: group[0].open,
        high: Math.max(group[0].high, group[1].high),
        low: Math.min(group[0].low, group[1].low),
        close: group[1].close,
        volume: group[0].volume == null || group[1].volume == null ? null : group[0].volume + group[1].volume,
      }];
    }).slice(-outputsize);
  }
  // The latest-quote endpoint is supplementary. If it is unavailable or the
  // account has exhausted quote credits, keep the valid time-series snapshot
  // usable and fall back to the latest candle close.
  const live = includeLivePrice ? await getTwelveDataLatestPrice(normalizedSymbol, marketExchange).catch(() => ({ price: null, timestamp: null })) : { price: null, timestamp: null };
  const latestClose = candles.at(-1)?.close ?? null;
  const exchangeTimezone = typeof payload?.meta?.exchange_timezone === "string" && payload.meta.exchange_timezone
    ? payload.meta.exchange_timezone
    : "UTC";
  return { provider: "twelvedata", symbol: normalizedSymbol, exchange: typeof payload?.meta?.exchange === "string" ? payload.meta.exchange : marketExchange ?? null, interval, exchangeTimezone, candles, currentPrice: live.price ?? latestClose, currentPriceTimestamp: live.timestamp, fetchedAt: new Date().toISOString() };
}

export async function searchTwelveDataSymbols(query: string): Promise<Array<{symbol:string;name:string;instrumentType:string;exchange:string;currency:string}>> {
  const payload = await twelveDataJson("symbol_search", { symbol: query, outputsize: "30" });
  const rows = Array.isArray(payload?.data) ? payload.data : [];
  return rows.map((row: Record<string, unknown>) => ({
    symbol: String(row.symbol ?? ""),
    name: String(row.instrument_name ?? row.name ?? ""),
    instrumentType: String(row.instrument_type ?? row.type ?? ""),
    exchange: String(row.exchange ?? ""),
    currency: String(row.currency ?? ""),
  })).filter((row: {symbol:string}) => row.symbol);
}
