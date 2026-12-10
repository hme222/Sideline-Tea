"use client";

import { useActionState } from "react";
import { SelectField } from "@/components/select-field";
import { TEAM_OPTIONS } from "@/lib/team-match";
import { saveTeam, type TeamState } from "./team-actions";

// "Whose team is on at your place?" One question, so the tea can lead with the team she hears about.
export function TeamForm({ current }: { current: string | null }) {
  const [state, formAction, pending] = useActionState(saveTeam, {
    team: current,
    error: "",
    message: "",
  } satisfies TeamState);

  return (
    <form action={formAction} className="card stack" noValidate>
      <h2>Whose team is on at your place?</h2>
      <SelectField
        label="Team"
        name="team"
        options={TEAM_OPTIONS}
        defaultValue={state.team ?? ""}
        hint="Optional. The tea puts that team's news first. You can change it any time."
        error={state.error || undefined}
      />
      <button type="submit" className="btn secondary" disabled={pending}>
        {pending ? "Saving…" : "Save my team"}
      </button>
      <p role="status" className="hint">
        {state.message}
      </p>
    </form>
  );
}
