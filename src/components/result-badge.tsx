import type { PickResult } from "@/data/games";
import { RESULT_LABELS } from "@/lib/terms";

const BADGE_CLASS: Record<PickResult, string> = {
  right: "badge ok",
  wrong: "badge bad",
  pending: "badge wait",
  tie: "badge plain",
};

// The result of a pick as a labelled badge. The word carries the meaning; color only backs it up.
export function ResultBadge({ result }: { result: PickResult }) {
  return <span className={BADGE_CLASS[result]}>{RESULT_LABELS[result]}</span>;
}
