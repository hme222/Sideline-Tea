// The app's wording lives here. We use the real football terms, because she
// will hear them everywhere else, and explain each one in plain language
// right where it appears. The personality goes in "Today's tea", not in renaming things.

export const APP_NAME = "Sideline Tea";
// The promise. Sell what she gains (being in on it), never what she lacks.
export const TAGLINE = "Be in on it by Sunday.";
export const PITCH =
  "Pick who wins. Get the football news in plain language. About a minute a day.";

export const TERMS = {
  pickem: {
    question: "What is pick'em?",
    meaning:
      "Each week you pick which team wins each NFL game. No drafting and no managing players. Your record is how many you got right.",
  },
  homeAway: {
    question: "What does “at” mean?",
    meaning:
      "The team listed first is the away team, traveling to play. The team after “at” is the home team, playing in its own stadium. Home teams win a little more often.",
  },
  teamRecord: {
    question: "What are the numbers after each team?",
    meaning:
      "The team's record this season: wins first, then losses, like 9-4. A third number means ties. It is counted from the finished games on your schedule.",
  },
  locked: {
    question: "What does locked mean?",
    meaning:
      "Once a game kicks off, your pick is final. You cannot add, change or remove it, so nobody gets to pick after seeing the score.",
  },
  confidence: {
    question: "What is confidence?",
    meaning:
      "How sure you are, from 1 (a coin flip) to 5 (certain). It does not change your record. It is there so you can look back and see whether your gut was right.",
  },
  record: {
    question: "What is a record?",
    meaning:
      "Your right and wrong picks, written right-wrong, like 9-4. A third number means ties: games where neither team won.",
  },
} as const;

export type TermKey = keyof typeof TERMS;

export const CONFIDENCE_LABELS: Record<number, string> = {
  1: "1: a coin flip",
  2: "2: leaning this way",
  3: "3: fairly sure",
  4: "4: very sure",
  5: "5: certain",
};

export const RESULT_LABELS = {
  right: "Right",
  wrong: "Wrong",
  tie: "Tie",
  pending: "Still to play",
} as const;
