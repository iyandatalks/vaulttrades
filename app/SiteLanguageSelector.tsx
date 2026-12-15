"use client";

import { useEffect, useState } from "react";

const languages = [
  { code: "en", label: "English" },
  { code: "af", label: "Afrikaans" },
  { code: "zu", label: "isiZulu" },
  { code: "xh", label: "isiXhosa" },
  { code: "fr", label: "Français" },
  { code: "pt", label: "Português" },
  { code: "es", label: "Español" },
  { code: "ve", label: "Tshivenda" },
  { code: "st", label: "Sesotho" },
  { code: "ts", label: "XiTsonga" },
];

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (options: Record<string, unknown>, elementId: string) => unknown;
      };
    };
  }
}

function writeLanguageCookie(value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const domain = window.location.hostname.endsWith("vaulttradesve.com") ? "; Domain=.vaulttradesve.com" : "";
  document.cookie = "googtrans=" + value + "; Path=/; Max-Age=31536000; SameSite=Lax" + domain + secure;
}

export default function SiteLanguageSelector({ floating = false }: { floating?: boolean }) {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )googtrans=([^;]+)/);
    if (match) {
      const parts = decodeURIComponent(match[1]).split("/");
      if (parts.length > 2 && languages.some(item => item.code === parts[2])) setLanguage(parts[2]);
    }

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      new window.google.translate.TranslateElement(
        { pageLanguage: "en", includedLanguages: "af,zu,xh,fr,pt,es,ve,st,ts", autoDisplay: false },
        "google_translate_element"
      );
    };

    if (!document.querySelector('script[data-vt-google-translate="true"]')) {
      const script = document.createElement("script");
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      script.dataset.vtGoogleTranslate = "true";
      document.head.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
    }
  }, []);

  function changeLanguage(next: string) {
    setLanguage(next);
    writeLanguageCookie(next === "en" ? "/en/en" : "/en/" + next);
    window.location.reload();
  }

  return (
    <>
      <label className={floating ? "vt-language-control vt-language-floating" : "vt-language-control"}>
        <span aria-hidden="true">◎</span>
        <span className="vt-language-label">Language</span>
        <select aria-label="Select website language" value={language} onChange={event => changeLanguage(event.target.value)}>
          {languages.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
        </select>
      </label>
      <div id="google_translate_element" aria-hidden="true" />
      <style jsx global>{`
        .vt-language-control{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid rgba(212,166,55,.38);border-radius:7px;background:#080d17;color:#e2c16e;font-size:11px;font-weight:800;white-space:nowrap}
        .vt-language-control select{max-width:125px;border:0;outline:0;background:transparent;color:#f4f6fb;font:inherit;cursor:pointer}
        .vt-language-control option{background:#080d17;color:#f4f6fb}
        .vt-language-control>span:first-child{font-size:15px}
        .vt-language-floating{position:fixed;z-index:1000;top:14px;right:20px;box-shadow:0 5px 20px rgba(0,0,0,.28)}
        #google_translate_element{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
        .goog-te-banner-frame,.goog-te-balloon-frame,.goog-tooltip,.goog-te-menu-frame{display:none!important}
        .goog-text-highlight{background:transparent!important;box-shadow:none!important}
        body{top:0!important}
        .vt-event-page .vte-teaser-rule,.vt-event-page .vte-step{position:relative;isolation:isolate;overflow:visible}
        .vt-event-page .vte-step>span,.vt-event-page .vte-step>p{position:relative;z-index:1}
        .vt-event-page .vte-step .goog-tooltip,.vt-event-page .vte-step .goog-text-highlight{display:none!important;visibility:hidden!important}
        .goog-logo-link,.goog-te-gadget{display:none!important}
        @media(max-width:600px){.vt-language-control{padding:6px 8px;font-size:10px}.vt-language-control select{max-width:104px}.vt-language-floating{top:10px;right:10px}}
      `}</style>
    </>
  );
}
