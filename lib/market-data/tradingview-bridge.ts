import { createAdminClient } from "../supabase/admin";
import type { MarketDataCandle } from "./twelvedata";

export type BridgeTimeframe = "1m" | "5m" | "15m" | "30m" | "1H" | "4H" | "1D";
type StoredBar = { bar_time:string; open:number|string; high:number|string; low:number|string; close:number|string; volume:number|string|null; source_symbol:string };

export async function loadTradingViewBars(instrument:string,timeframe:BridgeTimeframe,limit=5000):Promise<MarketDataCandle[]> {
  try {
    const db=createAdminClient();
    const {data,error}=await db.from("tradingview_market_bars")
      .select("bar_time,open,high,low,close,volume,source_symbol")
      .eq("instrument",instrument).eq("timeframe",timeframe)
      .order("bar_time",{ascending:false}).limit(Math.min(Math.max(limit,1),5000));
    if(error) throw error;
    return ((data??[]) as StoredBar[]).map(row=>({
      datetime:new Date(row.bar_time).toISOString(),
      open:Number(row.open),high:Number(row.high),low:Number(row.low),close:Number(row.close),
      volume:row.volume==null?null:Number(row.volume),
    })).filter(x=>Number.isFinite(Date.parse(x.datetime))&&[x.open,x.high,x.low,x.close].every(Number.isFinite)).reverse();
  } catch(error) {
    console.error("TradingView bridge read failed",error);
    return [];
  }
}

export type TradingViewIndicatorModule = "bookmap" | "session_profile" | "iavm";
export type TradingViewIndicatorReading = {
  module: TradingViewIndicatorModule;
  bar_time: string;
  source_symbol: string;
  values: Record<string, unknown>;
  captured_at: string;
};

export async function loadTradingViewIndicatorReadings(
  instrument: string,
  timeframe: BridgeTimeframe,
): Promise<Partial<Record<TradingViewIndicatorModule, TradingViewIndicatorReading>>> {
  try {
    const db = createAdminClient();
    const { data, error } = await db.from("tradingview_indicator_readings")
      .select("module,bar_time,source_symbol,values,captured_at")
      .eq("instrument", instrument).eq("timeframe", timeframe)
      .order("bar_time", { ascending: false }).limit(30);
    if (error) throw error;
    const latest: Partial<Record<TradingViewIndicatorModule, TradingViewIndicatorReading>> = {};
    for (const row of (data ?? []) as TradingViewIndicatorReading[]) {
      if (!latest[row.module]) latest[row.module] = row;
    }
    return latest;
  } catch (error) {
    console.error("TradingView indicator reading lookup failed", error);
    return {};
  }
}

const TF_MS:Record<string,number>={"1m":60_000,"5m":300_000,"15m":900_000,"30m":1_800_000,"1H":3_600_000,"4H":14_400_000,"1D":86_400_000};
export function mergeTradingViewVolume(base:MarketDataCandle[],bridge:MarketDataCandle[],timeframe:string):MarketDataCandle[] {
  const duration=TF_MS[timeframe];
  if(!duration||!bridge.length)return base;
  const volumes=new Map<number,number|null>();
  for(const bar of bridge){const t=Date.parse(bar.datetime);if(Number.isFinite(t))volumes.set(Math.floor(t/duration)*duration,bar.volume);}
  return base.map(bar=>{
    const t=Date.parse(bar.datetime);if(!Number.isFinite(t))return bar;
    const v=volumes.get(Math.floor(t/duration)*duration);
    return v===undefined?bar:{...bar,volume:v};
  });
}
