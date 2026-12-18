"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const chapters = [
  {
    eyebrow: "WELCOME TO VAULTTRADES",
    title: "A connected ecosystem. A business you can build.",
    body: "Welcome. I’m the VaultTrades brand ambassador. I’ll take you through what VaultTrades offers, how the digital-products business opportunity works at a high level, and where to find the right next step. I’ll keep this practical, so you can decide whether the ecosystem is relevant to your goals.",
    points: ["Trading technology and education", "Digital products and business pathways", "A structured way to explore your next step"],
  },
  {
    eyebrow: "THE ECOSYSTEM",
    title: "More than one product. One connected destination.",
    body: "VaultTrades brings together trading analysis, risk-planning tools, journaling, education, strategy resources and execution technology. Each product has a defined purpose. Some resources are available publicly, while member workspaces and advanced tools require the relevant account and subscription entitlement.",
    points: ["Analyzer and structured market analysis", "Risk Manager and Journal", "AI Coach and educational resources", "Copy Trading and other trading technology"],
  },
  {
    eyebrow: "MASTER RESELLER OPPORTUNITY",
    title: "Build and market your own digital-products business.",
    body: "The Master Reseller opportunity is a business pathway for eligible participants who want to market selected digital products through their own reseller presence. You develop your customer network, introduce people to products that may suit their needs, and build your own business activity. It takes effort, consistent marketing, customer care and an understanding of the applicable reseller terms.",
    points: ["Develop your own customer network", "Market eligible digital products", "Use the approved reseller resources and terms"],
  },
  {
    eyebrow: "MEMBERSHIP PATHWAYS",
    title: "Choose a starting point that fits your objectives.",
    body: "VaultTrades currently presents three once-off business packages: Nexus at 189 US dollars, Nexus Plus at 289 US dollars, and Vortex at 589 US dollars. Each package has a different combination of onboarding, support and business resources. Review the current plan page for the complete inclusions and terms before making a decision.",
    points: ["Nexus — $189 USD once-off", "Nexus Plus — $289 USD once-off", "Vortex — $589 USD once-off"],
  },
  {
    eyebrow: "TRADING PRODUCTS",
    title: "Tools designed to support a more structured process.",
    body: "The product ecosystem includes VaultTrades Analyzer for structured chart analysis, Risk Manager for planning exposure, Journal for reviewing decisions, and AI Coach for trading education. AI Coach is a separate authenticated and subscription-restricted feature. This public presentation can explain what it is for, but it does not open the member workspace or reveal member-only material.",
    points: ["Analyzer: market context and trade planning", "Risk Manager and Journal: process and review", "AI Coach: authenticated trading education", "Copy Trading: supported MT5 account technology"],
  },
  {
    eyebrow: "MEMBER RESOURCES",
    title: "Support for the work that happens after joining.",
    body: "Eligible members can access additional resources, including a Knowledge Base that helps them understand how to operate their business. The Knowledge Base and its instructions are for members; this public presentation will not display or reproduce its contents. VaultTrades also works with external partners as part of its broader business ecosystem.",
    points: ["Member resources are access-controlled", "External partners complement the ecosystem", "Product and partner terms should be reviewed before joining"],
  },
  {
    eyebrow: "GROWTH & RESPONSIBILITY",
    title: "Explore opportunities with clear expectations.",
    body: "VaultTrades also offers a Wealth Builder pathway connected to funded-account opportunities. It is intended to help eligible traders explore ways to develop and scale their trading activity, subject to the requirements and terms of the relevant providers. Access, eligibility and outcomes are not guaranteed. Trading and business activity involve risk, and no income or trading result is promised.",
    points: ["Understand the requirements first", "Assess suitability and risk", "Make decisions using the current written terms"],
  },
  {
    eyebrow: "YOUR NEXT STEP",
    title: "Explore the details. Then make an informed decision.",
    body: "That is the overview. You can review the products, compare the current packages, or speak with an authorised VaultTrades contact to understand the opportunity and its terms. Take your time, ask questions and choose a pathway based on your own objectives and circumstances.",
    points: ["Explore products", "Compare current plans", "Ask an authorised contact"],
  },
];

