import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Global Master Reseller | VaultTrades VE",
  description: "Secure activation information for verified Global Master Reseller purchases.",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default function GlobalMasterResellerActivationPage() {
  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground">
      <section className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-3 text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-amber-500">VAULTTRADES VE</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Global Master Reseller Opportunity</h1>
          <p className="text-sm text-muted-foreground">Discover · Trade · Grow</p>
        </header>

        <div className="rounded-2xl border p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-amber-600">PURCHASE ACTIVATION</p>
            <h2 className="text-2xl font-semibold">Welcome to your next step</h2>
            <p className="leading-7 text-muted-foreground">
              This secure page is reserved for customers whose Global Master Reseller Opportunity
              purchase has been confirmed by an authorised marketplace.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-5 space-y-2">
            <h3 className="font-semibold">Verified purchase access required</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Your marketplace must provide a unique purchase activation key after confirming
              payment. A page address, browser referral, order screenshot or typed purchase
              reference alone does not activate an account.
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              Activation is not available until your secure purchase key has been issued and
              validated. No profile or reseller entitlement can be created from this page alone.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border p-4 space-y-1">
              <p className="text-sm font-semibold">Global Master Reseller Rights</p>
              <p className="text-sm text-muted-foreground">Granted only after verified purchase activation.</p>
            </div>
            <div className="rounded-xl border p-4 space-y-1">
              <p className="text-sm font-semibold">Your VaultTrades profile</p>
              <p className="text-sm text-muted-foreground">Created securely after the purchase credential is validated.</p>
            </div>
            <div className="rounded-xl border p-4 space-y-1">
              <p className="text-sm font-semibold">Resellers Knowledge Base</p>
              <p className="text-sm text-muted-foreground">Available through your existing VaultTrades profile after activation.</p>
            </div>
            <div className="rounded-xl border p-4 space-y-1">
              <p className="text-sm font-semibold">Partner website and domain</p>
              <p className="text-sm text-muted-foreground">Setup begins through onboarding after your profile is activated.</p>
            </div>
          </div>

          <div className="border-t pt-5">
            <p className="text-sm text-muted-foreground">
              If you have completed your purchase but have not received your unique activation
              link, please contact the marketplace through which you placed your order.
            </p>
          </div>
        </div>

        <footer className="text-center text-xs text-muted-foreground">
          VAULTTRADES VE · Secure purchase activation
        </footer>
      </section>
    </main>
  );
}
