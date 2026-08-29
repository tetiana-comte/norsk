import "dotenv/config";
import express from "express";
import cors from "cors";
import { grammarRouter } from "./routes/grammar.js";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn(
    "Warning: ANTHROPIC_API_KEY is not set. Requests to Claude will fail. " +
      "Copy server/.env.example to server/.env and add your key.",
  );
}

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/grammar", grammarRouter);

app.listen(PORT, () => {
  console.log(`Norsk C1 prep server listening on http://localhost:${PORT}`);
});
