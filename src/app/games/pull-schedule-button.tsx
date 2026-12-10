"use client";

import { useActionState } from "react";
import { pullSchedule, type SyncState } from "./actions";

const INITIAL: SyncState = { message: "", ok: true };

export function PullScheduleButton() {
  const [state, formAction, pending] = useActionState(pullSchedule, INITIAL);

  return (
    <form action={formAction}>
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Pulling the schedule…" : "Pull the schedule"}
      </button>
      <p
        role="status"
        aria-live="polite"
        className={state.ok ? "hint" : "field-error"}
      >
        {state.message}
      </p>
    </form>
  );
}
