"use client";

import { useState } from "react";

export function CopyEmailButton({ email }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = email;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textArea);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className="chamfer-btn inline-flex items-center gap-2 px-4 py-3 bg-[rgba(26,20,50,0.66)] backdrop-blur-md border border-[var(--rule-alpine-strong)] text-[var(--alpine-snow)] font-mono text-[11.5px] uppercase tracking-[0.12em] hover:border-[var(--alpine-snow)] transition-colors cursor-pointer"
    >
      {copied ? (
        <>
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-[var(--summit-amber-soft)]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M3 8.5 L6.5 12 L13 4.5" />
          </svg>
          <span>Copied</span>
        </>
      ) : (
        <>
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="5" y="5" width="8.5" height="8.5" />
            <path d="M11 5 V2.5 H2.5 V11 H5" />
          </svg>
          <span>Copy Email</span>
        </>
      )}
    </button>
  );
}
