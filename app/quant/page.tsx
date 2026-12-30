"use client";

import { useMemo, useState } from "react";

type Metric = { label: string; value: string; detail: string; state?: "good" | "warn" | "neutral" };

export default function QuantAnalyzerPage() {
  const [symbol, setSymbol] = useState("XAUUSD");
  const [timeframe, setTimeframe] = useState("M15");
  const [lastPrice, setLastPrice] = useState("");
  const [sessionOpen, setSessionOpen] = useState("");
  const [marketNote, setMarketNote] = useState("Awaiting source-linked market data.");
  const [showGuide, setShowGuide] = useState(false);

  const metrics: Metric[] = useMemo(() => [
    { label: "Market structure", value: "Awaiting data", detail: "Swing and internal structure have not yet been evaluated.", state: "neutral" },
    { label: "Valuation context", value: "Not assessed", detail: "Fair value and valuation bands require the IAVM calculation.", state: "neutral" },
    { label: "Session & VWAP", value: "Not assessed", detail: "Session open, profile levels and VWAP are not yet available.", state: "neutral" },
    { label: "Order-flow context", value: "Not assessed", detail: "Volume and delta evidence must be populated from the selected chart.", state: "neutral" },
  ], []);

  function reviewInputs() {
    if (!lastPrice.trim()) {
      setMarketNote("Enter the current chart price to save the chart context. A complete analysis still requires verified source calculations.");
      return;
    }
    setMarketNote(`Chart context captured for ${symbol} on ${timeframe}: last price ${lastPrice}${sessionOpen ? `, session open ${sessionOpen}` : ""}. Source calculations are not connected yet, so no trade direction or price levels have been inferred.`);
  }

  return (
    <main className="quant-shell">
      <style jsx global>{`
        .quant-shell{min-height:100vh;background:#080c12;color:#eef2f7;padding:28px clamp(16px,3vw,42px) 64px;font-family:Arial,Helvetica,sans-serif}
        .quant-shell *{box-sizing:border-box}.quant-wrap{max-width:1440px;margin:0 auto}
        .quant-top{display:flex;justify-content:space-between;align-items:center;gap:18px;border-bottom:1px solid #222c39;padding:8px 0 24px}
        .quant-brand{display:flex;align-items:center;gap:13px}.quant-mark{width:40px;height:40px;border:1px solid #b9964c;border-radius:10px;display:grid;place-items:center;color:#e3c477;font-weight:900;font-size:19px}
        .quant-brand strong{display:block;font-size:13px;letter-spacing:.16em}.quant-brand span{display:block;color:#8d9aab;font-size:10px;letter-spacing:.12em;margin-top:5px}
        .quant-top-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.quant-chip{border:1px solid #303a48;border-radius:999px;padding:8px 12px;color:#aeb9c8;font-size:10px;letter-spacing:.1em}.quant-chip b{color:#d8bd78}
        .quant-hero{padding:35px 0 27px;display:flex;justify-content:space-between;align-items:flex-end;gap:25px}.quant-eyebrow{color:#d4b46a;font-size:10px;font-weight:800;letter-spacing:.2em}.quant-hero h1{font-size:clamp(30px,4vw,48px);letter-spacing:-.045em;margin:12px 0 9px}.quant-hero p{color:#9ca9b9;font-size:13px;line-height:1.7;max-width:730px;margin:0}.quant-state{border:1px solid #67552d;background:#1c1911;color:#e1c579;padding:11px 14px;border-radius:7px;font-size:10px;letter-spacing:.11em;white-space:nowrap}
        .quant-grid{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(300px,.85fr);gap:16px;align-items:start}
        .quant-card{background:linear-gradient(145deg,#111a26,#0c121b);border:1px solid #263242;border-radius:11px;padding:20px;min-width:0}
        .quant-card-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:17px}.quant-card-head h2{font-size:14px;letter-spacing:.04em;margin:0}.quant-sub{color:#8290a2;font-size:10px;letter-spacing:.08em}
        .quant-input-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.quant-field label{display:block;color:#8997a8;font-size:10px;margin-bottom:7px;letter-spacing:.08em}.quant-field input,.quant-field select,.quant-field textarea{width:100%;border:1px solid #344153;background:#080e16;color:#edf2f7;border-radius:6px;padding:11px 10px;font-size:13px;outline:none}.quant-field input:focus,.quant-field select:focus{border-color:#c3a45b}.quant-field textarea{min-height:76px;resize:vertical}
        .quant-button{border:0;border-radius:6px;background:#d4b46a;color:#11151b;font-size:10px;font-weight:900;letter-spacing:.1em;padding:13px 16px;cursor:pointer}.quant-button:hover{background:#e7ca84}.quant-action-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px}.quant-help{color:#8290a2;font-size:10px;line-height:1.6}
        .quant-metric-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.quant-metric{border:1px solid #273342;background:#0a111a;border-radius:8px;padding:15px;min-height:117px}.quant-metric small{display:block;color:#8492a3;font-size:9px;letter-spacing:.12em;text-transform:uppercase}.quant-metric strong{display:block;font-size:16px;margin:12px 0 7px;color:#d7c28d}.quant-metric p{color:#8997a8;font-size:11px;line-height:1.55;margin:0}
        .quant-explain{border-left:2px solid #b59651;padding:3px 0 3px 13px;color:#aab6c5;font-size:12px;line-height:1.7;margin-top:16px}.quant-explain b{color:#e6d5aa}
        .quant-plan{display:grid;gap:10px}.quant-plan-row{display:grid;grid-template-columns:94px 1fr;gap:12px;padding:13px;border:1px solid #273342;border-radius:7px;background:#0a111a}.quant-plan-row span{font-size:9px;color:#8492a3;letter-spacing:.1em}.quant-plan-row strong{font-size:12px;color:#d9c58f}.quant-plan-row p{grid-column:2;color:#8492a3;font-size:10px;line-height:1.5;margin:-5px 0 0}
        .quant-footer{color:#718094;font-size:10px;line-height:1.7;text-align:center;margin-top:24px;padding-top:18px;border-top:1px solid #222c39}
        .quant-guide{margin-top:14px;border:1px solid #293747;background:#0a111a;border-radius:8px;padding:14px;color:#9eacbc;font-size:11px;line-height:1.7}.quant-guide strong{color:#e0c77e}
        @media(max-width:950px){.quant-grid{grid-template-columns:1fr}.quant-input-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:560px){.quant-shell{padding:15px 12px 40px}.quant-hero{display:block;padding:27px 0 20px}.quant-state{display:inline-block;margin-top:16px}.quant-top{align-items:flex-start;flex-direction:column}.quant-input-grid{grid-template-columns:1fr 1fr}.quant-card{padding:15px}.quant-metric-grid{grid-template-columns:1fr}.quant-action-row{align-items:stretch;flex-direction:column}.quant-button{width:100%}}
      `}</style>
      <div className="quant-wrap">
        <header className="quant-top">
          <div className="quant-brand"><div className="quant-mark">V</div><div><strong>VAULTTRADES</strong><span>QUANT ANALYZER</span></div></div>
          <div className="quant-top-right"><span className="quant-chip">ANALYSIS WORKSPACE</span><span className="quant-chip"><b>EDUCATIONAL</b> · DECISION SUPPORT</span></div>
        </header>

        <section className="quant-hero">
          <div><div className="quant-eyebrow">MARKET INTELLIGENCE · PRICE ACTION · VALUATION</div><h1>VaultTrades Quant Analyzer</h1><p>One market view, explained clearly. Understand the structure, valuation, trading location, confirmation and risk before considering a trade. The workspace will only publish price levels when the underlying calculations support them.</p></div>
          <div className="quant-state">● SOURCE DATA CONNECTION PENDING</div>
        </section>

        <div className="quant-grid">
          <div style={{display:"grid",gap:16}}>
            <section className="quant-card">
              <div className="quant-card-head"><h2>01 / Chart context</h2><span className="quant-sub">SET THE MARKET YOU ARE REVIEWING</span></div>
              <div className="quant-input-grid">
                <div className="quant-field"><label>INSTRUMENT</label><select value={symbol} onChange={e=>setSymbol(e.target.value)}><option>XAUUSD</option><option>GOLD</option><option>EURUSD</option><option>GBPUSD</option><option>US30</option><option>NAS100</option><option>BTCUSD</option></select></div>
                <div className="quant-field"><label>TIMEFRAME</label><select value={timeframe} onChange={e=>setTimeframe(e.target.value)}>{["M1","M5","M15","M30","H1","H4","D1"].map(t=><option key={t}>{t}</option>)}</select></div>
                <div className="quant-field"><label>CURRENT PRICE</label><input value={lastPrice} onChange={e=>setLastPrice(e.target.value)} placeholder="Enter chart price" inputMode="decimal"/></div>
                <div className="quant-field"><label>00:00 NY OPEN (OPTIONAL)</label><input value={sessionOpen} onChange={e=>setSessionOpen(e.target.value)} placeholder="Enter session open" inputMode="decimal"/></div>
              </div>
              <div className="quant-action-row"><span className="quant-help">Manual context only. This does not calculate or verify the proprietary source signals.</span><button className="quant-button" onClick={reviewInputs}>SAVE CHART CONTEXT ↗</button></div>
              <div className="quant-explain" role="status">{marketNote}</div>
            </section>

            <section className="quant-card">
              <div className="quant-card-head"><h2>02 / Market reading</h2><span className="quant-sub">SOURCE-DEPENDENT RESULTS</span></div>
              <div className="quant-metric-grid">{metrics.map(m=><article className="quant-metric" key={m.label}><small>{m.label}</small><strong>{m.value}</strong><p>{m.detail}</p></article>)}</div>
              <div className="quant-explain"><b>How to read this:</b> a market zone is not an entry by itself. Structure, location and the required confirmation must be evaluated before an entry can be considered ready.</div>
            </section>

            <section className="quant-card">
              <div className="quant-card-head"><h2>03 / Trade plan</h2><span className="quant-sub">NO LEVELS WILL BE GUESSED</span></div>
              <div className="quant-plan">
                <div className="quant-plan-row"><span>TRADE STATUS</span><strong>WAITING FOR VERIFIED ANALYSIS</strong><p>No buy or sell instruction is being issued from incomplete chart context.</p></div>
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
