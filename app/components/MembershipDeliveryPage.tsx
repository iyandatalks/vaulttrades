import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type DeliveryProduct = "nexus" | "nexus_plus" | "vortex";

const PRODUCT = {
  nexus: {
    title: "VaultTrades Nexus",
    eyebrow: "NEXUS DIGITAL PRODUCT",
    intro: "Your Nexus purchase gives you access to the Nexus Analyzer strategy and the essential VaultTrades learning and member resources.",
    access: [
      { number: "01", name: "Nexus Analyzer strategy", detail: "Access to the Nexus strategy inside the VaultTrades Analyzer.", href: "/analyzer", action: "OPEN ANALYZER" },
      { number: "02", name: "Member Knowledge Base", detail: "Basics of Trading, onboarding, learning resources and member community information.", href: "/member-portal", action: "OPEN KNOWLEDGE BASE" },
      { number: "03", name: "Your VaultTrades Profile", detail: "View your account and the product access attached to your membership.", href: "/profile", action: "OPEN PROFILE" },
    ],
    included: [
      ["Nexus strategy", "Your Analyzer access is limited to the Nexus strategy."],
      ["Trading education", "Basics of Trading and essential learning resources."],
      ["Member workspace", "Access to the VaultTrades Knowledge Base and community resources."],
    ],
    note: "Nexus does not include Nexus Plus or Vortex strategy access, the Trading Journal or the Risk Manager. Those remain restricted to the applicable higher product entitlements.",
  },
  nexus_plus: {
    title: "VaultTrades Nexus Plus",
    eyebrow: "NEXUS PLUS DIGITAL PRODUCT",
    intro: "Your Nexus Plus purchase includes the Nexus foundation, the Nexus Plus Analyzer strategy and the expanded member tools included with this tier.",
    access: [
      { number: "01", name: "Nexus + Nexus Plus Analyzer", detail: "Access to both Nexus and Nexus Plus strategies inside the VaultTrades Analyzer.", href: "/analyzer", action: "OPEN ANALYZER" },
      { number: "02", name: "Trading Journal", detail: "Record trades, review performance and maintain your trading history.", href: "/journal", action: "OPEN TRADING JOURNAL" },
      { number: "03", name: "Member Knowledge Base", detail: "Trading education, onboarding, expanded learning and partner resources.", href: "/member-portal", action: "OPEN KNOWLEDGE BASE" },
      { number: "04", name: "Your VaultTrades Profile", detail: "View your account and active product entitlements.", href: "/profile", action: "OPEN PROFILE" },
    ],
    included: [
      ["Nexus strategy", "All Nexus Analyzer access."],
      ["Nexus Plus strategy", "The additional Nexus Plus Analyzer strategy."],
      ["Trading Journal", "Journal access included with this membership tier."],
      ["Expanded resources", "Additional indicators, learning and scaling resources in the member workspace."],
    ],
    note: "Nexus Plus does not include Vortex strategy access or the Vortex-tier Risk Manager entitlement.",
  },
  vortex: {
    title: "VaultTrades Vortex",
    eyebrow: "VORTEX DIGITAL PRODUCT",
    intro: "Your Vortex purchase includes the Nexus and Nexus Plus foundation, the highest current product tier and its advanced member tools.",
    access: [
      { number: "01", name: "Analyzer strategies", detail: "Nexus and Nexus Plus strategies are available now. Vortex strategy access is included in your tier and will be enabled in the Analyzer when the Vortex engine is released.", href: "/analyzer", action: "OPEN ANALYZER" },
      { number: "02", name: "Trading Journal", detail: "Record trades, review performance and maintain your trading history.", href: "/journal", action: "OPEN TRADING JOURNAL" },
      { number: "03", name: "Risk Manager", detail: "Use the risk-management and position-sizing tools included with Vortex.", href: "/risk-manager", action: "OPEN RISK MANAGER" },
      { number: "04", name: "Strategy Library", detail: "Review the strategy frameworks available to the Vortex tier.", href: "/strategies", action: "OPEN STRATEGY LIBRARY" },
      { number: "05", name: "Member Knowledge Base", detail: "Advanced learning, onboarding and business-building resources.", href: "/member-portal", action: "OPEN KNOWLEDGE BASE" },
      { number: "06", name: "Your VaultTrades Profile", detail: "View your account and active product entitlements.", href: "/profile", action: "OPEN PROFILE" },
    ],
    included: [
      ["Nexus + Nexus Plus", "Both existing Analyzer strategy entitlements."],
      ["Vortex strategy", "Included in your tier; enabled when the Vortex engine is released."],
      ["Trading Journal", "Journal and trade-review tools."],
      ["Risk Manager", "Advanced risk-management and position-sizing tools."],
      ["Advanced resources", "Expanded indicators, strategy learning and scaling resources."],
    ],
    note: "The Vortex entitlement is attached to your membership. Until the Vortex engine is released, the Analyzer will show the currently operational Nexus and Nexus Plus strategies.",
  },
} satisfies Record<DeliveryProduct, {
  title: string; eyebrow: string; intro: string;
  access: { number: string; name: string; detail: string; href: string; action: string }[];
  included: [string, string][];
  note: string;
}>;

const ENTITLEMENTS: Record<DeliveryProduct, string[]> = {
  nexus: ["nexus", "vaulttrades_nexus"],
  nexus_plus: ["nexus_plus", "vaulttrades_nexus_plus"],
  vortex: ["vortex", "vaulttrades_vortex"],
};

