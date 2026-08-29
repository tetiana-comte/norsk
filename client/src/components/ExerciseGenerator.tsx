import { useState } from "react";
import { checkAnswers, generateExercises } from "../api";
import type { CheckResult, Exercise } from "../types";

const TYPE_LABELS: Record<Exercise["type"], string> = {
  "fill-in-blank": "Заповни пропуск",
  "correct-error": "Виправ помилку",
  transform: "Перетвори речення",
};

export function ExerciseGenerator() {
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(6);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, CheckResult>>({});
  const [loadingGenerate, setLoadingGenerate] = useState(false);
  const [loadingCheck, setLoadingCheck] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim() || loadingGenerate) return;
    setLoadingGenerate(true);
    setError("");
    setExercises([]);
    setAnswers({});
    setResults({});
    try {
      const { exercises } = await generateExercises(topic.trim(), count);
      setExercises(exercises);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Щось пішло не так");
    } finally {
      setLoadingGenerate(false);
    }
  }

  async function handleCheck() {
    if (exercises.length === 0 || loadingCheck) return;
    setLoadingCheck(true);
    setError("");
    try {
      const items = exercises.map((exercise) => ({
        exercise,
        userAnswer: answers[exercise.id] ?? "",
      }));
      const { results } = await checkAnswers(items);
      setResults(Object.fromEntries(results.map((r) => [r.id, r])));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Щось пішло не так");
    } finally {
      setLoadingCheck(false);
    }
  }

  return (
    <div className="panel">
      <h2>Генератор вправ</h2>
      <p className="hint">
        Вкажи граматичну тему — отримаєш набір вправ, перевірку відповідей і
        пояснення помилок українською.
      </p>
      <form onSubmit={handleGenerate} className="stack row">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Напр.: konjunktiv, passiv, leddsetninger"
        />
        <input
          type="number"
          min={1}
          max={12}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          style={{ width: "4rem" }}
        />
        <button type="submit" disabled={loadingGenerate || !topic.trim()}>
          {loadingGenerate ? "Генерую..." : "Генерувати"}
        </button>
      </form>
      {error && <p className="error">{error}</p>}

      {exercises.length > 0 && (
        <div className="stack">
          {exercises.map((ex, i) => {
            const result = results[ex.id];
            return (
              <div key={ex.id} className="exercise">
                <div className="exercise-header">
                  <span className="badge">{TYPE_LABELS[ex.type]}</span>
                  <span className="exercise-index">#{i + 1}</span>
                </div>
                <p className="instruction">{ex.instruction}</p>
                <p className="exercise-text">{ex.text}</p>
                <input
                  value={answers[ex.id] ?? ""}
                  onChange={(e) =>
                    setAnswers((a) => ({ ...a, [ex.id]: e.target.value }))
                  }
                  placeholder="Твоя відповідь"
                  className={
                    result ? (result.correct ? "correct" : "incorrect") : ""
                  }
                />
                {ex.hint && <p className="hint small">Підказка: {ex.hint}</p>}
                {result && (
                  <p className={result.correct ? "feedback ok" : "feedback bad"}>
                    {result.correct ? "✓ " : "✗ "}
                    {result.feedback}
                  </p>
                )}
              </div>
            );
          })}
          <button onClick={handleCheck} disabled={loadingCheck}>
            {loadingCheck ? "Перевіряю..." : "Перевірити відповіді"}
          </button>
        </div>
      )}
    </div>
  );
}
