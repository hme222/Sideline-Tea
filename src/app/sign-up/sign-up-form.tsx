"use client";

import { useActionState } from "react";
import { signUp } from "@/app/auth-actions";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import { TEAM_OPTIONS } from "@/lib/team-match";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="stack" noValidate>
      <TextField
        label="Your name"
        name="displayName"
        autoComplete="nickname"
        defaultValue={state.values.displayName}
        error={state.errors.displayName}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.values.email}
        error={state.errors.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters."
        error={state.errors.password}
      />
      <SelectField
        label="Whose team is on at your place?"
        name="team"
        options={TEAM_OPTIONS}
        defaultValue={state.values.team ?? ""}
        hint="Optional. The tea puts that team's news first."
        error={state.errors.team}
      />
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Creating your account…" : "Create account"}
      </button>
    </form>
  );
}
