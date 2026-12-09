import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { NEWS_SOURCE } from "@/lib/news";
import { TeaPanel } from "./tea-panel";

export const metadata: Metadata = { title: "Today's tea" };

export default function TeaPage() {
  return (
    <>
      <h1>Today&rsquo;s tea</h1>
      <p>
        Real NFL headlines, rewritten for people who did not grow up watching football: what
        happened, what it means, and whether it touches one of your picks.
      </p>
      <p className="hint">
        Written by AI from today&rsquo;s {NEWS_SOURCE} headlines. &ldquo;Between the lines&rdquo;
        is a read, not reporting. Follow the source link for the full story.
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <TeaContent />
      </Suspense>
    </>
  );
}

async function TeaContent() {
  await requireUser();
  return <TeaPanel sourceName={NEWS_SOURCE} />;
}
