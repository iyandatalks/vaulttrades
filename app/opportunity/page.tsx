import "./opportunity.css";
import OpportunityIncomeSection from "./OpportunityIncomeSection";
import VaultTradesFaq from "../VaultTradesFaq";
import Link from "next/link";
import WomensFoundersPromo from "../WomensFoundersPromo";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

const stages = [
  ["01", "PREPARE", "Understand the market environment, set your priorities and wait for conditions that fit a defined plan."],
  ["02", "PLAN", "Consider the setup, the risk and the decision before taking action."],
  ["03", "EXECUTE WITH DISCIPLINE", "Follow the process when conditions are present. Do not force activity just to feel productive."],
  ["04", "REVIEW", "Reflect on decisions, record lessons and improve the process over time."],
];

const learningSteps = [
  ["FOUNDATION", "Understand the opportunity, the expectations and the importance of managing risk."],
  ["DEVELOP", "Build practical knowledge through structured learning and guided support."],
  ["PARTICIPATE", "Explore the trading and digital pathways available within the ecosystem."],
  ["CONNECT", "Learn how to communicate value, build relationships and grow a network."],
  ["EXPAND", "Explore selected digital products and external affiliate opportunities."],
  ["SCALE", "Develop your skills and build consistently over time, without relying on quick-result promises."],
];

const resultStages = [
  {
    number: "01",
    title: "HUMBLE BEGINNINGS",
    marker: "BELOW $50",
    description: "The early part of the journey. Small beginnings can provide useful lessons about patience, process and risk.",
    visual: "vto-result-visual-beginning",
    visualLabel: "THE STARTING POINT",
  },
  {
    number: "02",
    title: "BUILDING CONSISTENCY",
    marker: "THE PROCESS OVER TIME",
    description: "A closer look at how individual outcomes fit into a longer trading record, including both wins and losses.",
    visual: "vto-result-visual-consistency",
    visualLabel: "DISCIPLINE AND REVIEW",
  },
  {
    number: "03",
    title: "SCALING UP",
    marker: "LARGER MILESTONES",
    description: "Examples of later milestones, shown with their dates, account context and supporting records.",
    visual: "vto-result-visual-scale",
    visualLabel: "GROWTH WITH CONTEXT",
  },
];

type PartnerStory = { title: string; body: string; imageUrl: string | null; videoUrl: string | null; mediaType: "image" | "video" };
async function resolvePartnerStory(): Promise<{ isPartnerHost: boolean; story: PartnerStory | null }> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwarded || requestHeaders.get("host") || "").split(":")[0].toLowerCase();
  const isPartnerHost = host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com";
  if (!isPartnerHost) return { isPartnerHost: false, story: null };
  const db = createAdminClient();
  const { data } = await db.from("member_website_requests").select("story_title,story_body,story_image_url,story_video_url,story_media_type").ilike("assigned_domain", host).eq("status", "ready").maybeSingle();
  if (!data?.story_title || !data.story_body || (!data.story_image_url && !data.story_video_url)) return { isPartnerHost: true, story: null };
  return { isPartnerHost: true, story: { title: data.story_title, body: data.story_body, imageUrl: data.story_image_url, videoUrl: data.story_video_url, mediaType: data.story_media_type === "video" ? "video" : "image" } };
}

