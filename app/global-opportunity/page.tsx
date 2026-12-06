import { redirect } from "next/navigation";

export default async function GlobalOpportunityAlias({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const params = await searchParams;
  const query = params.ref ? `?ref=${encodeURIComponent(params.ref)}` : "";
  redirect(`/womens-provincial-founders${query}`);
}
