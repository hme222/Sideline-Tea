// The "tea is brewing" visual: a cup with rising steam and two twinkling stars.
// Decorative, so it is hidden from screen readers; the text beside it carries the message.
export function Brewing({ label }: { label: string }) {
  return (
    <div className="brewing" role="status">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <path className="steam s1" d="M46 46c-6-7 6-11 0-18s6-11 0-18" />
        <path className="steam s2" d="M60 46c-6-7 6-11 0-18s6-11 0-18" />
        <path className="steam s3" d="M74 46c-6-7 6-11 0-18s6-11 0-18" />
        <path
          className="star t1"
          d="M100 26l2.4 6.6 6.6 2.4-6.6 2.4-2.4 6.6-2.4-6.6-6.6-2.4 6.6-2.4z"
        />
        <path
          className="star t2"
          d="M18 40l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8z"
        />
        <ellipse className="saucer" cx="60" cy="104" rx="42" ry="7" />
        <path className="handle" d="M88 66c18-2 20 24-4 24" />
        <path className="cup" d="M28 58h64v12a32 30 0 0 1-64 0z" />
        <ellipse className="tea" cx="60" cy="58" rx="32" ry="6" />
      </svg>
      <p>{label}</p>
    </div>
  );
}
