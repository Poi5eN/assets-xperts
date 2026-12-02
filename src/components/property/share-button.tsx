"use client";

import { useState } from "react";

export function SharePropertyButton({ title, place }: { title: string; place: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    const text = `${title} (${place}) — Assets Xperts`;
    if (navigator.share) {
      try {
        await navigator.share({ title: text, url });
        return;
      } catch {
        // User cancelled or unsupported; fall back to copy
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <button type="button" onClick={share} className="btn btn-quiet">
      {copied ? "Link copied" : "Share property"}
    </button>
  );
}
