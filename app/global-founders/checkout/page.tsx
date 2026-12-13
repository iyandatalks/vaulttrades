import { redirect } from "next/navigation";

export const metadata = {
  title: "Global Opportunity Order Form | VaultTrades",
  description: "Complete your VaultTrades Global Opportunity order details before secure payment.",
};

export default async function GlobalFoundersCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  const referralCode = String(params.ref ?? "").trim().toUpperCase();
  redirect("/membership/checkout?plan=global" + (referralCode ? "&ref=" + encodeURIComponent(referralCode) : ""));
}
