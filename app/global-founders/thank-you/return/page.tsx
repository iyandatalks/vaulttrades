import { permanentRedirect } from "next/navigation";

export default function LegacyGlobalFoundersReturnPage() {
  permanentRedirect("/thank-you/return");
}
