// Reads the items out of Claude's reply for the tea.
//
// The reply should be {"items":[{...},{...}]}, but it can arrive wrapped in code fences,
// with a sentence before or after, or cut off partway when it runs long. So this does not
// parse the reply as one piece: it lifts out each complete {...} item and parses those.
// A reply that was cut off still yields every item that finished.

export function parseTeaItems(reply: string): Record<string, unknown>[] {
  const start = reply.indexOf("[", reply.indexOf('"items"'));
  if (start === -1) return [];

  const items: Record<string, unknown>[] = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let itemStart = -1;

  for (let i = start + 1; i < reply.length; i++) {
    const char = reply[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") {
      if (depth === 0) itemStart = i;
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && itemStart !== -1) {
        try {
          const item: unknown = JSON.parse(reply.slice(itemStart, i + 1));
          if (item && typeof item === "object")
            items.push(item as Record<string, unknown>);
        } catch {
          // One malformed item is skipped; the rest still count.
        }
        itemStart = -1;
      }
    } else if (char === "]" && depth === 0) break;
  }
  return items;
}
