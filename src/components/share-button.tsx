"use client";

import { useState, useSyncExternalStore } from "react";

// Opens the phone's own share sheet (messages, group chats) where the browser has one.
// Where it does not, nothing is shown and the copy button next to it does the job.
const subscribe = () => () => {};
const canShare = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

export function ShareButton({ text, title }: { text: string; title: string }) {
  const available = useSyncExternalStore(subscribe, canShare, () => false);
  const [outcome, setOutcome] = useState<"idle" | "shared" | "failed">("idle");

  if (!available) return null;

  async function share() {
    try {
      await navigator.share({ title, text });
      setOutcome("shared");
    } catch (error) {
      // Closing the share sheet is not an error.
      if (error instanceof DOMException && error.name === "AbortError") {
        setOutcome("idle");
      } else {
        setOutcome("failed");
      }
    }
  }

  return (
    <>
      <button type="button" className="btn primary" onClick={share}>
        Share to a chat
      </button>
      <p
        role="status"
        className={outcome === "failed" ? "field-error" : "hint"}
      >
        {outcome === "shared" && "Sent to your share sheet."}
        {outcome === "failed" &&
          "Sharing did not work. Copy the line below instead."}
      </p>
    </>
  );
}
