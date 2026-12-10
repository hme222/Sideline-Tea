// A delete button that asks first. Built on <details>, so it works with the
// keyboard and without JavaScript: open it, read the warning, then confirm.

type ConfirmDeleteProps = {
  label: string;
  warning: string;
  confirmLabel: string;
  action: (formData: FormData) => Promise<void>;
  id: string;
};

export function ConfirmDelete({
  label,
  warning,
  confirmLabel,
  action,
  id,
}: ConfirmDeleteProps) {
  return (
    <details className="confirm">
      <summary>{label}</summary>
      <div>
        <p>{warning}</p>
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <button type="submit" className="btn danger">
            {confirmLabel}
          </button>
        </form>
      </div>
    </details>
  );
}
