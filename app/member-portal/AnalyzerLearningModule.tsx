"use client";

import { useEffect, useMemo, useState } from "react";

type StrategyDemo = {
  id: string;
  name: string;
  description: string;
  video: string;
  narration: string;
};

const demos: StrategyDemo[] = [
  {
    id: "nexus",
    name: "VaultTrades Nexus",
    description: "Plan 1 strategy demonstration",
    video: "https://raw.githubusercontent.com/iyandatalks/vaulttrades/main/training/Nexus/Nuxus-demonstration.mp4",
    narration: "Welcome to the VaultTrades Nexus walkthrough. This recording demonstrates the Nexus strategy inside the VaultTrades Analyzer. Follow the screen recording from beginning to end. Notice how the Analyzer is opened, how the instrument and available analysis options are selected, and how the resulting market assessment is presented. Review the displayed trade direction, entry area, stop loss and available take profit information before making any decision. A signal is an analytical output, not an instruction to place a trade. Always check current market conditions and your own risk limits."
  },
  {
    id: "nexus-plus",
    name: "VaultTrades Nexus Plus",
    description: "Plan 2 strategy demonstration",
    video: "https://raw.githubusercontent.com/iyandatalks/vaulttrades/main/training/NexusPlus/Nuxus-Plus-demonstration.mp4",
    narration: "Welcome to the VaultTrades Nexus Plus walkthrough. This recording demonstrates Nexus Plus in the same VaultTrades Analyzer workspace. Follow the on-screen process and observe the analysis output. Pay attention to the selected instrument and timeframe, the market direction, the entry area, stop loss and take profit information shown by the Analyzer. Compare the displayed result with the live chart before considering a trade. Plan 2 includes Nexus and Nexus Plus, together with access to the Trading Journal. Use the journal to document your analysis and review your decisions."
  },
  {
    id: "vortex",
    name: "VaultTrades Vortex",
    description: "Plan 3 strategy demonstration",
    video: "https://raw.githubusercontent.com/iyandatalks/vaulttrades/main/training/Vortex/vortex-demonstration.mp4",
    narration: "Welcome to the VaultTrades Vortex walkthrough. This recording demonstrates the Vortex strategy in the VaultTrades Analyzer. Follow the actual screen demonstration and review the market assessment presented for the selected instrument and timeframe. Check the trade direction, entry area, stop loss, and the take profit levels shown on screen. Review each target and the current status carefully; do not assume a target has been reached until the Analyzer confirms it. Plan 3 provides access to all available Analyzer strategies, the Trading Journal and Risk Management tools. You remain responsible for position sizing, order placement and risk."
  }
];

export default function AnalyzerLearningModule({ theoryContent = "" }: { theoryContent?: string }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [voiceMessage, setVoiceMessage] = useState("Narration uses an English voice installed on this device or browser. No external voice service is used.");

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceMessage("Device narration is not available in this browser. The written walkthrough remains available below each recording.");
      return;
    }
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
      const preferred = available.find(voice => /^en(-|_)/i.test(voice.lang) && /female|woman|samantha|zira|jenny|aria|susan|hazel|sonia|natasha|karen|moira|tessa/i.test(voice.name))
        ?? available.find(voice => /^en(-|_)/i.test(voice.lang));
      if (preferred) setSelectedVoice(current => current || preferred.name);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const englishVoices = useMemo(() => voices.filter(voice => /^en(-|_)/i.test(voice.lang)), [voices]);

  function playNarration(demo: StrategyDemo) {
    if (!("speechSynthesis" in window)) {
      setVoiceMessage("This browser does not provide device narration. Read the walkthrough text below the video.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(demo.narration);
    const voice = voices.find(item => item.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "en-GB";
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(demo.id);
    utterance.onend = () => setSpeaking(null);
    utterance.onerror = () => setSpeaking(null);
    window.speechSynthesis.speak(utterance);
    setVoiceMessage("Narration is playing through the selected voice installed on this device.");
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
          <p>Welcome. I will guide you through the three strategy demonstrations using the actual VaultTrades recordings.</p>
        </div>
      </div>

      <div className="vt-analyzer-voice">
        <label htmlFor="vt-analyzer-voice-select">Female English narration voice</label>
        <select id="vt-analyzer-voice-select" value={selectedVoice} onChange={event => setSelectedVoice(event.target.value)} disabled={!englishVoices.length}>
          {englishVoices.length ? englishVoices.map(voice => <option key={voice.name} value={voice.name}>{voice.name} · {voice.lang}</option>) : <option value="">Use device default voice</option>}
        </select>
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
          <li>Review the market assessment and all displayed trade levels before making a decision.</li>
        </ol>
      </div>

      <div className="vt-analyzer-demo-grid">
        {demos.map(demo => (
          <article className="vt-analyzer-demo" key={demo.id}>
            <div className="vt-analyzer-demo-heading">
              <div><span>{demo.description}</span><h3>{demo.name}</h3></div>
              <button type="button" className="vt-member-button" onClick={() => playNarration(demo)}>{speaking === demo.id ? "Narrating…" : "Play narration"}</button>
            </div>
            <video controls preload="metadata" playsInline src={demo.video}>
              Your browser does not support embedded video. <a href={demo.video}>Open the demonstration video</a>.
            </video>
            <details>
              <summary>Read the walkthrough narration</summary>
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
