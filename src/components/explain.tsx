import { TERMS, type TermKey } from "@/lib/terms";

// A plain-language explanation the user can open right where a term appears.
// Uses <details>, so it works with the keyboard and without JavaScript.
export function Explain({ term }: { term: TermKey }) {
  return (
    <details className="explain">
      <summary>{TERMS[term].question}</summary>
      <p>{TERMS[term].meaning}</p>
    </details>
  );
}
