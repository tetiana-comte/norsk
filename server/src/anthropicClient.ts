import Anthropic from "@anthropic-ai/sdk";

// Picks up ANTHROPIC_API_KEY from the environment automatically.
export const anthropic = new Anthropic();

export const MODEL = "claude-opus-5";

/**
 * Claude sometimes wraps JSON in markdown code fences despite instructions
 * not to. Strip fences before parsing rather than fighting it in the prompt.
 */
export function extractJson<T>(text: string): T {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonText = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(jsonText) as T;
}

export function firstText(content: Anthropic.ContentBlock[]): string {
  const block = content.find((b) => b.type === "text");
  if (!block || block.type !== "text") {
    throw new Error("No text content in Claude response");
  }
  return block.text;
}
