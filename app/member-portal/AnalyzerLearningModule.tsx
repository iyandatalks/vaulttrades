"use client";

import { useEffect, useMemo, useState } from "react";

type LessonStep = { title: string; explanation: string };
type StrategyDemo = {
  id: string;
  name: string;
  description: string;
  video: string;
  narration: string;
  steps: LessonStep[];
  focus: string[];
};

const femaleVoiceHint = /female|woman|samantha|victoria|zira|aria|jenny|sonia|hazel|serena|kendra|joanna|ivy|tessa|moira|fiona|kate|susan|sara|google.*female|microsoft.*(zira|aria|jenny)/i;

function chooseFemaleVoice(voices: SpeechSynthesisVoice[]) {
  const candidates = voices.filter(voice => femaleVoiceHint.test(voice.name + " " + voice.voiceURI));
  const score = (voice: SpeechSynthesisVoice) => {
    const lang = voice.lang.toLowerCase();
    return (lang === "en-za" ? 100 : lang.startsWith("en-za") ? 95 : lang === "en-gb" ? 80 : lang.startsWith("en-gb") ? 75 : lang.startsWith("en-au") ? 70 : lang.startsWith("en-us") ? 60 : lang.startsWith("en") ? 50 : 0) + (voice.localService ? 2 : 0);
  };
  return candidates.sort((a, b) => score(b) - score(a))[0] ?? null;
}

