"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type Chapter = { eyebrow: string; title: string; body: string; points: string[]; script: string };
type WebsiteRequest = {
  id: string; domain_preference: string; preferred_name_1: string | null; preferred_name_2: string | null;
  preferred_name_3: string | null; custom_domain: string | null; status: string; admin_notes: string | null;
  assigned_domain: string | null; custom_domain_verification_status?: string | null; custom_domain_verification_token?: string | null; custom_domain_verified_at?: string | null; general_contact_whatsapp?: string | null; story_title?: string | null;
  story_body?: string | null; story_image_url?: string | null; submitted_at: string;
};
type Props = {
  memberName: string; memberEmail: string; referralCode: string;
  activePlan: "nexus" | "nexus_plus" | "vortex" | null;
  websiteRequests: WebsiteRequest[]; requestActionsAvailable: boolean;
};

const chapters: Chapter[] = [
  {
    eyebrow: "MODULE 1 · WELCOME",
    title: "Welcome to your VaultTrades Master Reseller journey.",
    body: "Welcome. I am your VaultTrades ambassador. This first module introduces your role as a Master Reseller and takes you through the first steps of building and operating your partner business. Work through each section in order, and ask a question whenever you need clarification.",
    points: ["Understand your role", "Prepare your partner website", "Use your official referral links", "Build your business responsibly"],
    script: "Welcome. I am your VaultTrades ambassador. This first module introduces your role as a Master Reseller and takes you through the first steps of building and operating your partner business. Work through each section in order, and ask a question whenever you need clarification."
  },
  {
    eyebrow: "YOUR ROLE",
    title: "What is expected of you as a Master Reseller?",
    body: "Your role is to introduce VaultTrades products and the partner opportunity to people who may be interested, help them understand the available options, and direct them to the official information and checkout. You are building a customer-facing business: communicate clearly, follow up professionally, and use the resources provided in your portal.",
    points: ["Learn the products and current plan inclusions", "Share your assigned partner links", "Answer questions accurately and respectfully", "Keep customer enquiries and follow-ups organised"],
    script: "Your role is to introduce VaultTrades products and the partner opportunity to people who may be interested, help them understand the available options, and direct them to the official information and checkout. You are building a customer-facing business: communicate clearly, follow up professionally, and use the resources provided in your portal."
  },
  {
    eyebrow: "YOUR WEBSITE",
    title: "Prepare your partner website.",
    body: "Your partner website is your online business presence. In the Website Setup section, submit three preferred website names in order of preference. The VaultTrades team will review availability and confirm the approved address. If you already own a custom domain, provide those details in the same request. Keep your contact and business information accurate.",
    points: ["Choose three different website names", "Check spelling before submitting", "Provide custom-domain details if you already own one", "Wait for the approved website address"],
    script: "Your partner website is your online business presence. In the Website Setup section, submit three preferred website names in order of preference. The VaultTrades team will review availability and confirm the approved address. If you already own a custom domain, provide those details in the same request. Keep your contact and business information accurate."
  },
  {
    eyebrow: "CUSTOMER CHECKOUT",
    title: "How a customer joins through your link.",
    body: "Share the official membership link that matches the plan the customer wants to review. The referral reference is attached to the checkout. Customers create or sign in to their VaultTrades account and complete the membership payment through the official VaultTrades checkout. Do not collect membership payments into a personal account or promise that a payment or account has been approved before it is confirmed.",
    points: ["Choose the correct plan link", "Customer reviews the plan and creates an account", "Customer pays through the official VaultTrades checkout", "Referral attribution is recorded with the purchase"],
    script: "Share the official membership link that matches the plan the customer wants to review. The referral reference is attached to the checkout. Customers create or sign in to their VaultTrades account and complete the membership payment through the official VaultTrades checkout. Do not collect membership payments into a personal account or promise that a payment or account has been approved before it is confirmed."
  },
  {
    eyebrow: "REFERRALS",
    title: "Use the Referral Centre for every programme.",
    body: "Your Referral Centre keeps your programme links together. Use the link that matches the offer you are sharing, and avoid copying old links from messages or documents. The referral links are also repeated at the bottom of your portal so they remain easy to find from every topic.",
    points: ["Membership referral checkout links", "Women’s Provincial Founding Partners promotion", "Community joining referral", "Referral activity and follow-up"],
    script: "Your Referral Centre keeps your programme links together. Use the link that matches the offer you are sharing, and avoid copying old links from messages or documents. The referral links are also repeated at the bottom of your portal so they remain easy to find from every topic."
  },
  {
    eyebrow: "RUN YOUR BUSINESS",
    title: "Build trust through consistent, responsible activity.",
    body: "Learn the products before promoting them. Ask people what they are looking for, share relevant information, and give them time to decide. Keep a record of enquiries and follow up when appropriate. Trading and business outcomes vary. Never guarantee profits, trading results, customer approvals or income.",
    points: ["Understand before you promote", "Be accurate about prices and inclusions", "Follow up without pressure", "Use your portal and priority contact when you need help"],
    script: "Learn the products before promoting them. Ask people what they are looking for, share relevant information, and give them time to decide. Keep a record of enquiries and follow up when appropriate. Trading and business outcomes vary. Never guarantee profits, trading results, customer approvals or income."
  }
];

