import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Global Master Reseller Opportunity | VaultTrades VE",
  description: "Global Master Reseller Opportunity purchase information and onboarding.",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

async function isVaultTradesAdmin() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : supabase;
    const { data: profile, error } = await db
      .from("users")
      .select("role")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    return !error && profile?.role === "admin";
  } catch {
    return false;
  }
}

function MarketplaceNotice() {
  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground">
      <section className="mx-auto max-w-2xl space-y-8">
        <header className="space-y-3 text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-amber-500">VAULTTRADES VE</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Purchase confirmation required</h1>
          <p className="text-sm text-muted-foreground">Discover · Trade · Grow</p>
        </header>
        <div className="rounded-2xl border p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-semibold">This delivery link is not authorised.</h2>
          <p className="leading-7 text-muted-foreground">
            This page is reserved for customers whose Global Master Reseller Opportunity purchase
            has been verified. No authorised purchase was verified for this visit, so the digital
            product and reseller access have not been released.
          </p>
          <p className="leading-7 text-muted-foreground">
            Entering or discovering this address does not create a purchase, customer profile,
            licence or reseller entitlement.
          </p>
        </div>
        <footer className="text-center text-xs text-muted-foreground">
          VAULTTRADES VE · Secure purchase verification
        </footer>
      </section>
    </main>
  );
}

export default async function GlobalMasterResellerActivationPage() {
  const isAdmin = await isVaultTradesAdmin();
  if (!isAdmin) return <MarketplaceNotice />;

  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground">
      <section className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-3 text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-amber-500">VAULTTRADES VE</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Welcome to VaultTrades Global</h1>
          <p className="text-sm text-muted-foreground">Discover · Trade · Grow</p>
        </header>

        <section className="rounded-2xl border p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold tracking-wide text-emerald-600">GLOBAL MASTER RESELLER · DIGITAL PRODUCT</p>
            <h2 className="text-2xl font-semibold sm:text-3xl">Your Global Master Reseller Opportunity</h2>
            <p className="leading-7 text-muted-foreground">
              Welcome. Your VaultTrades Global Master Reseller digital product gives you access
              to the reseller workspace, eligible digital products and partner learning resources
              for 24 months.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <a href="/member-portal" className="rounded-xl border p-5 transition-colors hover:bg-muted/40">
              <p className="text-xs font-semibold tracking-wide text-amber-600">YOUR DIGITAL PRODUCT</p>
              <h3 className="mt-2 text-lg font-semibold">Open Resellers Knowledge Base</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Go directly to your partner workspace, onboarding resources, training and eligible VaultTrades tools.</p>
              <span className="mt-4 inline-block text-sm font-semibold">Open Knowledge Base →</span>
            </a>
            <a href="/profile" className="rounded-xl border p-5 transition-colors hover:bg-muted/40">
              <p className="text-xs font-semibold tracking-wide text-amber-600">YOUR ACCOUNT</p>
              <h3 className="mt-2 text-lg font-semibold">Open My VaultTrades Profile</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Manage your profile and view your Global Master Reseller programme access.</p>
              <span className="mt-4 inline-block text-sm font-semibold">Open My Profile →</span>
            </a>
          </div>

          <div className="space-y-3">
            <h3 className="text-xl font-semibold">Included with your Global Opportunity</h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Global Master Reseller Rights for eligible VaultTrades digital products.</li>
              <li>24-month access to eligible VaultTrades digital products and tools, including the Wealth Builder.</li>
              <li>Access to the Resellers Knowledge Base, partner onboarding and training resources.</li>
              <li>Seven-day mentorship as part of your opportunity onboarding.</li>
              <li>Eligibility to apply for marketplace listing, subject to VaultTrades approval. A listing is not guaranteed.</li>
            </ul>
          </div>

          <div className="rounded-xl border p-5 space-y-2">
            <h3 className="font-semibold">Continue with your product</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Start with the Resellers Knowledge Base. It contains the onboarding guidance and
              resources for building and operating your VaultTrades reseller business. Your partner
              website and domain setup are arranged through the onboarding process; the first
              12 months are included in your initial purchase.
            </p>
            <a href="/member-portal" className="inline-flex rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-black">Continue to your Knowledge Base</a>
          </div>
        </section>

        <p className="text-center text-xs text-muted-foreground">VAULTTRADES VE · Discover · Trade · Grow</p>
      </section>
    </main>
  );
}
