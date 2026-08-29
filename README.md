# Norsk C1 Prep

A personal study tool for the Norskprøven C1 exam. Phase 1 (this version): a
grammar explainer (asks questions, explains in Ukrainian with Norwegian
examples) and a grammar exercise generator (generates exercises, checks
answers, explains mistakes in Ukrainian).

## Stack

- **client/** — Vite + React + TypeScript single-page app.
- **server/** — Express + TypeScript, thin proxy to the Anthropic API. Used
  for local dev. Keeps your `ANTHROPIC_API_KEY` server-side instead of
  exposing it in the browser.
- **netlify/functions/** — the same API (`/api/grammar/explain`,
  `/exercises`, `/check`) as Netlify Functions, for deploying to Netlify.
  Both `server/` and `netlify/functions/` call the same request logic in
  `server/src/grammarLogic.ts`, so there's one place to change the prompts.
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
client/            React UI (Grammar Explainer, Exercise Generator)
server/            Express API for local dev — /api/grammar/{explain,exercises,check}
server/src/grammarLogic.ts  Shared prompts + Claude calls, used by both server/ and netlify/functions/
netlify/functions/ Same API as Netlify Functions, for deployment
```

## Deploying to Netlify

Netlify hosts static sites + serverless functions — it can't run the
`server/` Express app directly. Deployment instead uses `netlify/functions/`,
which wraps the same `grammarLogic.ts` logic as individual functions, wired
up via `netlify.toml` to serve at the same `/api/grammar/*` paths the
frontend already calls.

1. In the Netlify UI, create a new site from this repo (or run `netlify init`
   with the Netlify CLI). `netlify.toml` already sets the build command
   (`npm run build:client`), publish directory (`client/dist`), and functions
   directory (`netlify/functions`) — no manual build settings needed.
2. Add your Anthropic API key as a Netlify environment variable:
   **Site settings → Environment variables → `ANTHROPIC_API_KEY`**.
3. Deploy. Netlify builds the static client and bundles the three functions
   automatically.

To test the Netlify setup locally before deploying, install the Netlify CLI
and run `netlify dev` from the repo root (it reads `netlify.toml`, builds the
client, and serves the functions on the same origin).

## API

- `POST /api/grammar/explain { question }` → `{ explanation }` — Ukrainian
  explanation with Norwegian examples.
- `POST /api/grammar/exercises { topic, count }` → `{ exercises }` — a mix of
  fill-in-the-blank, correct-the-error and transform-the-sentence exercises.
- `POST /api/grammar/check { items: [{ exercise, userAnswer }] }` →
  `{ results }` — per-exercise correctness and Ukrainian feedback.
