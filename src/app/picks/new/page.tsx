import type { Metadata } from "next";
import { Loading } from "@/components/loading";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Explain } from "@/components/explain";
import { formatTeamRecord } from "@/components/team-record";
import { getGame, listTeamRecords } from "@/data/games";
import { requireUser } from "@/lib/auth";
import { first, isId, type SearchParams } from "@/lib/params";
import { formatKickoff } from "@/lib/time";
import { PickForm } from "../pick-form";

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

  const records = await listTeamRecords(user.id);
  const awayRecord = formatTeamRecord(records.get(game.awayAbbr));
  const homeRecord = formatTeamRecord(records.get(game.homeAbbr));

  return (
    <>
      <p>
        {game.awayTeam} at {game.homeTeam} · Week {game.week} ·{" "}
        {formatKickoff(game.kickoff)}
      </p>
      {(awayRecord || homeRecord) && (
        <p>
          So far this season: {game.awayTeam} {awayRecord || "no games yet"},{" "}
          {game.homeTeam} {homeRecord || "no games yet"}.
        </p>
      )}
      <Explain term="teamRecord" />
      <Explain term="confidence" />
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