const topics = [
  { id: "website", label: "Set Up Your Business", group: "PARTNER ONBOARDING" },
  { id: "payments", label: "Submit Your Payment Links · Per Plan", group: "PARTNER ONBOARDING" },
  { id: "digital", label: "Access Your Digital Product · Per Plan", group: "PARTNER ONBOARDING" },
  { id: "grow", label: "Grow Your Business", group: "PARTNER ONBOARDING" },
  { id: "onboarding", label: "Partner Welcome & Orientation", group: "LEARNING & SUPPORT" },
  { id: "referrals", label: "Referral Centre · Member-specific", group: "LEARNING & SUPPORT" },
  { id: "activity", label: "Referral Activity & Leads", group: "LEARNING & SUPPORT" },
  { id: "commission", label: "Commission Information · Including MRR", group: "LEARNING & SUPPORT" },
  { id: "support", label: "Partner Support & Resources", group: "LEARNING & SUPPORT" }
];

const femaleVoiceHint = /female|woman|samantha|victoria|zira|aria|jenny|sonia|hazel|serena|kendra|joanna|ivy|tessa|moira|fiona|kate|susan|sara|google.*female|microsoft.*(zira|aria|jenny)/i;

function chooseFemaleVoice(voices: SpeechSynthesisVoice[]) {
  const candidates = voices.filter(voice => femaleVoiceHint.test(voice.name + " " + voice.voiceURI));
  const score = (voice: SpeechSynthesisVoice) => {
    const lang = voice.lang.toLowerCase();
    return (lang === "en-za" ? 100 : lang.startsWith("en-za") ? 95 : lang === "en-gb" ? 80 : lang.startsWith("en-gb") ? 75 : lang.startsWith("en-au") ? 70 : lang.startsWith("en-us") ? 60 : lang.startsWith("en") ? 50 : 0) + (voice.localService ? 2 : 0);
  };
  return candidates.sort((a, b) => score(b) - score(a))[0] ?? null;
}

