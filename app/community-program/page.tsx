"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./event-registration.css";

const choices = {
  group: { label: "Group / Online", price: "US$249", href: "https://www.paypal.com/ncp/payment/88443REEFEDTG", detail: "Learn alongside the cohort." },
  individual: { label: "Individual / Offline", price: "US$950", href: "https://www.paypal.com/ncp/payment/L5ZP7PYYJHZRW", detail: "Personal, one-to-one attention." },
} as const;

export default function VaultTradesCommunityEvent() {
  const [firstName,setFirstName]=useState(""); const [lastName,setLastName]=useState("");
  const [email,setEmail]=useState(""); const [cellphone,setCellphone]=useState("");
  const [choice,setChoice]=useState<keyof typeof choices>("group");
  const [privacy,setPrivacy]=useState(false); const [partnerConsent,setPartnerConsent]=useState(false);
  const [partnerCode,setPartnerCode]=useState(""); const [partnerHost,setPartnerHost]=useState(false);
  const [partnerReady,setPartnerReady]=useState(false); const [honeypot,setHoneypot]=useState("");
  const [unlocked,setUnlocked]=useState(false); const [busy,setBusy]=useState(false); const [error,setError]=useState("");

  useEffect(()=>{
    const host=window.location.hostname.toLowerCase();
    const queryCode=new URLSearchParams(window.location.search).get("ref")||"";
    const main=host==="vaulttradesve.com"||host==="www.vaulttradesve.com";
    const preview=host.endsWith(".vercel.app")||host==="localhost"||host==="127.0.0.1";
    const isPartner=!main&&!preview; setPartnerHost(isPartner);
    if(queryCode)setPartnerCode(queryCode.toUpperCase());
    if(!isPartner){setPartnerReady(true);return;}
    fetch("/api/partner-site",{cache:"no-store"}).then(async r=>{
      const d=await r.json(); if(!r.ok||!d.assigned||!d.partnerCode)throw new Error(d.error||"This partner website is not assigned to an active partner.");
      setPartnerCode(String(d.partnerCode).toUpperCase());
    }).catch(e=>setError(e instanceof Error?e.message:"Partner attribution could not be verified.")).finally(()=>setPartnerReady(true));
  },[]);

  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setError("");
    if(!privacy){setError("Please accept the privacy notice to continue.");return;}
    if((partnerCode||partnerHost)&&!partnerConsent){setError("Please consent to sharing your contact details with the referring partner.");return;}
    if(partnerHost&&!partnerCode){setError("Partner attribution could not be verified. Please contact VaultTrades.");return;}
    setBusy(true);
    try{
      const selected=choices[choice];
      const r=await fetch("/api/marketing-leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
        firstName,lastName,email,cellphone,processingConsent:privacy,partnerCode,partnerShareConsent:partnerConsent,website:honeypot,
        source:"community_event_booking",campaign:"trade-like-an-institution-2026 | "+selected.label+" | "+selected.price
      })});
      const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"We could not save your details. Please try again.");
      setUnlocked(true);
    }catch(err){setError(err instanceof Error?err.message:"We could not save your details.");}finally{setBusy(false);}
  }
  const selected=choices[choice];
  return <main className="vt-event-page">
    <div className="vte-goldline"/>
    <header className="vte-header"><a href="/" className="vte-brand">VAULTTRADES <span>/ MENTORSHIP</span></a><span>DECEMBER 2026 · SAST</span></header>
    {!unlocked?<section className="vte-layout">
      <div className="vte-poster vte-teaser">
        <div className="vte-kicker">VAULTTRADES / MENTORSHIP</div>
        <h1>TRADE LIKE AN INSTITUTION<br/><span>TEACH LIKE A PIONEER</span></h1>
        <p className="vte-subtitle">Trading for Beginners: the last mentorship before 2027</p>
        <div className="vte-band"><b>DECEMBER 2026 · LIMITED EVENT REGISTRATION</b><p>Complete the registration form to unlock the full programme information, session dates and secure payment options.</p></div>
        <div className="vte-teaser-rule" aria-label="Booking steps"><div className="vte-step"><span>01</span><p>Register your details</p></div><div className="vte-step"><span>02</span><p>Review the programme</p></div><div className="vte-step"><span translate="no" className="notranslate">03</span><p>Complete payment</p></div></div>
      </div>
      <aside className="vte-form-card">
        <div className="vte-kicker">EVENT REGISTRATION · STEP 1</div><h2>Reserve your place before 2027.</h2>
        <p>Complete your details and select your preferred booking option to unlock the event schedule and secure checkout.</p>
        <form onSubmit={submit}>
          <label>First name<input value={firstName} onChange={e=>setFirstName(e.target.value)} autoComplete="given-name" maxLength={100} required/></label>
          <label>Last name<input value={lastName} onChange={e=>setLastName(e.target.value)} autoComplete="family-name" maxLength={100} required/></label>
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" maxLength={254} required/></label>
          <label>Cellphone number<input type="tel" value={cellphone} onChange={e=>setCellphone(e.target.value)} autoComplete="tel" maxLength={30} placeholder="+27 ..." required/></label>
          <label>Preferred booking option<select value={choice} onChange={e=>setChoice(e.target.value as keyof typeof choices)}><option value="group">Group / Online — US$249</option><option value="individual">Individual / Offline — US$950</option></select></label>
          <div className="vte-honeypot" aria-hidden="true"><label>Leave empty<input value={honeypot} onChange={e=>setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off"/></label></div>
          <label className="vte-consent"><input type="checkbox" checked={privacy} onChange={e=>setPrivacy(e.target.checked)} required/><span>I agree that VaultTrades may process my details to manage this event booking enquiry. I have read the <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>.</span></label>
          {(partnerCode||partnerHost)&&<label className="vte-consent"><input type="checkbox" checked={partnerConsent} onChange={e=>setPartnerConsent(e.target.checked)}/><span>I agree that my contact details may be shared with the VaultTrades partner who referred me so they can follow up on my enquiry.</span></label>}
          {error&&<p className="vte-error" role="alert">{error}</p>}
          <button disabled={busy||!partnerReady||(partnerHost&&!partnerCode)}>{busy?"SAVING YOUR DETAILS…":!partnerReady?"VERIFYING PARTNER…":"CONTINUE TO EVENT DETAILS"} <span>→</span></button>
          <small>Your details are private. Marketing updates are not required for registration.</small>
        </form>
      </aside>
    </section>:<section className="vte-unlocked">
      <div className="vte-kicker">REGISTRATION DETAILS SAVED</div><h1>You're one step closer.</h1>
      <p>Your booking enquiry has been added to VaultTrades Business Leads. Complete payment using your selected option to reserve your place.</p>
      <div className="vte-unlocked-details">
        <div className="vte-band"><b>WHO IS THIS FOR?</b><p>Strategy hoppers, gut-feel entries and blown accounts. Most retail traders have no repeatable edge, so every trade feels like a coin flip.</p></div>
        <h2>Who are you?</h2>
        <div className="vte-two"><article><b>Retail traders</b><ul><li>Chase tips, signals and headlines</li><li>Trade on emotion and hunches</li><li>Risk whatever feels right</li><li>Rarely test before going live</li></ul></article><article><b>Institutions</b><ul><li>Follow data and statistical models</li><li>Rules decide every entry and exit</li><li>Size positions with strict risk limits</li><li>Backtest and validate before capital</li></ul></article></div>
        <h2>Why learn quantitative trading?</h2>
        <div className="vte-three"><article><b>Remove emotion</b><span>Rules and data replace guesswork.</span></article><article><b>Build a real edge</b><span>Test ideas before risking capital.</span></article><article><b>Teach it onward</b><span>Bring this skill to students worldwide.</span></article></div>
        <p className="vte-poster-foot">Built for future educators of the VaultTrades online university. Join the global revolution of bringing financial markets to the people.</p>
      </div>
      <article className="vte-checkout"><span>YOUR SELECTED BOOKING</span><h2>{selected.label}</h2><strong>{selected.price}</strong><p>{selected.detail}</p><a href={selected.href} target="_blank" rel="noreferrer">PROCEED TO PAYPAL CHECKOUT →</a></article>
      <div className="vte-schedule"><h2>Available dates · December 2026</h2><p>Daily sessions: 10:00–20:00 SAST</p><div><b>Block 1</b><span>21, 22 and 23 December 2026</span></div><div><b>Block 2</b><span>28, 29 and 30 December 2026</span></div></div>
      <p className="vte-note">Your details are saved as a booking enquiry. Your place is confirmed only after payment has been completed and verified.</p>
    </section>}
    <footer className="vte-footer">VAULTTRADES VE · Trade with structure. Manage risk. Execute with discipline.</footer>
  </main>;
}