const demos: StrategyDemo[] = [
  {
    id: "nexus",
    name: "VaultTrades Nexus",
    description: "Plan 1 · Nexus strategy",
    video: "https://raw.githubusercontent.com/iyandatalks/vaulttrades/main/training/Nexus/Nuxus-demonstration.mp4",
    narration: "Welcome to your VaultTrades Nexus training. In this lesson, you will learn how to open the Analyzer, choose the market and timeframe you want to review, and read the Nexus analysis before making a trading decision. Start by confirming the instrument shown in the workspace. Check the selected timeframe, then allow the analysis to load. Read the direction and the proposed entry area together; do not interpret either one in isolation. Next, identify the stop-loss level. This is the price level that defines where the setup is invalidated and where the planned risk is limited. Review the take-profit information and compare the full trade plan with the live chart. A WAIT status means there is no confirmed active setup to act on. An ACTIVE status means the Analyzer is tracking a live setup; it does not place an order for you. If the status changes to Stop Loss Hit or Take Profit Hit, use the displayed result to understand how the setup concluded. Before placing any order, independently verify the market, calculate a suitable position size and apply your own risk limits. The Analyzer is an analysis tool, not an automatic execution service.",
    steps: [
      { title: "Open Nexus and identify the market", explanation: "Open the member Analyzer and select VaultTrades Nexus. Confirm the instrument displayed on the analysis card matches the chart you intend to trade. Never assume a previous instrument selection has carried over." },
      { title: "Check the timeframe", explanation: "Read the timeframe shown for the analysis. Make sure it matches the chart you are reviewing. If you change timeframe, wait for the Analyzer to refresh before interpreting the new result." },
      { title: "Read the trade direction and entry", explanation: "Review the Buy or Sell direction and the displayed entry area together. Compare the proposed entry with the live chart and current price. Do not treat a direction label by itself as a complete trade plan." },
      { title: "Locate the stop loss", explanation: "Identify the stop-loss price before considering an entry. It defines the planned invalidation point. If the distance to the stop is too large for your risk limit, do not force the trade; reduce exposure or stand aside." },
      { title: "Review take profit and status", explanation: "Read the available take-profit level or levels and the current status. WAIT means there is no active setup to follow. ACTIVE means the setup is being tracked. A completed status records the outcome; it is not a promise about future trades." },
      { title: "Make and record your own decision", explanation: "The Analyzer does not place orders. Verify the live chart, calculate position size from your own account risk, and place or manage any order through your broker. Keep a record of the reason for the trade and its outcome." }
    ],
    focus: ["Correct instrument and timeframe", "Buy/Sell direction and entry area", "Stop-loss location and planned risk", "Take-profit information and WAIT / ACTIVE / completed status"]
  },
  {
    id: "nexus-plus",
    name: "VaultTrades Nexus Plus",
    description: "Plan 2 · Nexus and Nexus Plus",
    video: "https://raw.githubusercontent.com/iyandatalks/vaulttrades/main/training/NexusPlus/Nuxus-Plus-demonstration.mp4",
    narration: "Welcome to the VaultTrades Nexus Plus walkthrough. This lesson follows the Nexus Plus analysis in the member Analyzer. First confirm that Nexus Plus is the selected strategy, then check the instrument and timeframe. Allow the analysis to refresh before reading the result. Review the market direction, entry area, stop-loss level and take-profit information as one complete plan. Check the current status rather than assuming that a displayed setup is still active. Compare the analysis with the live chart and make sure the price has not moved materially since the analysis was produced. Nexus Plus is an analytical tool; it does not execute trades or remove trading risk. Your Plan 2 access also includes Nexus and the Trading Journal. Use the journal after reviewing or taking a trade to document the instrument, timeframe, setup, entry decision, stop-loss, targets and outcome. Consistent records help you evaluate your process instead of relying on memory. Always determine position size from your own account balance and risk rules before placing an order with your broker.",
    steps: [
      { title: "Select Nexus Plus", explanation: "Open the Analyzer and choose VaultTrades Nexus Plus. Confirm the strategy name on screen before interpreting any output. Plan 2 also includes access to Nexus, so make sure you are reviewing the intended strategy." },
      { title: "Confirm instrument and timeframe", explanation: "Check the selected market and timeframe against the chart you are using. Allow the analysis to refresh after changing either selection. Do not compare a signal with a chart on a different timeframe." },
      { title: "Interpret the complete setup", explanation: "Read the direction, entry area, stop loss and take-profit information together. The entry is not meaningful without its invalidation point and target. Check current price to see whether the opportunity is still relevant." },
      { title: "Monitor the status", explanation: "Use the displayed status to understand whether the setup is waiting, active or has concluded. Recheck the status before acting; do not rely on an earlier screenshot or an old browser tab." },
      { title: "Use the Trading Journal", explanation: "After your analysis or trade, record the date, instrument, timeframe, strategy, reason for the decision, planned entry, stop loss, targets, position risk and outcome. Record skipped trades too, so your review includes decisions not to trade." },
      { title: "Review your process", explanation: "Use journal entries to identify whether you followed your plan, respected risk limits and acted on current information. The journal supports learning; it does not guarantee profitability or replace independent judgement." }
    ],
    focus: ["Confirm Nexus Plus is selected", "Read entry, stop loss and targets as one plan", "Check the live status before acting", "Document analysis and outcomes in the Trading Journal"]
  },
  {
    id: "vortex",
    name: "VaultTrades Vortex",
    description: "Plan 3 · Complete strategy access",
    video: "https://raw.githubusercontent.com/iyandatalks/vaulttrades/main/training/Vortex/vortex-demonstration.mp4",
    narration: "Welcome to the VaultTrades Vortex walkthrough. Vortex presents a structured market analysis with an entry area, a stop-loss level and a sequence of five take-profit targets. Begin by confirming that VaultTrades Vortex is selected, then verify the instrument and timeframe shown in the Analyzer. Read the Buy or Sell direction and entry area, and locate the stop loss before reviewing the targets. Work through TP1, TP2, TP3, TP4 and TP5 in order. The later target labels represent progressively extended objectives; TP5 is the final target. Do not assume that a target has been reached because price appears close to it. Use the Analyzer's displayed status and the live chart to verify progress. Review any per-target status information shown by the Analyzer rather than treating all targets as one result. Vortex analysis does not submit orders, manage positions or guarantee that any target will be reached. Plan 3 also provides the Trading Journal and Risk Management tools. Use those resources to document the setup, determine an appropriate exposure and review the outcome. Position sizing and execution remain your responsibility through your broker.",
    steps: [
      { title: "Select Vortex and verify the chart", explanation: "Open VaultTrades Vortex in the Analyzer. Confirm the strategy, instrument and timeframe shown on screen. The chart and Analyzer must refer to the same market and timeframe before you interpret the setup." },
      { title: "Read direction, entry and stop loss", explanation: "Identify whether the setup is Buy or Sell and note the entry area. Then locate the stop-loss level. Establish the planned risk before looking at the potential reward; do not choose a position size based only on the target distance." },
      { title: "Work through all five targets", explanation: "Review TP1, TP2, TP3, TP4 and TP5 in sequence. TP5 is the final target. Treat each displayed target as a level to monitor, not as a guaranteed outcome. Use the exact values and labels currently shown in the Analyzer." },
      { title: "Monitor progress and status", explanation: "Check the overall trade status and any individual target status provided on screen. Confirm progress against the live chart. A target is not confirmed as hit until the Analyzer reports it; do not infer completion from a near-touch." },
      { title: "Apply risk management", explanation: "Use the Risk Management resources to determine exposure that fits your account and risk tolerance. Reassess risk before placing an order. The Analyzer does not calculate away market risk or execute trades for you." },
      { title: "Journal the setup and outcome", explanation: "Record the strategy, instrument, timeframe, entry decision, stop loss, all five targets, risk taken and final outcome in the Trading Journal. Review whether the plan was followed and whether the result matched the original analysis." }
    ],
    focus: ["Verify Vortex, instrument and timeframe", "Read entry and stop loss before targets", "Track TP1 through TP5; TP5 is final", "Use Risk Management and the Trading Journal"]
  }
];

