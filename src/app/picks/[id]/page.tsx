import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Explain } from "@/components/explain";
import { Flash } from "@/components/flash";
import { Loading } from "@/components/loading";
import { ResultBadge } from "@/components/result-badge";
import { countPicks, getPick, pickedTeam } from "@/data/picks";
import { requireUser } from "@/lib/auth";
import { first, isId, type SearchParams } from "@/lib/params";
import { CONFIDENCE_LABELS } from "@/lib/terms";
import { formatKickoff } from "@/lib/time";
import { removePick } from "../actions";

export const metadata: Metadata = { title: "Pick" };

type Params = Promise<{ id: string }>;

export default function PickPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <>
      <p>
        <Link href="/picks">Back to my picks</Link>
      </p>
      <Suspense fallback={<Loading label="Loading pick…" />}>
        <PickContent params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const DONE_MESSAGES: Record<string, { kind: "ok" | "error"; text: string }> = {
  made: { kind: "ok", text: "Pick saved." },
  changed: { kind: "ok", text: "Pick updated." },
  locked: {
    kind: "error",
    text: "This pick was not removed. The game has kicked off, so the pick is locked.",
  },
};

async function PickContent({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  const { id } = await params;
  const pick = isId(id) ? await getPick(user.id, id) : null;
  if (!pick) notFound();
  const isFirstPick = (await countPicks(user.id)) === 1;
  const done = DONE_MESSAGES[first((await searchParams).done)];

  let outcome: string;
  if (pick.winner === "tie") outcome = "The game ended in a tie.";
  else if (pick.winner) {
    outcome = `${pick.winner === "away" ? pick.awayTeam : pick.homeTeam} won.`;
  } else if (pick.isLocked)
    outcome = "Kicked off. Waiting for the final result.";
  else outcome = "Not played yet.";

  return (
    <>
      <h1>
        {pick.awayTeam} at {pick.homeTeam}
      </h1>
      {done && <Flash kind={done.kind}>{done.text}</Flash>}
      {isFirstPick && (
        <section aria-labelledby="first-heading" className="card">
          <h2 id="first-heading">That is your first pick</h2>
          <p>
            You now have a team to root for. Next,{" "}
            <Link href="/tea">read today&rsquo;s tea</Link> so you know what
            people are talking about, or{" "}
            <Link href={`/games?week=${pick.week}`}>
              pick the rest of the week
            </Link>
            .
          </p>
        </section>
      )}

      <section aria-label="Pick details">
        <dl className="details">
          <dt>Your pick</dt>
          <dd>{pickedTeam(pick)}</dd>
          <dt>Result</dt>
          <dd>
            <ResultBadge result={pick.result} /> {outcome}
          </dd>
          <dt>Confidence</dt>
          <dd>{CONFIDENCE_LABELS[pick.confidence]}</dd>
          <dt>Your note</dt>
          <dd>{pick.note || "No note."}</dd>
          <dt>Week</dt>
          <dd>
            <Link href={`/games?week=${pick.week}`}>Week {pick.week}</Link>
          </dd>
          <dt>Kickoff</dt>
          <dd>{formatKickoff(pick.kickoff)}</dd>
          <dt>Picked on</dt>
          <dd>{formatKickoff(pick.createdAt)}</dd>
          {pick.updatedAt.getTime() !== pick.createdAt.getTime() && (
            <>
              <dt>Last changed</dt>
              <dd>{formatKickoff(pick.updatedAt)}</dd>
            </>
          )}
        </dl>
      </section>

      <section aria-label="Change this pick">
        {pick.isLocked ? (
          <>
            <p>This pick is locked because the game has kicked off.</p>
            <Explain term="locked" />
          </>
        ) : (
          <>
            <p>
              <Link href={`/picks/${pick.id}/edit`} className="btn secondary">
                Change this pick
              </Link>
            </p>
            <ConfirmDelete
              label="Remove this pick"
              warning="This removes your pick for this game. You can pick again until kickoff."
              confirmLabel="Yes, remove my pick"
              action={removePick}
              id={pick.id}
            />
          </>
        )}
      </section>
    </>
  );
}
