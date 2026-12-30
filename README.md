# Will AI Buy From You?

Paste a store URL. Five AI shoppers try to buy, compare you to a rival, and explain why they skipped you.

**Live demo flow:** open the app, click **Watch demo score**, or paste any product URL + optional rival URL.

## What it checks
Server-side extraction of title, price, shipping, returns, stock, reviews, and Product JSON-LD schema. Five personas (Bargain Hunter, Need It Friday, Returns-First, Spec Researcher, AI Shopping Agent) score with transparent weighted heuristics. Optional LLM summary if `OPENAI_API_KEY` is set.

> Simulation, not real ChatGPT/Gemini behavior. Reasoning is shown so founders can fix real gaps.

## Run locally
```bash
npm install
npm run dev
npm test
npm run build
```

## Deploy on Vercel
1. Push this repo to GitHub (`Scopexx0/will-ai-buy`).
2. Go to vercel.com → **Add New → Project** → import `will-ai-buy`.
3. Framework preset: **Next.js** (auto-detected). Root directory: `./`. No build settings to change.
4. Optional env vars (Project → Settings → Environment Variables):
   - `OPENAI_API_KEY` — enables the 2-sentence LLM summary. App works without it.
   - `OPENAI_MODEL` — optional, defaults to `gpt-4o-mini`.
5. Click **Deploy**. Every push to `main` redeploys.

## Roadmap
Free score → $49 full audit → $299/mo rival monitoring for Shopify brands/agencies. Category leaderboards.

Built by Jeronimo Augurusa Franco.
