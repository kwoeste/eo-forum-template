"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { SETUP_PROMPT } from "@/lib/prompt";

export function CopyPrompt() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SETUP_PROMPT);
    } catch {
      const area = document.createElement("textarea");
      area.value = SETUP_PROMPT;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    trackEvent("copy_prompt");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 sm:px-5">
        <p className="text-sm font-medium text-stone-900">Ready-to-paste setup prompt</p>
        <button
          type="button"
          onClick={copy}
          className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
        >
          {copied ? "Copied!" : "Copy prompt"}
        </button>
      </div>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap px-4 py-4 text-[13px] leading-6 text-stone-700 sm:px-5">
        {SETUP_PROMPT}
      </pre>
    </div>
  );
}
