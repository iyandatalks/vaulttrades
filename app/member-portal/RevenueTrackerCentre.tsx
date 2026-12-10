"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, CSSProperties } from "react";

type Transaction = {
  id: string; customer_name: string; customer_email: string | null; product_name: string; product_code: string | null;
  amount: number; currency: string; transaction_at: string; traffic_source: string; status: string; is_demo: boolean;
  payment_reference: string | null; admin_notes?: string | null; partner_auth_user_id?: string | null;
};
type Settings = { id: string; name: string; monthly_growth_rate: number; average_order_value: number; monthly_lead_target: number; conversion_rate: number; currency: string; horizon_months: number };
type Props = { mode: "partner" | "admin" };

const sources = ["tiktok","instagram","facebook","google_search","whatsapp","direct","other"];
const sourceLabels: Record<string,string> = { tiktok:"TikTok", instagram:"Instagram", facebook:"Facebook", google_search:"Google / Search", whatsapp:"WhatsApp", direct:"Direct", other:"Other" };
const money = (value:number,currency:string) => new Intl.NumberFormat("en-ZA",{style:"currency",currency,maximumFractionDigits:2}).format(Number(value)||0);
const customerDisplay = (row:Transaction) => row.is_demo
  ? "VT-15" + row.id.replace(/-/g,"").slice(0,6).toUpperCase()
  : row.customer_name;

