"use client";

import { useState } from "react";
import Link from "next/link";

export default function JoinCommunityClient() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loginHref, setLoginHref] = useState("/auth/login?next=%2Fcommunity%2Fjoin");
  const [registerHref, setRegisterHref] = useState("/auth/register?next=%2Fcommunity%2Fjoin");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  async function continueToPayment() {
    setBusy(true);
    setError("");
    try {
      if (!displayName.trim() || !/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
        throw new Error("Enter your preferred display name and a username (3–24 letters, numbers or underscores).");
      }
      const referralCode = new URLSearchParams(window.location.search).get("ref") || "";
      const returnPath = window.location.pathname + window.location.search;
      setLoginHref(`/auth/login?next=${encodeURIComponent(returnPath)}`);
      setRegisterHref(`/auth/register?ref=${encodeURIComponent(referralCode)}&next=${encodeURIComponent(returnPath)}`);
      let avatarUrl = "";
      if (avatarFile) {
        const photoForm = new FormData();
        photoForm.set("photo", avatarFile);
        const photoResponse = await fetch("/api/community/profile-photo", { method: "POST", body: photoForm });
        const photoResult = await photoResponse.json().catch(() => ({}));
        if (!photoResponse.ok) throw new Error(photoResult.error || "Your profile photo could not be uploaded.");
        avatarUrl = photoResult.avatarUrl || "";
      }
      const response = await fetch("/api/community/join-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode, displayName: displayName.trim(), username: username.trim(), avatarUrl }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sign in to continue.");
      window.location.assign(result.paymentUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to prepare payment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ minHeight: "calc(100vh - 64px)", background: "#050812", color: "#f4f6fb", display: "grid", placeItems: "center", padding: 24 }}>
      <section style={{ width: "100%", maxWidth: 620, padding: 32, borderRadius: 16, border: "1px solid rgba(212,166,55,.3)", background: "#0a0f1c" }}>
        <div style={{ color: "#d4a637", fontSize: 11, fontWeight: 900, letterSpacing: ".16em" }}>VAULTTRADES COMMUNITY</div>
        <h1 style={{ margin: "12px 0", fontSize: 36 }}>Join the Community.</h1>
        <p style={{ color: "#d3d9e5", lineHeight: 1.75 }}>A once-off joining payment of <strong style={{ color: "#f0cf75" }}>$10 USD</strong> gives you eligibility for Community membership. Your payment is verified by PayPal, and your Community access is granted once payment is verified.</p>
        <ul style={{ color: "#c4ccda", lineHeight: 1.9, paddingLeft: 20 }}>
          <li>Community Feed</li>
          <li>Read-only Member Discussions</li>
          <li>Community Leaderboard</li>
        </ul>

        <label style={{ display: "grid", gap: 7, marginTop: 16, color: "#d3d9e5", fontSize: 13 }}>Preferred display name<input required maxLength={60} value={displayName} onChange={event => setDisplayName(event.target.value)} placeholder="How should the community address you?" style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #394456", background: "#070c14", color: "#f4f6fb" }} /></label>
        <label style={{ display: "grid", gap: 7, marginTop: 12, color: "#d3d9e5", fontSize: 13 }}>Username<input required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]{3,24}" value={username} onChange={event => setUsername(event.target.value.replace(/[^A-Za-z0-9_]/g, ""))} placeholder="Choose a username" style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #394456", background: "#070c14", color: "#f4f6fb" }} /></label>
        <label style={{ display: "grid", gap: 7, marginTop: 12, color: "#d3d9e5", fontSize: 13 }}>Profile photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setAvatarFile(event.target.files?.[0] ?? null)} style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #394456", background: "#070c14", color: "#f4f6fb" }} /></label>
        <button onClick={() => void continueToPayment()} disabled={busy || !displayName.trim() || !/^[A-Za-z0-9_]{3,24}$/.test(username.trim())} style={{ width: "100%", marginTop: 14, padding: "15px 18px", border: 0, borderRadius: 9, background: "#d4a637", color: "#080d18", fontWeight: 900, cursor: busy ? "wait" : "pointer" }}>
          {busy ? "Preparing secure payment…" : "Pay $10 once-off with PayPal"}
        </button>
        {error && <div role="alert" style={{ marginTop: 14, padding: 12, borderRadius: 8, background: "#24151a", color: "#ffd2d2", lineHeight: 1.6 }}>{error} <Link href={loginHref} style={{ color: "#f0cf75", textDecoration: "underline" }}>Sign in</Link> or <Link href={registerHref} style={{ color: "#f0cf75", textDecoration: "underline" }}>create an account</Link>.</div>}

      </section>
    </main>
  );
}
