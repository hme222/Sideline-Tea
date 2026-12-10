// The kinds of story in the tea. Claude picks one per story; anything it sends that
// is not on this list becomes "other". Each kind has its own small drawing.

export const STORY_KINDS = {
  injury: "Injury",
  moves: "Roster move",
  coach: "Coaching",
  game: "On the field",
  money: "Money",
  talk: "Talk",
  other: "Around the league",
} as const;

export type StoryKind = keyof typeof STORY_KINDS;

export function toStoryKind(value: unknown): StoryKind {
  return typeof value === "string" && Object.hasOwn(STORY_KINDS, value)
    ? (value as StoryKind)
    : "other";
}
