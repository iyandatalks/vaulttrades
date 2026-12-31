import { createAdminClient } from "../../../../lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type IncomingBar = { instrument:string; timeframe:string; time:number; open:number; high:number; low:number; close:number; volume:number|null };
type IndicatorModule = "bookmap" | "session_profile" | "iavm";
type IncomingIndicatorReading = { module:IndicatorModule; instrument:string; timeframe:string; time:number; values:Record<string,unknown> };
type IncomingAnalyzerPlan = { instrument:string; timeframe:string; time:number; [key:string]:unknown };
type Payload = { secret?:string; schema?:number; source_symbol?:string; gold?:IncomingBar[]; drivers?:IncomingBar[]; module_readings?:IncomingIndicatorReading[]; analyzer_plan?:IncomingAnalyzerPlan };

function finite(value:unknown):number|null {
  if(value===null||value===undefined||value==="")return null;
  const n=Number(value);return Number.isFinite(n)?n:null;
}
function validateBar(value:unknown,sourceSymbol:string):IncomingBar|null {
  if(!value||typeof value!=="object")return null;
  const x=value as Record<string,unknown>;
  const instrument=String(x.instrument??"");
  const timeframe=String(x.timeframe??"");
  const time=finite(x.time);
  const open=finite(x.open),high=finite(x.high),low=finite(x.low),close=finite(x.close);
  const volume=finite(x.volume);
  const allowed=instrument==="XAUUSD"||instrument==="TVC:DXY"||instrument==="TVC:US02Y";
  const tfs=["1m","5m","15m","30m","1H","4H","1D"];
  if(!allowed||!tfs.includes(timeframe)||time===null||time<=0||open===null||high===null||low===null||close===null)return null;
  if(instrument!=="XAUUSD"&&timeframe!=="1H")return null;
  if(instrument==="XAUUSD"&&!/XAUUSD|GOLD/i.test(sourceSymbol))return null;
  if(high<low||high<Math.max(open,close)||low>Math.min(open,close))return null;
  return {instrument,timeframe,time,open,high,low,close,volume};
}
function validateIndicatorReading(value:unknown,sourceSymbol:string):IncomingIndicatorReading|null {
  if(!value||typeof value!=="object")return null;
  const x=value as Record<string,unknown>;
  const module=String(x.module??"") as IndicatorModule;
  const instrument=String(x.instrument??"");
  const timeframe=String(x.timeframe??"");
  const time=finite(x.time);
  const values=x.values;
  if(!["bookmap","session_profile","iavm"].includes(module)||instrument!=="XAUUSD")return null;
  if(!["1m","5m","15m","30m","1H","4H","1D"].includes(timeframe)||time===null||time<=0)return null;
  if(!/XAUUSD|GOLD/i.test(sourceSymbol)||!values||typeof values!=="object"||Array.isArray(values))return null;
  if(JSON.stringify(values).length>30_000)return null;
  return {module,instrument,timeframe,time,values:values as Record<string,unknown>};
}

function validateAnalyzerPlan(value:unknown,sourceSymbol:string):IncomingAnalyzerPlan|null {
  if(!value||typeof value!=="object"||Array.isArray(value))return null;
  const x=value as Record<string,unknown>;
  const instrument=String(x.instrument??"");
  const timeframe=String(x.timeframe??"");
  const time=finite(x.time);
  const dir=finite(x.dir);
  const price=finite(x.price);
  if(instrument!=="XAUUSD"||timeframe!=="5m"||time===null||time<=0)return null;
  if(!/XAUUSD|GOLD/i.test(sourceSymbol)||dir===null||![-1,0,1].includes(dir)||price===null)return null;
  if(typeof x.state!=="string"||JSON.stringify(x).length>30_000)return null;
  return {...x,instrument,timeframe,time} as IncomingAnalyzerPlan;
}

