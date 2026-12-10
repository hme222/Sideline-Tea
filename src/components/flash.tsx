// The short message shown after an action: what happened, and whether it worked.
// "ok" is announced politely; "error" interrupts, because something needs attention.
export function Flash({
  kind,
  children,
}: {
  kind: "ok" | "error";
  children: React.ReactNode;
}) {
  return (
    <p className={`flash ${kind}`} role={kind === "ok" ? "status" : "alert"}>
      {children}
    </p>
  );
}
