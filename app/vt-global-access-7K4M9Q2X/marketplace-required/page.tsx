import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Purchase confirmation required | VaultTrades VE",
  description: "Instructions for customers who need to confirm a Global Master Reseller purchase.",
  robots: { index: false, follow: false, nocache: true },
};

export default function MarketplaceRequiredPage() {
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
            You cannot access the Global Master Reseller purchase activation instructions from a
            public or unverified visit. If you have purchased this opportunity, please return to
            the marketplace where you placed your order and contact its support team to confirm
            your payment and obtain your authorised purchase activation link.
          </p>
          <p className="leading-7 text-muted-foreground">
            VaultTrades cannot verify a purchase from a typed web address, search-engine result,
            screenshot or order reference alone. No account, reseller rights or partner access
            will be created from this visit.
          </p>
          <p className="text-sm text-muted-foreground">
            Once the marketplace has confirmed your purchase, follow the unique activation
            instructions supplied for your order.
          </p>
        </div>
        <footer className="text-center text-xs text-muted-foreground">
          VAULTTRADES VE · Secure purchase verification
        </footer>
      </section>
    </main>
  );
}