export async function POST(request:Request) {
  const expectedSecrets=[
    process.env.VAULTTRADES_TRADINGVIEW_WEBHOOK_SECRET,
    process.env.VAULTTRADES_TRADINGVIEW_WEBHOOK_SECRET2,
  ].filter((value):value is string=>typeof value==="string"&&value.length>0);
  if(!expectedSecrets.length)return Response.json({success:false,error:"TradingView bridge secret is not configured."},{status:503});
  let payload:Payload;
  try { payload=await request.json() as Payload; }
  catch { return Response.json({success:false,error:"Invalid JSON payload."},{status:400}); }
  if(typeof payload.secret!=="string"||!expectedSecrets.includes(payload.secret))return Response.json({success:false,error:"Unauthorized."},{status:401});
  if(payload.schema!==1||typeof payload.source_symbol!=="string")return Response.json({success:false,error:"Unsupported bridge payload."},{status:400});
  const sourceSymbol=payload.source_symbol.slice(0,80);
  const bars=[...(Array.isArray(payload.gold)?payload.gold:[]),...(Array.isArray(payload.drivers)?payload.drivers:[])]
    .slice(0,100).map(x=>validateBar(x,sourceSymbol)).filter((x):x is IncomingBar=>x!==null);
  const readings=(Array.isArray(payload.module_readings)?payload.module_readings:[])
    .slice(0,10).map(x=>validateIndicatorReading(x,sourceSymbol)).filter((x):x is IncomingIndicatorReading=>x!==null);
  const analyzerPlan=validateAnalyzerPlan(payload.analyzer_plan,sourceSymbol);
  if(!bars.length&&!readings.length&&!analyzerPlan)return Response.json({success:false,error:"No valid completed market bars, source indicator readings or Analyzer plan were supplied."},{status:422});
  const db=createAdminClient();
  if(bars.length){
    const rows=bars.map(bar=>({
      instrument:bar.instrument,timeframe:bar.timeframe,bar_time:new Date(bar.time).toISOString(),
      source_symbol:sourceSymbol,open:bar.open,high:bar.high,low:bar.low,close:bar.close,volume:bar.volume,
      captured_at:new Date().toISOString(),
    }));
    const {error}=await db.from("tradingview_market_bars").upsert(rows,{onConflict:"instrument,timeframe,bar_time"});
    if(error){console.error("TradingView bridge write failed",error);return Response.json({success:false,error:"Market-data persistence failed."},{status:500});}
  }
  if(readings.length){
    const rows=readings.map(reading=>({
      module:reading.module,instrument:reading.instrument,timeframe:reading.timeframe,
      bar_time:new Date(reading.time).toISOString(),source_symbol:sourceSymbol,
      values:reading.values,captured_at:new Date().toISOString(),
    }));
    const {error}=await db.from("tradingview_indicator_readings").upsert(rows,{onConflict:"module,instrument,timeframe,bar_time"});
    if(error){console.error("TradingView indicator persistence failed",error);return Response.json({success:false,error:"Source indicator reading persistence failed."},{status:500});}
  }
  if(analyzerPlan){
    const {error}=await db.from("tradingview_analyzer_plans").upsert({
      instrument:analyzerPlan.instrument,timeframe:analyzerPlan.timeframe,
      bar_time:new Date(analyzerPlan.time).toISOString(),source_symbol:sourceSymbol,
      plan:analyzerPlan,captured_at:new Date().toISOString(),
    },{onConflict:"instrument,timeframe"});
    if(error){console.error("TradingView Analyzer plan persistence failed",error);return Response.json({success:false,error:"Analyzer plan persistence failed."},{status:500});}
  }
  return Response.json({
    success:true,acceptedBars:bars.length,acceptedIndicatorReadings:readings.length,
    acceptedAnalyzerPlan:analyzerPlan?1:0,
    instruments:[...new Set(bars.map(x=>x.instrument).concat(readings.map(x=>x.instrument),analyzerPlan?[analyzerPlan.instrument]:[]))],
    timeframes:[...new Set(bars.map(x=>x.timeframe).concat(readings.map(x=>x.timeframe),analyzerPlan?[analyzerPlan.timeframe]:[]))],
    modules:[...new Set(readings.map(x=>x.module))],
  });
}

export async function GET(request:Request) {
  const url=new URL(request.url);
  const instrument=url.searchParams.get("instrument")??"XAUUSD";
  const timeframe=url.searchParams.get("timeframe")??"5m";
  if(instrument!=="XAUUSD"||timeframe!=="5m")return Response.json({success:false,error:"Unsupported Analyzer plan selection."},{status:400});
  const db=createAdminClient();
  const {data,error}=await db.from("tradingview_analyzer_plans")
    .select("bar_time,source_symbol,plan,captured_at")
    .eq("instrument",instrument).eq("timeframe",timeframe).maybeSingle();
  if(error){console.error("TradingView Analyzer plan lookup failed",error);return Response.json({success:false,error:"Analyzer plan lookup failed."},{status:500});}
  if(!data)return Response.json({success:true,plan:null});
  return Response.json({success:true,plan:data.plan,barTime:data.bar_time,sourceSymbol:data.source_symbol,capturedAt:data.captured_at});
}
