import { redirect } from "next/navigation";

export const metadata = {
  title: "PayPal Checkout | VaultTrades Global Founders",
  description: "Continue to the secure PayPal payment for the VaultTrades Global Founders opportunity.",
};

export default function GlobalFoundersCheckoutPage() {
  redirect("https://www.paypal.com/ncp/payment/GZ6JRVPCET6KC");
}
