import type { Metadata } from "next";
import Link from "next/link";
import { TERMS } from "@/lib/terms";

export const metadata: Metadata = { title: "Football in 60 seconds" };

// A short primer for someone new to the game. The wording comes from the same terms the rest
// of the app explains in place, so the two can never disagree. It has no data of its own.
const STEPS = [
  {
    title: "You pick who wins",
    body: TERMS.pickem.meaning,
  },
  {
    title: "Which team is which",
    body: TERMS.homeAway.meaning,
  },
  {
    title: "Then say how sure you are",
    body: TERMS.confidence.meaning,
  },
  {
    title: "Picks lock at kickoff",
    body: `${TERMS.locked.meaning} Once a game is over, update the schedule from the games page to bring in the final score and your result.`,
  },
] as const;

export default function StartPage() {
  return (
    <>
      <h1>Football in 60 seconds</h1>
      <p>
        Everything you need to make your first pick. You will pick up the rest
        as you go, and every term is explained where it appears.
      </p>
      <ol className="card-list">
        {STEPS.map((step, index) => (
          <li key={step.title} className="card">
            <p className="eyebrow">Step {index + 1}</p>
            <h2>{step.title}</h2>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <p>
        When you are ready, <Link href="/games">make your first pick</Link>.
        Then <Link href="/tea">the tea</Link> gives you the football news in
        plain language, so you know what people are talking about.
      </p>
    </>
  );
}
