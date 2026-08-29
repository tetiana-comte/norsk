import { Router } from "express";
import type { Exercise } from "../grammarLogic.js";
import { checkAnswers, explainGrammar, generateExercises } from "../grammarLogic.js";

export const grammarRouter = Router();

grammarRouter.post("/explain", async (req, res) => {
  try {
    const { question } = req.body as { question?: string };
    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ error: "question is required" });
    }
    const explanation = await explainGrammar(question);
    res.json({ explanation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get explanation" });
  }
});

grammarRouter.post("/exercises", async (req, res) => {
  try {
    const { topic, count } = req.body as { topic?: string; count?: number };
    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({ error: "topic is required" });
    }
    const exercises = await generateExercises(topic, Number(count) || 6);
    res.json({ exercises });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate exercises" });
  }
});

grammarRouter.post("/check", async (req, res) => {
  try {
    const { items } = req.body as {
      items?: { exercise: Exercise; userAnswer: string }[];
    };
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "items is required" });
    }
    const results = await checkAnswers(items);
    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to check answers" });
  }
});
