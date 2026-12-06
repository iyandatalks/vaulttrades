import { permanentRedirect } from "next/navigation";

export default function LegacyGlobalFoundersThankYouPage() {
  permanentRedirect("/thank-you");
}
