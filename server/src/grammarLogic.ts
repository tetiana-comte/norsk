import { anthropic, MODEL, extractJson, firstText } from "./anthropicClient.js";

export type ExerciseType = "fill-in-blank" | "correct-error" | "transform";

export interface Exercise {
  id: string;
  type: ExerciseType;
  instruction: string;
  text: string;
  answer: string;
  hint?: string;
}

export interface CheckResult {
  id: string;
  correct: boolean;
  feedback: string;
}

const EXPLAIN_SYSTEM = `Du er en norsklærer som hjelper en ukrainsk morsmålsbruker (nivå B2->C1) å forberede seg til Norskprøven C1 (høyere akademisk nivå).

Forklar alltid grammatikk på UKRAINSK (ukrainsk mynt/tekst), men bruk norske eksempler.
Struktur på svaret (bruk markdown):
1. Kort, presis forklaring av regelen på ukrainsk.
2. En seksjon "Приклади" med 3-5 norske eksempelsetninger som illustrerer regelen, hver med ukrainsk oversettelse i parentes.
3. Hvis relevant: en kort seksjon "Типові помилки" (vanlige feil ukrainsktalende gjør) på ukrainsk.

Hold svaret fokusert og på C1-nivå - ikke forklar grunnleggende ting en B2-elev allerede kan, med mindre spørsmålet handler om nettopp det.`;

export async function explainGrammar(question: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    output_config: { effort: "medium" },
    system: EXPLAIN_SYSTEM,
    messages: [{ role: "user", content: question }],
  });
  return firstText(response.content);
}

const GENERATE_SYSTEM = `Du er en norsklærer som lager grammatikkoppgaver for Norskprøven C1 (høyere akademisk nivå), for en ukrainsk morsmålsbruker på B2->C1-nivå.

Du får et grammatikktema. Lag en blanding av oppgavetyper:
- "fill-in-blank": en norsk setning med et hull markert som "___" som eleven skal fylle inn.
- "correct-error": en norsk setning med en grammatikkfeil relatert til temaet, som eleven skal rette.
- "transform": be eleven omforme en setning (f.eks. til passiv, til en annen tid, til indirekte tale) - instruksjonen forklarer hva som skal gjøres.

Svar KUN med gyldig JSON, ingen markdown-kodeblokk, ingen forklarende tekst utenfor JSON. Skjemaet er en array:
[{ "id": string, "type": "fill-in-blank" | "correct-error" | "transform", "instruction": string (på ukrainsk), "text": string, "answer": string, "hint": string (valgfritt, på ukrainsk) }]

"instruction" skal alltid være på ukrainsk og kort forklare hva eleven skal gjøre. "text" og "answer" skal være på norsk (bokmål). Sett vanskelighetsgraden til C1-nivå.`;

export async function generateExercises(
  topic: string,
  count: number,
): Promise<Exercise[]> {
  const n = Math.min(Math.max(count || 6, 1), 12);
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    output_config: { effort: "medium" },
    system: GENERATE_SYSTEM,
    messages: [
      {
        role: "user",
        content: `Grammatikktema: ${topic}\nAntall oppgaver: ${n}`,
      },
    ],
  });
  return extractJson<Exercise[]>(firstText(response.content));
}

const CHECK_SYSTEM = `Du er en norsklærer som retter grammatikkoppgaver for en ukrainsk morsmålsbruker som forbereder seg til Norskprøven C1.

Du får en liste med oppgaver, hver med riktig fasit og elevens svar. For hver oppgave:
- Vurder om elevens svar er riktig. Godta mindre variasjoner som fortsatt er grammatisk korrekte og naturlige (ikke bare eksakt fasit-match).
- Skriv en kort, konkret tilbakemelding PÅ UKRAINSK (1-3 setninger) som forklarer hvorfor svaret er riktig/feil, med referanse til den grammatiske regelen. Ved feil: forklar hva som er galt og hva riktig form er.

Svar KUN med gyldig JSON, ingen markdown-kodeblokk. Skjemaet er en array:
[{ "id": string, "correct": boolean, "feedback": string }]`;

export async function checkAnswers(
  items: { exercise: Exercise; userAnswer: string }[],
): Promise<CheckResult[]> {
  const payload = items.map(({ exercise, userAnswer }) => ({
    id: exercise.id,
    type: exercise.type,
    instruction: exercise.instruction,
    text: exercise.text,
    correctAnswer: exercise.answer,
    userAnswer: userAnswer ?? "",
  }));

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    output_config: { effort: "medium" },
    system: CHECK_SYSTEM,
    messages: [{ role: "user", content: JSON.stringify(payload) }],
  });

  return extractJson<CheckResult[]>(firstText(response.content));
}
