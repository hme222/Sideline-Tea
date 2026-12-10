import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CopyLine } from "@/components/copy-line";
import { Loading } from "@/components/loading";
import { ShareButton } from "@/components/share-button";
import { WeekNav } from "@/components/week-nav";
import { listTeamRecords } from "@/data/games";
import { listRecapGames, listRecapWeeks } from "@/data/recap";
import { requireUser } from "@/lib/auth";
import { first, parseWeek, type SearchParams } from "@/lib/params";
import { buildRecap } from "@/lib/recap";

export const metadata: Metadata = { title: "Share your week" };

export default function SharePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <h1>Share your week</h1>
      <p>
        A card for the group chat. Take a screenshot to send it as a picture, or
        send the line.
      </p>
      <Suspense fallback={<Loading label="Making your card…" />}>
        <ShareContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ShareContent({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const weeks = await listRecapWeeks(user.id);

  if (weeks.length === 0) {
    return (
      <div className="empty-state">
        <p>
          No card yet. It arrives when a game you picked is final.{" "}
          <Link href="/games">Go to this week&rsquo;s games</Link>.
        </p>
      </div>
    );
  }

  // The week lives in the URL (?week=13), like the recap, so a card can be bookmarked.
  const requested = parseWeek(first((await searchParams).week));
  const week =
    requested !== null && weeks.includes(requested) ? requested : weeks[0];
  const [games, records] = await Promise.all([
    listRecapGames(user.id, week),
    listTeamRecords(user.id),
  ]);
  const recap = buildRecap(games, records);
  const record = `${recap.right}-${recap.wrong}${recap.ties > 0 ? `-${recap.ties}` : ""}`;
  const text = `${recap.line} Sideline Tea: be in on it by Sunday.`;

  return (
    <>
      <WeekNav
        weeks={[...weeks].reverse()}
        current={week}
        basePath="/season/share"
      />

      <figure
        className="share-card"
        aria-label={`Your week ${week} card: ${record}`}
      >
        <p className="eyebrow">Sideline Tea · Week {week}</p>
        <p className="share-name">{user.displayName}&rsquo;s picks</p>
        <p className="share-record display">{record}</p>
        <p className="share-line">{recap.line}</p>
        {recap.calledIt && (
          <p className="share-note">Called it: the {recap.calledIt.team}</p>
        )}
        <p className="share-foot">Be in on it by Sunday.</p>
      </figure>

      <div className="row">
        <ShareButton text={text} title={`My week ${week} picks`} />
      </div>
      <section aria-labelledby="line-heading">
        <h2 id="line-heading">Or send the line</h2>
        <CopyLine text={text} />
      </section>

      <p className="row">
        <Link href={`/recap?week=${week}`}>See the full recap</Link>
        <Link href="/season">Back to my season</Link>
      </p>
    </>
  );
}
