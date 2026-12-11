import type { Metadata } from "next";
import { Loading } from "@/components/loading";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Briefing } from "@/components/briefing";
import { Explain } from "@/components/explain";
import { getGame } from "@/data/games";
import { requireUser } from "@/lib/auth";
import { first, isId, type SearchParams } from "@/lib/params";
import { formatKickoff } from "@/lib/time";
import { PickForm } from "../pick-form";

// The tea on a game calls the news feed and Claude, which can take a while. Give it a minute.
export const maxDuration = 60;

export const metadata: Metadata = { title: "Make a pick" };

export default function NewPickPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <p>
        <Link href="/games">Back to games</Link>
      </p>
      <h1>Make a pick</h1>
      <Suspense fallback={<Loading label="Loading game…" />}>
        <NewPickContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewPickContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  const gameId = first((await searchParams).game);
  const game = isId(gameId) ? await getGame(user.id, gameId) : null;
  if (!game) notFound();
  // One pick per game: if she already has one, show it instead.
  if (game.pick) redirect(`/picks/${game.pick.id}`);

  if (game.isLocked) {
    return (
      <>
        <p>
          {game.awayTeam} at {game.homeTeam} has already kicked off, so picks
          are locked.
        </p>
        <Explain term="locked" />
      </>
    );
  }

  return (
    <>
      <p>
        {game.awayTeam} at {game.homeTeam} · Week {game.week} ·{" "}
        {formatKickoff(game.kickoff)}
      </p>
      <Explain term="teamRecord" />
      <Explain term="confidence" />
      <div className="card">
        <Briefing userId={user.id} game={game} level={2} />
      </div>
      <section>
        <PickForm
          gameId={game.id}
          awayTeam={game.awayTeam}
          homeTeam={game.homeTeam}
          // Confidence starts in the middle so a quick pick is one tap and one button.
          initialValues={{ confidence: "3" }}
        />
      </section>
    </>
  );
}