export default function AnalyzerLearningModule({ theoryContent = "" }: { theoryContent?: string }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [voiceMessage, setVoiceMessage] = useState("Uses the same female English narrator selection and settings as Partner Welcome & Orientation.");

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceMessage("Narration is not supported by this browser.");
      return;
    }
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const femaleVoice = useMemo(() => chooseFemaleVoice(voices), [voices]);

  function playNarration(demo: StrategyDemo) {
    if (!("speechSynthesis" in window)) {
      setVoiceMessage("Device read-aloud is unavailable. Use the written walkthrough below the recording.");
      return;
    }
    window.speechSynthesis.cancel();
    if (!femaleVoice) {
      setVoiceMessage("A female English voice is not installed or available in this browser. Enable a female English voice in your device's speech settings, then reload this page. No male voice will be substituted.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(demo.narration);
    utterance.voice = femaleVoice;
    utterance.lang = femaleVoice.lang;
    utterance.rate = 0.94;
    utterance.pitch = 1.04;
    utterance.onstart = () => setSpeaking(demo.id);
    utterance.onend = () => setSpeaking(null);
    utterance.onerror = () => { setSpeaking(null); setVoiceMessage("Narration could not start. Please check your browser's available speech voices."); };
    window.speechSynthesis.speak(utterance);
    setVoiceMessage("Narrating with " + femaleVoice.name + " · " + femaleVoice.lang);
  }

  function stopNarration() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(null);
  }

  return (
    <section className="vt-analyzer-learning">
      <div className="vt-analyzer-ambassador">
        <img src="/images/vaulttrades-lifestyle.jpg" alt="VaultTrades ambassador" />
        <div>
          <span className="vt-member-kicker">VAULTTRADES LEARNING & SUPPORT · 10.1</span>
          <h2>How to use the Analyzer</h2>
          <p>Follow the strategy demonstration, then use its step-by-step lesson to understand the analysis, trade levels and decisions shown in the Analyzer.</p>
        </div>
      </div>

      <div className="vt-analyzer-voice">
        <strong>VaultTrades ambassador narration</strong>
        <p>{voiceMessage}</p>
        {speaking && <button type="button" className="vt-member-outline" onClick={stopNarration}>Stop narration</button>}
      </div>

      {theoryContent.trim() && (
        <div className="vt-analyzer-theory">
          <div className="vt-member-kicker">10.1 · ANALYZER THEORY & REFERENCE</div>
          <h3>Understanding the Analyzer</h3>
          <div className="vt-analyzer-theory-content">{theoryContent}</div>
        </div>
      )}

      <div className="vt-analyzer-intro">
        <h3>Before you begin</h3>
        <ol>
          <li>Sign in to your VaultTrades member workspace and open the Analyzer.</li>
          <li>Select the instrument and timeframe you want to analyse.</li>
          <li>Choose a strategy available under your active plan.</li>
          <li>Wait for the analysis to refresh, then review the direction, entry, stop loss, targets and status.</li>
          <li>Verify the information against the live chart and apply your own risk rules before placing any order through your broker.</li>
        </ol>
      </div>

      <div className="vt-analyzer-demo-grid">
        {demos.map(demo => (
          <article className="vt-analyzer-demo" key={demo.id}>
            <div className="vt-analyzer-demo-heading">
              <div><span>{demo.description}</span><h3>{demo.name}</h3></div>
              <button type="button" className="vt-member-button" onClick={() => playNarration(demo)}>{speaking === demo.id ? "Reading…" : "Read lesson aloud"}</button>
            </div>
            <video controls preload="metadata" playsInline src={demo.video}>
              Your browser does not support embedded video. <a href={demo.video}>Open the demonstration video</a>.
            </video>
            {demo.id === "nexus" && (
              <div className="vt-analyzer-lesson vt-analyzer-nexus-html">
                <h4>Additional narrated Nexus walkthrough</h4>
                <p>Use this interactive, scene-by-scene lesson with on-screen captions and browser voice narration.</p>
                <div style={{ width: "100%", overflow: "hidden", borderRadius: 12, border: "1px solid var(--vt-border, #253350)" }}>
                  <iframe
                    title="VaultTrades Nexus Analyzer narrated walkthrough"
                    src="https://htmlpreview.github.io/?https://github.com/iyandatalks/vaulttrades/blob/main/training/Nexus/Nexus/analyzer-Nexus-video-1.html"
                    loading="lazy"
                    allow="autoplay"
                    style={{ display: "block", width: "100%", height: "720px", border: 0, background: "#0b1220" }}
                  />
                </div>
                <p><a className="vt-member-tool-link" href="https://github.com/iyandatalks/vaulttrades/blob/main/training/Nexus/Nexus/analyzer-Nexus-video-1.html" target="_blank" rel="noreferrer">Open the original Nexus narrated lesson ↗</a></p>
              </div>
            )}
            <div className="vt-analyzer-lesson">
              <h4>Step-by-step walkthrough</h4>
              <ol>
                {demo.steps.map((step, index) => (
                  <li key={step.title}>
                    <strong>{index + 1}. {step.title}</strong>
                    <p>{step.explanation}</p>
                  </li>
                ))}
              </ol>
              <h4>What to pay attention to</h4>
              <ul>{demo.focus.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
            <details>
              <summary>Read the complete presenter script</summary>
              <p>{demo.narration}</p>
            </details>
            <a className="vt-member-tool-link" href={demo.video} target="_blank" rel="noreferrer">Open original recording ↗</a>
          </article>
        ))}
      </div>

      <div className="vt-analyzer-highlight">
        <strong>Plan access</strong>
        <p>Plan 1: Nexus. Plan 2: Nexus and Nexus Plus, plus the Trading Journal. Plan 3: all available Analyzer strategies, the Trading Journal and Risk Management.</p>
      </div>
      <p className="vt-member-note">The Analyzer provides market analysis. It does not place trades or guarantee results. You are responsible for verifying the information, deciding whether to trade, placing orders through your broker and managing risk.</p>
      <a className="vt-member-button" href="/analyzer">Open VaultTrades Analyzer ↗</a>
    </section>
  );
}
