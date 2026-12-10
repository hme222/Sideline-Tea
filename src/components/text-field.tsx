// One labelled input with its hint and error message wired up for screen readers.

type TextFieldProps = {
  label: string;
  name: string;
  type?: "text" | "email" | "password" | "number" | "datetime-local" | "search";
  defaultValue?: string;
  hint?: string;
  error?: string;
  autoComplete?: string;
  maxLength?: number;
};

export function TextField({
  label,
  name,
  type = "text",
  defaultValue,
  hint,
  error,
  autoComplete,
  maxLength,
}: TextFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [hintId, errorId].filter(Boolean).join(" ") || undefined
        }
      />
      {hint && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
