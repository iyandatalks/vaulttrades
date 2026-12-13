"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import AppNav from "./AppNav";
import VaultTradesFooter from "./VaultTradesFooter";
import SitePromotionPopup from "./SitePromotionPopup";
import SiteLanguageSelector from "./SiteLanguageSelector";

export default function MarketingShell({ children }: { children: ReactNode }) {
  const [isPartnerSubdomain, setIsPartnerSubdomain] = useState(false);

  useEffect(() => {
    const host = window.location.hostname.toLowerCase();
    setIsPartnerSubdomain(host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com");
  }, []);

  return (
    <div className="vt-site-shell">
      <AppNav />
      {isPartnerSubdomain && <SiteLanguageSelector floating />}
      <div className="vt-site-content">{children}</div>
      <VaultTradesFooter />
      <SitePromotionPopup />
    </div>
  );
}
