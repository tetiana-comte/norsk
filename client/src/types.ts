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
