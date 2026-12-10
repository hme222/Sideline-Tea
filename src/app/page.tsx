import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Collage } from "@/components/collage";
import { getOptionalUser } from "@/lib/auth";
import { PITCH, TAGLINE } from "@/lib/terms";

// "Be in on it by" + "Sunday.": the last word carries the shimmer highlight.
const HEADLINE_END = TAGLINE.split(" ").at(-1) ?? "";
const HEADLINE_START = TAGLINE.slice(
  0,
  TAGLINE.length - HEADLINE_END.length,
).trim();

// The front door, for someone who has not joined yet. Everything fits in about
// one phone screen: the promise, the way in, how it works, and a taste of the tea.
// Signed-in users go straight to their games.
export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <SendSignedInUsersToGames />
      </Suspense>

      <div className="landing">
        <div className="words">
          <h1 className="hero display">
            {HEADLINE_START} <span className="mark">{HEADLINE_END}</span>
          </h1>
          <p className="lead">{PITCH}</p>
          <Link href="/sign-up" className="btn primary wide">
            Create your account
          </Link>
          <p className="hint">
            Already have one? <Link href="/sign-in">Sign in</Link>
          </p>
        </div>
        <figure className="collage-figure">
          <Collage />
          <figcaption className="credit">
            Photos by Dave Adamson and James Hoey on Unsplash.
          </figcaption>
        </figure>
      </div>

      <ol className="tiles" aria-label="How it works">
        <li>
          <span className="hint">Step 1</span>
          <strong>Pick a game</strong>
          <span>One tap. One team to root for.</span>
        </li>
        <li>
          <span className="hint">Step 2</span>
          <strong>Read the tea</strong>
          <span>Real news, plain words.</span>
        </li>
        <li>
          <span className="hint">Step 3</span>
          <strong>Have a take</strong>
          <span>Your record keeps score.</span>
        </li>
      </ol>

      <section aria-labelledby="sample-heading" className="card tea-item">
        <h2 id="sample-heading" className="eyebrow">
          What the tea sounds like
        </h2>
        <p>
          <strong>
            The quarterback just lost his{" "}
            <span className="mark">bodyguard</span>
          </strong>
        </p>
        <p>
          A team&rsquo;s left tackle is out for at least four games. He protects
          the quarterback&rsquo;s blind side, so expect more hits and faster
          throws.
        </p>
        <p className="hint">An example, not a real story.</p>
      </section>

      <ul className="tags" aria-label="What you will not find here">
        <li>No betting</li>
        <li>No homework</li>
        <li>Private to you</li>
        <li>A minute a day</li>
      </ul>
    </>
  );
}

async function SendSignedInUsersToGames() {
  if (await getOptionalUser()) redirect("/games");
  return null;
}
