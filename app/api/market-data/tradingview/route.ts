import { createAdminClient } from "../../../../lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type IncomingBar = { instrument:string; timeframe:string; time:number; open:number; high:number; low:number; close:number; volume:number|null };
type Payload = { secret?:string; schema?:number; source_symbol?:string; gold?:IncomingBar[]; drivers?:IncomingBar[] };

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

export async function POST(request:Request) {
  const expected=process.env.VAULTTRADES_TRADINGVIEW_WEBHOOK_SECRET;
  if(!expected)return Response.json({success:false,error:"TradingView bridge secret is not configured."},{status:503});
  let payload:Payload;
  try { payload=await request.json() as Payload; }
  catch { return Response.json({success:false,error:"Invalid JSON payload."},{status:400}); }
  if(typeof payload.secret!=="string"||payload.secret!==expected)return Response.json({success:false,error:"Unauthorized."},{status:401});
  if(payload.schema!==1||typeof payload.source_symbol!=="string")return Response.json({success:false,error:"Unsupported bridge payload."},{status:400});
  const sourceSymbol=payload.source_symbol.slice(0,80);
  const bars=[...(Array.isArray(payload.gold)?payload.gold:[]),...(Array.isArray(payload.drivers)?payload.drivers:[])]
    .slice(0,100).map(x=>validateBar(x,sourceSymbol)).filter((x):x is IncomingBar=>x!==null);
  if(!bars.length)return Response.json({success:false,error:"No valid completed bars were supplied."},{status:422});
  const rows=bars.map(bar=>({
    instrument:bar.instrument,timeframe:bar.timeframe,bar_time:new Date(bar.time).toISOString(),
    source_symbol:sourceSymbol,open:bar.open,high:bar.high,low:bar.low,close:bar.close,volume:bar.volume,
    captured_at:new Date().toISOString(),
  }));
  const db=createAdminClient();
  const {error}=await db.from("tradingview_market_bars").upsert(rows,{onConflict:"instrument,timeframe,bar_time"});
  if(error){console.error("TradingView bridge write failed",error);return Response.json({success:false,error:"Market-data persistence failed."},{status:500});}
  return Response.json({success:true,accepted:rows.length,instruments:[...new Set(rows.map(x=>x.instrument))],timeframes:[...new Set(rows.map(x=>x.timeframe))]});
}
