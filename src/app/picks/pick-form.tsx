"use client";

import { useActionState } from "react";
import { SelectField } from "@/components/select-field";
import { formStateWith } from "@/lib/form-state";
import { CONFIDENCE_LABELS } from "@/lib/terms";
import { savePick } from "./actions";

const CONFIDENCE_OPTIONS = [
  { value: "", label: "Choose one" },
  ...Object.entries(CONFIDENCE_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

type PickFormProps = {
  gameId: string;
  /** Set when changing an existing pick. */
  pickId?: string;
  awayTeam: string;
  homeTeam: string;
  initialValues: Record<string, string>;
};

export function PickForm({
  gameId,
  pickId,
  awayTeam,
  homeTeam,
  initialValues,
}: PickFormProps) {
  const [state, formAction, pending] = useActionState(
    savePick,
    formStateWith(initialValues),
  );

  return (
    <form action={formAction} className="stack" noValidate>
      {state.message && (
        <p role="alert" className="field-error">
          {state.message}
        </p>
      )}
      <input type="hidden" name="gameId" value={gameId} />
      <input type="hidden" name="pickId" value={pickId ?? ""} />

      <fieldset
        aria-describedby={state.errors.picked ? "picked-error" : undefined}
      >
        <legend>Who wins?</legend>
        {/* key makes the radios show the chosen team again after a failed submit */}
        <div key={state.values.picked ?? "none"}>
          <label className="choice">
            <input
              type="radio"
              name="picked"
              value="away"
              defaultChecked={state.values.picked === "away"}
            />
            {awayTeam} (away)
          </label>
          <label className="choice">
            <input
              type="radio"
              name="picked"
              value="home"
              defaultChecked={state.values.picked === "home"}
            />
            {homeTeam} (home)
          </label>
        </div>
        {state.errors.picked && (
          <p id="picked-error" className="field-error">
            {state.errors.picked}
          </p>
        )}
      </fieldset>

      <SelectField
        label="How sure are you?"
        name="confidence"
        options={CONFIDENCE_OPTIONS}
        defaultValue={state.values.confidence ?? ""}
        error={state.errors.confidence}
      />

      <div className="field">
        <label htmlFor="note">Why? (optional)</label>
        <textarea
          id="note"
          name="note"
          defaultValue={state.values.note}
          aria-invalid={state.errors.note ? true : undefined}
          aria-describedby={
            state.errors.note ? "note-hint note-error" : "note-hint"
          }
        />
        <p id="note-hint" className="hint">
          A line for future you. Up to 280 characters.
        </p>
        {state.errors.note && (
          <p id="note-error" className="field-error">
            {state.errors.note}
          </p>
        )}
      </div>

      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Saving…" : pickId ? "Save changes" : "Save my pick"}
      </button>
    </form>
  );
}
