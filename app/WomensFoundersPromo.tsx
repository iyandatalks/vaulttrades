"use client";

import { useEffect, useState } from "react";

export default function WomensFoundersPromo() {
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerContextReady, setPartnerContextReady] = useState(false);

  useEffect(() => {
    const existingCode = new URLSearchParams(window.location.search).get("ref");
    if (existingCode) {
      setPartnerCode(existingCode.trim().toUpperCase());
      setPartnerContextReady(true);
      return;
    }

    const host = window.location.hostname.toLowerCase();
    const isPartnerHost = host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com";
    if (!isPartnerHost) {
      setPartnerContextReady(true);
      return;
    }

    fetch("/api/partner-site", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (data?.isPartnerSite && data?.assigned && data?.partnerCode) {
          setPartnerCode(String(data.partnerCode).trim().toUpperCase());
        }
        setPartnerContextReady(true);
      })
      .catch(() => setPartnerContextReady(true));
  }, []);

  const opportunityUrl = `https://vaulttradesve.com/womens-provincial-founders${partnerCode ? `?ref=${encodeURIComponent(partnerCode)}` : ""}`;

  return (
    <section className="vt-womens-promo">
      <div className="vt-womens-promo-inner">
        <div className="vt-womens-promo-top">
          <span className="vt-womens-promo-tag">81 INDIVIDUALS · GLOBAL OPPORTUNITY</span>
          <span className="vt-womens-promo-kicker">THE FOUNDING OPPORTUNITY</span>
        </div>
        <div className="vt-womens-promo-intro">
          <div className="vt-womens-promo-image">
            <img src="/images/womens-founders.jpg" alt="Founding partners coming together in business" />
          </div>
          <div className="vt-womens-promo-copy">
            <h2>Explore the Founding Partners opportunity.</h2>
            <p>A global business opportunity for individuals interested in becoming VaultTrades Founding Partners.</p>
          </div>
        </div>



        <div className="vt-womens-promo-bottom">
          <a href={opportunityUrl} aria-disabled={!partnerContextReady} style={{ opacity: partnerContextReady ? 1 : 0.55, pointerEvents: partnerContextReady ? "auto" : "none" }}>
            EXPLORE THE FOUNDING OPPORTUNITY <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <style>{`
        .vt-womens-promo{padding:54px 20px;background:#090d15;border-top:1px solid #29251b;border-bottom:1px solid #29251b;color:#f6f4ef}
        .vt-womens-promo-inner{width:min(1180px,100%);margin:0 auto}
        .vt-womens-promo-top{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:22px}
        .vt-womens-promo-tag{display:inline-flex;padding:9px 12px;border:1px solid rgba(215,180,90,.5);border-radius:3px;color:#e5c878;font-size:10px;font-weight:900;letter-spacing:.15em}
        .vt-womens-promo-kicker,.vt-womens-promo-label{color:#d7b45a;font-size:10px;font-weight:900;letter-spacing:.17em}
        .vt-womens-promo-intro{display:grid;grid-template-columns:minmax(190px,300px) 1fr;gap:30px;align-items:center}
        .vt-womens-promo-image{overflow:hidden;border:1px solid rgba(215,180,90,.4);border-radius:6px;background:#111722}
        .vt-womens-promo-image img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover}
        .vt-womens-promo-copy h2{color:#f6f4ef;font-size:clamp(25px,3.2vw,38px);line-height:1.1;margin:0 0 13px;letter-spacing:-.035em}
        .vt-womens-promo-copy p{color:#c0c7d1;line-height:1.75;margin:0 0 10px;font-size:14px}
        .vt-womens-promo-bottom{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:18px}
        .vt-womens-promo-bottom p{max-width:690px;color:#8994a4;font-size:11px;line-height:1.7;margin:0}
        .vt-womens-promo-bottom a{display:inline-flex;justify-content:center;align-items:center;gap:12px;padding:14px 17px;border-radius:4px;background:#d7b45a;color:#090b10;text-decoration:none;font-size:10px;font-weight:900;letter-spacing:.06em;white-space:nowrap}
        @media(max-width:760px){.vt-womens-promo-intro{grid-template-columns:1fr}.vt-womens-promo-image{max-width:360px}.vt-womens-promo-bottom{align-items:stretch;flex-direction:column}.vt-womens-promo-bottom a{width:100%}}
        @media(max-width:420px){.vt-womens-promo{padding:38px 15px}}
      `}</style>
    </section>
  );
}
