import type { Config } from "@netlify/functions";
import type { Exercise } from "../../server/src/grammarLogic.js";
import { checkAnswers } from "../../server/src/grammarLogic.js";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
    });
  }

  try {
    const { items } = (await req.json()) as {
      items?: { exercise: Exercise; userAnswer: string }[];
    };
    if (!Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({ error: "items is required" }), {
        status: 400,
      });
    }

    const results = await checkAnswers(items);
    return new Response(JSON.stringify({ results }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "Failed to check answers" }),
      { status: 500 },
    );
  }
};

export const config: Config = { path: "/api/grammar/check" };
