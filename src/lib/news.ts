import "server-only";
import { XMLParser } from "fast-xml-parser";

// Reads today's NFL headlines from a public RSS feed. We only take the headline,
// the feed's own short summary and the link, and we always link back to the source.

const FEED_URL =
  process.env.NEWS_FEED_URL ?? "https://www.espn.com/espn/rss/nfl/news";
export const NEWS_SOURCE = process.env.NEWS_SOURCE_NAME ?? "ESPN";
const MAX_HEADLINES = 6;

export type Headline = { title: string; summary: string; link: string };

export class NewsFeedError extends Error {}

function clean(value: unknown, maxLength: number): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export async function fetchHeadlines(): Promise<Headline[]> {
  let xml: string;
  try {
    const response = await fetch(FEED_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(String(response.status));
    xml = await response.text();
  } catch {
    throw new NewsFeedError(
      "Could not load today's headlines. Try again in a minute.",
    );
  }

  let items: unknown;
  try {
    items = new XMLParser().parse(xml)?.rss?.channel?.item;
  } catch {
    items = null;
  }
  const list = Array.isArray(items) ? items : items ? [items] : [];

  const headlines: Headline[] = [];
  for (const item of list as Record<string, unknown>[]) {
    const title = clean(item.title, 200);
    const link = clean(item.link, 500);
    if (!title || !/^https:\/\//.test(link)) continue;
    headlines.push({ title, summary: clean(item.description, 400), link });
    if (headlines.length === MAX_HEADLINES) break;
  }
  if (headlines.length === 0) {
    throw new NewsFeedError(
      "There are no headlines in the news feed right now.",
    );
  }
  return headlines;
}