export default function PresenterPage() {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const chapter = chapters[chapterIndex];

  const narration = useMemo(
    () => [chapter.title, chapter.body, ...chapter.points].join(". "),
    [chapter],
  );

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("Speech playback is not supported by this browser. You can still read the presentation.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.rate = 0.96;
    utterance.pitch = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function changeChapter(nextIndex: number) {
    stopSpeaking();
    setChapterIndex(Math.max(0, Math.min(chapters.length - 1, nextIndex)));
  }

  async function askPresenter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || asking) return;
    setAsking(true);
    setError("");
    setAnswer("");
    try {
      const response = await fetch("/api/presenter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, chapter: chapter.title }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "The presenter could not answer just now.");
      setAnswer(payload.answer || "I could not prepare an answer. Please try again.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The presenter could not answer just now.");
    } finally {
      setAsking(false);
    }
  }

  return (
    <main className="vt-presenter">
      <style jsx global>{`
        .vt-presenter{min-height:100vh;background:#080b12;color:#f6f4ef;padding:42px 20px 76px}
        .vt-presenter *{box-sizing:border-box}
        .vt-presenter-wrap{width:min(1180px,100%);margin:0 auto}
        .vt-presenter-top{display:flex;justify-content:space-between;align-items:center;gap:18px;margin-bottom:28px}
        .vt-presenter-brand{color:#e2c16e;font-weight:950;letter-spacing:.17em;font-size:14px}
        .vt-presenter-tag{color:#8e99aa;font-size:10px;letter-spacing:.15em}
        .vt-presenter-grid{display:grid;grid-template-columns:minmax(280px,.78fr) minmax(0,1.22fr);gap:22px;align-items:stretch}
        .vt-presenter-stage{position:relative;min-height:560px;overflow:hidden;border:1px solid rgba(215,180,90,.3);border-radius:14px;background:linear-gradient(155deg,#172131,#090e17)}
        .vt-presenter-stage img{width:100%;height:100%;min-height:560px;object-fit:cover;object-position:center top;display:block}
        .vt-presenter-stage:after{content:"";position:absolute;inset:35% 0 0;background:linear-gradient(transparent,rgba(4,7,12,.86));pointer-events:none}
        .vt-presenter-caption{position:absolute;z-index:1;left:24px;right:24px;bottom:24px}
        .vt-presenter-caption small,.vt-presenter-kicker{color:#e2c16e;font-size:10px;font-weight:900;letter-spacing:.17em}
        .vt-presenter-caption h2{font-size:27px;margin:8px 0 4px}
        .vt-presenter-caption p{margin:0;color:#c0c8d4;font-size:12px}
        .vt-presenter-content{display:flex;flex-direction:column;gap:16px}
        .vt-presenter-card{padding:clamp(22px,4vw,38px);border:1px solid #2b303b;border-radius:14px;background:linear-gradient(145deg,#111a28,#0a0e16)}
        .vt-presenter-card h1{font-size:clamp(32px,4.4vw,52px);line-height:1.03;letter-spacing:-.045em;margin:14px 0}
        .vt-presenter-card>p{color:#c0c8d4;font-size:14px;line-height:1.85}
        .vt-presenter-points{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:24px}
        .vt-presenter-point{padding:14px;border:1px solid rgba(215,180,90,.16);border-radius:8px;background:#0a101a;color:#e4e8ee;font-size:12px;line-height:1.6}
        .vt-presenter-controls{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:26px}
        .vt-presenter-actions{display:flex;gap:8px;flex-wrap:wrap}
        .vt-presenter-btn{border:1px solid rgba(215,180,90,.38);border-radius:7px;background:#0b111c;color:#f4e8c9;padding:11px 15px;font-size:11px;font-weight:850;cursor:pointer}
        .vt-presenter-btn.primary{background:#d7b45a;color:#090b10;border-color:#d7b45a}
        .vt-presenter-btn:disabled{opacity:.45;cursor:not-allowed}
        .vt-presenter-progress{color:#8e99aa;font-size:10px;letter-spacing:.1em}
        .vt-presenter-ask{padding:22px;border:1px solid #2b303b;border-radius:14px;background:#0c121d}
        .vt-presenter-ask h3{font-size:17px;margin:0 0 7px}
        .vt-presenter-ask>p{color:#8f9bad;font-size:12px;line-height:1.7;margin:0 0 15px}
        .vt-presenter-form{display:flex;gap:8px}
        .vt-presenter-form input{flex:1;min-width:0;background:#070b12;border:1px solid #3a4350;border-radius:7px;padding:13px;color:#fff;outline:none}
        .vt-presenter-answer{white-space:pre-wrap;color:#e3e8ef;font-size:13px;line-height:1.8;margin-top:16px;padding:15px;border:1px solid rgba(215,180,90,.2);border-radius:8px;background:#080d15}
        .vt-presenter-error{color:#f0b7a8;font-size:12px;margin-top:12px}
        .vt-presenter-disclaimer{color:#778397;font-size:10px;line-height:1.7;margin-top:18px}
        .vt-presenter-links{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
        .vt-presenter-links a{color:#e2c16e;font-size:11px;font-weight:800;text-decoration:none}
        @media(max-width:820px){.vt-presenter-grid{grid-template-columns:1fr}.vt-presenter-stage,.vt-presenter-stage img{min-height:420px;max-height:520px}.vt-presenter-stage img{object-position:center 28%}}
        @media(max-width:520px){.vt-presenter{padding:25px 14px 55px}.vt-presenter-top{align-items:flex-start;flex-direction:column}.vt-presenter-points{grid-template-columns:1fr}.vt-presenter-form{flex-direction:column}.vt-presenter-form button{width:100%}.vt-presenter-stage,.vt-presenter-stage img{min-height:390px}}
        @media(prefers-reduced-motion:reduce){.vt-presenter *{scroll-behavior:auto!important}}
      `}</style>

      <div className="vt-presenter-wrap">
        <header className="vt-presenter-top">
          <div className="vt-presenter-brand">VAULTTRADES</div>
          <div className="vt-presenter-tag">PUBLIC PRESENTATION · INTERACTIVE PILOT</div>
        </header>

        <div className="vt-presenter-grid">
          <aside className="vt-presenter-stage" aria-label="VaultTrades brand ambassador">
            <Image
              src="/images/vaulttrades-lifestyle.jpg"
              alt="VaultTrades official brand ambassador"
              width={900}
              height={1200}
              priority
            />
            <div className="vt-presenter-caption">
              <small>YOUR VAULTTRADES HOST</small>
              <h2>Welcome to VaultTrades.</h2>
              <p>Products · Education · Business opportunity</p>
            </div>
          </aside>

          <section className="vt-presenter-content">
            <article className="vt-presenter-card">
              <div className="vt-presenter-kicker">{chapter.eyebrow}</div>
              <h1>{chapter.title}</h1>
              <p>{chapter.body}</p>
              <div className="vt-presenter-points">
                {chapter.points.map((point) => <div className="vt-presenter-point" key={point}>{point}</div>)}
              </div>
              <div className="vt-presenter-controls">
                <div className="vt-presenter-progress">SECTION {String(chapterIndex + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</div>
                <div className="vt-presenter-actions">
                  <button className="vt-presenter-btn" onClick={speaking ? stopSpeaking : speak}>{speaking ? "Stop narration" : "Play narration"}</button>
                  <button className="vt-presenter-btn" onClick={() => changeChapter(chapterIndex - 1)} disabled={chapterIndex === 0}>Previous</button>
                  <button className="vt-presenter-btn primary" onClick={() => changeChapter(chapterIndex + 1)} disabled={chapterIndex === chapters.length - 1}>Next section →</button>
                </div>
              </div>
            </article>

            <section className="vt-presenter-ask">
              <h3>Ask the presenter</h3>
              <p>Ask about VaultTrades products, the public business opportunity or which page to review next.</p>
              <form className="vt-presenter-form" onSubmit={askPresenter}>
                <input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={800} placeholder="What would you like to know?" aria-label="Question for the presenter" />
                <button className="vt-presenter-btn primary" type="submit" disabled={asking || !question.trim()}>{asking ? "Thinking…" : "Ask question"}</button>
              </form>
              {answer && <div className="vt-presenter-answer" aria-live="polite">{answer}</div>}
              {error && <div className="vt-presenter-error" role="alert">{error}</div>}
              <div className="vt-presenter-links">
                <a href="/products">Explore products ↗</a>
                <a href="/plans">Compare packages ↗</a>
                <a href="/contact-partner">Speak to VaultTrades ↗</a>
              </div>
            </section>
          </section>
        </div>

        <p className="vt-presenter-disclaimer">This is a public information presentation. Member-only workspaces, Knowledge Base instructions and private business arrangements are not available here. Package information is subject to the current published terms. Trading and business activity involve risk; no income or trading result is guaranteed.</p>
      </div>
    </main>
  );
}
