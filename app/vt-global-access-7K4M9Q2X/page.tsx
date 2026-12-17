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
          <h2 className="text-xl font-semibold">This page is available to confirmed purchasers only.</h2>
          <p className="leading-7 text-muted-foreground">
            If you have purchased the Global Master Reseller Opportunity, return to the marketplace
            where you placed your order and contact its support team to confirm your payment and
            obtain your authorised purchase activation link.
          </p>
          <p className="leading-7 text-muted-foreground">
            A typed web address, search-engine result, browser referral, screenshot or order
            reference alone cannot verify a purchase. No VaultTrades profile, reseller rights or
            partner access can be created from this visit.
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
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Global Master Reseller Opportunity</h1>
          <p className="text-sm text-muted-foreground">Discover · Trade · Grow</p>
          <p className="inline-flex rounded-full border border-amber-500/40 px-3 py-1 text-xs font-semibold tracking-wide text-amber-600">
            ADMIN PREVIEW · CUSTOMER-FACING INFORMATION
          </p>
        </header>

        <section className="rounded-2xl border p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-semibold tracking-wide text-amber-600">GLOBAL BUSINESS OPPORTUNITY</p>
            <h2 className="text-2xl font-semibold sm:text-3xl">Your Global Master Reseller Opportunity</h2>
            <p className="text-2xl font-bold">US$1,200 USD <span className="text-base font-medium text-muted-foreground">· Once-off purchase</span></p>
            <p className="leading-7 text-muted-foreground">
              One global opportunity. One worldwide business. Your purchase gives you Global
              Master Reseller status and the rights and resources described below, subject to
              successful marketplace payment verification and VaultTrades activation.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-5 space-y-2">
            <h3 className="font-semibold">What is included in your opportunity</h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Global Master Reseller Rights to use and resell eligible VaultTrades digital products.</li>
              <li>Access to eligible VaultTrades digital products and tools, including the Wealth Builder, for the 24-month digital-product access term.</li>
              <li>Automatic creation of your VaultTrades customer and partner profile after verified payment and successful activation.</li>
              <li>Access to the Resellers Knowledge Base, partner onboarding and training resources.</li>
              <li>Seven-day mentorship as part of the opportunity onboarding.</li>
              <li>Access to eligible future digital products and learning resources made available during your access term.</li>
              <li>Eligibility to apply for marketplace listing, subject to separate VaultTrades approval. A marketplace listing is not guaranteed.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xl font-semibold">Your VaultTrades profile after activation</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <article className="rounded-xl border p-4">
                <p className="text-sm font-semibold">My Resellers Program</p>
                <p className="mt-1 text-sm text-muted-foreground">Global Master Reseller · Approved / Active · US$1,200 once-off</p>
                <p className="mt-2 text-sm text-muted-foreground">Your Global Master Reseller Rights are active once your purchase has been verified and your profile activated.</p>
              </article>
              <article className="rounded-xl border p-4">
                <p className="text-sm font-semibold">My Resellers Knowledge Base</p>
                <p className="mt-1 text-sm text-muted-foreground">Access through your existing VaultTrades profile after activation.</p>
              </article>
              <article className="rounded-xl border p-4">
                <p className="text-sm font-semibold">My Partner Website</p>
                <p className="mt-1 text-sm text-muted-foreground">Not Active Yet · Pending onboarding and setup.</p>
              </article>
              <article className="rounded-xl border p-4">
                <p className="text-sm font-semibold">My Domain</p>
                <p className="mt-1 text-sm text-muted-foreground">Not Active Yet · Pending onboarding and setup.</p>
              </article>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold">Partner website and domain setup</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Your partner website and domain are arranged through the onboarding process and
              remain marked as pending until the required setup information is received and
              approved. Website and domain setup services are separate from the US$1,200 once-off
              opportunity price. Applicable service and renewal charges are communicated during
              setup; no additional service is activated without the required confirmation.
            </p>
          </div>

          <div className="rounded-xl border p-5 space-y-2">
            <h3 className="font-semibold">How purchase activation works</h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Complete checkout for the Global Master Reseller Opportunity through the marketplace.</li>
              <li>The marketplace confirms the payment and supplies an authorised, unique purchase activation link or key.</li>
              <li>VaultTrades validates the purchase credential before creating your profile and applying the Global Master Reseller entitlement.</li>
              <li>Sign in to your VaultTrades profile to access the Resellers Knowledge Base and continue onboarding.</li>
            </ol>
            <p className="text-sm leading-6 text-muted-foreground">
              A page address, browser referral, screenshot or typed order reference alone is not
              proof of payment and cannot activate an account.
            </p>
          </div>

          <p className="border-t pt-5 text-sm leading-6 text-muted-foreground">
            If you have completed checkout but have not received your unique activation link,
            contact the marketplace through which you placed your order to confirm payment and
            request the authorised activation credential.
          </p>
        </section>

        <p className="text-center text-xs text-muted-foreground">
          VAULTTRADES VE · Global Master Reseller Opportunity
        </p>
      </section>
    </main>
  );
}