export default function PartnerPortalClient({ memberName, memberEmail, referralCode, activePlan, websiteRequests, requestActionsAvailable }: Props) {
  const [activeTopic, setActiveTopic] = useState("website");
  const [chapterIndex, setChapterIndex] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [domainPreference, setDomainPreference] = useState<"vaulttrades_subdomain" | "custom_domain">("vaulttrades_subdomain");
  const [preferredNames, setPreferredNames] = useState(["", "", ""]);
  const [customDomain, setCustomDomain] = useState("");
  const [generalWhatsApp, setGeneralWhatsApp] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyBody, setStoryBody] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [paymentLinks, setPaymentLinks] = useState<Record<string, string>>({ nexus: "", nexus_plus: "", vortex: "" });
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [domainVerification, setDomainVerification] = useState<{requestId:string;recordHost:string;recordValue:string}|null>(() => {
    const pending = websiteRequests.find(row => row.domain_preference === "custom_domain" && row.custom_domain && row.custom_domain_verification_status === "pending" && row.custom_domain_verification_token);
    return pending ? { requestId: pending.id, recordHost: "_vaulttrades-verify." + pending.custom_domain, recordValue: pending.custom_domain_verification_token! } : null;
  });
  const [domainVerifyMessage, setDomainVerifyMessage] = useState("");
  const [websiteRows, setWebsiteRows] = useState(websiteRequests);
  const [submitting, setSubmitting] = useState(false);
  const [websiteMessage, setWebsiteMessage] = useState("");
  const chapter = chapters[chapterIndex];
  const allowedPaymentProducts = activePlan === "vortex" ? ["nexus", "nexus_plus", "vortex"] : activePlan === "nexus_plus" ? ["nexus", "nexus_plus"] : activePlan === "nexus" ? ["nexus"] : [];
  const planLabel = activePlan === "vortex" ? "Plan 3 · Vortex" : activePlan === "nexus_plus" ? "Plan 2 · Nexus Plus" : activePlan === "nexus" ? "Plan 1 · Nexus" : "No active membership plan detected";
  const hasWebsiteSetup = websiteRows.some(row => ["submitted", "in_progress", "ready"].includes(row.status));
  const hasPaymentSetup = allowedPaymentProducts.length > 0 && allowedPaymentProducts.every(product => Boolean(paymentLinks[product]?.trim()));
  const canGrow = hasWebsiteSetup && hasPaymentSetup;

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setVoiceMessage("Narration is not supported by this browser. The written presentation remains available.");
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

  function stopNarration() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function playNarration() {
    if (!("speechSynthesis" in window)) {
      setVoiceMessage("Narration is not supported by this browser.");
      return;
    }
    if (!femaleVoice) {
      setVoiceMessage("A female English voice is not installed or available in this browser. Enable a female English voice in your device's speech settings, then reload this page. No male voice will be substituted.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(chapter.script + " " + chapter.points.join(". "));
    utterance.voice = femaleVoice;
    utterance.lang = femaleVoice.lang;
    utterance.rate = 0.94;
    utterance.pitch = 1.04;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => { setSpeaking(false); setVoiceMessage("Narration could not start. Please check your browser's available speech voices."); };
    setVoiceMessage("Narrating with " + femaleVoice.name + " · " + femaleVoice.lang);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function changeChapter(next: number) {
    stopNarration();
    setChapterIndex(Math.max(0, Math.min(chapters.length - 1, next)));
    setVoiceMessage("");
  }

  function answerQuestion() {
    const q = question.trim().toLowerCase();
    if (!q) return;
    const answers: [RegExp, string][] = [
      [/master reseller|my role|expected|responsibilit|what do i do/, "As a Master Reseller, you introduce eligible VaultTrades products, use your assigned referral links, explain the published product information accurately, follow up professionally and keep your business activity organised. Start with Module 1, then complete the Partner Website Setup topic."],
      [/website|domain|three names|3 names|subdomain/, "Open Partner Website Setup. Submit three website-name choices in order of preference. If you already own a domain, select the custom-domain option and provide its details. The VaultTrades team reviews the request and confirms the approved website address."],
      [/payment link|paypal|customer pay|checkout|collect money/, "Use the official membership checkout links in the Referral Centre. The customer pays through VaultTrades' official checkout. Do not collect a VaultTrades membership payment into a personal account."],
      [/referral|link|share/, "Open the Referral Centre for the correct link for each programme. The same links are repeated at the bottom of every portal topic so you can access them without searching."],
      [/commission|earn|payout/, "Commission depends on the specific referral programme and qualifying payment. Review the Commission Information topic and the current programme terms for the applicable rate and payment conditions. No commission or income is guaranteed."],
      [/lead|follow.?up|enquir|customer/, "Open Referral Activity & Leads to review enquiries attributed to your partner account and organise your follow-up. Contact people respectfully and only use the information they have agreed to share."],
      [/help|support|contact|priority/, "Your Priority Contact is shown on your VaultTrades Profile. Contact that person first if you need assistance with your partner account or website request."]
    ];
    const match = answers.find(([pattern]) => pattern.test(q));
    setAnswer(match?.[1] ?? "I can help with the first onboarding module, your website setup, official referral links, commissions and referral follow-up. Try asking about one of those topics, or move to the matching section in your Partner Portal.");
  }

  async function submitWebsiteRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setWebsiteMessage("");
    try {
      const form = new FormData();
      form.set("domainPreference", domainPreference);
      form.set("preferredName1", preferredNames[0]);
      form.set("preferredName2", preferredNames[1]);
      form.set("preferredName3", preferredNames[2]);
      form.set("customDomain", customDomain);
      form.set("generalWhatsApp", generalWhatsApp);
      form.set("storyTitle", storyTitle);
      form.set("storyBody", storyBody);
      if (profilePhoto) form.set("photo", profilePhoto);
      const response = await fetch("/api/member-portal/website-requests", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to submit your website request.");
      setWebsiteRows(current => [data.request, ...current]);
      setWebsiteMessage(data.message || "Your website preferences have been submitted.");
      setPreferredNames(["", "", ""]);
      setCustomDomain("");
      setGeneralWhatsApp("");
      setStoryTitle("");
      setStoryBody("");
      setProfilePhoto(null);
    } catch (error) {
      setWebsiteMessage(error instanceof Error ? error.message : "Unable to submit your website request.");
    } finally {
      setSubmitting(false);
    }
  }


  async function verifyCustomDomain() {
    if (!domainVerification) return;
    setDomainVerifyMessage("Checking DNS…");
    try {
      const response = await fetch("/api/member-portal/website-requests/verify-domain", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: domainVerification.requestId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Domain verification could not be completed.");
      setDomainVerifyMessage(data.message || "Domain ownership verified.");
      setWebsiteRows(rows => rows.map(row => row.id === domainVerification.requestId ? { ...row, custom_domain_verification_status: "verified", custom_domain_verified_at: new Date().toISOString() } : row));
      setDomainVerification(null);
    } catch (error) {
      setDomainVerifyMessage(error instanceof Error ? error.message : "Domain verification could not be completed.");
    }
  }

  async function savePaymentLinks(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentBusy(true); setPaymentMessage("");
    try {
      const links: Record<string, string> = {};
      for (const product of allowedPaymentProducts) if (paymentLinks[product]?.trim()) links[product] = paymentLinks[product].trim();
      const response = await fetch("/api/reseller/payment-links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ links }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to save your PayPal links.");
      setPaymentMessage("Your eligible PayPal payment links have been saved.");
    } catch (error) { setPaymentMessage(error instanceof Error ? error.message : "Unable to save your PayPal links."); }
    finally { setPaymentBusy(false); }
  }

  const code = encodeURIComponent(referralCode);
  const referralLinks = [
    { label: "VaultTrades Nexus · $120 USD", url: "https://vaulttradesve.com/membership/checkout?plan=nexus&ref=" + code, detail: "Official membership checkout" },
    { label: "VaultTrades Nexus Plus · $220 USD", url: "https://vaulttradesve.com/membership/checkout?plan=nexus_plus&ref=" + code, detail: "Official membership checkout" },
    { label: "VaultTrades Vortex · $520 USD", url: "https://vaulttradesve.com/membership/checkout?plan=vortex&ref=" + code, detail: "Official membership checkout" },
    { label: "Women’s Provincial Founding Partners", url: "https://vaulttradesve.com/womens-provincial-founders?ref=" + code, detail: "20% commission on qualifying contributions" },
    { label: "VaultTrades Community", url: "https://vaulttradesve.com/community/join?ref=" + code, detail: "$2 commission after a qualifying $10 joining payment" },
    { label: "VaultTrades product referral", url: "https://vaulttradesve.com/ref/" + code, detail: "20% on eligible product subscriptions, subject to programme terms" }
  ];

  function renderTopic() {
    switch (activeTopic) {
      case "onboarding":
        return <div className="pt-card">
          <div className="pt-ambassador-layout">
            <div className="pt-ambassador-photo">
              <Image src="/images/vaulttrades-lifestyle.jpg" alt="VaultTrades official female brand ambassador" width={900} height={1200} priority />
              <div className="pt-photo-caption"><span>YOUR VAULTTRADES AMBASSADOR</span><strong>Welcome to your partner journey.</strong></div>
            </div>
            <div className="pt-presentation">
              <span className="pt-kicker">{chapter.eyebrow}</span>
              <h1>{chapter.title}</h1>
              <p>{chapter.body}</p>
              <ul>{chapter.points.map(point => <li key={point}>{point}</li>)}</ul>
              <div className="pt-controls">
                <span>SECTION {String(chapterIndex + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
                <div>
                  <button type="button" onClick={speaking ? stopNarration : playNarration}>{speaking ? "Stop narration" : "Play narration"}</button>
                  <button type="button" onClick={() => changeChapter(chapterIndex - 1)} disabled={chapterIndex === 0}>Previous</button>
                  <button type="button" className="pt-primary" onClick={() => changeChapter(chapterIndex + 1)} disabled={chapterIndex === chapters.length - 1}>Next section →</button>
                </div>
              </div>
              {voiceMessage && <p className="pt-voice-message" role="status">{voiceMessage}</p>}
              <div className="pt-voice-note">Female English narration uses the voice installed on your device. No voice-cloning subscription is required.</div>
            </div>
          </div>
          <div className="pt-ask">
            <div><span className="pt-kicker">ASK THE AMBASSADOR</span><h2>Questions about this module?</h2><p>Ask about your role, website setup, referrals or the next step in your onboarding.</p></div>
            <form onSubmit={event => { event.preventDefault(); answerQuestion(); }}>
              <input value={question} onChange={event => setQuestion(event.target.value)} maxLength={500} placeholder="Ask a question about your partner onboarding…" aria-label="Ask the VaultTrades ambassador" />
              <button className="pt-primary" type="submit" disabled={!question.trim()}>Ask</button>
            </form>
            {answer && <div className="pt-answer" aria-live="polite">{answer}</div>}
          </div>
        </div>;
      case "website":
        return <div className="pt-card">
          <span className="pt-kicker">SET UP YOUR BUSINESS</span><h1>Partner Website Setup</h1>
          <p className="pt-lead">Submit your preferred website names so the VaultTrades team can review availability and prepare your partner website.</p>
          <form className="pt-form" onSubmit={submitWebsiteRequest}>
            <label>Website address option<select value={domainPreference} onChange={event => setDomainPreference(event.target.value as "vaulttrades_subdomain" | "custom_domain")}><option value="vaulttrades_subdomain">VaultTrades subdomain</option><option value="custom_domain">I already own a custom domain</option></select></label>
            {domainPreference === "vaulttrades_subdomain" ? preferredNames.map((value, index) => <label key={index}>Preferred website name {index + 1}<input required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9-]{1,28}[a-z0-9]" value={value} onChange={event => setPreferredNames(current => current.map((name, i) => i === index ? event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") : name))} placeholder={["firstchoice", "secondchoice", "thirdchoice"][index]} /></label>) : <label>Your custom domain<input required value={customDomain} onChange={event => setCustomDomain(event.target.value.toLowerCase().trim())} placeholder="yourname.com" /></label>}
            <label>Public WhatsApp Business number<input required type="tel" value={generalWhatsApp} onChange={event => setGeneralWhatsApp(event.target.value)} placeholder="+27 63 000 0000" /></label>
            <label>Partner story heading<input value={storyTitle} maxLength={100} onChange={event => setStoryTitle(event.target.value)} placeholder="My VaultTrades journey" /></label>
            <label className="pt-story-field">Your story<textarea required rows={5} minLength={40} maxLength={500} value={storyBody} onChange={event => setStoryBody(event.target.value)} placeholder="Tell customers about your journey and why you chose to build a VaultTrades partner business." /></label>
            <div className="pt-character-count">{storyBody.length} / 500 characters</div>
            <label className="pt-story-field">Partner profile photograph<input required type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setProfilePhoto(event.target.files?.[0] ?? null)} /><small>JPG, PNG or WebP · maximum 5 MB. The photograph is stored in VaultTrades media storage.</small></label>
            {domainPreference === "custom_domain" && <p className="pt-note pt-story-field">You retain ownership of your domain. Add the TXT record supplied after submission to prove ownership. VaultTrades then connects the verified domain to VaultTrades-managed hosting. Website editing, hosting, application and checkout remain controlled by VaultTrades.</p>}
            {!requestActionsAvailable && <p className="pt-note">Website requests are temporarily unavailable. Please contact your Priority Contact.</p>}
            <button className="pt-primary" type="submit" disabled={submitting || !requestActionsAvailable || !generalWhatsApp.trim() || !storyBody.trim() || !profilePhoto}>{submitting ? "Submitting…" : "Submit business website setup"}</button>
            {websiteMessage && <p className="pt-status" role="status">{websiteMessage}</p>}{domainVerification && <div className="pt-domain-verification"><strong>Domain ownership verification</strong><span>Record type: TXT</span><span>Host / name: {domainVerification.recordHost}</span><code>{domainVerification.recordValue}</code><button type="button" className="pt-primary" onClick={verifyCustomDomain}>Verify Domain Ownership</button></div>}{domainVerifyMessage && <p className="pt-status" role="status">{domainVerifyMessage}</p>}
          </form>
          <h2>Your submitted requests</h2>
          {websiteRows.length ? <div className="pt-requests">{websiteRows.map(row => <div key={row.id}><strong>{row.assigned_domain || row.custom_domain || [row.preferred_name_1,row.preferred_name_2,row.preferred_name_3].filter(Boolean).join(" · ")}</strong><span>{row.status.replaceAll("_"," ")}</span>{row.admin_notes && <p>{row.admin_notes}</p>}</div>)}</div> : <p className="pt-note">No website request has been submitted yet.</p>}
        </div>;
      case "payments":
        return <div className="pt-card"><span className="pt-kicker">STEP 2 · REQUIRED SETUP</span><h1>Submit Your Payment Links</h1><p className="pt-lead">Your active membership determines which PayPal payment buttons you may submit. You can refer customers to every plan, but only collect payments directly for plans at or below your own membership level.</p><div className="pt-plan-status"><strong>{planLabel}</strong><span>Allowed direct PayPal buttons: {allowedPaymentProducts.length ? allowedPaymentProducts.map(x => x.replace("_", " ").toUpperCase()).join(" · ") : "None until your membership is active"}</span></div><form className="pt-form" onSubmit={savePaymentLinks}>{([{code:"nexus",label:"VaultTrades Nexus · $120 USD"},{code:"nexus_plus",label:"VaultTrades Nexus Plus · $220 USD"},{code:"vortex",label:"VaultTrades Vortex · $520 USD"}] as const).map(item => <label key={item.code} className={allowedPaymentProducts.includes(item.code) ? "" : "pt-locked-field"}>{item.label}{allowedPaymentProducts.includes(item.code) ? <input type="url" required value={paymentLinks[item.code] || ""} onChange={event => setPaymentLinks(current => ({...current,[item.code]:event.target.value}))} placeholder="https://www.paypal.com/ncp/payment/…" /> : <input type="url" disabled value="" placeholder="Locked · upgrade your membership to unlock" />}</label>)}<button className="pt-primary" type="submit" disabled={paymentBusy || !allowedPaymentProducts.length}>{paymentBusy ? "Saving…" : "Save eligible PayPal links"}</button>{paymentMessage && <p className="pt-status" role="status">{paymentMessage}</p>}</form><p className="pt-note">For a product above your active plan, direct customers to the official VaultTrades referral checkout. VaultTrades receives and processes that payment and records the referral. You do not collect the higher-plan payment or owe VaultTrades a price difference.</p></div>;
      case "digital": {
        const digitalItems = activePlan === "vortex"
          ? [{title:"All VaultTrades Strategies",detail:"Full strategy library and Analyzer access",href:"/strategies",open:"Open Strategies"},{title:"Trading Journal",detail:"Record and review your trades",href:"/journal",open:"Open Journal"},{title:"Risk Management",detail:"Position sizing and risk planning",href:"/risk-manager",open:"Open Risk Management"}]
          : activePlan === "nexus_plus"
            ? [{title:"VaultTrades Nexus Strategy",detail:"Nexus strategy access in the Analyzer",href:"/analyzer?strategy=vaulttradesNexus",open:"Open Nexus"},{title:"VaultTrades Nexus Plus",detail:"Nexus Plus strategy access in the Analyzer",href:"/analyzer?strategy=ema20",open:"Open Nexus Plus"},{title:"Trading Journal",detail:"Record and review your trades",href:"/journal",open:"Open Journal"}]
            : [{title:"VaultTrades Nexus Strategy",detail:"Your Plan 1 strategy access",href:"/analyzer?strategy=vaulttradesNexus",open:"Open Nexus Strategy"}];
        const lockedItems = activePlan === "nexus" ? ["VaultTrades Nexus Plus","Trading Journal","All Strategies","Risk Management"] : activePlan === "nexus_plus" ? ["All Strategies","Risk Management"] : [];
        return <div className="pt-card"><span className="pt-kicker">STEP 3 · PLAN-BASED PRODUCT ACCESS</span><h1>Access Your Digital Product</h1><p className="pt-lead">Your active membership controls which Analyzer strategies and tools are available. Higher-plan items are shown as locked previews and cannot be opened from this portal.</p><div className="pt-digital-grid">{digitalItems.map(item => <article key={item.title}><strong>{item.title}</strong><span>{item.detail}</span><a className="pt-primary pt-anchor" href={item.href}>{item.open} ↗</a></article>)}{lockedItems.map(item => <article className="pt-locked-card" key={item}><strong>{item}</strong><span>Locked · included in a higher membership plan</span><span className="pt-lock-label">UPGRADE REQUIRED</span></article>)}</div></div>;
      }
      case "grow":
        if (!canGrow) return <div className="pt-card"><span className="pt-kicker">STEP 4 · LOCKED</span><h1>Complete Your Setup First</h1><p className="pt-lead">Submit your business website request and save all PayPal payment links permitted by your active membership plan before opening Grow Your Business.</p></div>;
        return <div className="pt-card"><span className="pt-kicker">STEP 4 · GROW YOUR BUSINESS</span><h1>Grow Your Business</h1><p className="pt-lead">Your setup requirements come first. Once your website and eligible PayPal links have been submitted, use these tools to introduce VaultTrades, track enquiries and build your partner business.</p><div className="pt-support-links"><button type="button" onClick={() => setActiveTopic("referrals")}>Referral Centre</button><button type="button" onClick={() => setActiveTopic("activity")}>Referral Activity & Leads</button><button type="button" onClick={() => setActiveTopic("commission")}>Commission Information</button></div></div>;
      case "referrals":
        return <div className="pt-card"><span className="pt-kicker">GROW YOUR BUSINESS</span><h1>Referral Centre</h1><p className="pt-lead">These links are generated for your partner account using your referral code. Share the relevant link with each prospective member so eligible activity can be attributed to you.</p><div className="pt-link-list">{referralLinks.map(link => <div key={link.label}><div><strong>{link.label}</strong><small>{link.detail}</small><code>{link.url}</code></div><button type="button" onClick={() => void navigator.clipboard.writeText(link.url)}>Copy link</button><a href={link.url} target="_blank" rel="noreferrer">Open ↗</a></div>)}</div></div>;
      case "activity":
        return <div className="pt-card"><span className="pt-kicker">GROW YOUR BUSINESS</span><h1>Referral Activity & Leads</h1><p className="pt-lead">Review enquiries attributed to your partner account and keep your follow-up organised.</p><a className="pt-primary pt-anchor" href="/member-portal/business-leads">Open Business Leads ↗</a></div>;
      case "commission":
        return <div className="pt-card">
          <span className="pt-kicker">LEARNING & SUPPORT · COMMISSION GUIDE</span>
          <h1>Commission Information</h1>
          <p className="pt-lead">VaultTrades has separate partner earning programmes. The Master Resell Rights (MRR) recurring commission model below is separate from one-off membership referrals and other referral programmes. Do not combine the different rates or payment bases.</p>
          <h2>Master Resell Rights · Monthly Recurring Revenue (MRR)</h2>
          <p>For eligible MRR plan sales made through your designated reseller payment link, the partner receives 100% of the recurring MRR component. The MRR amount is the recurring commission base; the EA setup component is a separate once-off VaultTrades charge.</p>
          <div className="pt-commission-grid">
            <article><strong>Nexus MRR package</strong><b>$120</b><span>Recurring MRR component · 100% partner commission. Package total $150, including $30 once-off EA setup.</span></article>
            <article><strong>Nexus Plus MRR package</strong><b>$200</b><span>Recurring MRR component · 100% partner commission. Package total $250, including $50 once-off EA setup.</span></article>
            <article><strong>Vortex MRR package</strong><b>$440</b><span>Recurring MRR component · 100% partner commission. Package total $550, including $110 once-off EA setup.</span></article>
          </div>
          <p className="pt-note">The $30 / $50 / $110 EA setup components are once-off and are not part of the partner's recurring MRR commission. The annual EA licence renewal, compulsory VPS, required core tools ($10/month), optional Analyzer subscription ($20/month), paid Signals subscription, website setup and other separately priced services are also outside this MRR commission calculation.</p>
          <h2>Other referral programmes</h2>
          <div className="pt-commission-grid">
            <article><strong>Women’s Provincial Founding Partners</strong><b>20%</b><span>Qualifying $105 individual or $950 group contributions.</span></article>
            <article><strong>VaultTrades Community</strong><b>$2</b><span>After a qualifying $10 once-off joining payment.</span></article>
            <article><strong>VaultTrades product referrals</strong><b>20%</b><span>Eligible product subscriptions, subject to the programme terms and $50 minimum payout balance.</span></article>
          </div>
          <p className="pt-note">Each programme has its own qualifying event and commission basis. A commission is recognised only after the qualifying payment has been verified and attributed to the correct partner. Payout timing and any additional programme conditions are governed by the applicable programme terms. No commission or income is guaranteed.</p>
        </div>;
      case "support":
        return <div className="pt-card"><span className="pt-kicker">SUPPORT</span><h1>Partner Support & Resources</h1><p className="pt-lead">Your Priority Contact is available on your VaultTrades Profile. Use that contact first for help with your partner account, website request or next step.</p><div className="pt-support-links"><a href="/partners">Partner directory ↗</a><a href="/products">VaultTrades products ↗</a><a href="/plans">Membership plans ↗</a><a href="/profile">My profile ↗</a></div></div>;
      default:
        return null;
    }
  }

  return <main className="pt-shell">
    <style jsx global>{`
      .pt-shell{min-height:100vh;background:#080b12;color:#f4f6fb;padding:34px 20px 50px}
      .pt-shell *{box-sizing:border-box}
      .pt-wrap{max-width:1320px;margin:0 auto}
      .pt-header{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;margin-bottom:24px}
      .pt-brand{font-size:11px;font-weight:900;letter-spacing:.19em;color:#d9b65c}
      .pt-header h1{font-size:clamp(26px,4vw,38px);margin:8px 0 4px;color:#fff;font-weight:900}
      .pt-header p{color:#9aa5b5;font-size:13px;margin:0}
      .pt-header a{color:#e8ce8c;text-decoration:none;font-size:12px;font-weight:800}
      .pt-layout{display:grid;grid-template-columns:270px minmax(0,1fr);gap:18px;align-items:start}
      .pt-nav,.pt-card,.pt-footer-links{background:linear-gradient(145deg,#121a28,#0b1019);border:1px solid rgba(215,180,90,.19);border-radius:13px}
      .pt-nav{padding:16px;position:sticky;top:16px}
      .pt-nav h2{font-size:10px;letter-spacing:.15em;color:#d9b65c;margin:12px 0 9px}
      .pt-nav button{display:block;width:100%;text-align:left;border:0;border-radius:7px;background:transparent;color:#b8c2d0;padding:11px 10px;font-size:12px;cursor:pointer}
      .pt-nav button:disabled{opacity:.42;cursor:not-allowed}.pt-nav button.active{background:#1b2636;color:#f4dfaa;box-shadow:inset 2px 0 #d9b65c}
      .pt-nav button span{display:inline-block;color:#7f8da0;font-size:10px;width:26px}
      .pt-card{padding:clamp(18px,3vw,30px);min-width:0}
      .pt-kicker{font-size:10px;letter-spacing:.15em;font-weight:900;color:#d9b65c}
      .pt-card h1{font-size:clamp(25px,3.3vw,36px);line-height:1.12;margin:10px 0 12px}
      .pt-card h2{font-size:19px;margin:24px 0 10px}
      .pt-card p,.pt-card li{color:#c0c9d6;font-size:13px;line-height:1.8}
      .pt-lead{max-width:780px;font-size:14px!important}
      .pt-ambassador-layout{display:grid;grid-template-columns:minmax(220px,.72fr) minmax(0,1.28fr);gap:24px;align-items:stretch}
      .pt-ambassador-photo{position:relative;min-height:450px;border-radius:10px;overflow:hidden;background:#111b29}
      .pt-ambassador-photo img{width:100%;height:100%;min-height:450px;object-fit:cover;object-position:center 24%}
      .pt-photo-caption{position:absolute;bottom:0;left:0;right:0;padding:50px 18px 18px;background:linear-gradient(transparent,rgba(0,0,0,.9));display:grid;gap:6px}
      .pt-photo-caption span{font-size:9px;letter-spacing:.14em;color:#e4c574;font-weight:900}
      .pt-photo-caption strong{font-size:20px}
      .pt-presentation h1{font-size:clamp(25px,3vw,35px)}
      .pt-presentation ul{padding-left:19px}
      .pt-controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:22px}
      .pt-controls>span{font-size:10px;letter-spacing:.12em;color:#8896a8}
      .pt-controls>div{display:flex;gap:7px;flex-wrap:wrap}
      .pt-controls button,.pt-primary,.pt-link-list button{display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(215,180,90,.42);border-radius:7px;padding:10px 13px;background:#111a28;color:#f4dfaa;font-size:11px;font-weight:850;text-decoration:none;cursor:pointer}
      .pt-controls button:disabled,.pt-primary:disabled{opacity:.45;cursor:not-allowed}
      .pt-controls .pt-primary,.pt-primary{background:#d9b65c;color:#11151d;border-color:#d9b65c}
      .pt-voice-message{font-size:11px!important;color:#d7c58d!important;margin:10px 0 0}
      .pt-voice-note,.pt-note{font-size:11px!important;color:#8290a3!important;line-height:1.7!important}
      .pt-ask{margin-top:22px;padding:20px;border:1px solid rgba(215,180,90,.17);border-radius:10px;background:#0a111c}
      .pt-ask h2{margin:6px 0}
      .pt-ask p{margin:0 0 12px;color:#9ba8b8}
      .pt-ask form{display:flex;gap:8px}
      .pt-ask input,.pt-form input,.pt-form select{width:100%;min-width:0;border:1px solid #394456;border-radius:7px;background:#070c14;color:#f4f6fb;padding:12px;font:inherit}
      .pt-ask input{flex:1}
      .pt-answer{white-space:pre-wrap;margin-top:14px;padding:14px;border-radius:8px;background:#101a28;color:#e0e6ef;font-size:13px;line-height:1.8}
      .pt-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:20px}
      .pt-form label{display:grid;gap:7px;color:#dbe1e9;font-size:12px}.pt-story-field,.pt-character-count{grid-column:1/-1}.pt-character-count{font-size:11px;color:#9eabba;text-align:right}.pt-plan-status{display:grid;gap:5px;padding:14px;border:1px solid rgba(215,180,90,.3);border-radius:8px;background:#101a28}.pt-plan-status strong{color:#f4dfaa}.pt-plan-status span{color:#aab6c6;font-size:11px}.pt-digital-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px}.pt-digital-grid article{display:grid;align-content:start;gap:9px;padding:16px;border:1px solid #303b4a;border-radius:8px}.pt-digital-grid article strong{font-size:14px}.pt-digital-grid article span{color:#9eabba;font-size:11px;line-height:1.6}.pt-locked-card{opacity:.55;background:#080c13}.pt-lock-label{font-size:9px!important;letter-spacing:.12em;color:#d9b65c!important;font-weight:900}.pt-locked-field{opacity:.48}.pt-locked-field input{cursor:not-allowed}
      .pt-form button,.pt-status,.pt-note{grid-column:1/-1}
      .pt-requests{display:grid;gap:9px;margin-top:14px}
      .pt-requests>div{display:grid;grid-template-columns:1fr auto;gap:8px;padding:13px;border:1px solid #303b4a;border-radius:8px}
      .pt-requests strong{font-size:13px}.pt-requests span{color:#d9b65c;font-size:10px;text-transform:uppercase}
      .pt-requests p{grid-column:1/-1;margin:0}
      .pt-link-list{display:grid;gap:10px;margin-top:18px}
      .pt-link-list>div{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:13px;border:1px solid #303b4a;border-radius:8px}
      .pt-link-list>div>div{display:grid;gap:4px;min-width:0}
      .pt-link-list strong{font-size:12px}.pt-link-list small{color:#94a1b3;font-size:11px}.pt-link-list code{overflow-wrap:anywhere;color:#d4bd83;font-size:10px}
      .pt-link-list a{font-size:11px;color:#e5cb88;text-decoration:none;font-weight:800}
      .pt-anchor{margin-top:12px}
      .pt-commission-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:18px}
      .pt-commission-grid article{padding:16px;border:1px solid #303b4a;border-radius:8px;display:grid;gap:8px}
      .pt-commission-grid strong{font-size:12px}.pt-commission-grid b{font-size:25px;color:#e2c16e}.pt-commission-grid span{font-size:11px;color:#9eabba;line-height:1.6}
      .pt-support-links{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
      .pt-support-links a{color:#e2c16e;text-decoration:none;font-size:12px;font-weight:800}
      .pt-footer-links{margin-top:18px;padding:20px}
      .pt-footer-links h2{font-size:15px;margin:0 0 12px}
      .pt-footer-links>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .pt-footer-links a{padding:10px;border:1px solid #303b4a;border-radius:7px;color:#e4cf98;text-decoration:none;font-size:11px;overflow-wrap:anywhere}
      .pt-footer-links a small{display:block;color:#8996a7;margin-top:4px}
      @media(max-width:900px){.pt-layout{grid-template-columns:1fr}.pt-nav{position:static}.pt-ambassador-layout{grid-template-columns:1fr 1.2fr}.pt-ambassador-photo,.pt-ambassador-photo img{min-height:380px}}
      @media(max-width:650px){.pt-shell{padding:24px 12px 36px}.pt-header{align-items:flex-start;flex-direction:column}.pt-ambassador-layout{grid-template-columns:1fr}.pt-ambassador-photo,.pt-ambassador-photo img{min-height:390px;max-height:480px}.pt-form,.pt-footer-links>div{grid-template-columns:1fr}.pt-link-list>div{grid-template-columns:1fr 1fr}.pt-link-list>div>div{grid-column:1/-1}.pt-commission-grid{grid-template-columns:1fr}.pt-digital-grid{grid-template-columns:1fr}.pt-ask form{flex-direction:column}}
    `}</style>
    <div className="pt-wrap">
      <header className="pt-header"><div><div className="pt-brand">VAULTTRADES · PARTNER PORTAL</div><h1>Welcome, {memberName || "Partner"}.</h1><p>{memberEmail} · Your partner learning and business workspace</p></div><a href="/profile">Back to My Profile →</a></header>
      <div className="pt-layout">
        <nav className="pt-nav" aria-label="Partner portal topics">{topics.map((topic, index) => <div key={topic.id}>{(index === 0 || topics[index - 1].group !== topic.group) && <h2>{topic.group}</h2>}<button type="button" className={activeTopic === topic.id ? "active" : ""} disabled={topic.id === "grow" && !canGrow} onClick={() => { if (topic.id === "grow" && !canGrow) return; setActiveTopic(topic.id); }}><span>{String(index + 1).padStart(2, "0")}</span>{topic.label}{topic.id === "grow" && !canGrow ? " · LOCKED" : ""}</button></div>)}</nav>
        <section>{renderTopic()}</section>
      </div>
      <footer className="pt-footer-links"><h2>Your partner referral links</h2><div>{referralLinks.map(link => <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}<small>{link.detail}</small></a>)}</div></footer>
    </div>
  </main>;
}
