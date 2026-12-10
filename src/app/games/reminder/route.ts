import { getNextKickoff } from "@/data/games";
import { buildKickoffCalendar } from "@/lib/calendar";
import { parseWeek } from "@/lib/params";
import { getSessionUserId } from "@/lib/session";

// GET /games/reminder?week=14 downloads a calendar file for that week's first kickoff.
export async function GET(request: Request): Promise<Response> {
  const userId = await getSessionUserId();
  if (!userId) {
    return new Response("Sign in to add a reminder.", { status: 401 });
  }

  const url = new URL(request.url);
  const week = parseWeek(url.searchParams.get("week") ?? "");
  if (week === null) {
    return new Response("Choose a week from 1 to 18.", { status: 400 });
  }

  const next = await getNextKickoff(userId, week);
  if (!next) {
    return new Response(
      `Week ${week} has no kickoff still to come, so there is nothing to remind you about.`,
      { status: 404 },
    );
  }

  const body = buildKickoffCalendar({
    week,
    kickoff: next.kickoff,
    url: `${url.origin}/games`,
    uid: `week-${week}-user-${userId}@sideline-tea`,
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="sideline-tea-week-${week}.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}
