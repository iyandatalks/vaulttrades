"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const tools = [
  ["ANALYZER", "Analyze → Confirm → Plan", "Analyze a market setup before execution.", "/analyzer", "Open Analyzer", "analyzer"],
  ["FOUNDERS MENTORSHIP", "Learn → Apply → Discuss", "Access your Founders Mentorship program and book your 1-hour one-on-one session.", "/founders-mentorship", "Open Founders Mentorship", "founders_mentorship"],
  ["COPY TRADING", "Connect → Copy → Monitor", "Connect an MT5 account to the VaultTrades copy infrastructure and monitor its connection.", "/copy", "Open Copy Trading", "copy"],
  ["AI COACH", "Ask → Understand → Improve", "Question the analysis, strategy conditions and trading decisions.", "/ai-coach", "Open AI Coach", "ai_coach"],
  ["JOURNAL", "Record → Review → Improve", "Keep your trading decisions and outcomes in one place.", "/journal", "Open Journal", "journal"],
  ["FUNDED ACCOUNT WEALTH BUILDER", "Plan → Model → Review", "Model funded-account capital, income goals, buffers and monthly return assumptions.", "/funded-account-wealth-builder", "Open Wealth Builder", "funded_account_wealth_builder"],
  ["RISK MANAGER", "Risk → Size → Protect", "Calculate position size from account risk, stop distance and available margin.", "/risk-manager", "Open Risk Manager", "risk_manager"],
] as const;

type AccessResponse = { access?: Record<string, boolean>; admin?: boolean };

export default function DashboardPage() {
  const [access, setAccess] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard/access", { cache: "no-store" })
      .then(r => r.json())
      .then((data: AccessResponse) => setAccess({ ...(data.access || {}), admin: data.admin === true }))
      .catch(() => setAccess({}))
      .finally(() => setLoaded(true));
  }, []);

  const availableTools = loaded
    ? tools.filter(tool => access[tool[5]] || (tool[5] === "copy" && access.automation))
    : [];

  return (
    <main className="vt-info-page">
      <div className="vt-info-wrap">
        <header className="vt-info-hero">
          <div className="vt-label">VAULTTRADES WORKSPACE</div>
          <h1>Your trading process, in one place.</h1>
          <p>Buy any current VaultTrades product and your shared Journal, AI Coach and Funded Account Wealth Builder tools become available for the active entitlement.</p>
        </header>

        <section className="vt-start vt-info-card" style={{ textAlign: "left", marginBottom: 24 }}>
          <div className="vt-label">WORKSPACE ACCESS</div>
          <h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>{loaded ? availableTools.length + " tools available" : "Loading your tools..."}</h2>
          <p style={{ maxWidth: 760 }}>Only products and tools included in your VaultTrades access are shown here.</p>
          <div className="vt-actions" style={{ justifyContent: "flex-start" }}>
            <Link className="vt-secondary" href="/products">View Products</Link>
          </div>
        </section>


        {loaded && access.admin && (
          <section className="vt-info-card" style={{ marginBottom: 24, borderColor: "rgba(212,166,55,.45)" }}>
            <div className="vt-label">PRIVATE · ADMIN ONLY</div>
            <h2 style={{ margin: "10px 0 8px", fontSize: 24 }}>Mentor Learning Workspace</h2>
            <p style={{ maxWidth: 760 }}>Your private curriculum, institutional research library, structured learning pathway and study-time XP tracker.</p>
            <div className="vt-actions" style={{ justifyContent: "flex-start" }}>
              <Link className="vt-primary" href="/mentor-portal">Open Mentor Portal →</Link>
            </div>
          </section>
        )}
\n        <section className="vt-info-grid">
          {availableTools.map(([title, flow, description, href, action]) => (
            <article className="vt-info-card" key={title}>
              <div className="vt-number">{flow}</div>
              <h2>{title}</h2>
              <p>{description}</p>
              <Link className="vt-text-link" style={{ display: "inline-block", marginTop: 18 }} href={href}>{action} →</Link>
            </article>
          ))}
          {loaded && availableTools.length === 0 && (
            <article className="vt-info-card">
              <h2>No workspace tools yet</h2>
              <p>Subscribe to a VaultTrades product to unlock the customer workspace.</p>
            </article>
          )}
        </section>
      </div>
    </main>
  );
}
