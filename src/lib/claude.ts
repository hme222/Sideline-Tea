import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// The one place the app talks to Claude. Both the daily tea and the tea on a game use it.

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5";

// Current Claude models think before they answer unless told not to, and that thinking
// counts against the reply's length limit. With a small limit the reply can be cut off
// before any text arrives (this happened on the live site). These are short rewriting
// jobs, so thinking is switched off. If a model refuses that setting, the request is
// sent again with thinking left on and enough extra room for it.
const ROOM_FOR_THINKING = 8000;

export type ClaudeReply = { text: string; stopReason: string | null };

export async function askClaude(options: {
  system: string;
  user: string;
  maxTokens: number;
}): Promise<ClaudeReply> {
  const client = new Anthropic();
  const request = {
    model: MODEL,
    system: options.system,
    messages: [{ role: "user" as const, content: options.user }],
  };

  let message: Anthropic.Message;
  try {
    message = await client.messages.create({
      ...request,
      max_tokens: options.maxTokens,
      thinking: { type: "disabled" },
    });
  } catch (error) {
    if (!(error instanceof Anthropic.BadRequestError)) throw error;
    console.error(
      "Claude refused the request with thinking off; trying again with it on.",
    );
    message = await client.messages.create({
      ...request,
      max_tokens: options.maxTokens + ROOM_FOR_THINKING,
    });
  }

  return {
    text: message.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join(""),
    stopReason: message.stop_reason,
  };
}
