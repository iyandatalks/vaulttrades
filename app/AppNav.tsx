"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import SiteLanguageSelector from "./SiteLanguageSelector";

const publicTabs = [
  { href: "/", label: "Home" },
  { href: "/profile", label: "Profile" },
];

export default function AppNav() {
  const pathname = usePathname();
  const [isPartnerSubdomain, setIsPartnerSubdomain] = useState(false);

  useEffect(() => {
    const host = window.location.hostname.toLowerCase();
    setIsPartnerSubdomain(host.endsWith(".vaulttradesve.com") && host !== "www.vaulttradesve.com");
  }, []);

  if (isPartnerSubdomain) return null;

  return (
    <header className="vt-site-header">
      <div className="vt-nav-inner">
        <Link href="/" className="vt-nav-brand-block" aria-label="VaultTrades home">
          <span className="vt-nav-brand">VAULTTRADES</span>
          <span className="vt-nav-tagline">Built by Traders.</span>
          <span className="vt-nav-slogan">Focus. Discipline. Consistency.</span>
        </Link>
        <nav className="vt-nav-links" aria-label="VaultTrades navigation">
          {publicTabs.map(tab => {
            const tabPath = tab.href.split("?")[0];
            const active = pathname === tabPath || (tabPath !== "/" && pathname.startsWith(tabPath));
            return <Link key={tab.href} href={tab.href} className={"vt-nav-link" + (active ? " active" : "")}>{tab.label}</Link>;
          })}
          <SiteLanguageSelector />
        </nav>
      </div>
    </header>
  );
}
