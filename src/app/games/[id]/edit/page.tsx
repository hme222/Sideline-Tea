import type { Metadata } from "next";
import { Loading } from "@/components/loading";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { getGame } from "@/data/games";
import { requireUser } from "@/lib/auth";
import { findTeam } from "@/lib/nfl-teams";
import { isId } from "@/lib/params";
import { toEasternInputValue } from "@/lib/time";
import { removeGame } from "../../actions";
import { GameForm } from "../../game-form";

export const metadata: Metadata = { title: "Edit game" };

type Params = Promise<{ id: string }>;

export default function EditGamePage({ params }: { params: Params }) {
  return (
    <>
      <p>
        <Link href="/games/manage">Back to the schedule</Link>
      </p>
      <h1>Edit game</h1>
      <Suspense fallback={<Loading label="Loading game…" />}>
        <EditGameContent params={params} />
      </Suspense>
    </>
  );
}

async function EditGameContent({ params }: { params: Params }) {
  const user = await requireUser();
  const { id } = await params;
  const game = isId(id) ? await getGame(user.id, id) : null;
  if (!game) notFound();

  return (
    <>
      <GameForm
        initialValues={{
          id: game.id,
          week: String(game.week),
          // A team from the schedule feed may use an abbreviation our list does not have.
          away: findTeam(game.awayAbbr)?.abbr ?? "",
          home: findTeam(game.homeAbbr)?.abbr ?? "",
          kickoff: toEasternInputValue(game.kickoff),
          winner: game.winner ?? "",
        }}
      />
      <ConfirmDelete
        label="Delete this game"
        warning={
          game.pick
            ? "This deletes the game and your pick on it. It cannot be undone."
            : "This deletes the game. It cannot be undone."
        }
        confirmLabel="Yes, delete the game"
        action={removeGame}
        id={game.id}
      />
    </>
  );
}
