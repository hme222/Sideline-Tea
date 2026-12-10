"use client";

import { useActionState } from "react";
import { pourGameTea, type GameTeaState } from "@/app/games/game-tea-action";
import { Brewing } from "./brewing";

const START: GameTeaState = { tea: null, message: "" };

// The button under the facts: asks Claude for a short read on this one game.
export function GameTea({
  gameId,
  sourceName,
}: {
  gameId: string;
  sourceName: string;
}) {
  const [state, action, pending] = useActionState(pourGameTea, START);

  return (
    <div className="game-tea">
      <form action={action}>
        <input type="hidden" name="gameId" value={gameId} />
        <button type="submit" className="btn secondary" disabled={pending}>
          {state.tea ? "Pour it again" : "Get the tea on this game"}
        </button>
      </form>
      <div aria-live="polite">
        {pending && <Brewing label="Brewing. This takes a few seconds." />}
        {!pending && state.message && (
          <p className="field-error" role="alert">
            {state.message}
          </p>
        )}
        {!pending && state.tea && (
          <div className="tea-read">
            <p className="eyebrow">The tea on this game</p>
            <p>{state.tea.read}</p>
            {state.tea.news && (
              <p>
                <strong>
                  {state.tea.serious
                    ? "In the news, and a serious one:"
                    : "In the news:"}
                </strong>{" "}
                {state.tea.news}
              </p>
            )}
            {state.tea.sources.map((source) => (
              <p key={source.link} className="hint">
                Source:{" "}
                <a href={source.link} target="_blank" rel="noopener noreferrer">
                  {source.title} ({sourceName}, opens in a new tab)
                </a>
              </p>
            ))}
            <p className="hint">
              Written by AI from the facts above and today&rsquo;s headlines. It
              will not tell you who to pick.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