export default async function OpportunityPage() {
  const { isPartnerHost, story: partnerStory } = await resolvePartnerStory();
  return (
    <main className="vt-opportunity">
      <section className="vto-hero">
        <div className="vto-hero-image" role="img" aria-label="VaultTrades lifestyle workspace" />
        <div className="vto-hero-shade" />
        <div className="vto-hero-content">
          <div className="vto-kicker">WELCOME TO THE VAULTTRADES OPPORTUNITY</div>
          <div className="vto-brand">VAULT<span>TRADES</span></div>
          <h1>A process you can follow.<br /><em>A business you can build.</em></h1>
          <p className="vto-hero-lead">Purchase lifetime Master Reseller Rights and promote the VaultTrades digital-products opportunity as your own branded business. Your plan determines the level of product access and Master Reseller commission eligibility.</p>
          <div className="vto-hero-actions">
            <a className="vto-button vto-button-gold" href="#the-opportunity">EXPLORE THE OPPORTUNITY</a>
            <Link className="vto-button vto-button-outline" href="/plans">SEE HOW TO JOIN</Link>
          </div>
          <div className="vto-hero-foot">FOCUS. DISCIPLINE. CONSISTENCY.</div>
        </div>
        <div className="vto-hero-popouts" aria-label="The two parts of the opportunity">
          <div><span>01</span><strong>A PROCESS<br />YOU CAN FOLLOW</strong></div>
          <div><span>02</span><strong>MASTER RESELLER<br />RIGHTS</strong></div>
        </div>
      </section>

      {isPartnerHost ? (partnerStory ? <section className="vto-story vto-container" id="my-story">
        <div className="vto-story-photo-column"><div className="vto-story-photo-frame"><div className="vto-story-sun" aria-hidden="true" />{partnerStory.mediaType === "video" && partnerStory.videoUrl ? <video className="vto-story-photo" src={partnerStory.videoUrl} controls playsInline preload="metadata" aria-label="Partner welcome video" /> : partnerStory.imageUrl ? <img className="vto-story-photo" src={partnerStory.imageUrl} alt="Partner portrait" loading="eager" fetchPriority="high"/> : null}<div className="vto-story-photo-caption">THE PERSON BEHIND THIS PARTNER WEBSITE</div></div></div>
        <div className="vto-story-copy"><div className="vto-kicker">THE PERSON BEHIND THE OPPORTUNITY</div><h2>{partnerStory.title}</h2>{partnerStory.body.split(/\n{2,}/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}<div className="vto-story-signoff">FOCUS. DISCIPLINE. CONSISTENCY.</div><Link className="vto-button vto-button-gold vto-story-cta" href="/start">EXPLORE THE OPPORTUNITY <span aria-hidden="true">→</span></Link></div>
      </section> : <section className="vto-story vto-container" id="my-story"><div className="vto-story-copy"><div className="vto-kicker">PARTNER STORY</div><h2>This partner story is being prepared.</h2><p>Please contact the partner for more information about this website.</p></div></section>) : (
<section className="vto-story vto-container" id="my-story">
        <div className="vto-story-photo-column">
          <div className="vto-story-photo-frame">
            <div className="vto-story-sun" aria-hidden="true" />
            <img
              className="vto-story-photo"
              src="/images/VaultTrades_Merchandise_picture.png"
              alt="VaultTrades founder"
              loading="eager"
              fetchPriority="high"
            />
            <div className="vto-story-photo-caption">BUILT THROUGH EXPERIENCE</div>
          </div>
        </div>
        <div className="vto-story-copy">
          <div className="vto-kicker">THE PERSON BEHIND THE OPPORTUNITY</div>
          <h2>My journey started with a lesson in <span>experience.</span></h2>
          <p>I entered trading believing it could create a different future. Like many people who begin without enough experience, I made mistakes, lost money and became discouraged. I also explored other business opportunities, but found that many depended heavily on selling without giving me a clear structure to build around.</p>
          <p>Over time, I came to see that trading and digital business both require more than excitement. They need a process: learning, planning, risk awareness, disciplined execution and honest review. That is the thinking behind the VaultTrades ecosystem.</p>
          <p>The Master Reseller Rights opportunity gives people a structured way to build a digital-products business, supported by a portfolio of trading tools, technology and learning resources. Each person can review the rights, package and applicable terms before deciding whether it fits their goals.</p>
          <div className="vto-story-signoff">FOCUS. DISCIPLINE. CONSISTENCY.</div>
          <Link className="vto-button vto-button-gold vto-story-cta" href="/start">EXPLORE THE OPPORTUNITY <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      )}

      <section className="vto-intro vto-container" id="the-opportunity">
        <div className="vto-kicker">A DIFFERENT WAY TO THINK ABOUT YOUR NEXT MOVE</div>
        <h2>More than one pathway.<br /><span>One ecosystem to explore.</span></h2>
        <p className="vto-lead">The primary business opportunity is Master Reseller Rights: an approved reseller presence and the ability to introduce customers to the VaultTrades digital-products portfolio. Trading, membership tools and external partnerships support the wider ecosystem, each with its own access and terms.</p>
        <div className="vto-pillars">
          <article className="vto-pillar"><div className="vto-number">01</div><h3>MASTER RESELLER RIGHTS</h3><p>Build a branded digital-products business with assigned reseller permissions, customer relationships and access to the VaultTrades partner ecosystem, subject to your package terms.</p></article>
          <article className="vto-pillar"><div className="vto-number">02</div><h3>DIGITAL PRODUCT PORTFOLIO</h3><p>Introduce customers to the VaultTrades digital-products portfolio. Individual product identities and detailed access instructions are provided to members after purchase.</p></article>
          <article className="vto-pillar"><div className="vto-number">03</div><h3>TRADING TOOLS & RESOURCES</h3><p>Trading technology, analysis tools, risk resources and education support the wider digital-products portfolio. They complement the reseller business rather than define it.</p></article>
          <article className="vto-pillar"><div className="vto-number">04</div><h3>MENTORSHIP & AFFILIATE PARTNERSHIPS</h3><p>Explore separate authorised mentorship and external affiliate programmes, each governed by its own eligibility, referral and commission terms.</p></article>
        </div>
      </section>

      <section className="vto-dark-band">
        <div className="vto-container vto-split">
          <div>
            <div className="vto-kicker">A PROCESS YOU CAN FOLLOW</div>
            <h2>Less guesswork.<br /><span>More deliberate decisions.</span></h2>
            <p>The aim is not to be active every day. It is to develop a repeatable routine, understand risk before acting and recognise when the best decision is to wait. Digital products and tools are designed to support users; they do not guarantee trading results or business income.</p>
          </div>
          <div className="vto-workflow">
            {stages.map(([number, title, description]) => (
              <article className="vto-step" key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>
            ))}
          </div>
        </div>
      </section>

      <section className="vto-capital vto-growth-story">
        <div className="vto-container">
          <div className="vto-capital-grid">
            <div>
              <div className="vto-kicker">MASTER RESELLER RIGHTS · THE BUSINESS PATHWAY</div>
              <h2>Make room for growth.<br /><span>Build with a clear process.</span></h2>
            </div>
            <div>
              <p>Master Reseller Rights create the foundation for a digital-products business. Through your branded presence, you can introduce customers to the VaultTrades portfolio while the platform, product infrastructure and service delivery remain centrally managed.</p>
              <p>You do not need to become a content creator or build a complicated platform from scratch. The focus is on understanding the opportunity, learning how the tools work, following a clear process and developing useful connections over time.</p>
            </div>
          </div>
          <div className="vto-growth-routine">
            <div className="vto-growth-time"><strong>~50</strong><span>MINUTES</span><small>A suggested focused daily learning and review routine</small></div>
            <div>
              <div className="vto-kicker">START WITH A ROUTINE YOU CAN SUSTAIN</div>
              <h3>Learn a little. Apply what you learn. Review your progress.</h3>
              <p>A focused block of time can help you understand the system, review the market process and keep building your knowledge. The time required will vary with your experience, the tools you use and the level of participation you choose. It is not a promise of a particular trading result.</p>
            </div>
          </div>
          <div className="vto-build-horizon">
            <div className="vto-kicker">THINK BEYOND THE FIRST DAY</div>
            <h3>Give yourself three to six months to build, implement and evaluate.</h3>
            <p>Use the first stage to learn and get set up, the next to establish a consistent routine, and the following months to review your progress and decide how you want to develop. This is a suggested development horizon—not a guaranteed payback period or a promise of income.</p>
          </div>
        </div>
      </section>

      <section className="vto-pathway-band" id="business-pathway">
        <div className="vto-container">
          <div className="vto-section-heading">
            <div className="vto-kicker">FROM DISCOVERY TO BUILDING</div>
            <h2>See where the opportunity leads.</h2>
            <p>A simple route through the process, so you can understand what happens next and the kind of digital business you can work towards building.</p>
          </div>
          <div className="vto-pathway-track">
            <article className="vto-pathway-card"><span>01</span><div><h3>DISCOVER</h3><p>Understand the opportunity and what participation involves.</p></div><b aria-hidden="true">→</b></article>
            <article className="vto-pathway-card"><span>02</span><div><h3>EXPLORE</h3><p>Review the structure, available pathways and applicable terms.</p></div><b aria-hidden="true">→</b></article>
            <article className="vto-pathway-card"><span>03</span><div><h3>GET SET UP</h3><p>Choose a suitable plan and complete the onboarding process.</p></div><b aria-hidden="true">→</b></article>
            <article className="vto-pathway-card"><span>04</span><div><h3>BUILD</h3><p>Develop your digital presence, skills and customer relationships over time.</p></div><b aria-hidden="true">↗</b></article>
          </div>
          <div className="vto-pathway-actions">
            <Link className="vto-button vto-button-gold" href="/opportunity#business-pathway">EXPLORE THE OPPORTUNITY</Link>
            <Link className="vto-button vto-button-outline" href="/plans">SEE HOW TO JOIN</Link>
          </div>
        </div>
      </section>

      <section className="vto-container vto-section vto-business">
        <div className="vto-business-copy">
          <div className="vto-kicker">A BUSINESS YOU CAN BUILD</div>
          <h2>Learn to attract.<br /><span>Connect. Grow with purpose.</span></h2>
          <p>Develop your reseller business, understand your assigned rights and learn how to introduce customers to the VaultTrades digital-products portfolio. Digital products and resources support the wider business opportunity. Individual product names and technical details are available after membership access.</p>
          <p>As members progress, eligible plans may provide access to a wider set of tools, products and network-building opportunities. The specific access and terms are presented with each membership option.</p>
        </div>
        <div className="vto-business-list">
          {[
            ["01", "UNDERSTAND", "Get clear on the value, the process and the people the ecosystem is designed to serve."],
            ["02", "BUILD CONNECTIONS", "Develop communication skills and meaningful relationships through useful information."],
            ["03", "CREATE OPPORTUNITY", "Explore membership and selected digital products in a way that fits the needs of each person."],
            ["04", "SCALE WITH STRUCTURE", "Learn how a network and approved affiliate relationships can be developed over time."],
          ].map(([number, title, description]) => (
            <div className="vto-business-row" key={number}><span>{number}</span><div><b>{title}</b><p>{description}</p></div></div>
          ))}
        </div>
      </section>

      <OpportunityIncomeSection />

      <section className="vto-plans-section" id="master-reseller-plans">
        <div className="vto-plans-inner">
          <div className="vto-plans-heading">
            <div className="vto-kicker">CHOOSE YOUR MASTER RESELLER PLAN</div>
            <h2>Three plans. <em>One business opportunity.</em></h2>
            <p>Each digital-product purchase includes Master Reseller Rights under the applicable terms, 24 months of digital-product access, onboarding, learning resources and business-building support.</p>
          </div>
          <div className="vto-plans-grid">
            <article className="vto-plan-card">
              <span>PLAN 1 · ENTRY LEVEL</span><h3>Nexus</h3><strong>$120 <small>USD · once-off</small></strong>
              <p>Start your branded digital-products business with the core product and Nexus-level feature access.</p>
              <ul><li>Master Reseller Rights</li><li>24 months of core digital-product access with Nexus-level eligibility</li><li>Partner onboarding and the Five Steps business guide</li><li>Learning, marketing and support resources</li><li>Master Reseller commission eligibility up to $120 per qualifying sale</li></ul>
              <a href="/membership/checkout?plan=nexus">Choose Nexus <b>→</b></a>
            </article>
            <article className="vto-plan-card featured">
              <span>PLAN 2 · EXPANDED ACCESS</span><h3>Nexus Plus</h3><strong>$220 <small>USD · once-off</small></strong>
              <p>Everything in Nexus, with expanded core product eligibility and the Trading Journal.</p>
              <ul><li>Everything included in Nexus</li><li>Expanded core digital-product access for 24 months</li><li>Trading Journal</li><li>Partner onboarding, marketing and learning resources</li><li>Master Reseller commission eligibility up to $220 per qualifying sale</li></ul>
              <a href="/membership/checkout?plan=nexus_plus">Choose Nexus Plus <b>→</b></a>
            </article>
            <article className="vto-plan-card">
              <span>PLAN 3 · FULL AVAILABLE ACCESS</span><h3>Vortex</h3><strong>$520 <small>USD · once-off</small></strong>
              <p>The highest plan, with full available core product access and additional tools.</p>
              <ul><li>Everything included in Nexus Plus</li><li>24 months of access to all currently available core product features</li><li>Trading Journal</li><li>Additional risk-management and position-sizing tools</li><li>Master Reseller commission eligibility up to $520 per qualifying sale</li></ul>
              <a href="/membership/checkout?plan=vortex">Choose Vortex <b>→</b></a>
            </article>
          </div>
          <div className="vto-plan-costs">
            <div><span>DIGITAL PRODUCT · ONCE-OFF</span><strong>Nexus $120 · Nexus Plus $220 · Vortex $520</strong></div>
            <div><span>DOMAIN SETUP</span><strong>$30 USD</strong></div>
            <div><span>WEBSITE SETUP</span><strong>$39 USD</strong></div>
            <p><strong>First-year total:</strong> Nexus $189 · Nexus Plus $289 · Vortex $589. Domain and website setup are separate services. Any optional additional service or subscription, if selected, is separate and should be reviewed before purchase.</p>
          </div>
          <p className="vto-plan-note">You may promote all three digital-product plans. Your own active plan sets the maximum Master Reseller commission you can earn on a qualifying sale. Commission is paid only after a completed qualifying sale and referral attribution have been verified. Income is not guaranteed.</p>
        </div>
      </section>


      <section className="vto-mid-cta">
        <div className="vto-container vto-mid-cta-inner">
          <div><div className="vto-kicker">TAKE THE NEXT STEP</div><h2>Explore the structure.<br /><span>Decide if it fits you.</span></h2></div>
          <div className="vto-mid-cta-actions">
            <Link className="vto-button vto-button-gold" href="/start">EXPLORE THE OPPORTUNITY</Link>
            <Link className="vto-button vto-button-outline" href="/plans">SEE HOW TO JOIN</Link>
          </div>
        </div>
      </section>

      <VaultTradesFaq />

      <section className="vto-final">
        <div className="vto-container">
          <div className="vto-kicker">YOUR NEXT STEP</div>
          <h2>Ready to explore<br /><span>your options?</span></h2>
          <p>Discover how the VaultTrades opportunity works, what you can build over time and the next step to explore when you are ready.</p>
          <div className="vto-final-actions"><Link className="vto-button vto-button-gold" href="/plans">EXPLORE MEMBERSHIP OPTIONS</Link></div>
          <small>Trading involves risk and losses are possible. Past performance does not guarantee future results. Trading returns and business commissions are not guaranteed and depend on market outcomes, qualifying activity and the applicable terms.</small>
        </div>
      </section>

    </main>
  );
}

