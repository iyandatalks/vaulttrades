"use client";

import Image from "next/image";
import FiveStepBusinessBlueprint from "./FiveStepBusinessBlueprint";
import RevenueTrackerCentre from "./RevenueTrackerCentre";
import WealthBuilding90DayModule from "./WealthBuilding90DayModule";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type WebsiteRequest = {
  id: string; domain_preference: string; preferred_name_1: string | null; preferred_name_2: string | null;
  preferred_name_3: string | null; custom_domain: string | null; status: string; admin_notes: string | null;
  assigned_domain: string | null; custom_domain_verification_status?: string | null; custom_domain_verification_token?: string | null; custom_domain_verified_at?: string | null; general_contact_whatsapp?: string | null; story_title?: string | null;
  story_body?: string | null; story_image_url?: string | null; submitted_at: string;
};
type Props = {
  memberName: string; memberEmail: string; referralCode: string; isAdmin: boolean;
  activePlan: "nexus" | "nexus_plus" | "vortex" | null;
  websiteRequests: WebsiteRequest[]; requestActionsAvailable: boolean;
};

const welcomeScript = "Welcome to VaultTrades. We are pleased to welcome you as a partner. Start here with Partner Welcome and Orientation. Partner Onboarding guides you through setting up your business, submitting the payment links allowed by your plan, joining the VaultTrades Community, growing your business and accessing your plan-based digital products. Learning and Support contains your personal referral centre, referral activity and leads, commission information, Master Reseller Rights and practical support guides. Work through the onboarding steps in order, and use the support guides whenever you need assistance.";


type PartnerTopic = { id: string; sectionId: string; number: string; label: string; group: string; subtopic: boolean; parentSectionId?: string; isHeading?: boolean; content?: string; isCustom?: boolean; isPublished?: boolean; accessPlans?: string[] };
type PartnerKnowledgeResource = { id: string; section_id: string; title: string; description: string | null; resource_kind: string; resource_url: string; plan_codes: string[]; created_at: string };
const defaultTopics: PartnerTopic[] = [
  { id: "onboarding", sectionId: "partner-welcome", number: "", label: "Partner Welcome & Orientation", group: "WELCOME", subtopic: false },
  { id: "website", sectionId: "setup-business", number: "01", label: "Set Up Your Business", group: "PARTNER ONBOARDING", subtopic: false },
  { id: "payments", sectionId: "payment-links", number: "02", label: "Submit Your Payment Links", group: "PARTNER ONBOARDING", subtopic: false },
  { id: "community", sectionId: "community-access", number: "03", label: "Community Access", group: "PARTNER ONBOARDING", subtopic: false },
  { id: "grow", sectionId: "grow-business", number: "04", label: "Grow Your Business", group: "PARTNER ONBOARDING", subtopic: false },
  { id: "digital", sectionId: "digital-products", number: "05", label: "Access Your Digital Product", group: "PARTNER ONBOARDING", subtopic: false },
  { id: "referrals", sectionId: "referral-centre", number: "06", label: "Referral Centre", group: "LEARNING & SUPPORT", subtopic: false },
  { id: "activity", sectionId: "referral-activity", number: "07", label: "Referral Activity & Leads", group: "LEARNING & SUPPORT", subtopic: false },
  { id: "rights", sectionId: "master-reseller-rights", number: "08", label: "Master Reseller Rights", group: "LEARNING & SUPPORT", subtopic: false },
  { id: "commission", sectionId: "commission-info", number: "09", label: "Commission Information", group: "LEARNING & SUPPORT", subtopic: false },
  { id: "support", sectionId: "partner-support", number: "", label: "Partner Support & Resources", group: "LEARNING & SUPPORT", subtopic: false, isHeading: true },
  { id: "support-analyzer", sectionId: "analyzer-guide", number: "10", label: "How to use the Analyzer", group: "LEARNING & SUPPORT", subtopic: true, parentSectionId: "partner-support" },
  { id: "support-broker", sectionId: "broker-account", number: "11", label: "How to open a broker account", group: "LEARNING & SUPPORT", subtopic: true, parentSectionId: "partner-support" },
  { id: "support-tradingview", sectionId: "tradingview-guide", number: "12", label: "How to use TradingView", group: "LEARNING & SUPPORT", subtopic: true, parentSectionId: "partner-support" },
  { id: "support-metatrader", sectionId: "metatrader-guide", number: "13", label: "Download and use MetaTrader", group: "LEARNING & SUPPORT", subtopic: true, parentSectionId: "partner-support" },
  { id: "marketing-material-invitations", sectionId: "marketing-material-invitations", number: "14", label: "Webinars and promotional flyers", group: "MARKETING & ADVERTISING", subtopic: false },
  { id: "plans-and-packages", sectionId: "plans-and-packages", number: "15", label: "Plans and Packages", group: "MARKETING & ADVERTISING", subtopic: false },
  { id: "five-steps", sectionId: "five-step-business-guide", number: "16", label: "Five Steps to Building Your Digital Business", group: "MARKETING & ADVERTISING", subtopic: false },
  { id: "revenue-tracker", sectionId: "revenue-tracker", number: "17", label: "Revenue Tracking & Projections", group: "MARKETING & ADVERTISING", subtopic: false },
  { id: "wealth-building-90-days", sectionId: "wealth-building-90-days", number: "19", label: "Wealth Building & Capital Leverage · 90 Days", group: "ADDITIONAL LEARNING", subtopic: false, accessPlans: ["vortex"] }
];
const partnerRenderIds: Record<string, string> = Object.fromEntries(defaultTopics.map(topic => [topic.sectionId, topic.id]));
const partnerSequence: Record<string, string> = Object.fromEntries(defaultTopics.map(topic => [topic.sectionId, topic.number]));

const femaleVoiceHint = /female|woman|samantha|victoria|zira|aria|jenny|sonia|hazel|serena|kendra|joanna|ivy|tessa|moira|fiona|kate|susan|sara|google.*female|microsoft.*(zira|aria|jenny)/i;

function chooseFemaleVoice(voices: SpeechSynthesisVoice[]) {
  const candidates = voices.filter(voice => femaleVoiceHint.test(voice.name + " " + voice.voiceURI));
  const score = (voice: SpeechSynthesisVoice) => {
    const lang = voice.lang.toLowerCase();
    return (lang === "en-za" ? 100 : lang.startsWith("en-za") ? 95 : lang === "en-gb" ? 80 : lang.startsWith("en-gb") ? 75 : lang.startsWith("en-au") ? 70 : lang.startsWith("en-us") ? 60 : lang.startsWith("en") ? 50 : 0) + (voice.localService ? 2 : 0);
  };
  return candidates.sort((a, b) => score(b) - score(a))[0] ?? null;
}