export default function RevenueTrackerCentre({ mode }: Props) {
  const isAdmin = mode === "admin";
  const [rows,setRows] = useState<Transaction[]>([]);
  const [settings,setSettings] = useState<Settings|null>(null);
  const [loading,setLoading] = useState(true);
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const [customer,setCustomer] = useState("");
  const [email,setEmail] = useState("");
  const [product,setProduct] = useState("");
  const [amount,setAmount] = useState("");
  const [currency,setCurrency] = useState("USD");
  const [date,setDate] = useState(new Date().toISOString().slice(0,10));
  const [source,setSource] = useState("direct");
  const [reference,setReference] = useState("");
  const [growth,setGrowth] = useState("10");
  const [aov,setAov] = useState("120");
  const [leads,setLeads] = useState("100");
  const [conversion,setConversion] = useState("5");
  const [horizon,setHorizon] = useState("12");
  const [projectionCurrency,setProjectionCurrency] = useState("USD");
  const [filter,setFilter] = useState("all");
  const [periodPreset,setPeriodPreset] = useState("all");
  const [dateFrom,setDateFrom] = useState("");
  const [dateTo,setDateTo] = useState("");

  function applyPeriod(value:string) {
    setPeriodPreset(value);
    if(value==="all"){setDateFrom("");setDateTo("");return;}
    const now=new Date();
    const start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    const end=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    if(value==="week"){const day=(start.getDay()+6)%7;start.setDate(start.getDate()-day);}
    if(value==="month"){start.setDate(1);}
    if(value==="last_month"){start.setDate(1);start.setMonth(start.getMonth()-1);end.setDate(0);}
    if(value==="year"){start.setMonth(0,1);}
    if(value==="last_year"){start.setFullYear(start.getFullYear()-1,0,1);end.setFullYear(end.getFullYear()-1,11,31);}
    const asDate=(d:Date)=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
    setDateFrom(asDate(start));setDateTo(asDate(end));
  }

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/member-portal/revenue-tracker",{cache:"no-store"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Revenue tracker unavailable.");
      setRows(Array.isArray(data.transactions)?data.transactions:[]);
      if (data.settings) {
        setSettings(data.settings);
        setGrowth(String(Number(data.settings.monthly_growth_rate)*100));
        setAov(String(data.settings.average_order_value));
        setLeads(String(data.settings.monthly_lead_target));
        setConversion(String(Number(data.settings.conversion_rate)*100));
        setHorizon(String(data.settings.horizon_months));
        setProjectionCurrency(data.settings.currency);
      }
    } catch(e) { setMessage(e instanceof Error?e.message:"Unable to load revenue data."); }
    finally { setLoading(false); }
  }
  useEffect(()=>{ void load(); },[]);

  const filteredRows = useMemo(()=>rows.filter(r=>{
    const day=new Date(r.transaction_at).toISOString().slice(0,10);
    return (!dateFrom || day>=dateFrom) && (!dateTo || day<=dateTo);
  }),[rows,dateFrom,dateTo]);
  const actualRows = filteredRows.filter(r=>!r.is_demo && r.status==="verified");
  const demoRows = filteredRows.filter(r=>r.is_demo);
  const pendingRows = rows.filter(r=>!r.is_demo && r.status==="pending");
  const visibleRows = useMemo(()=>filteredRows.filter(r=>filter==="all" || (filter==="demo"?r.is_demo:!r.is_demo && r.status===filter)),[filteredRows,filter]);
  const totalByCurrency = (list:Transaction[],code:string) => list.filter(r=>r.currency===code).reduce((sum,r)=>sum+Number(r.amount),0);
  const products = useMemo(()=>{
    const map = new Map<string,{count:number;revenueByCurrency:Record<string,number>}>();
    for(const r of actualRows){
      const k=r.product_name;
      const old=map.get(k)||{count:0,revenueByCurrency:{}};
      old.count++;
      old.revenueByCurrency[r.currency]=(old.revenueByCurrency[r.currency]||0)+Number(r.amount);
      map.set(k,old);
    }
    return [...map.entries()].map(([name,v])=>({name,...v})).sort((a,b)=>b.count-a.count);
  },[actualRows]);
  const sourcesSummary = useMemo(()=>sources.map(key=>({key,count:actualRows.filter(r=>r.traffic_source===key).length})).sort((a,b)=>b.count-a.count),[actualRows]);
  const months = useMemo(()=>{
    const list:{label:string;actual:number;demo:number}[]=[];
    for(let i=0;i<23;i++){const d=new Date(Date.UTC(2025,0+i,1));const key=d.toISOString().slice(0,7);const bucket=(r:Transaction[])=>r.filter(x=>x.transaction_at.slice(0,7)===key && x.currency===projectionCurrency).reduce((s,x)=>s+Number(x.amount),0);list.push({label:d.toLocaleDateString("en",{month:"short",year:"2-digit",timeZone:"UTC"}),actual:bucket(actualRows),demo:bucket(demoRows)});}
    return list;
  },[actualRows,demoRows,projectionCurrency]);
  const projectedMonthly = Math.max(0,Number(leads)||0)*Math.max(0,Number(conversion)||0)/100*Math.max(0,Number(aov)||0);
  const forecast = Array.from({length:Math.min(36,Math.max(1,Number(horizon)||12))},(_,i)=>({month:i+1,value:projectedMonthly*Math.pow(1+(Number(growth)||0)/100,i)}));
  const forecastTotal = forecast.reduce((s,x)=>s+x.value,0);
  const maxBar = Math.max(1,...months.map(x=>Math.max(x.actual,x.demo)));
  const topProduct = products[0];

  async function submitTransaction(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/member-portal/revenue-tracker",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"submit",customerName:customer,customerEmail:email,productName:product,amount:Number(amount),currency,transactionAt:date,trafficSource:source,paymentReference:reference})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Submission failed.");
      setMessage("Transaction submitted for main-office verification. It is not counted as verified revenue yet.");
      setCustomer("");setEmail("");setProduct("");setAmount("");setReference("");await load();
    }catch(e){setMessage(e instanceof Error?e.message:"Unable to submit transaction.");}finally{setBusy(false);}
  }
  async function saveSettings(){
    setBusy(true);setMessage("");
    try{
      const response=await fetch("/api/member-portal/revenue-tracker",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"settings",monthlyGrowthRate:Number(growth)/100,averageOrderValue:Number(aov),monthlyLeadTarget:Number(leads),conversionRate:Number(conversion)/100,currency:projectionCurrency,horizonMonths:Number(horizon)})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save projection assumptions.");setSettings(data.settings);setMessage("Projection assumptions saved.");
    }catch(e){setMessage(e instanceof Error?e.message:"Unable to save assumptions.");}finally{setBusy(false);}
  }
  async function reviewTransaction(id:string,status:"verified"|"rejected"){
    setBusy(true);setMessage("");
    try{const response=await fetch("/api/member-portal/revenue-tracker",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"review",id,status})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Review failed.");setRows(current=>current.map(r=>r.id===id?{...r,...data.transaction}:r));setMessage("Transaction "+status+".");}
    catch(e){setMessage(e instanceof Error?e.message:"Unable to review transaction.");}finally{setBusy(false);}
  }

  return <div className="vt-revenue-centre">
    <style>{`
      .vt-revenue-centre{color:#172333;color-scheme:light}.vt-revenue-centre h2,.vt-revenue-centre label,.vt-revenue-centre td,.vt-revenue-centre strong{color:#172333}.vt-revenue-stat,.vt-revenue-panel{background:#fff;color:#172333;border-color:#d9e0e7}.vt-revenue-stat small,.vt-revenue-muted{color:#526174}.vt-revenue-hero{padding:22px;border-radius:18px;background:linear-gradient(135deg,#10243c,#173b58);color:#fff;margin-bottom:18px}.vt-revenue-kicker{font-size:11px;letter-spacing:.14em;font-weight:800;color:#8fd4ce}.vt-revenue-hero h1{font-size:clamp(24px,4vw,34px);margin:8px 0}.vt-revenue-hero p{color:#d2e0eb;max-width:850px;line-height:1.6}.vt-revenue-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin:16px 0}.vt-revenue-stat,.vt-revenue-panel{border:1px solid rgba(130,150,170,.28);border-radius:14px;padding:16px;background:rgba(127,145,165,.055)}.vt-revenue-stat small,.vt-revenue-muted{display:block;color:#526174;font-size:12px}.vt-revenue-stat strong{display:block;font-size:23px;margin-top:8px;overflow-wrap:anywhere}.vt-revenue-panel{margin:14px 0}.vt-revenue-panel h2{font-size:19px;margin:0 0 12px}.vt-revenue-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}.vt-revenue-fields label{display:grid;gap:6px;font-size:13px;font-weight:650;color:#243449}.vt-revenue-fields input,.vt-revenue-fields select,.vt-revenue-filter{width:100%;padding:10px 11px;border:1px solid rgba(130,150,170,.45);border-radius:9px;background:#fff;color:#172333}.vt-revenue-fields input::placeholder{color:#64748b;opacity:1}.vt-revenue-action{border:0;border-radius:9px;padding:11px 16px;background:#1b806f;color:white;font-weight:750;cursor:pointer}.vt-revenue-action:disabled{opacity:.55;cursor:wait}.vt-revenue-table-wrap{overflow:auto}.vt-revenue-table{width:100%;border-collapse:collapse;font-size:13px;min-width:760px}.vt-revenue-table th,.vt-revenue-table td{text-align:left;padding:10px;border-bottom:1px solid rgba(130,150,170,.2);vertical-align:top}.vt-revenue-table td small{display:block;color:#526174;font-size:11px;margin-top:3px}.vt-revenue-table th{font-size:11px;color:#526174;text-transform:uppercase;letter-spacing:.06em}.vt-revenue-pill{display:inline-block;padding:4px 8px;border-radius:99px;background:rgba(130,150,170,.16);font-size:11px;font-weight:750}.vt-revenue-bars{display:grid;gap:9px}.vt-revenue-bar-row{display:grid;grid-template-columns:65px 1fr auto;align-items:center;gap:9px;font-size:12px}.vt-revenue-bar-track{height:10px;border-radius:20px;background:rgba(130,150,170,.18);overflow:hidden}.vt-revenue-bar-fill{height:100%;border-radius:20px;background:#3a9e8e}.vt-revenue-ring{width:116px;height:116px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#3a9e8e calc(var(--progress)*1%),rgba(130,150,170,.18) 0);position:relative;margin:12px auto}.vt-revenue-ring:before{content:"";position:absolute;inset:10px;border-radius:50%;background:#fff}.vt-revenue-ring span{position:relative;font-weight:800;font-size:20px}.vt-revenue-note{padding:10px 12px;border-left:3px solid #d7a843;background:rgba(215,168,67,.1);font-size:12px;line-height:1.5;margin:12px 0}.vt-revenue-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}.vt-revenue-centre button+button{margin-left:6px}@media(max-width:640px){.vt-revenue-hero,.vt-revenue-panel{padding:14px}.vt-revenue-bar-row{grid-template-columns:52px 1fr auto}}
    `}</style>
    <header className="vt-revenue-hero"><span className="vt-revenue-kicker">VAULTTRADES · BUSINESS INTELLIGENCE</span><h1>Revenue Tracking & Projection Centre</h1><p>Track customer purchases, product performance and marketing attribution. Verified transactions are actual revenue; illustrative history and forecasts are clearly separated.</p></header>
    <section className="vt-revenue-panel" aria-label="Revenue reporting period">
      <h2>Reporting period</h2>
      <div className="vt-revenue-fields">
        <label>Quick period<select value={periodPreset} onChange={e=>applyPeriod(e.target.value)}>
          <option value="all">All time</option><option value="today">Today</option><option value="week">This week</option><option value="month">This month</option><option value="last_month">Last month</option><option value="year">This year</option><option value="last_year">Previous year</option><option value="custom">Custom period</option>
        </select></label>
        <label>From date<input type="date" value={dateFrom} onChange={e=>{setDateFrom(e.target.value);setPeriodPreset("custom");}} /></label>
        <label>To date<input type="date" value={dateTo} min={dateFrom||undefined} onChange={e=>{setDateTo(e.target.value);setPeriodPreset("custom");}} /></label>
      </div>
      <p className="vt-revenue-muted">{dateFrom||dateTo ? "Showing records "+(dateFrom||"from the beginning")+" to "+(dateTo||"the latest available date")+". All revenue summaries, product and source breakdowns, charts and transaction lists follow this period." : "Showing all available transaction history. Choose a quick period or enter your own start and end dates."}</p>
    </section>
    {isAdmin ? <>
      <div className="vt-revenue-grid">
        <div className="vt-revenue-stat"><small>Verified transactions</small><strong>{actualRows.length}</strong></div><div className="vt-revenue-stat"><small>Verified customers</small><strong>{new Set(actualRows.map(r=>r.customer_email||r.customer_name.toLowerCase())).size}</strong></div>
        <div className="vt-revenue-stat"><small>Verified revenue · USD</small><strong>{money(totalByCurrency(actualRows,"USD"),"USD")}</strong></div>
        <div className="vt-revenue-stat"><small>Verified revenue · ZAR</small><strong>{money(totalByCurrency(actualRows,"ZAR"),"ZAR")}</strong></div>
        <div className="vt-revenue-stat"><small>Awaiting verification</small><strong>{pendingRows.length}</strong></div>
      </div>
      <div className="vt-revenue-two">
        <section className="vt-revenue-panel"><h2>Top purchased product</h2>{topProduct?<><strong>{topProduct.name}</strong><p>{topProduct.count} verified purchases · {Object.entries(topProduct.revenueByCurrency).map(([code,value])=>money(value,code)).join(" · ")}</p><p className="vt-revenue-muted">Ranked by verified purchase count in the transaction ledger.</p></>:<p className="vt-revenue-muted">No verified actual sales in this reporting period.</p>}</section>
        <section className="vt-revenue-panel"><h2>Marketing source attribution</h2>{sourcesSummary.map(x=><div className="vt-revenue-bar-row" key={x.key}><span>{sourceLabels[x.key]}</span><div className="vt-revenue-bar-track"><div className="vt-revenue-bar-fill" style={{width:(actualRows.length?x.count/actualRows.length*100:0)+"%"}}/></div><strong>{x.count}</strong></div>)}</section>
      </div>
      <section className="vt-revenue-panel"><h2>Monthly revenue · selected reporting period</h2><div className="vt-revenue-bars">{months.map(x=><div className="vt-revenue-bar-row" key={x.label}><span>{x.label}</span><div><div className="vt-revenue-bar-track"><div className="vt-revenue-bar-fill" style={{width:(x.actual/maxBar*100)+"%"}}/></div><div className="vt-revenue-bar-track" style={{marginTop:3}}><div className="vt-revenue-bar-fill" style={{width:(x.demo/maxBar*100)+"%",background:"#c49b55"}}/></div></div><strong>{money(x.actual,projectionCurrency)}</strong></div>)}</div><p className="vt-revenue-muted">Green = verified transactions · Gold = illustrative history. Illustrative records are excluded from verified revenue. Values are shown in {projectionCurrency} only.</p></section>
      <section className="vt-revenue-panel"><h2>Product performance · transaction ledger</h2>{products.length?<div className="vt-revenue-table-wrap"><table className="vt-revenue-table"><thead><tr><th>Product</th><th>Verified purchases</th><th>Verified revenue by currency</th></tr></thead><tbody>{products.map((item,index)=><tr key={item.name}><td>{index+1}. {item.name}</td><td>{item.count}</td><td>{Object.entries(item.revenueByCurrency).map(([code,value])=>money(value,code)).join(" · ")}</td></tr>)}</tbody></table></div>:<p className="vt-revenue-muted">Product rankings will appear when verified purchases are recorded.</p>}<p className="vt-revenue-muted">This ranking compares completed purchases within the selected reporting period. A true conversion rate requires matching lead or product-visit counts, which are not currently captured in this ledger.</p></section>
      <section className="vt-revenue-panel"><h2>Build a revenue projection</h2><p className="vt-revenue-muted">Adjust the assumptions to model a conservative, base or ambitious scenario. This is a planning estimate, not a promise of income.</p><div className="vt-revenue-fields">
        <label>Scenario name<input value={settings?.name||"Base case"} readOnly /></label>
        <label>Monthly lead target<input type="number" min="0" value={leads} onChange={e=>setLeads(e.target.value)}/></label>
        <label>Expected conversion rate (%)<input type="number" min="0" max="100" step=".1" value={conversion} onChange={e=>setConversion(e.target.value)}/></label>
        <label>Average order value<input type="number" min="0" step=".01" value={aov} onChange={e=>setAov(e.target.value)}/></label>
        <label>Monthly growth assumption (%)<input type="number" min="-100" max="500" step=".1" value={growth} onChange={e=>setGrowth(e.target.value)}/></label>
        <label>Projection currency<select value={projectionCurrency} onChange={e=>setProjectionCurrency(e.target.value)}><option>USD</option><option>ZAR</option><option>GBP</option><option>EUR</option></select></label>
        <label>Projection horizon (months)<select value={horizon} onChange={e=>setHorizon(e.target.value)}>{[3,6,12,18,24,36].map(n=><option key={n}>{n}</option>)}</select></label>
      </div><div className="vt-revenue-ring" style={{"--progress":Math.min(100,Math.max(0,Number(conversion)||0))} as CSSProperties}><span>{Number(conversion)||0}%</span></div><p className="vt-revenue-muted" style={{textAlign:"center"}}>Assumed conversion rate</p><div className="vt-revenue-grid"><div className="vt-revenue-stat"><small>Expected monthly revenue · starting month</small><strong>{money(projectedMonthly,projectionCurrency)}</strong></div><div className="vt-revenue-stat"><small>Total projected revenue · {horizon} months</small><strong>{money(forecastTotal,projectionCurrency)}</strong></div><div className="vt-revenue-stat"><small>Estimated monthly customers</small><strong>{Math.round((Number(leads)||0)*(Number(conversion)||0)/100)}</strong></div></div>
      <div className="vt-revenue-bars">{forecast.slice(0,12).map(x=><div className="vt-revenue-bar-row" key={x.month}><span>Month {x.month}</span><div className="vt-revenue-bar-track"><div className="vt-revenue-bar-fill" style={{width:(x.value/Math.max(1,...forecast.map(y=>y.value))*100)+"%"}}/></div><strong>{money(x.value,projectionCurrency)}</strong></div>)}</div><button className="vt-revenue-action" disabled={busy} onClick={()=>void saveSettings()}>Save projection assumptions</button></section>
      <section className="vt-revenue-panel"><h2>Partner transaction verification</h2>{pendingRows.length?<div className="vt-revenue-table-wrap"><table className="vt-revenue-table"><thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Amount</th><th>Source</th><th>Reference</th><th>Review</th></tr></thead><tbody>{pendingRows.map(r=><tr key={r.id}><td>{new Date(r.transaction_at).toLocaleDateString()}</td><td>{r.customer_name}<small>{r.customer_email}</small></td><td>{r.product_name}</td><td>{money(Number(r.amount),r.currency)}</td><td>{sourceLabels[r.traffic_source]||r.traffic_source}</td><td>{r.payment_reference||"—"}</td><td><button className="vt-revenue-action" disabled={busy} onClick={()=>void reviewTransaction(r.id,"verified")}>Verify</button><button className="vt-revenue-action" disabled={busy} onClick={()=>void reviewTransaction(r.id,"rejected")}>Reject</button></td></tr>)}</tbody></table></div>:<p className="vt-revenue-muted">No partner-submitted transactions are awaiting review.</p>}</section>
      <section className="vt-revenue-panel"><h2>Transaction ledger</h2><select className="vt-revenue-filter" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All records</option><option value="verified">Verified actuals</option><option value="pending">Pending</option><option value="rejected">Rejected</option><option value="demo">Illustrative records</option></select><div className="vt-revenue-table-wrap"><table className="vt-revenue-table"><thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Amount</th><th>Source</th><th>Status</th></tr></thead><tbody>{visibleRows.map(r=><tr key={r.id}><td>{new Date(r.transaction_at).toLocaleDateString()}</td><td>{customerDisplay(r)}{!r.is_demo&&r.customer_email&&<small>{r.customer_email}</small>}</td><td>{r.product_name}</td><td>{money(Number(r.amount),r.currency)}</td><td>{sourceLabels[r.traffic_source]||r.traffic_source}</td><td><span className="vt-revenue-pill">{r.is_demo?"ILLUSTRATIVE RECORD":r.status.toUpperCase()}</span></td></tr>)}</tbody></table></div></section>
      <p className="vt-revenue-note">Illustrative records are presentation examples spanning January 2025 to November 2026. They are clearly classified for administrator review and are excluded from verified revenue totals, partner views and actual customer attribution. Historical actuals can be imported when source records are available.</p>
    </>:<>
      <section className="vt-revenue-panel"><h2>Submit an actual customer transaction</h2><p className="vt-revenue-muted">Record a purchase after it has occurred. Submissions are marked pending until the main office verifies the payment. Do not submit illustrative or estimated sales.</p><form onSubmit={submitTransaction} className="vt-revenue-fields">
        <label>Customer name<input required maxLength={120} value={customer} onChange={e=>setCustomer(e.target.value)} /></label>
        <label>Customer email (optional)<input type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label>Product purchased<input required maxLength={120} value={product} onChange={e=>setProduct(e.target.value)} placeholder="Exact product name"/></label>
        <label>Amount paid<input required type="number" min="0.01" step=".01" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <label>Currency<select value={currency} onChange={e=>setCurrency(e.target.value)}><option>USD</option><option>ZAR</option><option>GBP</option><option>EUR</option></select></label>
        <label>Transaction date<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label>Where did the customer come from?<select value={source} onChange={e=>setSource(e.target.value)}>{sources.map(s=><option key={s} value={s}>{sourceLabels[s]}</option>)}</select></label>
        <label>Payment reference (optional)<input maxLength={120} value={reference} onChange={e=>setReference(e.target.value)}/></label>
        <div><button className="vt-revenue-action" disabled={busy}>{busy?"Submitting…":"Submit transaction for verification"}</button></div>
      </form></section>
      <section className="vt-revenue-panel"><h2>Your submitted sales</h2><div className="vt-revenue-grid"><div className="vt-revenue-stat"><small>Verified purchases</small><strong>{actualRows.length}</strong></div><div className="vt-revenue-stat"><small>Awaiting verification</small><strong>{pendingRows.length}</strong></div></div><div className="vt-revenue-table-wrap"><table className="vt-revenue-table"><thead><tr><th>Date</th><th>Customer</th><th>Product</th><th>Amount</th><th>Source</th><th>Status</th></tr></thead><tbody>{visibleRows.map(r=><tr key={r.id}><td>{new Date(r.transaction_at).toLocaleDateString()}</td><td>{r.customer_name}</td><td>{r.product_name}</td><td>{money(Number(r.amount),r.currency)}</td><td>{sourceLabels[r.traffic_source]||r.traffic_source}</td><td><span className="vt-revenue-pill">{r.status.toUpperCase()}</span></td></tr>)}</tbody></table></div></section>
      <div className="vt-revenue-note">Projection controls and consolidated business analytics are reserved for the main-office administrator. You can submit actual transactions and see the status of your own submissions only.</div>
    </>}
    {loading&&<p className="vt-revenue-muted">Loading revenue records…</p>}
    {message&&<p role="status" className="vt-revenue-note">{message}</p>}
  </div>;
}
