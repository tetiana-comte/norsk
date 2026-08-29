import { useState } from "react";
import { marked } from "marked";
import { explainGrammar } from "../api";

export function GrammarExplainer() {
  const [question, setQuestion] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setError("");
    setExplanation("");
    try {
      const { explanation } = await explainGrammar(question.trim());
      setExplanation(explanation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Щось пішло не так");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <h2>Пояснення граматики</h2>
      <p className="hint">
        Постав граматичне питання норвезькою або українською — відповідь буде
        українською, з норвезькими прикладами.
      </p>
      <form onSubmit={handleSubmit} className="stack">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Напр.: Коли використовувати presens perfektum замість preteritum?"
          rows={3}
        />
        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Думаю..." : "Пояснити"}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {explanation && (
        <div
          className="explanation"
          dangerouslySetInnerHTML={{ __html: marked.parse(explanation) as string }}
        />
      )}
    </div>
  );
}
