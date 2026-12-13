import { permanentRedirect } from "next/navigation";

// This legacy route has been retired. Send visitors and search crawlers to the current homepage.
export default function HowItWorksPage() {
  permanentRedirect("/");
}
