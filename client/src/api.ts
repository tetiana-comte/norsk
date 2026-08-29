import type { CheckResult, Exercise } from "./types";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function explainGrammar(question: string): Promise<{ explanation: string }> {
  return postJson("/api/grammar/explain", { question });
}

export function generateExercises(
  topic: string,
  count: number,
): Promise<{ exercises: Exercise[] }> {
  return postJson("/api/grammar/exercises", { topic, count });
}

export function checkAnswers(
  items: { exercise: Exercise; userAnswer: string }[],
): Promise<{ results: CheckResult[] }> {
  return postJson("/api/grammar/check", { items });
}
