import type { Metadata } from "next";
import { Briefing } from "@/components/briefing";
import { Loading } from "@/components/loading";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Explain } from "@/components/explain";
import { getPick } from "@/data/picks";
import { requireUser } from "@/lib/auth";
import { isId } from "@/lib/params";
import { formatKickoff } from "@/lib/time";
import { PickForm } from "../../pick-form";

// The tea on a game calls the news feed and Claude, which can take a while. Give it a minute.
export const maxDuration = 60;

export const metadata: Metadata = { title: "Change pick" };

type Params = Promise<{ id: string }>;

export default function EditPickPage({ params }: { params: Params }) {
  return (
    <>
      <h1>Change your pick</h1>
      <Suspense fallback={<Loading label="Loading pick…" />}>
        <EditPickContent params={params} />
      </Suspense>
    </>
  );
}

async function EditPickContent({ params }: { params: Params }) {
  const user = await requireUser();
  const { id } = await params;
  const pick = isId(id) ? await getPick(user.id, id) : null;
  if (!pick) notFound();

  if (pick.isLocked) {
    return (
      <>
        <p>This pick is locked because the game has kicked off.</p>
        <Explain term="locked" />
        <p>
          <Link href={`/picks/${pick.id}`}>Back to the pick</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <p>
        <Link href={`/picks/${pick.id}`}>Back to the pick</Link>
      </p>
      <p>
        {pick.awayTeam} at {pick.homeTeam} · Week {pick.week} ·{" "}
        {formatKickoff(pick.kickoff)}
      </p>
      <div className="card">
        <Briefing
          userId={user.id}
          game={{ ...pick, id: pick.gameId }}
          level={2}
        />
      </div>
      <section>
        <PickForm
          gameId={pick.gameId}
          pickId={pick.id}
          awayTeam={pick.awayTeam}
          homeTeam={pick.homeTeam}
          initialValues={{
            picked: pick.picked,
            confidence: String(pick.confidence),
            note: pick.note,
          }}
        />
      </section>
    </>
  );
}
