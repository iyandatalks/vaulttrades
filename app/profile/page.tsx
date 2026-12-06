"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

type ReferralState = { enabled: boolean; code: string | null; url: string | null };
type MembershipSetupState = { active: boolean; plan: string; partnerConfirmationPending: boolean; domainSetupPaid?: boolean; websiteSetupPaid?: boolean } | null;
const DOMAIN_SETUP_PAYPAL: Record<string, string> = {
  nexus: "https://www.paypal.com/ncp/payment/KCLJNRHL8ES2A",
  nexus_plus: "https://www.paypal.com/ncp/payment/XZUE222GL354L",
  vortex: "https://www.paypal.com/ncp/payment/BKSANDDAJT7M6",
};
const WEBSITE_SETUP_PAYPAL = "https://www.paypal.com/ncp/payment/L4Q3HEC5VYKPQ";
type PriorityContact = { name: string; whatsapp: string } | null;
type PartnerPortalState = { isPartner: boolean; status: "not_partner" | "pending" | "approved" | "revoked"; access: boolean; accessSource: string; reason: string | null };
type PartnerServiceState = { active: boolean; startAt: string | null; renewalAt: string | null; grandfathered: boolean };
type PartnerServicesState = { domain_setup: PartnerServiceState; website_setup: PartnerServiceState } | null;

