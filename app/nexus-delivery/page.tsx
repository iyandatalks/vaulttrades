import MembershipDeliveryPage from "../components/MembershipDeliveryPage";

export const metadata = { title: "Nexus Product Delivery | VaultTrades VE", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function NexusDeliveryPage() {
  return <MembershipDeliveryPage product="nexus" />;
}
