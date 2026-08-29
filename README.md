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
- **Database**: [Netlify DB](https://docs.netlify.com/build/data-and-storage/netlify-database/) —
  a Postgres database (Neon under the hood) provisioned per-site through the
  Netlify CLI/dashboard, reachable from `netlify/functions/` via
  `@netlify/database`. Phase 1 doesn't use it yet (nothing to persist); it's
  wired up ahead of Phase 2 (vocab/exercise progress). `netlify/functions/db-health.ts`
  is a minimal connectivity check at `/api/db-health`.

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

2. Set your Anthropic API key. From your machine, with the [Netlify
   CLI](https://docs.netlify.com/api-and-cli-guides/cli-guides/get-started-with-cli/)
   installed and linked to the site (`netlify link`):

   ```bash
   netlify env:set ANTHROPIC_API_KEY "sk-ant-..."
   ```

   (or Site settings → Environment variables → add `ANTHROPIC_API_KEY` in the
   dashboard — same result, no CLI required).

3. Provision the database, from the same linked repo:

   ```bash
   netlify database init
   ```

   This provisions a Postgres database (Neon) for the site and sets
   `NETLIFY_DB_URL` automatically — nothing to copy into `.env` yourself.
   Once it's set up, `GET /api/db-health` should return `{ "connected": true }`
   on the deployed site.

4. Deploy (push to the connected branch, or `netlify deploy --prod`).
   Netlify builds the static client and bundles the functions automatically.

To test the Netlify setup locally before deploying, run `netlify dev` from
the repo root — it reads `netlify.toml`, builds the client, serves the
functions, and (per Netlify's docs) spins up an ephemeral local Postgres
instance so `/api/db-health` works locally too.

## API

- `POST /api/grammar/explain { question }` → `{ explanation }` — Ukrainian
  explanation with Norwegian examples.
- `POST /api/grammar/exercises { topic, count }` → `{ exercises }` — a mix of
  fill-in-the-blank, correct-the-error and transform-the-sentence exercises.
- `POST /api/grammar/check { items: [{ exercise, userAnswer }] }` →
  `{ results }` — per-exercise correctness and Ukrainian feedback.
- `GET /api/db-health` → `{ connected: boolean }` — Netlify Functions only;
  confirms the database connection works.
