import MembershipDeliveryPage from "../components/MembershipDeliveryPage";

export const metadata = { title: "Vortex Product Delivery | VaultTrades VE", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function VortexDeliveryPage() {
  return <MembershipDeliveryPage product="vortex" />;
}
