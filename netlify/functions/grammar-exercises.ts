import type { Config } from "@netlify/functions";
import { generateExercises } from "../../server/src/grammarLogic.js";

export default async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
    });
  }

  try {
    const { topic, count } = (await req.json()) as {
      topic?: string;
      count?: number;
    };
    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return new Response(JSON.stringify({ error: "topic is required" }), {
        status: 400,
      });
    }

    const exercises = await generateExercises(topic, Number(count) || 6);
    return new Response(JSON.stringify({ exercises }), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "Failed to generate exercises" }),
      { status: 500 },
    );
  }
};

export const config: Config = { path: "/api/grammar/exercises" };
