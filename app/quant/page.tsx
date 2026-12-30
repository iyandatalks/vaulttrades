"use client";

import { useState } from "react";

type Candle = { datetime: string; open: number; high: number; low: number; close: number; volume: number | null };
type Snapshot = { symbol: string; interval: string; exchangeTimezone: string; candles: Candle[]; currentPrice: number | null; currentPriceTimestamp: string | null; fetchedAt: string };
type MarketResponse = { success: boolean; data: Snapshot; error?: string };

const INTERVALS: Record<string, string> = { M1: "1m", M5: "5m", M15: "15m", M30: "30m", H1: "1H", H4: "4H", D1: "1D" };

export default function QuantAnalyzerPage() {
  const [symbol, setSymbol] = useState("XAUUSD");
  const [timeframe, setTimeframe] = useState("M15");
  const [sessionOpen, setSessionOpen] = useState("");
  const [liveData, setLiveData] = useState<Snapshot | null>(null);
  const [marketNote, setMarketNote] = useState("Select an instrument and timeframe, then load the live market feed.");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showGuide, setShowGuide] = useState(false);

  async function loadMarketData() {
    setLoading(true);
    setError("");
    setMarketNote("Loading the selected market and calculating its chart context…");
    try {
      const params = new URLSearchParams({ symbol, timeframe: INTERVALS[timeframe], outputsize: "1800", timezone: "America/New_York", indicators: "" });
      const response = await fetch(`/api/market-data?${params.toString()}`, { cache: "no-store" });
      const payload = await response.json() as MarketResponse;
      if (!response.ok || !payload.success || !payload.data) throw new Error(payload.error || "The market-data provider did not return a usable response.");
      if (!payload.data.candles?.length) throw new Error("The provider returned no historical candles for this instrument and timeframe.");
      setLiveData(payload.data);
      const nyParts = (date: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(date).map(part => [part.type, part.value]));
      const nowNy = nyParts(new Date());
      const todayNy = `${nowNy.year}-${nowNy.month}-${nowNy.day}`;
      const nyMidnight = payload.data.candles.find(c => {
        const stamp = new Date(c.datetime.includes("T") ? c.datetime : `${c.datetime.replace(" ", "T")}Z`);
        if (!Number.isFinite(stamp.getTime())) return false;
        const parts = nyParts(stamp);
        return `${parts.year}-${parts.month}-${parts.day}` === todayNy && parts.hour === "00" && parts.minute === "00";
      });
      setSessionOpen(nyMidnight ? String(nyMidnight.open) : "");
      const price = payload.data.currentPrice;
      setMarketNote(price === null
        ? `Historical candles loaded for ${payload.data.symbol}. The latest candle close is retained as market context.`
        : `Live market data received for ${payload.data.symbol} on ${timeframe}. Chart context and the New York midnight reference have been refreshed in this analysis run.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load live market data.";
      setError(message);
      setMarketNote("Market data could not be verified. No analysis or trade levels will be published.");
      setLiveData(null);
    } finally {
      setLoading(false);
    }
  }

  const latest = liveData?.candles?.at(-1);
  const price = liveData?.currentPrice ?? latest?.close ?? null;
  const formatPrice = (value: number | null | undefined) => value == null ? "Not available" : value.toLocaleString("en-US", { maximumFractionDigits: 5 });
  const feedTime = liveData?.currentPriceTimestamp || liveData?.fetchedAt;

  return (
    <main className="quant-shell">
      <style jsx global>{`
        .quant-shell{min-height:100vh;background:#080c12;color:#eef2f7;padding:28px clamp(16px,3vw,42px) 64px;font-family:Arial,Helvetica,sans-serif}
        .quant-shell *{box-sizing:border-box}.quant-wrap{max-width:1440px;margin:0 auto}
        .quant-top{display:flex;justify-content:space-between;align-items:center;gap:18px;border-bottom:1px solid #222c39;padding:8px 0 24px}
        .quant-brand{display:flex;align-items:center;gap:13px}.quant-mark{width:40px;height:40px;border:1px solid #b9964c;border-radius:10px;display:grid;place-items:center;color:#e3c477;font-weight:900;font-size:19px}
        .quant-brand strong{display:block;font-size:13px;letter-spacing:.16em}.quant-brand span{display:block;color:#8d9aab;font-size:10px;letter-spacing:.12em;margin-top:5px}
        .quant-top-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.quant-chip{border:1px solid #303a48;border-radius:999px;padding:8px 12px;color:#aeb9c8;font-size:10px;letter-spacing:.1em}.quant-chip b{color:#d8bd78}
        .quant-hero{padding:35px 0 27px;display:flex;justify-content:space-between;align-items:flex-end;gap:25px}.quant-eyebrow{color:#d4b46a;font-size:10px;font-weight:800;letter-spacing:.2em}.quant-hero h1{font-size:clamp(30px,4vw,48px);letter-spacing:-.045em;margin:12px 0 9px;color:#ffffff;background:#101a27;display:inline-block;padding:5px 10px;border-radius:6px}.quant-hero p{color:#9ca9b9;font-size:13px;line-height:1.7;max-width:730px;margin:0}.quant-state{border:1px solid #67552d;background:#1c1911;color:#e1c579;padding:11px 14px;border-radius:7px;font-size:10px;letter-spacing:.11em;white-space:nowrap}
        .quant-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(300px,.85fr);gap:16px;align-items:start}
        .quant-card{background:linear-gradient(145deg,#111a26,#0c121b);border:1px solid #263242;border-radius:11px;padding:20px;min-width:0}
        .quant-card-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:17px}.quant-card-head h2{font-size:14px;letter-spacing:.04em;margin:0}.quant-sub{color:#8290a2;font-size:10px;letter-spacing:.08em}
        .quant-input-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.quant-field label{display:block;color:#8997a8;font-size:10px;margin-bottom:7px;letter-spacing:.08em}.quant-field input,.quant-field select{width:100%;border:1px solid #344153;background:#080e16;color:#edf2f7;border-radius:6px;padding:11px 10px;font-size:13px;outline:none}.quant-field input:focus,.quant-field select:focus{border-color:#c3a45b}
        .quant-button{border:0;border-radius:6px;background:#d4b46a;color:#11151b;font-size:10px;font-weight:900;letter-spacing:.1em;padding:13px 16px;cursor:pointer}.quant-button:disabled{opacity:.55;cursor:wait}.quant-button:hover{background:#e7ca84}.quant-action-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px}.quant-help{color:#8290a2;font-size:10px;line-height:1.6}
        .quant-metric-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.quant-metric{border:1px solid #273342;background:#0a111a;border-radius:8px;padding:15px;min-height:117px}.quant-metric small{display:block;color:#8492a3;font-size:9px;letter-spacing:.12em;text-transform:uppercase}.quant-metric strong{display:block;font-size:16px;margin:12px 0 7px;color:#d7c28d}.quant-metric p{color:#8997a8;font-size:11px;line-height:1.55;margin:0}
        .quant-explain{border-left:2px solid #b59651;padding:3px 0 3px 13px;color:#aab6c5;font-size:12px;line-height:1.7;margin-top:16px}.quant-explain b{color:#e6d5aa}
        .quant-plan{display:grid;gap:10px}.quant-plan-row{display:grid;grid-template-columns:94px 1fr;gap:12px;padding:13px;border:1px solid #273342;border-radius:7px;background:#0a111a}.quant-plan-row span{font-size:9px;color:#8492a3;letter-spacing:.1em}.quant-plan-row strong{font-size:12px;color:#d9c58f}.quant-plan-row p{grid-column:2;color:#8492a3;font-size:10px;line-height:1.5;margin:-5px 0 0}
        .quant-footer{color:#718094;font-size:10px;line-height:1.7;text-align:center;margin-top:24px;padding-top:18px;border-top:1px solid #222c39}
        .quant-guide{margin-top:14px;border:1px solid #293747;background:#0a111a;border-radius:8px;padding:14px;color:#9eacbc;font-size:11px;line-height:1.7}.quant-guide strong{color:#e0c77e}
        .quant-live{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:14px}.quant-live div{padding:12px;border:1px solid #273342;background:#0a111a;border-radius:7px}.quant-live small{display:block;color:#8492a3;font-size:9px;letter-spacing:.1em}.quant-live strong{display:block;color:#e0c77e;font-size:14px;margin-top:7px;overflow-wrap:anywhere}
        .quant-error{color:#ff9b9b;font-size:11px;margin-top:12px}
        @media(max-width:950px){.quant-grid{grid-template-columns:1fr}.quant-input-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:560px){.quant-shell{padding:15px 12px 40px}.quant-hero{display:block;padding:27px 0 20px}.quant-state{display:inline-block;margin-top:16px}.quant-top{align-items:flex-start;flex-direction:column}.quant-input-grid{grid-template-columns:1fr 1fr}.quant-card{padding:15px}.quant-metric-grid{grid-template-columns:1fr}.quant-action-row{align-items:stretch;flex-direction:column}.quant-button{width:100%}.quant-live{grid-template-columns:1fr 1fr}}
      `}</style>
      <div className="quant-wrap">
        <header className="quant-top">
          <div className="quant-brand"><div className="quant-mark">V</div><div><strong>VAULTTRADES</strong><span>QUANT ANALYZER</span></div></div>
          <div className="quant-top-right"><span className="quant-chip">ANALYSIS WORKSPACE</span><span className="quant-chip"><b>EDUCATIONAL</b> · DECISION SUPPORT</span></div>
        </header>

        <section className="quant-hero">
          <div><div className="quant-eyebrow">MARKET INTELLIGENCE · PRICE ACTION · VALUATION</div><h1>VaultTrades Quant Analyzer</h1><p>One market view, explained clearly. Understand the structure, valuation, trading location, confirmation and risk before considering a trade. The workspace will only publish price levels when the underlying calculations support them.</p></div>
          <div className="quant-state">● {liveData ? "LIVE MARKET DATA LOADED" : "AWAITING LIVE MARKET DATA"}</div>
        </section>

        <div className="quant-grid">
          <div style={{display:"grid",gap:16}}>
            <section className="quant-card">
              <div className="quant-card-head"><h2>01 / Chart context</h2><span className="quant-sub">SET THE MARKET YOU ARE REVIEWING</span></div>
              <div className="quant-input-grid">
                <div className="quant-field"><label>INSTRUMENT</label><select value={symbol} onChange={e=>{setSymbol(e.target.value);setLiveData(null);}}><option value="XAUUSD">XAUUSD · GOLD</option><option value="EURUSD">EURUSD</option><option value="GBPUSD">GBPUSD</option><option value="US30">US30</option><option value="NAS100">NAS100</option><option value="BTCUSD">BTCUSD</option></select></div>
                <div className="quant-field"><label>TIMEFRAME</label><select value={timeframe} onChange={e=>{setTimeframe(e.target.value);setLiveData(null);}}>{["M1","M5","M15","M30","H1","H4","D1"].map(t=><option key={t}>{t}</option>)}</select></div>
                <div className="quant-field"><label>CURRENT MARKET PRICE</label><input readOnly value={price === null ? "" : formatPrice(price)} placeholder="Load live market data"/></div>
                <div className="quant-field"><label>00:00 NEW YORK OPEN</label><input readOnly value={sessionOpen ? formatPrice(Number(sessionOpen)) : (liveData ? "Not in returned history" : "Populates on load")} placeholder="Calculated from the 00:00 New York candle"/></div>
              </div>
              <div className="quant-action-row"><span className="quant-help">One load refreshes the market snapshot and the New York midnight reference.</span><button className="quant-button" onClick={loadMarketData} disabled={loading}>{loading?"LOADING MARKET DATA…":"LOAD LIVE MARKET DATA ↗"}</button></div>
              {error&&<div className="quant-error" role="alert">{error}</div>}
              <div className="quant-explain" role="status">{marketNote}</div>
              {liveData&&<div className="quant-live">
                <div><small>LIVE / LAST PRICE</small><strong>{formatPrice(price)}</strong></div>
                <div><small>LAST CANDLE OPEN</small><strong>{formatPrice(latest?.open)}</strong></div>
                <div><small>LAST CANDLE HIGH / LOW</small><strong>{formatPrice(latest?.high)} / {formatPrice(latest?.low)}</strong></div>
                <div><small>HISTORICAL CANDLES</small><strong>{liveData.candles.length}</strong></div>
              </div>}
              {liveData&&<div className="quant-help" style={{marginTop:10}}>Instrument: {liveData.symbol} · Interval: {liveData.interval} · Last market update: {feedTime ? new Date(feedTime).toLocaleString() : "Not supplied"}</div>}
            </section>

            <section className="quant-card">
              <div className="quant-card-head"><h2>02 / Market reading</h2><span className="quant-sub">SOURCE-DEPENDENT RESULTS</span></div>
              <div className="quant-metric-grid">
                <article className="quant-metric"><small>Market structure</small><strong>Awaiting source calculations</strong><p>Live candles are available when the feed loads. Swing and internal structure still require the original source logic.</p></article>
                <article className="quant-metric"><small>Valuation context</small><strong>Not assessed</strong><p>Fair value and valuation bands require the original IAVM calculation and its external drivers.</p></article>
                <article className="quant-metric"><small>Session & VWAP</small><strong>Not assessed</strong><p>Session open, volume profile and VWAP must be calculated using the source's exact session and volume rules.</p></article>
                <article className="quant-metric"><small>Order-flow context</small><strong>Not assessed</strong><p>Volume and delta evidence must be populated without representing estimated candle delta as exchange-reported order flow.</p></article>
              </div>
              <div className="quant-explain"><b>How to read this:</b> a market zone is not an entry by itself. Structure, location and the required confirmation must be evaluated before an entry can be considered ready.</div>
            </section>

            <section className="quant-card">
              <div className="quant-card-head"><h2>03 / Trade plan</h2><span className="quant-sub">NO LEVELS WILL BE GUESSED</span></div>
              <div className="quant-plan">
                <div className="quant-plan-row"><span>TRADE STATUS</span><strong>WAITING FOR VERIFIED ANALYSIS</strong><p>Live market data alone does not constitute a buy or sell instruction.</p></div>
                <div className="quant-plan-row"><span>ENTRY</span><strong>Not available</strong><p>Requires a source-supported zone and the applicable confirmation condition.</p></div>
                <div className="quant-plan-row"><span>INVALIDATION</span><strong>Not available</strong><p>Must be derived from the relevant source-defined structure or setup invalidation.</p></div>
                <div className="quant-plan-row"><span>STOP LOSS</span><strong>Not available</strong><p>No stop price is invented when the selected setup has not established one.</p></div>
                <div className="quant-plan-row"><span>TAKE PROFITS</span><strong>Not available</strong><p>Targets will be displayed only where the source logic defines a defensible price level.</p></div>
              </div>
            </section>
          </div>

          <aside style={{display:"grid",gap:16}}>
            <section className="quant-card">
              <div className="quant-card-head"><h2>Analysis guide</h2><span className="quant-sub">LEARN THE REASONING</span></div>
              <p style={{color:"#9eacbc",fontSize:12,lineHeight:1.75,marginTop:0}}>The final analysis is designed to answer five practical questions:</p>
              <div className="quant-plan">
                <div className="quant-plan-row"><span>BIAS</span><strong>Which side has evidence?</strong><p>Understand directional structure and the session context.</p></div>
                <div className="quant-plan-row"><span>LOCATION</span><strong>Where is price trading?</strong><p>Read value, profile levels, fair value and relevant zones.</p></div>
                <div className="quant-plan-row"><span>TRIGGER</span><strong>What must happen first?</strong><p>Separate a zone touch from a confirmed entry condition.</p></div>
                <div className="quant-plan-row"><span>RISK</span><strong>What proves the idea wrong?</strong><p>Use the setup's own invalidation and stop logic.</p></div>
                <div className="quant-plan-row"><span>OBJECTIVE</span><strong>Where are the supported targets?</strong><p>Distinguish trade targets from statistical projections.</p></div>
              </div>
              <button className="quant-button" style={{marginTop:16,width:"100%"}} onClick={()=>setShowGuide(v=>!v)}>{showGuide?"CLOSE SOURCE NOTES":"VIEW IMPORTANT SOURCE NOTES"}</button>
              {showGuide&&<div className="quant-guide"><strong>Source integrity:</strong> the combined product must preserve each original calculation and confirmation rule. Valuation is not automatically an entry. Monte Carlo probability bands are projections, not automatic take-profit orders. Estimated candle-based delta is not exchange-reported aggressor-side volume. Conflicting evidence must remain visible rather than being forced into a single signal.</div>}
            </section>
            <section className="quant-card">
              <div className="quant-card-head"><h2>Market projection</h2><span className="quant-sub">PROBABILITY ≠ CERTAINTY</span></div>
              <div className="quant-metric" style={{minHeight:145}}><small>FORWARD DISTRIBUTION</small><strong>Awaiting simulation</strong><p>Projection bands and outcome probabilities require the original simulation logic and verified historical price series. No projection is shown until then.</p></div>
              <div className="quant-explain">A statistical projection describes a range of possible outcomes. It does not guarantee that price will reach a level.</div>
            </section>
          </aside>
        </div>
        <footer className="quant-footer">VaultTrades Quant Analyzer · Educational market analysis and decision support. It does not place orders or guarantee trading outcomes. Verify all market data and risk decisions independently.</footer>
      </div>
    </main>
  );
}
