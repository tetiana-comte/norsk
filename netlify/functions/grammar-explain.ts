import type { Config } from "@netlify/functions";
import { explainGrammar } from "../../server/src/grammarLogic.js";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
    });
  }

  try {
    const { question } = (await req.json()) as { question?: string };
    if (!question || typeof question !== "string" || !question.trim()) {
      return new Response(JSON.stringify({ error: "question is required" }), {
        status: 400,
      });
    }

    const explanation = await explainGrammar(question);
    return new Response(JSON.stringify({ explanation }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "Failed to get explanation" }),
      { status: 500 },
    );
  }
};

export const config: Config = { path: "/api/grammar/explain" };
