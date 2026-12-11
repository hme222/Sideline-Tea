// Small wins, worked out from her picks and their results every time My season loads.
// Nothing is stored, and a milestone she has not reached is never shown: no locked badges,
// no pressure. The wording stays plain and understated.

export type MilestoneRow = {
  week: number;
  kickoff: Date;
  confidence: number;
  result: "right" | "wrong" | "tie" | "pending";
  team: string;
};

export type Milestone = { key: string; title: string; detail: string };

export function findMilestones(input: MilestoneRow[]): Milestone[] {
  const rows = [...input].sort(
    (a, b) => a.kickoff.getTime() - b.kickoff.getTime(),
  );
  const found: Milestone[] = [];

  const firstRight = rows.find((row) => row.result === "right");
  if (firstRight) {
    found.push({
      key: "first-right",
      title: "Your first right pick",
      detail: `The ${firstRight.team}, week ${firstRight.week}.`,
    });
  }

  // Three right in a row. Ties neither extend nor break a run, the same as on My stats.
  let run = 0;
  let runEnd: MilestoneRow | null = null;
  for (const row of rows) {
    if (row.result === "right") {
      run += 1;
      if (run >= 3 && !runEnd) runEnd = row;
    } else if (row.result === "wrong") {
      run = 0;
    }
  }
  if (runEnd) {
    found.push({
      key: "three-in-a-row",
      title: "Three right in a row",
      detail: `Reached in week ${runEnd.week}.`,
    });
  }

  // A perfect week: at least three picks, every one decided, none wrong.
  const weeks = [...new Set(rows.map((row) => row.week))].sort((a, b) => a - b);
  for (const week of weeks) {
    const inWeek = rows.filter((row) => row.week === week);
    const rights = inWeek.filter((row) => row.result === "right").length;
    const clean = inWeek.every(
      (row) => row.result === "right" || row.result === "tie",
    );
    if (inWeek.length >= 3 && clean && rights >= 3) {
      found.push({
        key: "perfect-week",
        title: "A perfect week",
        detail: `Week ${week}: ${rights} right, none wrong.`,
      });
      break;
    }
  }

  const sure = rows.find(
    (row) => row.confidence === 5 && row.result === "right",
  );
  if (sure) {
    found.push({
      key: "sure-and-right",
      title: "Sure, and right",
      detail: `You were certain about the ${sure.team} in week ${sure.week}, and you were right.`,
    });
  }

  if (rows.length >= 10) {
    found.push({
      key: "ten-picks",
      title: "Ten picks made",
      detail: `You have made ${rows.length} picks so far.`,
    });
  }

  return found;
}