export default function ProfilePage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [partnerDisplayName, setPartnerDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasResellerProgramme, setHasResellerProgramme] = useState(false);
  const [resellerPlan, setResellerPlan] = useState<string | null>(null);
  const [referral, setReferral] = useState<ReferralState>({ enabled: false, code: null, url: null });
  const [partnerOpportunityUrl, setPartnerOpportunityUrl] = useState<string | null>(null);
  const [membershipSetup, setMembershipSetup] = useState<MembershipSetupState>(null);
  const [partnerPortal, setPartnerPortal] = useState<PartnerPortalState | null>(null);
  const [partnerServices, setPartnerServices] = useState<PartnerServicesState>(null);
  const [priorityContact, setPriorityContact] = useState<PriorityContact>(null);

  useEffect(() => {
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    sb.auth.getUser().then(async ({ data }) => {
      setEmail(data.user?.email ?? null);
      if (data.user) {
        const response = await fetch("/api/dashboard/access", { cache: "no-store" });
        const result = await response.json().catch(() => ({}));
        if (response.ok) {
          setPartnerDisplayName(result?.partnerDisplayName ?? "");
          setReferral(result?.referral ?? { enabled: false, code: null, url: null });
          setPartnerOpportunityUrl(result?.partnerReferral?.url ?? null);
          setIsAdmin(result?.admin === true);
          setHasResellerProgramme(result?.reseller?.enabled === true);
          setResellerPlan(result?.reseller?.plan ?? null);
          setMembershipSetup(result?.membershipSetup ?? null);
          setPartnerPortal(result?.partnerPortal ?? null);
          setPartnerServices(result?.partnerServices ?? null);
          setPriorityContact(result?.priorityContact ?? null);
        }
      }
      setLoading(false);
    });
  }, []);

  async function handleLogout() {
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    await sb.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  return <main className="shell"><section className="card">
    <div className="section-label">PROFILE</div>
    <h1 className="title">Your VaultTrades Profile</h1>
    <p className="muted">Account information and the products and tools currently available to your account.</p>

    {!loading && email && <div className="card" style={{ margin: "24px 0 0" }}>
      <strong>Signed in as</strong>{partnerPortal?.isPartner && partnerDisplayName ? <p style={{ color: "#111827", fontWeight: 900, margin: "8px 0 4px" }}>{partnerDisplayName}</p> : <p className="muted">{email}</p>}{partnerPortal?.isPartner && partnerDisplayName && <p className="muted" style={{ marginTop: -8 }}>{email}</p>}
      <button onClick={handleLogout} className="button" type="button">Log out</button>
    </div>}
    {!loading && !email && <div style={{ marginTop: 24, display: "flex", gap: 10, flexWrap: "wrap" }}>
      <Link className="button" href="/auth/register?next=%2Fprofile">Create Profile</Link>
      <Link className="button" href="/auth/login?next=%2Fprofile">Log in</Link>
    </div>}

    {!loading && email && partnerPortal?.isPartner && partnerServices && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.45)" }}>
      <div className="vt-label">PARTNER WEBSITE & DOMAIN</div>
      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {([
          ["website_setup", "WEBSITE SETUP", 39],
          ["domain_setup", "DOMAIN SETUP", 30],
        ] as const).map(([serviceCode, label, price]) => {
          const service = partnerServices[serviceCode];
          const planCode = resellerPlan || membershipSetup?.plan || "nexus";
          const paymentUrl = serviceCode === "domain_setup" ? DOMAIN_SETUP_PAYPAL[planCode] : WEBSITE_SETUP_PAYPAL;
          const renewalDate = service.renewalAt ? new Date(service.renewalAt).toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" }) : null;
          return <article key={serviceCode} className="vt-info-card" style={{ padding: 16 }}>
            <strong>{label}</strong>
            <p className="muted" style={{ margin: "6px 0 10px" }}>${price} USD · Annual</p>
            {service.active ? <>
              <span style={{ color: "#6fd39a", fontWeight: 800 }}>ACTIVE ✓</span>
              <p className="muted" style={{ margin: "6px 0 0" }}>Next renewal: {renewalDate}</p>
            </> : <>
              <span style={{ color: "#e7c879", fontWeight: 800 }}>{service.renewalAt ? "RENEWAL DUE" : "PAYMENT REQUIRED"}</span>
              {paymentUrl && <p style={{ margin: "10px 0 0" }}><a className="vt-primary" href={paymentUrl} target="_blank" rel="noreferrer">Pay Now · ${price}</a></p>}
            </>}
          </article>;
        })}
      </div>
      {!partnerPortal.access && <p className="muted" style={{ marginTop: 12 }}>Complete both services to activate your partner access.</p>}
    </section>}

    {!loading && !partnerPortal?.isPartner && membershipSetup?.active && membershipSetup.partnerConfirmationPending && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.45)" }}>
      <div className="vt-label">SETUP ACTIVE · PARTNER CONFIRMATION PENDING</div>
      <h2 style={{ margin: "10px 0 8px", fontSize: 25 }}>Your VaultTrades setup is ready.</h2>
      <p className="muted">VaultTrades has verified your EA and website setup payments. You can open your Knowledge Base now. Your partner still needs to confirm receipt of the separate membership payment. You do not need to pay that membership amount again.</p>
      <Link className="vt-primary" href="/member-portal" style={{ display: "inline-block", marginTop: 10 }}>Open Your Knowledge Base →</Link>
    </section>}

    {!loading && !partnerPortal?.isPartner && email && membershipSetup?.active && !membershipSetup.partnerConfirmationPending && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.45)" }}>
      <div className="vt-label">ADDITIONAL SERVICES</div>
      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        <article className="vt-info-card" style={{ padding: 16 }}>
          <strong>Domain Setup</strong>
          <p className="muted" style={{ margin: "6px 0 10px" }}>$30 USD · Once-off</p>
          {membershipSetup.domainSetupPaid ? <span style={{ color: "#6fd39a", fontWeight: 800 }}>Paid ✓</span> : DOMAIN_SETUP_PAYPAL[membershipSetup.plan] ? <a className="vt-primary" href={DOMAIN_SETUP_PAYPAL[membershipSetup.plan]} target="_blank" rel="noreferrer">Pay Now · $30</a> : <span className="muted">Contact support</span>}
        </article>
        <article className="vt-info-card" style={{ padding: 16 }}>
          <strong>Website Setup</strong>
          <p className="muted" style={{ margin: "6px 0 10px" }}>$39 USD · Once-off</p>
          {membershipSetup.websiteSetupPaid ? <span style={{ color: "#6fd39a", fontWeight: 800 }}>Paid ✓</span> : <a className="vt-primary" href={WEBSITE_SETUP_PAYPAL} target="_blank" rel="noreferrer">Pay Now · $39</a>}
        </article>
      </div>
    </section>}

    {!loading && email && <>
      {isAdmin && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.35)" }}>
        <div className="vt-label">ADMIN</div><h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>Admin Controls</h2>
        <p className="muted" style={{ maxWidth: 760 }}>Administrative links for account access, submitted content and partner management.</p>
        <div className="vt-info-grid" style={{ marginTop: 16 }}>
          <article className="vt-info-card"><h3>Grant Product Access</h3><p className="muted">Find a customer and grant or deactivate eligible product access.</p><Link className="vt-primary" href="/admin/product-access" style={{ display: "inline-block", marginTop: 8 }}>Open Access Control →</Link></article>
          <article className="vt-info-card"><h3>Review Community Posts</h3><p className="muted">Approve, keep pending, or reject customer testimonials before publication.</p><Link className="vt-primary" href="/admin/community-testimonials" style={{ display: "inline-block", marginTop: 8 }}>Review Submissions →</Link></article>
          <article className="vt-info-card"><h3>EA Licensing Queue</h3><p className="muted">Review member MT5 submissions, generate personalised EA files and release private downloads.</p><Link className="vt-primary" href="/admin/ea-licensing" style={{ display: "inline-block", marginTop: 8 }}>Open Licensing Queue →</Link></article>
          <article className="vt-info-card"><h3>Website Requests</h3><p className="muted">Review member subdomain preferences and custom-domain setup requests.</p><Link className="vt-primary" href="/admin/website-requests" style={{ display: "inline-block", marginTop: 8 }}>Open Website Requests →</Link></article>
          <article className="vt-info-card"><h3>Partner Website Management</h3><p className="muted">Create and edit partner websites, configure their public sales contact and payment links.</p><Link className="vt-primary" href="/admin/partner-websites" style={{ display: "inline-block", marginTop: 8 }}>Manage Partner Websites →</Link></article>
          <article className="vt-info-card"><h3>Manage Partners</h3><p className="muted">Manage the partner catalogue and public partner page.</p><Link className="vt-primary" href="/admin/partners" style={{ display: "inline-block", marginTop: 8 }}>Open Partner Management →</Link></article>
          <article className="vt-info-card"><h3>Revenue Model</h3><p className="muted">Private notes on reseller commissions, product revenue, website services and payment settlement.</p><Link className="vt-primary" href="/admin/revenue-model" style={{ display: "inline-block", marginTop: 8 }}>Open Revenue Model →</Link></article>
        </div>
      </section>}

      {partnerOpportunityUrl && !partnerPortal?.isPartner && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.45)" }}>
        <div className="vt-label">PARTNER PROMOTION · 20% COMMISSION</div>
        <h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>Women’s Provincial Founding Partners</h2>
        <p>Share this dedicated link with your audience or publish it on your partner website. When a visitor applies and completes a qualifying $105 individual contribution or $950 group purchase through your link, the referral is attributed to you and a 20% commission is recorded after payment verification.</p>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 14 }}>
          <input readOnly value={partnerOpportunityUrl} aria-label="Your Women's Founding Partners referral link" style={{ flex: 1, minWidth: 280, padding: "12px 14px", borderRadius: 9, border: "1px solid rgba(255,255,255,.12)", background: "#050812", color: "#f4f6fb" }} />
          <button type="button" className="vt-primary" onClick={() => void navigator.clipboard.writeText(partnerOpportunityUrl)}>Copy Link</button>
          <a className="vt-primary" href={partnerOpportunityUrl} target="_blank" rel="noreferrer">Open Opportunity →</a>
        </div>
      </section>}

      {partnerPortal?.isPartner && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.45)" }}>
        <div className="vt-label">YOUR PARTNER PROFILE</div>
        <h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>VaultTrades Partner Portal</h2>
        {partnerPortal.status === "approved" ? <>
          <p>Your partner access is <strong style={{ color: "#6fd39a" }}>APPROVED</strong>. Sign in with this account whenever you want to continue your partner learning pathway, follow the setup process and use your partner workspace.</p>
          <Link className="vt-primary" href="/member-portal" style={{ display: "inline-block", marginTop: 10 }}>Open My Partner Portal →</Link>
          <p className="muted" style={{ marginTop: 10, fontSize: 12 }}>Access source: {partnerPortal.accessSource === "manual_override" ? "Administrator approval" : "Automatic eligibility"}.</p>
        </> : partnerPortal.status === "revoked" ? <>
          <p>Your partner account remains registered, but Partner Portal access is currently <strong style={{ color: "#ff8b83" }}>REVOKED</strong> by an administrator. The learning workspace and partner tools are unavailable while this status remains in place.</p>
          <p className="muted">If you believe this is an error, contact VaultTrades administration and ask for an access review.</p>
        </> : <>
          <p>Your partner account is registered. Partner Portal access is currently <strong style={{ color: "#e7c879" }}>PENDING APPROVAL</strong>. You can return to this profile to check your status. The portal link will become available automatically when access is approved.</p>
          <p className="muted">You do not need a separate website login. Use this same VaultTrades account and password.</p>
        </>}
      </section>}

      {(isAdmin || (hasResellerProgramme && !partnerPortal?.isPartner)) && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.35)" }}>
        <div className="vt-label">RESELLER PROGRAMME</div><h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>Your VaultTrades Reseller Workspace</h2>
        <p>{isAdmin ? "Administrator access is enabled. You can review the complete reseller Knowledge Base without purchasing a plan or entering checkout." : "Your reseller programme access is active. Open your Knowledge Base to follow onboarding, website setup and the reseller learning pathway."}</p>
        {resellerPlan && !isAdmin && <p className="muted">Active membership: {resellerPlan.replaceAll("_", " ")}</p>}
        <Link className="vt-primary" href="/member-portal" style={{ display: "inline-block", marginTop: 10 }}>Open Reseller Knowledge Base →</Link>
      </section>}

      {!partnerPortal?.isPartner && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left" }}>
        <div className="vt-label">REFERRAL</div><h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>VaultTrades Referral</h2>
        <p style={{ maxWidth: 760 }}>Your existing referral programme for eligible VaultTrades products. This remains separate from the new reseller membership programme.</p>
        <Link className="vt-primary" href="/referral-program" style={{ display: "inline-block", marginTop: 10 }}>Explore Referral Programme →</Link>
        {referral.enabled && referral.url ? <>
          <p style={{ maxWidth: 760 }}>Your personal referral link is active because your account has an active VaultTrades product. Share the full link below with people you refer to VaultTrades.</p>
          <div style={{ marginTop: 14, padding: "14px 16px", borderRadius: 10, background: "#050812", border: "1px solid rgba(212,166,55,.18)" }}>
            <strong style={{ color: "#d4a637" }}>20% Commission</strong>
            <p className="muted" style={{ margin: "6px 0 0" }}>Earn 20% commission when a person you refer subscribes to an eligible VaultTrades product. Commission is payable to your PayPal account once your available balance reaches the $50 minimum payment threshold.</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 14 }}>
            <input readOnly value={referral.url} aria-label="Your VaultTrades referral link" style={{ flex: 1, minWidth: 280, padding: "12px 14px", borderRadius: 9, border: "1px solid rgba(255,255,255,.12)", background: "#050812", color: "#f4f6fb" }} />
            <Link className="vt-primary" href="/referral-vault">Open Referral Vault →</Link>
          </div>
          {referral.code && <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>Referral code: {referral.code}</div>}
        </> : <>
          <p style={{ maxWidth: 760 }}>Your personal referral link becomes active after you have signed up for at least one VaultTrades product.</p>
          <Link className="vt-primary" href="/referral-process" style={{ display: "inline-block", marginTop: 12 }}>View Referral Process →</Link>
        </>}
      </section>}

      {!partnerPortal?.isPartner && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left" }}>
        <div className="vt-label">VAULTTRADES PROCESS</div><h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>How the VaultTrades process works</h2>
        <p style={{ maxWidth: 760 }}>A separate step-by-step explanation of the customer journey, from initial interest and programme review through plan selection, membership activation and access to the Knowledge Base. This is not the Referral Programme and does not replace the Reseller Workspace.</p>
        <Link className="vt-primary" href="/vaulttrades-process" style={{ display: "inline-block", marginTop: 10 }}>View VaultTrades Process →</Link>
      </section>}


      {priorityContact?.whatsapp && <section className="vt-info-card" style={{ marginTop: 24, textAlign: "left", border: "1px solid rgba(212,166,55,.35)" }}>
        <div className="vt-label">PRIVATE · VISIBLE ONLY IN YOUR PROFILE</div><h2 style={{ margin: "10px 0 8px", fontSize: 27 }}>Your Priority Contact</h2>
        <p style={{ maxWidth: 760 }}>This is the partner who referred you into VaultTrades. Contact them first when you need partner support. This number is not displayed on your public website.</p>
        <p style={{ marginTop: 10 }}><strong>{priorityContact.name}</strong></p>
        <a className="vt-primary" href={`https://wa.me/${priorityContact.whatsapp.replace(/\D/g, "").replace(/^0/, "27")}?text=Hello%2C%20I%20need%20support%20with%20my%20VaultTrades%20partner%20account.`} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8 }}>WhatsApp Priority Contact · {priorityContact.whatsapp}</a>
      </section>}
    </>}
  </section></main>;
}
