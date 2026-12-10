// A calendar file (.ics) with one event: the first kickoff of the week, with an alert an hour
// before. Opening it adds the reminder to her phone's own calendar, so no email service is needed.

function stamp(date: Date): string {
  // 20261213T180000Z
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** Escapes the characters a calendar file treats as punctuation. */
function escapeText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function buildKickoffCalendar(input: {
  week: number;
  kickoff: Date;
  /** Where the event's link goes: the games page. */
  url: string;
  /** Stays the same for the same user and week, so adding it twice updates one event. */
  uid: string;
  now?: Date;
}): string {
  const end = new Date(input.kickoff.getTime() + 3 * 60 * 60 * 1000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sideline Tea//Kickoff reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.uid}`,
    `DTSTAMP:${stamp(input.now ?? new Date())}`,
    `DTSTART:${stamp(input.kickoff)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(`Week ${input.week} kicks off: make your picks`)}`,
    `DESCRIPTION:${escapeText("Picks lock when each game kicks off. Be in on it by Sunday.")}`,
    `URL:${input.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(`Week ${input.week} kicks off in an hour. Have you made your picks?`)}`,
    "TRIGGER:-PT1H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
