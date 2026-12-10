// What a form action sends back when validation fails:
// one message per field, plus what the user typed so nothing is lost.

export type FormState = {
  errors: Record<string, string>;
  values: Record<string, string>;
  message?: string;
};

/** For forms that start out filled in, like an edit form. */
export function formStateWith(values: Record<string, string>): FormState {
  return { errors: {}, values };
}

export const EMPTY_FORM_STATE: FormState = { errors: {}, values: {} };

export function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  // The database cannot store a null character, so one never gets that far.
  return typeof value === "string" ? value.replaceAll("\u0000", "").trim() : "";
}