export default function AdminPartnerPortalClient({ memberName, memberEmail, referralCode, activePlan, websiteRequests, requestActionsAvailable, isAdmin }: Props) {
  const [activeTopic, setActiveTopic] = useState("onboarding");
  const [adminPanel, setAdminPanel] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicGroup, setNewTopicGroup] = useState("LEARNING & SUPPORT");
  const [newTopicParent, setNewTopicParent] = useState("");
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceDescription, setResourceDescription] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [resourceKind, setResourceKind] = useState("External link");
  const [resourceEditId, setResourceEditId] = useState("");
  const [topics, setTopics] = useState<PartnerTopic[]>(defaultTopics);
  const [knowledgeResources, setKnowledgeResources] = useState<PartnerKnowledgeResource[]>([]);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [domainPreference, setDomainPreference] = useState<"vaulttrades_subdomain" | "custom_domain">("vaulttrades_subdomain");
  const [preferredNames, setPreferredNames] = useState(["", "", ""]);
  const [customDomain, setCustomDomain] = useState("");
  const [generalWhatsApp, setGeneralWhatsApp] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyBody, setStoryBody] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [supportResources, setSupportResources] = useState<Array<{id:string;title:string;description:string|null;resource_kind:string;resource_url:string;is_published:boolean}>>([]);
  const [supportIsAdmin, setSupportIsAdmin] = useState(false);
  const [supportTitle, setSupportTitle] = useState("");
  const [supportDescription, setSupportDescription] = useState("");
  const [supportUrl, setSupportUrl] = useState("");
  const [supportKind, setSupportKind] = useState("External link");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSaving, setSupportSaving] = useState(false);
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
  const allowedPaymentProducts = activePlan === "vortex" ? ["nexus", "nexus_plus", "vortex"] : activePlan === "nexus_plus" ? ["nexus", "nexus_plus"] : activePlan === "nexus" ? ["nexus"] : [];
  const planLabel = activePlan === "vortex" ? "Plan 3 · Vortex" : activePlan === "nexus_plus" ? "Plan 2 · Nexus Plus" : activePlan === "nexus" ? "Plan 1 · Nexus" : "No active membership plan detected";

  useEffect(() => {
    let cancelled = false;
    fetch("/api/member-portal/content", { cache: "no-store" })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Partner Knowledge Base unavailable")))
      .then(data => {
        if (cancelled || !Array.isArray(data.sections)) return;
        const published = data.sections.filter((section: any) => section.id !== "admin" && (isAdmin || section.isPublished !== false));
        const mapped: PartnerTopic[] = published.map((section: any) => ({
          id: partnerRenderIds[section.id] ?? section.id,
          sectionId: section.id,
          number: String(section.sequenceNumber ?? partnerSequence[section.id] ?? String(section.sortOrder ?? 0).padStart(2, "0")),
          label: String(section.label ?? "Untitled topic").replace(/\s*·\s*PER PLAN$/i, ""),
          group: String(section.group ?? "LEARNING & SUPPORT"),
          subtopic: Boolean(section.parentSectionId),
          isHeading: section.isHeading === true,
          parentSectionId: typeof section.parentSectionId === "string" ? section.parentSectionId : undefined,
          content: typeof section.content === "string" ? section.content : "",
          isCustom: section.isCustom === true,
          isPublished: section.isPublished !== false,
          accessPlans: Array.isArray(section.accessPlans) ? section.accessPlans : section.id === "wealth-building-90-days" ? ["vortex"] : [],
        }));
        setTopics(mapped);
        setKnowledgeResources(Array.isArray(data.resources) ? data.resources : []);
        setActiveTopic(current => mapped.some(topic => topic.id === current) ? current : (mapped[0]?.id ?? current));
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [isAdmin]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/partner-support-resources", { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!cancelled && data) {
          setSupportResources(data.resources || []);
          setSupportIsAdmin(Boolean(data.isAdmin));
        }
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/reseller/payment-links")
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!cancelled && data?.links) setPaymentLinks(current => ({ ...current, ...data.links }));
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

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
    const utterance = new SpeechSynthesisUtterance(welcomeScript);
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

  async function savePartnerSupportResource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSupportSaving(true);
    setSupportMessage("");
    try {
      const response = await fetch("/api/partner-support-resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: supportTitle, description: supportDescription, resourceUrl: supportUrl, resourceKind: supportKind })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to save this resource.");
      setSupportResources(current => [...current, data.resource]);
      setSupportTitle("");
      setSupportDescription("");
      setSupportUrl("");
      setSupportMessage("Resource added.");
    } catch (error) {
      setSupportMessage(error instanceof Error ? error.message : "Unable to save this resource.");
    } finally {
      setSupportSaving(false);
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
  const communityUrl = "https://vaulttradesve.com/community/join?ref=" + code;
  const referralLinks = [
    { label: "Women’s Provincial Founding Partners", url: "https://vaulttradesve.com/womens-provincial-founders?ref=" + code, detail: "20% commission on qualifying contributions" },
    { label: "VaultTrades Community", url: communityUrl, detail: "Personal community referral link" },
    { label: "VaultTrades product referral", url: "https://vaulttradesve.com/ref/" + code, detail: "Standard referral link for eligible product subscriptions, subject to programme terms" }
  ];


  async function saveAdminTopics() {
    if (!isAdmin) return;
    setAdminBusy(true); setAdminMessage("");
    try {
      const sections = topics.map((topic, index) => ({ id: topic.sectionId, label: topic.label, group: topic.group, sortOrder: index, sequenceNumber: topic.number, parentSectionId: topic.parentSectionId || null, isHeading: topic.isHeading === true, isPublished: topic.isPublished !== false, accessPlans: topic.accessPlans || [], content: topic.content || "", isCustom: topic.isCustom === true }));
      const response = await fetch("/api/member-portal/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "knowledge_sections_save", sections }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Unable to save topics.");
      setAdminMessage("Knowledge Base topics saved and published.");
    } catch (error) { setAdminMessage(error instanceof Error ? error.message : "Unable to save topics."); }
    finally { setAdminBusy(false); }
  }
  function addAdminTopic() {
    const label = newTopicTitle.trim(); if (!isAdmin || label.length < 2) return;
    const base = label.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "new-topic";
    let sectionId = base, suffix = 2; while (topics.some(topic => topic.sectionId === sectionId)) sectionId = base + "-" + suffix++;
    const parent = topics.find(topic => topic.sectionId === newTopicParent);
    setTopics(current => [...current, { id: sectionId, sectionId, number: parent ? `${parent.number || "10"}.1` : String(current.length + 1).padStart(2, "0"), label, group: parent?.group || newTopicGroup, subtopic: Boolean(parent), parentSectionId: parent?.sectionId, content: "", isCustom: true }]);
    setNewTopicTitle(""); setNewTopicParent(""); setAdminMessage("Topic added. Save topics to publish the change.");
  }
  async function addAdminResource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!isAdmin) return;
    const sectionId = topics.find(topic => topic.id === activeTopic)?.sectionId; if (!sectionId) return;
    setAdminBusy(true); setAdminMessage("");
    try {
      const response = await fetch("/api/member-portal/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resource_upsert", id: resourceEditId || undefined, sectionId, title: resourceTitle, description: resourceDescription, resourceKind, resourceUrl, planCodes: [] }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || "Unable to add resource.");
      setKnowledgeResources(current => resourceEditId ? current.map(item => item.id === resourceEditId ? data.resource : item) : [...current, data.resource]); setResourceEditId(""); setResourceTitle(""); setResourceDescription(""); setResourceUrl(""); setAdminMessage("Resource saved and published under this topic.");
    } catch (error) { setAdminMessage(error instanceof Error ? error.message : "Unable to add resource."); }
    finally { setAdminBusy(false); }
  }
  async function deleteAdminResource(id: string) {
    if (!isAdmin || !window.confirm("Remove this published resource?")) return;
    setAdminBusy(true); setAdminMessage("");
    try {
      const response = await fetch("/api/member-portal/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "resource_delete", id }) });
      const data = await response.json().catch(() => ({})); if (!response.ok) throw new Error(data.error || "Unable to remove resource.");
      setKnowledgeResources(current => current.filter(item => item.id !== id)); setAdminMessage("Resource removed.");
    } catch (error) { setAdminMessage(error instanceof Error ? error.message : "Unable to remove resource."); }
    finally { setAdminBusy(false); }
  }

  function renderTopic() {
    const selectedTopic = topics.find(item => item.id === activeTopic);
    // Administrators use this component too; resolve the shared wealth lesson here
    // so it does not fall through to the generic "material will be published" placeholder.
    if (selectedTopic?.sectionId === "wealth-building-90-days" || activeTopic === "wealth-building-90-days") {
      return <WealthBuilding90DayModule plan={activePlan} />;
    }
    switch (activeTopic) {
      case "five-steps":
        return <FiveStepBusinessBlueprint />;
      case "revenue-tracker":
        return <RevenueTrackerCentre mode={isAdmin ? "admin" : "partner"} />;
      case "onboarding":
        return <div className="pt-card">
          <div className="pt-ambassador-layout">
            <div className="pt-ambassador-photo">
              <Image src="/images/vaulttrades-lifestyle.jpg" alt="VaultTrades official female brand ambassador" width={900} height={1200} priority />
              <div className="pt-photo-caption"><span>YOUR VAULTTRADES AMBASSADOR</span><strong>Welcome to your partner journey.</strong></div>
            </div>
            <div className="pt-presentation">
              <span className="pt-kicker">PARTNER WELCOME & ORIENTATION</span>
              <h1>Welcome to VaultTrades.</h1>
              <p>We are pleased to welcome you as a VaultTrades partner. This portal is your workspace for setting up your business, accessing the products included in your membership, sharing your personal referral links and tracking your partner activity.</p>
              <p>Your portal is organised into two areas. <strong>Partner Onboarding</strong> contains five steps: set up your business, submit plan-eligible payment links, access the community, grow your business and open your plan-based digital products. <strong>Learning & Support</strong> contains your referral centre, leads, commission information, Master Reseller Rights and practical support guides.</p>
              <p>Begin with <strong>Set Up Your Business</strong> and complete all five onboarding steps in order. Your available payment links and digital products are determined by your active membership plan.</p>
              <div className="pt-controls"><div><button type="button" onClick={speaking ? stopNarration : playNarration}>{speaking ? "Stop welcome" : "Listen to welcome"}</button></div></div>
              {voiceMessage && <p className="pt-voice-message" role="status">{voiceMessage}</p>}
              <div className="pt-voice-note">Female English narration uses the voice installed on your device. No voice-cloning subscription is required.</div>
            </div>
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
      case "community":
        return <div className="pt-card"><span className="pt-kicker">STEP 3 · COMMUNITY ACCESS</span><h1>Join the VaultTrades Community</h1><p className="pt-lead">Share your personal community link with people who want to join. A once-off $10 USD joining payment gives the customer eligibility for Community membership. PayPal verifies the payment, and Community access is granted once that payment is verified.</p><ul><li>Community Feed</li><li>Read-only Member Discussions</li><li>Community Leaderboard</li></ul><a className="pt-primary pt-anchor" href={communityUrl} target="_blank" rel="noreferrer">Open Your Community Link ↗</a></div>;
      case "digital": {
        const digitalItems = activePlan ? [
          {title:"VaultTrades Analyzer",detail:activePlan === "nexus" ? "Plan 1 · Nexus strategy only" : activePlan === "nexus_plus" ? "Plan 2 · Nexus and Nexus Plus strategies" : "Plan 3 · All available Analyzer strategies",href:"/analyzer?strategy=vaulttradesNexus",open:"Open Analyzer"},
          ...(activePlan === "nexus_plus" || activePlan === "vortex" ? [{title:"Trading Journal",detail:"Included with Plan 2 and Plan 3",href:"/journal",open:"Open Journal"}] : []),
          ...(activePlan === "vortex" ? [{title:"Risk Management · Calculate Lot Size",detail:"Calculate position size from account risk and stop-loss distance",href:"/risk-manager",open:"Calculate Lot Size"}] : [])
        ] : [];
        const lockedItems = activePlan === "nexus"
          ? ["Nexus Plus strategy · Analyzer","Vortex strategy · Analyzer","Trading Journal · Plan 2+","Risk Management · Plan 3"]
          : activePlan === "nexus_plus"
            ? ["Vortex strategy · Analyzer","Risk Management · Plan 3"]
            : activePlan === "vortex" ? [] : ["VaultTrades Analyzer · Active membership required","Trading Journal · Plan 2+","Risk Management · Plan 3"];
        return <div className="pt-card"><span className="pt-kicker">STEP 5 · PLAN-BASED PRODUCT ACCESS</span><h1>Access Your Digital Product</h1><p className="pt-lead">VaultTrades has one Analyzer. Your active membership determines which strategies appear and can be selected inside it. Journal access starts with Plan 2; Calculate Lot Size (Risk Management) starts with Plan 3. Unavailable tools remain visible but disabled.</p>{!activePlan && <p className="pt-note">No active membership plan is currently detected for this account. Digital product access remains locked until your membership is confirmed.</p>}<div className="pt-digital-grid">{digitalItems.map(item => <article key={item.title}><strong>{item.title}</strong><span>{item.detail}</span><a className="pt-primary pt-anchor" href={item.href}>{item.open} ↗</a></article>)}{lockedItems.map(item => <article className="pt-locked-card" key={item}><strong>{item}</strong><span>Not included in your active membership plan</span><span className="pt-lock-label">PLAN ACCESS LOCKED</span></article>)}</div></div>;
      }
      case "grow":
        return <div className="pt-card"><span className="pt-kicker">STEP 4 · GROW YOUR BUSINESS</span><h1>Grow Your Business</h1><p className="pt-lead">This area is available to every VaultTrades partner. You can access your referral links, referral activity and lead tools, and commission information regardless of your website setup status or which plan-specific payment links you have submitted.</p><div className="pt-support-links"><button type="button" onClick={() => setActiveTopic("referrals")}>Referral Centre</button><button type="button" onClick={() => setActiveTopic("activity")}>Referral Activity & Leads</button><button type="button" onClick={() => setActiveTopic("commission")}>Commission Information</button></div></div>;
      case "referrals":
        return <div className="pt-card"><span className="pt-kicker">GROW YOUR BUSINESS</span><h1>Referral Centre</h1><p className="pt-lead">These links are generated for your partner account using your referral code. Share the relevant link with each prospective member so eligible activity can be attributed to you.</p><div className="pt-link-list">{referralLinks.map(link => <div key={link.label}><div><strong>{link.label}</strong><small>{link.detail}</small><code>{link.url}</code></div><button type="button" onClick={() => void navigator.clipboard.writeText(link.url)}>Copy link</button><a href={link.url} target="_blank" rel="noreferrer">Open ↗</a></div>)}</div></div>;
      case "activity":
        return <div className="pt-card"><span className="pt-kicker">GROW YOUR BUSINESS</span><h1>Referral Activity & Leads</h1><p className="pt-lead">Review enquiries attributed to your partner account and keep your follow-up organised.</p><a className="pt-primary pt-anchor" href="/member-portal/business-leads">Open Business Leads ↗</a></div>;
      case "commission":
        return <div className="pt-card">
          <span className="pt-kicker">LEARNING & SUPPORT · COMMISSION INFORMATION</span>
          <h1>Commission Information</h1>
          <p className="pt-lead">Commission is earned from completed, qualifying sales attributed to your partner account. It is not a salary, subscription payment or automatic recurring income.</p>
          <h2>When commission is earned</h2>
          <ul>
            <li>A customer must complete an eligible purchase using your verified referral attribution.</li>
            <li>Commission is calculated according to your active Master Reseller plan and the approved commission table.</li>
            <li>Recruitment, registrations, link clicks or enquiries alone do not earn commission.</li>
            <li>Refunded, reversed, duplicate or fraudulent transactions may be excluded or reversed.</li>
          </ul>
          <h2>Commission payment</h2>
          <p>After a qualifying sale and its referral attribution have been verified, eligible commission is paid to your registered bank account through the applicable payout process.</p>
          <p className="pt-note">There is no guaranteed monthly income and no automatic monthly payment. Your total commission depends on the number and value of your completed qualifying sales, your plan eligibility and verification of each transaction.</p>
          <p>For the plan-by-plan commission limits and your Master Reseller permissions, open <strong>Master Reseller Rights</strong>.</p>
        </div>;
      case "rights":
        return <div className="pt-card">
          <span className="pt-kicker">LEARNING & SUPPORT · MASTER RESELLER TERMS</span>
          <h1>Master Reseller Rights</h1>
          <p className="pt-lead">Your active membership plan determines the maximum commission you may earn on each qualifying VaultTrades plan sale. You may promote all three plans, but your commission is capped at the value of your own active membership.</p>
          <h2>Commission eligibility by your active plan</h2>
          <div className="pt-commission-table-wrap">
            <table className="pt-commission-table">
              <thead><tr><th>Your active plan</th><th>Nexus · $120</th><th>Nexus Plus · $220</th><th>Vortex · $520</th></tr></thead>
              <tbody>
                <tr><th>Plan 1 · Nexus</th><td>$120</td><td>$120</td><td>$120</td></tr>
                <tr><th>Plan 2 · Nexus Plus</th><td>$120</td><td>$220</td><td>$220</td></tr>
                <tr><th>Plan 3 · Vortex</th><td>$120</td><td>$220</td><td>$520</td></tr>
              </tbody>
            </table>
          </div>
          <p className="pt-note"><strong>How to read the table:</strong> A Plan 1 partner is eligible for up to $120 per qualifying sale, including a Vortex referral. A Plan 2 partner is eligible for up to $220. A Plan 3 partner is eligible for the full value of each plan.</p>
          <h2>Your reseller permissions</h2>
          <ul>
            <li>You may market Nexus, Nexus Plus and Vortex to prospective customers, regardless of your own plan.</li>
            <li>Your own plan controls which PayPal payment buttons you may submit and use directly: Nexus only for Plan 1; Nexus and Nexus Plus for Plan 2; all three plans for Plan 3.</li>
            <li>If a customer chooses a plan above your own membership level, direct them to the official VaultTrades membership checkout with your personal referral attribution. VaultTrades processes that higher-plan payment.</li>
            <li>Do not collect a higher-plan payment using a lower-plan payment link or change a payment amount.</li>
            <li>Commission is earned only when a qualifying sale is completed and verified; it is based on sales, not recruitment.</li>
          </ul>
          <p className="pt-note">Master Reseller commission is not recurring monthly income. There is no guaranteed number of sales or earnings. Your commission depends on actual qualifying sales and the plan-based limits shown above.</p>
        </div>;
      case "support":
        return <div className="pt-card"><span className="pt-kicker">LEARNING & SUPPORT</span><h1>Partner Support & Resources</h1><p className="pt-lead">Use these practical guides to get started with the VaultTrades Analyzer and the third-party platforms used alongside your trading workflow.</p><div className="pt-support-links"><button type="button" onClick={() => setActiveTopic("support-analyzer")}>10.1 · How to use the Analyzer</button><button type="button" onClick={() => setActiveTopic("support-broker")}>10.2 · Open a broker account</button><button type="button" onClick={() => setActiveTopic("support-tradingview")}>10.3 · Use TradingView</button><button type="button" onClick={() => setActiveTopic("support-metatrader")}>10.4 · Download and use MetaTrader</button></div><h2>Additional Resources</h2>{supportResources.length ? <div className="pt-support-links">{supportResources.map(resource => <a key={resource.id} href={resource.resource_url} target="_blank" rel="noreferrer">{resource.title} ↗{resource.description && <small>{resource.resource_kind} · {resource.description}</small>}</a>)}</div> : <p className="pt-note">Additional resources will appear here when published.</p>}{supportIsAdmin && <form className="pt-form" onSubmit={savePartnerSupportResource}><h2 className="pt-story-field">Add a support resource</h2><label>Resource title<input required maxLength={120} value={supportTitle} onChange={event => setSupportTitle(event.target.value)} /></label><label>Resource type<select value={supportKind} onChange={event => setSupportKind(event.target.value)}><option>External link</option><option>Video</option><option>PDF</option><option>Document</option></select></label><label className="pt-story-field">Resource URL<input required type="url" value={supportUrl} onChange={event => setSupportUrl(event.target.value)} placeholder="https://…" /></label><label className="pt-story-field">Description<textarea rows={3} maxLength={500} value={supportDescription} onChange={event => setSupportDescription(event.target.value)} /></label><button className="pt-primary" type="submit" disabled={supportSaving}>{supportSaving ? "Saving…" : "Add resource"}</button>{supportMessage && <p className="pt-status" role="status">{supportMessage}</p>}</form>}<p className="pt-note">For account-specific assistance, contact your Priority Contact through your VaultTrades Profile.</p></div>;
      case "support-analyzer":
        return <div className="pt-card">
          <span className="pt-kicker">10.1 · ANALYZER USER GUIDE</span>
          <h1>How to use the VaultTrades Analyzer</h1>
          <p className="pt-lead">The Analyzer reviews live market data using the strategy available to your active membership. It supports your analysis and trade planning; you remain responsible for every trading decision.</p>
          <a className="pt-primary pt-anchor" href="/analyzer">Open VaultTrades Analyzer ↗</a>
          <h2>Step 1 · Open the Analyzer</h2>
          <p>Sign in to your VaultTrades account and open the Analyzer from your member tools. If the tool is not included in your active membership, contact VaultTrades support to check your access.</p>
          <h2>Step 2 · Select the market and instrument</h2>
          <p>In the <strong>Market</strong> field, choose Forex, Indices, Crypto or Stocks. Then select or enter the instrument in the <strong>Symbol</strong> field. For example, XAU/USD is Gold. Synthetic indices are currently marked as unavailable for live analysis in the Analyzer.</p>
          <h2>Step 3 · Select a timeframe</h2>
          <p>Choose the timeframe you want to analyse: 1m, 5m, 10m, 15m, 30m, 1H, 4H, 1D, 1W or 1M. The timeframe is the candle interval used for the market analysis. Use a timeframe that matches the strategy and your trading plan.</p>
          <h2>Step 4 · Choose a strategy available on your plan</h2>
          <ul><li><strong>Plan 1 · Nexus:</strong> VaultTrades Nexus.</li><li><strong>Plan 2 · Nexus Plus:</strong> VaultTrades Nexus and VaultTrades Nexus Plus.</li><li><strong>Plan 3 · Vortex:</strong> all available Analyzer strategies, including Vortex.</li></ul>
          <p>Locked strategies remain visible but cannot be selected until the required membership entitlement is active. Select the strategy before running the analysis.</p>
          <h2>Step 5 · Run the live analysis</h2>
          <p>Click <strong>Analyze Live Market</strong> and wait for the live market data and chart to load. If market data is unavailable, check the selected symbol and try again later.</p>
          <h2>Step 6 · Read the result before considering a trade</h2>
          <ul><li>Review the live chart and confirm the instrument, timeframe and strategy shown above it.</li><li>Read the trade status and direction. BUY and SELL indicate the projected direction when a valid setup is present. NO TRADE means the required conditions are not currently satisfied.</li><li>Where shown, review the entry, stop-loss, take-profit levels, risk/reward, confirmations, missing conditions and invalidation information.</li><li>Do not enter simply because a direction is displayed. Check that the setup is still valid and that price has not moved away from the planned entry or invalidated the setup.</li></ul>
          <h2>Step 7 · Plan risk and record the trade</h2>
          <p>Use the Risk Management / Calculate Lot Size tool if it is included with your Plan 3 access. Plan your position size from your account balance, chosen risk and stop-loss distance. If the Trading Journal is included with your plan, record the setup, your decision and the final outcome.</p>
          <p className="pt-note">The Analyzer does not place trades or guarantee results. Confirm prices and execution conditions with your broker. If the result is NO TRADE or key conditions are missing, wait rather than forcing an entry.</p>
        </div>;
      case "support-broker":
        return <div className="pt-card">
          <span className="pt-kicker">10.2 · BROKER ACCOUNT GUIDE</span>
          <h1>How to open a broker account</h1>
          <p className="pt-lead">A broker provides the trading account through which you access market prices and place your own trades. VaultTrades is not a broker. Use the official partner registration links below and review the broker's terms before opening an account.</p>
          <div className="pt-support-links"><a href="https://track.gowt.me/visit/?bta=81485&brand=weltrade" target="_blank" rel="noreferrer">Open Weltrade registration ↗</a><a href="https://www.xmza.com/referral?token=9TMOAfWroLZu69ys2-IUqg" target="_blank" rel="noreferrer">Open XM partner referral ↗</a></div>
          <ol><li>Choose the broker and open its registration page using the relevant VaultTrades link.</li><li>Complete the broker's registration and identity-verification requirements.</li><li>Review the account types, fees, leverage, trading conditions and local availability before funding the account.</li><li>Open a demo account first and learn the platform before considering a live account.</li><li>Keep your broker login credentials private. VaultTrades will never need your trading password.</li></ol>
          <p className="pt-note">Broker products, eligibility, fees and leverage are determined by the broker and may vary by country. Trading leveraged products involves risk.</p>
        </div>;
      case "support-tradingview":
        return <div className="pt-card">
          <span className="pt-kicker">10.3 · TRADINGVIEW GUIDE</span>
          <h1>How to use TradingView</h1>
          <p className="pt-lead">TradingView is a third-party charting platform. Use the VaultTrades referral destination to open TradingView and review its current account and pricing options.</p>
          <a className="pt-primary pt-anchor" href="https://www.tradingview.com/pricing/?share_your_love=iyandatalks" target="_blank" rel="noreferrer">Open TradingView via VaultTrades link ↗</a>
          <ol><li>Open the link and create or sign in to your TradingView account.</li><li>Use the symbol search to find the market you want to study, such as XAUUSD or the relevant broker symbol.</li><li>Choose a chart timeframe and add indicators or tools that form part of your own analysis process.</li><li>Save useful chart layouts and use watchlists to organise the instruments you follow.</li><li>If you use a VaultTrades strategy or indicator on TradingView, follow its separate access and installation instructions. Do not assume that a TradingView subscription automatically includes VaultTrades products.</li></ol>
          <p className="pt-note">TradingView account features, subscription pricing and availability are controlled by TradingView. Review its terms before purchasing.</p>
        </div>;
      case "support-metatrader":
        return <div className="pt-card">
          <span className="pt-kicker">10.4 · METATRADER GUIDE</span>
          <h1>How to download and use MetaTrader 5</h1>
          <p className="pt-lead">MetaTrader 5 is a trading platform. Your broker supplies the account, server and login credentials; MetaTrader provides the terminal you use to view prices and manage your own orders.</p>
          <a className="pt-primary pt-anchor" href="https://www.metatrader5.com/en/download" target="_blank" rel="noreferrer">Download MetaTrader 5 ↗</a>
          <ol><li>Open the official download page and choose the version for your computer or mobile device.</li><li>Install the application and open it.</li><li>Use the platform's broker search or account-opening option to locate your broker and the correct server.</li><li>Choose an existing account login and enter the account number, password and server supplied by your broker.</li><li>Start with a demo account. Learn how to open a chart, change its timeframe, add an instrument to Market Watch and review open positions.</li><li>Before placing a live order, check the instrument, order volume, stop-loss, take-profit and current spread.</li></ol>
          <p className="pt-note">Never share your broker password with another person. MetaTrader is separate from VaultTrades and your broker controls account access, execution and withdrawals.</p>
        </div>;
      default: {
        const topic = topics.find(item => item.id === activeTopic);
        return topic ? <div className="pt-card"><span className="pt-kicker">PARTNER KNOWLEDGE BASE</span><h1>{topic.label}</h1><p className="pt-lead" style={{ whiteSpace: "pre-wrap" }}>{topic.content || "Learning material will be published here by VaultTrades."}</p></div> : null;
      }
    }
  }

  return <main className="pt-shell">
    <style jsx global>{`
      .pt-shell{min-height:100vh;background:#080b12;color:#f4f6fb;padding:34px 20px 50px}
      .pt-shell *{box-sizing:border-box}
      .pt-wrap{max-width:1320px;margin:0 auto}
      .pt-header{display:flex;justify-content:space-between;align-items:flex-end;gap:18px;margin-bottom:24px;padding:18px 22px;border-radius:12px;background:#f3f4f6}
      .pt-brand{font-size:11px;font-weight:900;letter-spacing:.19em;color:#8a6415}
      .pt-header h1{font-size:clamp(26px,4vw,38px);margin:8px 0 4px;color:#171b24!important;font-weight:900}
      .pt-header p{color:#424b59;font-size:13px;margin:0}
      .pt-header a{color:#424b59;text-decoration:none;font-size:12px;font-weight:800}
      .pt-layout{display:grid;grid-template-columns:270px minmax(0,1fr);gap:18px;align-items:start}
      .pt-nav,.pt-card,.pt-footer-links{background:linear-gradient(145deg,#121a28,#0b1019);border:1px solid rgba(215,180,90,.19);border-radius:13px}
      .pt-nav{padding:16px;position:sticky;top:16px}
      .pt-nav h2{font-size:10px;letter-spacing:.15em;color:#d9b65c;margin:12px 0 9px}
      .pt-nav button{display:block;width:100%;text-align:left;border:0;border-radius:7px;background:transparent;color:#b8c2d0;padding:11px 10px;font-size:12px;cursor:pointer}
      .pt-nav button:disabled{opacity:.42;cursor:not-allowed}.pt-nav button.active{background:#1b2636;color:#f4dfaa;box-shadow:inset 2px 0 #d9b65c}
      .pt-nav button{display:grid;grid-template-columns:48px minmax(0,1fr);align-items:start;column-gap:8px}.pt-nav button > span:first-child:not(.pt-nav-title){display:block;width:auto;min-width:0;text-align:right;font-variant-numeric:tabular-nums;color:#7f8da0;font-size:10px;white-space:nowrap}.pt-nav button.pt-subtopic{padding-left:10px;font-size:11px}.pt-nav button.pt-subtopic span{width:auto}.pt-nav .pt-nav-heading{display:block;width:100%;padding:9px 10px 6px;color:#d9b65c;font-size:10px;letter-spacing:.13em;font-weight:900;line-height:1.5}.pt-nav .pt-nav-subheading{display:block;padding:10px 10px 5px;color:#d9b65c;font-size:11px;font-weight:850;line-height:1.5}.pt-nav button em{display:inline-block;margin-left:5px;color:#7f8da0;font-size:9px;font-style:normal;font-weight:700}
      .pt-card{padding:clamp(18px,3vw,30px);min-width:0}
      .pt-kicker{font-size:10px;letter-spacing:.15em;font-weight:900;color:#d9b65c}
      .pt-card h1{font-size:clamp(25px,3.3vw,36px);line-height:1.12;margin:10px 0 12px}
      .pt-card h2{font-size:19px;margin:24px 0 10px}.pt-ambassador-demo-placeholder{margin-top:24px;padding:18px;border:1px solid rgba(215,180,90,.35);border-radius:10px;background:rgba(215,180,90,.06)}.pt-ambassador-demo-placeholder strong{color:#e8cf8b}.pt-ambassador-demo-placeholder p{margin-bottom:0}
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
      .pt-commission-table-wrap{width:100%;overflow-x:auto;margin:18px 0}
      .pt-commission-table{width:100%;min-width:560px;border-collapse:collapse;text-align:center}
      .pt-commission-table th,.pt-commission-table td{padding:13px 12px;border:1px solid #354253}
      .pt-commission-table thead th{background:#172437;color:#f4dfaa;font-size:12px}
      .pt-commission-table tbody th{text-align:left;color:#e8edf4;font-size:12px}
      .pt-commission-table td{color:#f4dfaa;font-size:17px;font-weight:900}

      .pt-commission-grid article{padding:16px;border:1px solid #303b4a;border-radius:8px;display:grid;gap:8px}
      .pt-commission-grid strong{font-size:12px}.pt-commission-grid b{font-size:25px;color:#e2c16e}.pt-commission-grid span{font-size:11px;color:#9eabba;line-height:1.6}
      .pt-support-links{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
      .pt-support-links a{color:#e2c16e;text-decoration:none;font-size:12px;font-weight:800}
      .pt-footer-links{margin-top:18px;padding:20px}
      .pt-footer-links h2{font-size:15px;margin:0 0 12px}
      .pt-footer-links>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .pt-footer-links a{padding:10px;border:1px solid #303b4a;border-radius:7px;color:#e4cf98;text-decoration:none;font-size:11px;overflow-wrap:anywhere}
      .pt-footer-links a small{display:block;color:#8996a7;margin-top:4px}
      .pt-admin-header-actions{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
      .pt-admin-panel{grid-column:1/-1;margin-bottom:0}
      .pt-admin-panel h3{margin:20px 0 8px;color:#f1e4bf;font-size:14px}
      .pt-admin-topic-list{display:grid;gap:10px}
      .pt-admin-topic{display:grid;grid-template-columns:100px minmax(180px,1fr) minmax(150px,.7fr);gap:9px;padding:12px;border:1px solid #303b4a;border-radius:8px}
      .pt-admin-topic label,.pt-admin-panel .pt-form label{display:grid;gap:6px;color:#dbe1e9;font-size:11px}
      .pt-admin-topic label:last-child{grid-column:1/-1}.pt-admin-topic .pt-admin-publish-toggle{display:flex;align-items:center;gap:8px}.pt-admin-topic .pt-admin-publish-toggle input{width:auto}
      .pt-admin-topic input,.pt-admin-topic textarea,.pt-admin-topic select,.pt-admin-panel input,.pt-admin-panel select{width:100%;min-width:0;border:1px solid #394456;border-radius:7px;background:#070c14;color:#f4f6fb;padding:10px;font:inherit}
      .pt-admin-topic textarea{resize:vertical}
      .pt-admin-panel .pt-form{margin:12px 0 20px}
      .pt-resource-item{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:10px;border:1px solid #303b4a;border-radius:7px}
      .pt-resource-item a{flex:1}
      .pt-resource-item button{border:1px solid #704747;border-radius:6px;background:#261313;color:#ffb4b4;padding:7px 10px;font-size:10px;cursor:pointer}
      .pt-status{color:#e8cf8b;font-size:12px}
      @media(max-width:650px){.pt-admin-topic{grid-template-columns:1fr}.pt-admin-topic label:last-child{grid-column:auto}}

      @media(max-width:900px){.pt-layout{grid-template-columns:1fr}.pt-nav{position:static}.pt-ambassador-layout{grid-template-columns:1fr 1.2fr}.pt-ambassador-photo,.pt-ambassador-photo img{min-height:380px}}
      @media(max-width:650px){.pt-shell{padding:24px 12px 36px}.pt-header{align-items:flex-start;flex-direction:column}.pt-ambassador-layout{grid-template-columns:1fr}.pt-ambassador-photo,.pt-ambassador-photo img{min-height:390px;max-height:480px}.pt-form,.pt-footer-links>div{grid-template-columns:1fr}.pt-link-list>div{grid-template-columns:1fr 1fr}.pt-link-list>div>div{grid-column:1/-1}.pt-commission-grid{grid-template-columns:1fr}.pt-digital-grid{grid-template-columns:1fr}.pt-ask form{flex-direction:column}}
    `}</style>
    <div className="pt-wrap">
      <header className="pt-header"><div><div className="pt-brand">VAULTTRADES · PARTNER PORTAL</div><h1>Welcome, {memberName || "Partner"}.</h1><p>{memberEmail} · Partner-facing learning and business workspace</p></div><div className="pt-admin-header-actions"><a href="/member-portal/business-leads" style={{display:"inline-flex",alignItems:"center",padding:"10px 14px",borderRadius:8,background:"#172437",color:"#f4dfaa",fontWeight:900,border:"1px solid #d9b65c"}}>Business Leads ↗</a>{isAdmin && <button type="button" className="pt-primary" onClick={() => setAdminPanel(value => !value)}>{adminPanel ? "Close management" : "Manage Knowledge Base"}</button>}<a href="/profile">Back to My Profile →</a></div></header>
      <div className="pt-layout">
        {isAdmin && adminPanel && <section className="pt-card pt-admin-panel">
          <span className="pt-kicker">ADMINISTRATOR CONTROLS</span><h2>Manage the Partner Knowledge Base</h2>
          <p className="pt-lead">This is the partner-facing portal view. Changes here update the shared Knowledge Base records; the Partner Portal's interface is not modified.</p>
          <h3>Topics and learning order</h3>
          <div className="pt-admin-topic-list">{topics.map((topic,index)=><div className="pt-admin-topic" key={topic.sectionId}>
            <label>Move topic<select value={index} onChange={event=>setTopics(current=>{const next=[...current];const [item]=next.splice(index,1);next.splice(Number(event.target.value),0,item);return next;})}>{topics.map((entry,i)=><option key={entry.sectionId} value={i}>{i+1}</option>)}</select></label>
            <label>Sequence number<input value={topic.number} placeholder="e.g. 10.1" onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,number:event.target.value.trim()}:item))}/></label>
            <label>Topic title<input value={topic.label} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,label:event.target.value}:item))}/></label>
            <label>Parent topic<select value={topic.parentSectionId || ""} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,parentSectionId:event.target.value || undefined,subtopic:Boolean(event.target.value),group:current.find(parent=>parent.sectionId===event.target.value)?.group || item.group}:item))}><option value="">Top-level topic</option>{topics.filter(parent=>parent.sectionId!==topic.sectionId && (!parent.parentSectionId || parent.isHeading)).map(parent=><option key={parent.sectionId} value={parent.sectionId}>{parent.number} · {parent.label}</option>)}</select></label>
            <label className="pt-admin-publish-toggle"><input type="checkbox" checked={topic.isHeading === true} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,isHeading:event.target.checked,number:event.target.checked?"":item.number}:item))}/> Display as a section heading (no number)</label><label>Section / group<input value={topic.group} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,group:event.target.value.toUpperCase()}:item))}/></label>
            <label>Learning content<textarea rows={3} value={topic.content||""} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,content:event.target.value}:item))}/></label><label className="pt-admin-publish-toggle"><input type="checkbox" checked={topic.isPublished !== false} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,isPublished:event.target.checked}:item))}/> Published to partners</label>{topic.sectionId === "wealth-building-90-days" && <fieldset className="pt-admin-publish-toggle"><legend>Who can access this lesson?</legend>{[["nexus","Nexus"],["nexus_plus","Nexus Plus"],["vortex","Vortex"]].map(([code,label])=><label key={code}><input type="checkbox" checked={(topic.accessPlans || ["vortex"]).includes(code)} onChange={event=>setTopics(current=>current.map(item=>item.sectionId===topic.sectionId?{...item,accessPlans:event.target.checked?[...(item.accessPlans||["vortex"]),code]:(item.accessPlans||["vortex"]).filter(value=>value!==code)}:item))}/>{label}</label>)}</fieldset>}
          </div>)}</div>
          <div className="pt-form"><label>New topic title<input value={newTopicTitle} onChange={event=>setNewTopicTitle(event.target.value)} placeholder="Enter a topic title"/></label><label>Topic group<select value={newTopicGroup} onChange={event=>setNewTopicGroup(event.target.value)}><option>PARTNER ONBOARDING</option><option>LEARNING & SUPPORT</option><option>MARKETING AND ADVERTISEMENT</option><option>MARKETING & ADVERTISING</option><option>ADDITIONAL LEARNING</option></select></label><label>Parent topic (optional)<select value={newTopicParent} onChange={event=>setNewTopicParent(event.target.value)}><option value="">Top-level topic</option>{topics.filter(topic=>!topic.parentSectionId || topic.isHeading).map(topic=><option key={topic.sectionId} value={topic.sectionId}>{topic.number} · {topic.label}</option>)}</select></label><button className="pt-primary" type="button" onClick={addAdminTopic}>Add topic</button><button className="pt-primary" type="button" disabled={adminBusy} onClick={()=>void saveAdminTopics()}>{adminBusy?"Saving…":"Save and publish topics"}</button></div>
          <h3>Publish a resource under the selected topic</h3>
          <form className="pt-form" onSubmit={addAdminResource}><label>Resource title<input required value={resourceTitle} onChange={event=>setResourceTitle(event.target.value)}/></label><label>Resource type<select value={resourceKind} onChange={event=>setResourceKind(event.target.value)}><option>External link</option><option>PDF / document</option><option>Video</option><option>Walkthrough</option><option>Download</option></select></label><label>Resource URL<input required type="url" value={resourceUrl} onChange={event=>setResourceUrl(event.target.value)} placeholder="https://"/></label><label>Description<input value={resourceDescription} onChange={event=>setResourceDescription(event.target.value)}/></label><button className="pt-primary" type="submit" disabled={adminBusy}>{resourceEditId ? "Save resource changes" : "Publish resource to selected topic"}</button>{resourceEditId && <button className="pt-primary" type="button" onClick={()=>{setResourceEditId("");setResourceTitle("");setResourceDescription("");setResourceUrl("");}}>Cancel edit</button>}</form>
          {adminMessage && <p className="pt-status" role="status">{adminMessage}</p>}
        </section>}
        <nav className="pt-nav" aria-label="Partner portal topics">{topics.map((topic, index) => <div key={topic.id}>{(index === 0 || topics[index - 1].group !== topic.group) && <h2>{topic.group}</h2>}{topic.isHeading ? (topic.sectionId === "partner-support" ? <h2 className="pt-nav-heading">{topic.label}</h2> : <h3 className="pt-nav-subheading">{topic.label}</h3>) : <button type="button" className={`${activeTopic === topic.id ? "active" : ""} ${topic.subtopic ? "pt-subtopic" : ""}`} onClick={() => setActiveTopic(topic.id)}>{topic.number && <span>{topic.number}</span>}<span className="pt-nav-title">{topic.label}{(topic.sectionId === "payment-links" || topic.sectionId === "digital-products") && <em>PER PLAN</em>}</span></button>}</div>)}</nav>
        <section>
          {renderTopic()}
          {topics.find(topic => topic.id === activeTopic)?.content?.trim() && !topics.find(topic => topic.id === activeTopic)?.isCustom && <div className="pt-card"><span className="pt-kicker">ADMINISTRATOR-PUBLISHED GUIDE</span><h2>{topics.find(topic => topic.id === activeTopic)?.label}</h2><p className="pt-lead" style={{ whiteSpace: "pre-wrap" }}>{topics.find(topic => topic.id === activeTopic)?.content}</p></div>}
          {(() => { const sectionId = topics.find(topic => topic.id === activeTopic)?.sectionId; const items = knowledgeResources.filter(resource => resource.section_id === sectionId); return items.length ? <div className="pt-card"><span className="pt-kicker">PUBLISHED TOPIC RESOURCES</span><h2>Links & supporting material</h2><div className="pt-support-links">{items.map(resource => <div className="pt-resource-item" key={resource.id}><a href={resource.resource_url} target="_blank" rel="noreferrer">{resource.title} ↗<small>{resource.resource_kind}{resource.description ? " · " + resource.description : ""}</small></a>{isAdmin && <><button type="button" onClick={() => {setResourceEditId(resource.id);setResourceTitle(resource.title);setResourceDescription(resource.description || "");setResourceUrl(resource.resource_url);setResourceKind(resource.resource_kind);setAdminPanel(true);}}>Edit</button><button type="button" onClick={() => void deleteAdminResource(resource.id)}>Remove</button></>}</div>)}</div></div> : null; })()}
        </section>
      </div>
      <footer className="pt-footer-links"><h2>Your partner referral links</h2><div>{referralLinks.map(link => <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}<small>{link.detail}</small></a>)}</div></footer>
    </div>
  </main>;
}
