// Checks on what Claude writes, so a slip in the wording does not reach the page.
// The prompts say what is allowed. These catch the phrases that break the rules anyway.
// Each check is plain text matching, so it can be tested without calling Claude.

/** Wording that reads as advice on who to pick, or says a team "belongs" in a pick. */
const ADVICE =
  /\b(belongs? in|should (?:pick|take|back|go|choose|stick|change|switch|drop)|you should|go with|(?:smart|safe|best|better|good|bad) (?:pick|play|bet|choice|call)|(?:pick|take|back|choose|stick with) (?:the|them|him|her|this)\b)/i;

/**
 * Streaks, momentum and "coming off" a result. The facts sent to Claude never state any of
 * these, so any use of them is something it made up from the order of the results.
 */
const UNSUPPORTED_FORM =
  /\b(streaks?|momentum|coming off|comes off|on a roll|on fire|red[- ]hot|surging|slumping|rolling|winning ways)\b/i;

/** Opinion about a team's or person's choices, which a serious story must not carry. */
const JUDGMENT =
  /\b(notable|notably|bold|boldly|controversial|questionable|surprising|choice|presenting|presents|weighs|signals?|sends a message|speaks to|should|shouldn't|ought|deserves?)\b/i;

/** True when the sentence tells her what to pick, or what a pick deserves. */
function readsAsAdvice(text: string): boolean {
  return ADVICE.test(text);
}

/** The first unsupported phrase about form in the text, or null. */
export function findUnsupportedForm(text: string): string | null {
  return text.match(UNSUPPORTED_FORM)?.[0] ?? null;
}

/** The first advice phrase in the text, or null. */
export function findAdvice(text: string): string | null {
  return text.match(ADVICE)?.[0] ?? null;
}

/** True when text meant only to explain a process or a term carries an opinion. */
function readsAsJudgment(text: string): boolean {
  return JUDGMENT.test(text);
}

/** "For your pick": kept only when it is not advice. An empty line is fine; a bad one is not shown. */
export function cleanYourPick(text: string): string {
  return readsAsAdvice(text) ? "" : text;
}

/** A serious story's "what that means": kept only when it is not opinion. */
export function cleanSeriousExplanation(text: string): string {
  return readsAsJudgment(text) ? "" : text;
}
