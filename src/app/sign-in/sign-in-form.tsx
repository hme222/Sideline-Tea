"use client";

import { useActionState } from "react";
import { signIn } from "@/app/auth-actions";
import { TextField } from "@/components/text-field";
import { EMPTY_FORM_STATE } from "@/lib/form-state";

export function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="stack" noValidate>
      {state.message && (
        <p role="alert" className="field-error">
          {state.message}
        </p>
      )}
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
        autoComplete="current-password"
        error={state.errors.password}
      />
      <button type="submit" className="btn primary" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
