# Norsk C1 Prep

A personal study tool for the Norskprøven C1 exam. Phase 1 (this version): a
grammar explainer (asks questions, explains in Ukrainian with Norwegian
examples) and a grammar exercise generator (generates exercises, checks
answers, explains mistakes in Ukrainian).

## Stack

- **client/** — Vite + React + TypeScript single-page app.
- **server/** — Express + TypeScript, thin proxy to the Anthropic API. Keeps
  your `ANTHROPIC_API_KEY` server-side instead of exposing it in the browser.
- No database yet — Phase 1 has no state to persist. Later phases (vocab
  progress, spaced repetition) will add `localStorage` or a local SQLite file.

## Setup

1. Install dependencies (once, from the repo root — this is an npm
   workspaces project):

   ```bash
   npm install
   ```

2. Add your Anthropic API key:

   ```bash
   cp server/.env.example server/.env
   # edit server/.env and paste your key
   ```

3. Run both the server and client in dev mode:

   ```bash
   npm run dev
   ```

   This starts the API server on `http://localhost:3001` and the Vite dev
   server on `http://localhost:5173` (Vite proxies `/api/*` requests to the
   server, so the browser only ever talks to :5173). Open
   `http://localhost:5173` in your browser.

## Project layout

```
client/   React UI (Grammar Explainer, Exercise Generator)
server/   Express API — /api/grammar/{explain,exercises,check}
```

## API

- `POST /api/grammar/explain { question }` → `{ explanation }` — Ukrainian
  explanation with Norwegian examples.
- `POST /api/grammar/exercises { topic, count }` → `{ exercises }` — a mix of
  fill-in-the-blank, correct-the-error and transform-the-sentence exercises.
- `POST /api/grammar/check { items: [{ exercise, userAnswer }] }` →
  `{ results }` — per-exercise correctness and Ukrainian feedback.
