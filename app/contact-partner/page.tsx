import PartnerNetworkSection from "../PartnerNetworkSection";

export const dynamic = "force-dynamic";

function resolvePartnerDestination(value?: string) {
  const next = String(value || "").trim();
  if (next === "/opportunity" || next === "/opportunity#income-streams") return next;
  const match = next.match(/^\/membership\/checkout\?plan=(nexus|nexus_plus|vortex)$/);
  if (match) return next;
  return "/opportunity";
}

export default async function ContactPartnerPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = resolvePartnerDestination(params.next);
  return (
    <main style={{ minHeight: "70vh", background: "#070a11", padding: "36px 20px 70px" }}>
      <div style={{ width: "min(1180px,100%)", margin: "0 auto", color: "#f6f4ef" }}>
        <div style={{ color: "#d7b45a", fontSize: 11, fontWeight: 800, letterSpacing: ".18em" }}>AUTHORISED VAULTTRADES ACCESS</div>
        <h1 style={{ fontSize: "clamp(34px,5vw,56px)", lineHeight: 1.05, margin: "14px 0" }}>Continue on an authorised partner website.</h1>
        <p style={{ color: "#aab3c2", maxWidth: 760, lineHeight: 1.8 }}>
          VaultTrades provides the platform and product infrastructure. The business opportunity is explained and all partner transactions are completed through an approved partner website. Choose an active partner below to continue. You cannot join or complete an opportunity purchase directly through this main VaultTrades website.
        </p>
      </div>
      <PartnerNetworkSection nextPath={nextPath} />
    </main>
  );
}
