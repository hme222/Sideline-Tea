import { STORY_KINDS, type StoryKind } from "@/lib/story-kinds";

// One small original drawing per kind of story, in the design system's colors.
// Nothing here pictures a real person, team or logo. The label beside it carries the
// meaning, so the drawing itself is hidden from screen readers.
const DRAWINGS: Record<StoryKind, React.ReactNode> = {
  // A plaster.
  injury: (
    <g transform="rotate(-35 24 24)">
      <rect className="fill-a" x="6" y="16" width="36" height="16" rx="8" />
      <rect className="fill-b" x="17" y="16" width="14" height="16" />
      <circle className="dot" cx="21" cy="21" r="1.2" />
      <circle className="dot" cx="27" cy="21" r="1.2" />
      <circle className="dot" cx="21" cy="27" r="1.2" />
      <circle className="dot" cx="27" cy="27" r="1.2" />
    </g>
  ),
  // Two arrows trading places.
  moves: (
    <>
      <path className="line" d="M8 17h28" />
      <path className="line" d="M30 10l7 7-7 7" />
      <path className="line" d="M40 31H12" />
      <path className="line" d="M18 24l-7 7 7 7" />
    </>
  ),
  // A clipboard with a play drawn on it.
  coach: (
    <>
      <rect className="fill-b" x="10" y="9" width="28" height="33" rx="4" />
      <rect className="fill-a" x="18" y="5" width="12" height="8" rx="3" />
      <path className="line" d="M16 20l5 5M21 20l-5 5" />
      <circle className="line" cx="31" cy="33" r="3.5" />
      <path className="line thin" d="M22 26c4 1 6 3 7 5" />
    </>
  ),
  // A football.
  game: (
    <g transform="rotate(-30 24 24)">
      <ellipse className="fill-a" cx="24" cy="24" rx="19" ry="11.5" />
      <path className="line" d="M15 24h18" />
      <path className="line thin" d="M19 21v6M24 21v6M29 21v6" />
    </g>
  ),
  // A coin with a star.
  money: (
    <>
      <circle className="fill-c" cx="24" cy="24" r="17" />
      <circle className="line thin" cx="24" cy="24" r="12" />
      <path
        className="star"
        d="M24 15l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7-5.9-3.7-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5z"
      />
    </>
  ),
  // A speech bubble.
  talk: (
    <>
      <path
        className="fill-b"
        d="M8 10h32a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H22l-9 8v-8H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z"
      />
      <circle className="dot" cx="15" cy="22" r="2" />
      <circle className="dot" cx="24" cy="22" r="2" />
      <circle className="dot" cx="33" cy="22" r="2" />
    </>
  ),
  // A four-point star, the design system's flourish.
  other: (
    <>
      <path className="fill-c" d="M24 4l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" />
      <path
        className="star"
        d="M38 6l1.5 4.5L44 12l-4.5 1.5L38 18l-1.5-4.5L32 12l4.5-1.5z"
      />
    </>
  ),
};

export function StoryIcon({ kind }: { kind: StoryKind }) {
  return (
    <p className="story-kind">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {DRAWINGS[kind]}
      </svg>
      <span className="eyebrow">{STORY_KINDS[kind]}</span>
    </p>
  );
}
