"use client";

import { useActionState } from "react";
import { Brewing } from "@/components/brewing";
import { StoryIcon } from "@/components/story-icon";
import { pourTea, type TeaState } from "./actions";

const INITIAL: TeaState = { items: [], message: "" };

export function TeaPanel({ sourceName }: { sourceName: string }) {
  const [state, formAction, pending] = useActionState(pourTea, INITIAL);

  return (
    <>
      <form action={formAction}>
        <button type="submit" className="btn primary" disabled={pending}>
          {pending
            ? "Brewing…"
            : state.items.length > 0
              ? "Pour a fresh cup"
              : "Pour today's tea"}
        </button>
      </form>

      <div aria-live="polite">
        {pending && (
          <Brewing label="Brewing. Reading today's headlines takes a few seconds." />
        )}

        {!pending && state.message && (
          <p role="alert" className="field-error">
            {state.message}
          </p>
        )}

        {!pending && !state.message && state.items.length === 0 && (
          <div className="empty-state">
            <p>
              No tea yet. Pour a cup to get today&rsquo;s NFL news in plain
              language.
            </p>
          </div>
        )}

        {!pending && state.items.length > 0 && (
          <ul className="card-list">
            {state.items.map((item) => (
              <li key={item.sourceLink} className="card tea-item">
                {/* A serious story gets no drawing: it is not the place for decoration. */}
                {item.serious ? (
                  <p className="hint">A serious one. No jokes here.</p>
                ) : (
                  <StoryIcon kind={item.kind} />
                )}
                {item.aboutYourTeam && (
                  <p>
                    <span className="badge ok">Your team</span>
                  </p>
                )}
                <h3>{item.headline}</h3>
                <p>
                  <strong>What happened:</strong> {item.whatHappened}
                </p>
                {item.betweenTheLines && (
                  <p>
                    <strong>
                      {item.serious ? "What that means:" : "Between the lines:"}
                    </strong>{" "}
                    {item.betweenTheLines}
                  </p>
                )}
                {item.yourPick && (
                  <p>
                    <strong>For your pick:</strong> {item.yourPick}
                  </p>
                )}
                <p className="hint">
                  Source:{" "}
                  <a
                    href={item.sourceLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.sourceTitle}
                  </a>{" "}
                  ({sourceName}, opens in a new tab)
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
