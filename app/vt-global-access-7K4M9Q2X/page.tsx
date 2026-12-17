import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Global Master Reseller Opportunity | VaultTrades VE",
  description: "Your VaultTrades Global Master Reseller digital product and partner workspace.",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

async function isVaultTradesAdmin() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : supabase;
    const { data: profile, error } = await db.from("users").select("role").eq("auth_user_id", user.id).maybeSingle();
    return !error && profile?.role === "admin";
  } catch {
    return false;
  }
}

function MarketplaceNotice() {
  return (
    <main className="vt-delivery-page vt-delivery-denied">
      <div className="vt-delivery-wrap">
        <div className="vt-delivery-brand">VAULTTRADES <span>VE</span></div>
        <div className="vt-delivery-denied-card">
          <div className="vt-delivery-mark">VT</div>
          <p className="vt-delivery-eyebrow">SECURE DIGITAL PRODUCT DELIVERY</p>
          <h1>Purchase verification required</h1>
          <p>This delivery page is reserved for customers with a verified Global Master Reseller Opportunity purchase.</p>
          <div className="vt-delivery-denied-note">No authorised purchase was verified for this visit. Product access and reseller entitlements have not been released.</div>
          <span className="vt-delivery-tagline">DISCOVER <i>·</i> TRADE <i>·</i> GROW</span>
        </div>
      </div>
    </main>
  );
}

export default async function GlobalMasterResellerActivationPage() {
  const isAdmin = await isVaultTradesAdmin();
  if (!isAdmin) return <MarketplaceNotice />;

  return (
    <main className="vt-delivery-page">
      <div className="vt-delivery-wrap">
        <div className="vt-delivery-topline">
          <div className="vt-delivery-brand">VAULTTRADES <span>VE</span></div>
          <div className="vt-delivery-secure"><span /> DIGITAL PRODUCT ACCESS</div>
        </div>

        <section className="vt-delivery-hero">
          <div className="vt-delivery-hero-copy">
            <p className="vt-delivery-eyebrow">GLOBAL MASTER RESELLER OPPORTUNITY</p>
            <h1>Welcome to<br /><em>VaultTrades Global.</em></h1>
            <p>Your global reseller business starts here. Your digital product, partner workspace and learning resources are ready to explore.</p>
            <div className="vt-delivery-hero-meta"><span>24-MONTH DIGITAL PRODUCT ACCESS</span><span>·</span><span>GLOBAL RESELLER RIGHTS</span></div>
          </div>
          <div className="vt-delivery-hero-art" aria-hidden="true">
            <div className="vt-delivery-orbit vt-delivery-orbit-a" />
            <div className="vt-delivery-orbit vt-delivery-orbit-b" />
            <div className="vt-delivery-monogram">VT<span>.</span></div>
            <div className="vt-delivery-art-caption">DISCOVER <b>·</b> TRADE <b>·</b> GROW</div>
          </div>
        </section>

        <section className="vt-delivery-welcome">
          <div>
            <p className="vt-delivery-eyebrow">YOUR DIGITAL PRODUCT</p>
            <h2>Your next steps, all in one place.</h2>
            <p>Use the secure links below to enter your VaultTrades partner workspace and manage your account.</p>
          </div>
          <div className="vt-delivery-access-grid">
            <a className="vt-delivery-access-card vt-delivery-access-featured" href="/member-portal">
              <div className="vt-delivery-card-icon">01</div>
              <div className="vt-delivery-card-label">LEARN · BUILD · GROW</div>
              <h3>Resellers Knowledge Base</h3>
              <p>Partner onboarding, business resources, training modules and eligible VaultTrades tools.</p>
              <span>OPEN KNOWLEDGE BASE <b>↗</b></span>
            </a>
            <a className="vt-delivery-access-card" href="/profile">
              <div className="vt-delivery-card-icon">02</div>
              <div className="vt-delivery-card-label">YOUR ACCOUNT</div>
              <h3>My VaultTrades Profile</h3>
              <p>View and manage your profile and Global Master Reseller programme access.</p>
              <span>OPEN MY PROFILE <b>↗</b></span>
            </a>
          </div>
        </section>

        <section className="vt-delivery-included">
          <div className="vt-delivery-included-heading">
            <p className="vt-delivery-eyebrow">INSIDE YOUR OPPORTUNITY</p>
            <h2>Built to support your global business.</h2>
          </div>
          <div className="vt-delivery-benefits">
            <article><span>01</span><h3>Master Reseller Rights</h3><p>Rights to resell eligible VaultTrades digital products under the applicable reseller terms.</p></article>
            <article><span>02</span><h3>Digital Product Access</h3><p>24-month access to eligible digital products and tools, including the Wealth Builder.</p></article>
            <article><span>03</span><h3>Partner Learning</h3><p>Knowledge Base, onboarding resources and seven-day mentorship.</p></article>
            <article><span>04</span><h3>Global Reach</h3><p>Multilingual partner-page access and eligibility to apply for marketplace listing, subject to VaultTrades approval. Listing is not guaranteed.</p></article>
          </div>
        </section>

        <section className="vt-delivery-setup">
          <div className="vt-delivery-setup-symbol">✦</div>
          <div><p className="vt-delivery-eyebrow">PARTNER WEBSITE & DOMAIN</p><h2>Establish your digital presence.</h2><p>Your partner website and domain setup are arranged through onboarding. The first 12 months are included in your initial Global Opportunity purchase.</p></div>
          <a href="/member-portal">VIEW ONBOARDING <b>↗</b></a>
        </section>

        <footer className="vt-delivery-footer"><strong>VAULTTRADES VE</strong><span>DISCOVER · TRADE · GROW</span></footer>
      </div>
    </main>
  );
}
