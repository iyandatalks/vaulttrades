import MembershipDeliveryPage from "../components/MembershipDeliveryPage";

export const metadata = { title: "Nexus Plus Product Delivery | VaultTrades VE", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function NexusPlusDeliveryPage() {
  return <MembershipDeliveryPage product="nexus_plus" />;
}
