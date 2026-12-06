"use client";

import { useEffect, useState } from "react";

type ProvinceStat = { province: string; paid: number; remaining: number };
type FounderStats = {
  paid: number;
  remaining: number;
  provincialPaid: number;
  globalPaid: number;
  globalRemaining: number;
  provinces: ProvinceStat[];
};

const provinces = [
  "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo",
  "Mpumalanga", "Northern Cape", "North West", "Western Cape",
];

const initialStats: FounderStats = {
  paid: 0,
  remaining: 81,
  provincialPaid: 0,
  globalPaid: 0,
  globalRemaining: 9,
  provinces: provinces.map((province) => ({ province, paid: 0, remaining: 8 })),
};

export default function WomensFoundersPromo() {
  const [partnerCode, setPartnerCode] = useState("");
  const [partnerContextReady, setPartnerContextReady] = useState(false);
  const [stats, setStats] = useState<FounderStats>(initialStats);

  useEffect(() => {
    let live = true;
    const loadStats = () => {
      fetch("/api/womens-provincial-founders", { cache: "no-store" })
        .then((response) => response.ok ? response.json() : null)
        .then((data) => {
          if (live && data?.stats) setStats(data.stats as FounderStats);
        })
        .catch(() => undefined);
    };
    loadStats();
    const timer = window.setInterval(loadStats, 30000);

    const existingCode = new URLSearchParams(window.location.search).get("ref");
    if (existingCode) {
      setPartnerCode(existingCode.trim().toUpperCase());
      setPartnerContextReady(true);
    } else {
      const host = window.location.hostname.toLowerCase();
      const isPartnerHost = host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com";
      if (!isPartnerHost) {
        setPartnerContextReady(true);
      } else {
        fetch("/api/partner-site", { cache: "no-store" })
          .then((response) => response.ok ? response.json() : null)
          .then((data) => {
            if (data?.isPartnerSite && data?.assigned && data?.partnerCode) {
              setPartnerCode(String(data.partnerCode).trim().toUpperCase());
            }
            setPartnerContextReady(true);
          })
          .catch(() => setPartnerContextReady(true));
      }
    }

    return () => {
      live = false;
      window.clearInterval(timer);
    };
  }, []);

  const opportunityUrl = `https://vaulttradesve.com/womens-provincial-founders${partnerCode ? `?ref=${encodeURIComponent(partnerCode)}` : ""}`;
  const progress = Math.min(100, Math.round((stats.paid / 81) * 100));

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
            <p>A business opportunity for individuals to build together through one shared global goal—creating a connected network of Provincial and Global Founding Partners.</p>
            <p className="vt-womens-promo-description">Each founding position belongs to one individual. There are 72 Provincial Partner positions across South Africa's nine provinces and nine Global Partner positions worldwide. No group purchases or shared memberships.</p>
          </div>
        </div>

        <div className="vt-womens-promo-stats">
          <div className="vt-womens-promo-panel vt-womens-promo-total">
            <span className="vt-womens-promo-label">TOTAL FOUNDING POSITIONS</span>
            <strong>{stats.remaining} <small>remaining</small></strong>
            <div className="vt-womens-promo-bar"><i style={{ width: progress + "%" }} /></div>
            <p>{stats.paid} confirmed paid partners out of 81 · Provincial: {stats.provincialPaid}/72 · Global: {stats.globalPaid}/9</p>
            <span className="vt-womens-promo-global">Global positions available: {stats.globalRemaining} of 9 worldwide.</span>
          </div>
          <div className="vt-womens-promo-panel">
            <span className="vt-womens-promo-label">PROVINCIAL AVAILABILITY</span>
            <div className="vt-womens-promo-provinces">
              {provinces.map((province) => {
                const item = stats.provinces.find((entry) => entry.province === province);
                return (
                  <div className="vt-womens-promo-province" key={province}>
                    <strong>{province}</strong>
                    <span>{item?.remaining ?? 8} of 8 positions available</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="vt-womens-promo-bottom">
          <p>Provincial Partners are listed under their selected province. Global Partners are listed under their country. Availability reflects confirmed paid registrations and is refreshed automatically.</p>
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
        .vt-womens-promo-copy .vt-womens-promo-description{color:#929eae;font-size:12px}
        .vt-womens-promo-stats{display:grid;grid-template-columns:.85fr 1.15fr;gap:16px;margin-top:27px}
        .vt-womens-promo-panel{padding:22px;border:1px solid #393323;border-radius:7px;background:linear-gradient(145deg,#131a26,#0c111a)}
        .vt-womens-promo-total>strong{display:block;color:#d7b45a;font-size:40px;line-height:1.2;margin-top:10px}
        .vt-womens-promo-total>strong small{font-size:14px;color:#f6f4ef;font-weight:600}
        .vt-womens-promo-bar{height:8px;margin:14px 0;background:#303744;border-radius:20px;overflow:hidden}
        .vt-womens-promo-bar i{display:block;height:100%;background:#d7b45a}
        .vt-womens-promo-panel p,.vt-womens-promo-global{display:block;color:#a5afbd;font-size:11px;line-height:1.65;margin:0}
        .vt-womens-promo-global{margin-top:10px;color:#e2c77e}
        .vt-womens-promo-provinces{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px}
        .vt-womens-promo-province{padding:10px;background:#0a1019;border:1px solid #303846;border-radius:4px;min-width:0}
        .vt-womens-promo-province strong,.vt-womens-promo-province span{display:block}
        .vt-womens-promo-province strong{font-size:11px;color:#f2eee4}
        .vt-womens-promo-province span{font-size:10px;color:#9da8b7;margin-top:5px}
        .vt-womens-promo-bottom{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:18px}
        .vt-womens-promo-bottom p{max-width:690px;color:#8994a4;font-size:11px;line-height:1.7;margin:0}
        .vt-womens-promo-bottom a{display:inline-flex;justify-content:center;align-items:center;gap:12px;padding:14px 17px;border-radius:4px;background:#d7b45a;color:#090b10;text-decoration:none;font-size:10px;font-weight:900;letter-spacing:.06em;white-space:nowrap}
        @media(max-width:760px){.vt-womens-promo-intro,.vt-womens-promo-stats{grid-template-columns:1fr}.vt-womens-promo-image{max-width:360px}.vt-womens-promo-provinces{grid-template-columns:repeat(2,minmax(0,1fr))}.vt-womens-promo-bottom{align-items:stretch;flex-direction:column}.vt-womens-promo-bottom a{width:100%}}
        @media(max-width:420px){.vt-womens-promo{padding:38px 15px}.vt-womens-promo-panel{padding:17px}.vt-womens-promo-provinces{grid-template-columns:1fr 1fr}}
      `}</style>
    </section>
  );
}
