// Kickoff times are entered and shown in US Eastern time, the way NFL schedules
// are published. They are stored in the database as exact moments (UTC).

const EASTERN = "America/New_York";

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: EASTERN,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function easternParts(date: Date): Record<string, string> {
  return Object.fromEntries(
    partsFormatter.formatToParts(date).map((p) => [p.type, p.value]),
  );
}

/** How far Eastern time is from UTC at this moment, in milliseconds (negative). */
function easternOffsetMs(date: Date): number {
  const p = easternParts(date);
  const asIfUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return asIfUtc - Math.floor(date.getTime() / 60000) * 60000;
}

/** Turns "2026-12-13T13:00" (Eastern) into an exact Date. Returns null if it is not a real date. */
export function parseEasternDateTime(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const naive = Date.UTC(year, month - 1, day, hour, minute);
  if (Number.isNaN(naive) || new Date(naive).getUTCDate() !== day) return null;
  // Guess with the offset at that instant, then correct once for daylight saving edges.
  const guess = new Date(naive - easternOffsetMs(new Date(naive)));
  return new Date(naive - easternOffsetMs(guess));
}

/** The value a datetime-local input needs, in Eastern time. */
export function toEasternInputValue(date: Date): string {
  const p = easternParts(date);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

const kickoffFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: EASTERN,
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** For example: "Sun, Dec 13, 1:00 PM ET" */
export function formatKickoff(date: Date): string {
  return `${kickoffFormatter.format(date)} ET`;
}

const todayFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: EASTERN,
  weekday: "long",
  month: "long",
  day: "numeric",
});

/** "Wednesday, December 9", in Eastern time, the clock the NFL schedule runs on. */
export function formatToday(date: Date): string {
  return todayFormatter.format(date);
}

const momentFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: EASTERN,
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

/** "Wed, Dec 9, 4:12:07 PM ET": the exact moment something happened, for the activity history. */
export function formatMoment(date: Date): string {
  return `${momentFormatter.format(date)} ET`;
}

/**
 * How long until a moment, in the words she would say: "2 days, 3 hours", "3 hours, 12 minutes",
 * "12 minutes". Returns null once the moment has passed.
 */
export function formatCountdown(from: Date, to: Date): string | null {
  const minutes = Math.floor((to.getTime() - from.getTime()) / 60000);
  if (minutes <= 0) return null;
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  if (days > 0)
    return hours > 0
      ? `${unit(days, "day")}, ${unit(hours, "hour")}`
      : unit(days, "day");
  if (hours > 0)
    return mins > 0
      ? `${unit(hours, "hour")}, ${unit(mins, "minute")}`
      : unit(hours, "hour");
  return unit(mins, "minute");
}
