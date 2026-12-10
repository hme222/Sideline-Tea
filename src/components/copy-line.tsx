"use client";

import { useState } from "react";

// A line of text with a button that copies it, for pasting into a group chat.
// Says whether the copy worked, because clipboard access can be refused.
export function CopyLine({ text }: { text: string }) {
  const [outcome, setOutcome] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setOutcome("copied");
    } catch {
      setOutcome("failed");
    }
  }

  return (
    <div className="copy-line">
      <blockquote>{text}</blockquote>
      <button type="button" className="btn secondary" onClick={copy}>
        Copy this line
      </button>
      <p
        role="status"
        className={outcome === "failed" ? "field-error" : "hint"}
      >
        {outcome === "copied" && "Copied. Paste it wherever you like."}
        {outcome === "failed" &&
          "Could not copy. Select the line and copy it yourself."}
      </p>
    </div>
  );
}
