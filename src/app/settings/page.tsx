import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { signOut } from "@/app/auth-actions";
import { Loading } from "@/components/loading";
import { requireUser } from "@/lib/auth";
import { findTeam } from "@/lib/nfl-teams";
import { showPrimerAgain } from "./actions";

export const metadata: Metadata = { title: "Settings" };

// The quiet corner: who she is signed in as, ways back to the basics, and where the style guide lives.
export default function SettingsPage() {
  return (
    <>
      <h1>Settings</h1>
      <Suspense fallback={<Loading label="Opening your settings…" />}>
        <SettingsContent />
      </Suspense>
    </>
  );
}

async function SettingsContent() {
  const user = await requireUser();
  const primerHidden = (await cookies()).get("primer")?.value === "seen";
  const team = user.favoriteTeam
    ? (findTeam(user.favoriteTeam)?.name ?? null)
    : null;

  return (
    <>
      <section aria-labelledby="account-heading" className="card stack">
        <h2 id="account-heading">Your account</h2>
        <dl className="details">
          <dt>Name</dt>
          <dd>{user.displayName}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Team on at your place</dt>
          <dd>
            {team ?? "Not chosen"} <Link href="/tea">Change it on The tea</Link>
          </dd>
        </dl>
        <form action={signOut}>
          <button type="submit" className="btn secondary">
            Sign out
          </button>
        </form>
      </section>

      <section aria-labelledby="help-heading" className="card stack">
        <h2 id="help-heading">New to football?</h2>
        <p>
          <Link href="/start">Football in 60 seconds</Link> covers the four
          things you need before your first pick.
        </p>
        {primerHidden && (
          <form action={showPrimerAgain} className="stack">
            <p className="hint">
              You hid the welcome card on the games page. Bring it back if you
              want it there again.
            </p>
            <button type="submit" className="btn secondary">
              Show the welcome card again
            </button>
          </form>
        )}
      </section>

      <section aria-labelledby="about-heading" className="card stack">
        <h2 id="about-heading">About this app</h2>
        <p>
          The{" "}
          {/* A plain link on purpose: the style guide is a static page, not an app route. */}
          <a href="/design-system">design system</a> is the style guide behind
          every color, size and button here, shown in light and dark.
        </p>
        <p className="hint">
          Your picks are private to your account. The tea is real football news
          rewritten in plain words.
        </p>
      </section>
    </>
  );
}
