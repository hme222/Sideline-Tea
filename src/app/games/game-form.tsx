"use client";

import { useActionState } from "react";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { formStateWith } from "@/lib/form-state";
import { NFL_TEAMS } from "@/lib/nfl-teams";
import { saveGame } from "./actions";

const TEAM_OPTIONS = [
  { value: "", label: "Choose a team" },
  ...NFL_TEAMS.map((team) => ({ value: team.abbr, label: team.name })),
];

const WINNER_OPTIONS = [
  { value: "", label: "Not played yet" },
  { value: "away", label: "Away team won" },
  { value: "home", label: "Home team won" },
  { value: "tie", label: "Tie" },
];

type GameFormProps = {
  /** Starting values. Include id to edit an existing game. */
  initialValues: Record<string, string>;
};

export function GameForm({ initialValues }: GameFormProps) {
  const [state, formAction, pending] = useActionState(
    saveGame,
    formStateWith(initialValues),
  );
  const isEdit = Boolean(initialValues.id);

  return (
    <form action={formAction} className="stack" noValidate>
      {state.message && (
        <p role="alert" className="field-error">
          {state.message}
        </p>
      )}
      <input type="hidden" name="id" value={initialValues.id ?? ""} />
      <TextField
        label="Week"
        name="week"
        type="number"
        hint="The NFL regular season runs from week 1 to week 18."
        defaultValue={state.values.week}
        error={state.errors.week}
      />
      <SelectField
        label="Away team"
        name="away"
        options={TEAM_OPTIONS}
        defaultValue={state.values.away ?? ""}
        hint="The team that is traveling."
        error={state.errors.away}
      />
      <SelectField
        label="Home team"
        name="home"
        options={TEAM_OPTIONS}
        defaultValue={state.values.home ?? ""}
        hint="The team playing in its own stadium."
        error={state.errors.home}
      />
      <TextField
        label="Kickoff"
        name="kickoff"
        type="datetime-local"
        hint="In US Eastern time, the way NFL schedules are listed."
        defaultValue={state.values.kickoff}
        error={state.errors.kickoff}
      />
      {isEdit && (
        <SelectField
          label="Result"
          name="winner"
          options={WINNER_OPTIONS}
          defaultValue={state.values.winner ?? ""}
          hint="Setting a result locks the pick on this game and counts it in your record."
          error={state.errors.winner}
        />
      )}
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Saving…" : isEdit ? "Save game" : "Add game"}
      </button>
    </form>
  );
}
