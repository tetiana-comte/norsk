import type { Config } from "@netlify/functions";
import { getDatabase } from "@netlify/database";

export default async () => {
  try {
    const db = getDatabase();
    const [row] = await db.sql`SELECT 1 AS ok`;
    return Response.json({ connected: row?.ok === 1 });
  } catch (err) {
    console.error(err);
    return Response.json(
      { connected: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
};

export const config: Config = { path: "/api/db-health" };