function activeNow(row: { status: string; start_at: string | null; end_at: string | null }) {
  if (row.status !== "active") return false;
  const now = Date.now();
  const start = row.start_at ? new Date(row.start_at).getTime() : 0;
  const end = row.end_at ? new Date(row.end_at).getTime() : Number.POSITIVE_INFINITY;
  return Number.isFinite(start) && start <= now && end > now;
}

export default async function MembershipDeliveryPage({ product }: { product: DeliveryProduct }) {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : auth;
  let allowed = false;

  if (user) {
    const { data: profile } = await db.from("users").select("id,role").eq("auth_user_id", user.id).maybeSingle();
    if (profile?.role === "admin") {
      allowed = true;
    } else if (profile?.id) {
      const { data: licenses } = await db.from("product_licenses")
        .select("entitlement_code,status,start_at,end_at")
        .eq("user_id", profile.id)
        .eq("status", "active");
      allowed = (licenses ?? []).some((license: any) =>
        ENTITLEMENTS[product].includes(String(license.entitlement_code ?? "").toLowerCase()) && activeNow(license)
      );
    }
  }

  if (!allowed) {
    return (
      <main className="vt-delivery-page vt-delivery-denied">
        <div className="vt-delivery-wrap">
          <div className="vt-delivery-brand">VAULTTRADES <span>VE</span></div>
          <div className="vt-delivery-denied-card">
            <div className="vt-delivery-mark">VT</div>
            <p className="vt-delivery-eyebrow">SECURE DIGITAL PRODUCT DELIVERY</p>
            <h1>Purchase verification required</h1>
            <p>This delivery page is reserved for customers with a verified {PRODUCT[product].title} purchase.</p>
            <div className="vt-delivery-denied-note">No active purchase entitlement was verified for this account. Product access has not been released.</div>
            <span className="vt-delivery-tagline">DISCOVER <i>·</i> TRADE <i>·</i> GROW</span>
          </div>
        </div>
      </main>
    );
  }

  const item = PRODUCT[product];
  return (
    <main className="vt-delivery-page">
      <div className="vt-delivery-wrap">
        <div className="vt-delivery-topline">
          <div className="vt-delivery-brand">VAULTTRADES <span>VE</span></div>
          <div className="vt-delivery-secure"><span /> VERIFIED PRODUCT ACCESS</div>
        </div>
        <section className="vt-delivery-hero">
          <div className="vt-delivery-hero-copy">
            <p className="vt-delivery-eyebrow">{item.eyebrow}</p>
            <h1>Welcome to<br /><em>{item.title.replace("VaultTrades ", "")}.</em></h1>
            <p>{item.intro}</p>
            <div className="vt-delivery-hero-meta"><span>24-MONTH DIGITAL PRODUCT ACCESS</span><span>·</span><span>VERIFIED MEMBERSHIP</span></div>
          </div>
          <div className="vt-delivery-hero-art" aria-hidden="true">
            <div className="vt-delivery-orbit vt-delivery-orbit-a" />
            <div className="vt-delivery-orbit vt-delivery-orbit-b" />
            <div className="vt-delivery-monogram">{product === "nexus" ? "N" : product === "nexus_plus" ? "N+" : "V"}<span>.</span></div>
            <div className="vt-delivery-art-caption">DISCOVER <b>·</b> TRADE <b>·</b> GROW</div>
          </div>
        </section>
        <section className="vt-delivery-welcome">
          <div>
            <p className="vt-delivery-eyebrow">YOUR PRODUCT ACCESS</p>
            <h2>Everything included in your {item.title.replace("VaultTrades ", "")} purchase.</h2>
            <p>Choose a resource below to open the relevant VaultTrades tool or member workspace. Access is controlled by your verified product entitlement.</p>
          </div>
          <div className="vt-delivery-access-grid">
            {item.access.map((access, index) => (
              <Link className={index === 0 ? "vt-delivery-access-card vt-delivery-access-featured" : "vt-delivery-access-card"} href={access.href} key={access.number}>
                <div className="vt-delivery-card-icon">{access.number}</div>
                <div className="vt-delivery-card-label">{index === 0 ? "YOUR CORE PRODUCT" : "INCLUDED RESOURCE"}</div>
                <h3>{access.name}</h3>
                <p>{access.detail}</p>
                <span>{access.action} <b>↗</b></span>
              </Link>
            ))}
          </div>
        </section>
        <section className="vt-delivery-included">
          <div className="vt-delivery-included-heading">
            <p className="vt-delivery-eyebrow">YOUR MEMBERSHIP ENTITLEMENTS</p>
            <h2>What your purchase unlocks.</h2>
          </div>
          <div className="vt-delivery-benefits">
            {item.included.map(([name, detail], index) => (
              <article key={name}><span>{String(index + 1).padStart(2, "0")}</span><h3>{name}</h3><p>{detail}</p></article>
            ))}
          </div>
        </section>
        <section className="vt-delivery-setup">
          <div className="vt-delivery-setup-symbol">✦</div>
          <div><p className="vt-delivery-eyebrow">YOUR ACCOUNT</p><h2>Keep your product access in view.</h2><p>Open your VaultTrades Profile to review your account. Your product access remains subject to the active entitlement recorded against your verified purchase.</p></div>
          <Link href="/profile">OPEN MY PROFILE <b>↗</b></Link>
        </section>
        <div className="vt-delivery-denied-note" style={{ marginTop: 18 }}>{item.note}</div>
        <footer className="vt-delivery-footer"><strong>VAULTTRADES VE</strong><span>DISCOVER · TRADE · GROW</span></footer>
      </div>
    </main>
  );
}
