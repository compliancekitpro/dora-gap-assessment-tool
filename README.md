# DORA Gap Assessment Tool — Deploy Guide

This is a ready-to-go Vite + React project. The same kind of setup as your
other gap tools (CMMC, GDPR, SOC 2, HIPAA, NYSDFS) — just with everything
already wired together so you don't have to start from scratch.

## 1. Install dependencies

```
npm install
```

(This is the step that actually needs internet access — it pulls React,
lucide-react, Tailwind, and Vite from npm. Nothing in this project requires
network access after that.)

## 2. Test it locally (optional)

```
npm run dev
```

Opens at http://localhost:5173 — click around, confirm scoring looks right,
before you deploy.

## 3. Deploy to Vercel

**Easiest path — Vercel CLI:**
```
npm install -g vercel
vercel
```
Follow the prompts (it auto-detects Vite). Then `vercel --prod` to push it live.

**Or — GitHub + Vercel dashboard** (same flow you likely used for your other
tools): push this folder to a new GitHub repo, then "Import Project" in the
Vercel dashboard and point it at that repo. No config needed — Vercel
recognizes the Vite framework automatically.

## 4. Update your site

Once deployed, Vercel gives you a URL like `dora-gap-tool-xyz.vercel.app`
(or whatever you name the project). Add/update the "Launch Tool →" link in
the **Free Tools** section of `index.html` on compliancekitpro.com to point
at it — same pattern as the CMMC tool link.

## What's in this folder

- `src/App.jsx` — the actual tool (61 requirements across 5 pillars mapped to
  DORA Articles 5–45, weighted readiness scoring, Standard/Simplified Art. 16
  toggle, auto-saving progress)
- `src/main.jsx` — mounts the app
- `src/index.css` — Tailwind directives
- `vite.config.js`, `tailwind.config.js`, `postcss.config.js` — build config,
  already set up, no edits needed
- `index.html` — page shell with title/meta tags already filled in

Progress saves automatically to the visitor's browser via `localStorage` —
this copy of the component has already been adjusted for standalone
deployment (the version in your Etsy kit / Claude artifact would use a
different storage mechanism meant for that context, so don't mix the two
files up if you build that version too).

## A note on the content

DORA doesn't have an official point-scoring system the way NIST SP 800-171
has SPRS — so unlike the CMMC tool, the weightings here (1/2/3 points per
requirement) are ComplianceKitPro's own risk-based judgment calls, not a
regulator-published table. This is flagged in the tool's UI disclaimer too.
If you (or a customer) want to adjust any weighting, they're plain numbers
in the `PILLARS` array near the top of `App.jsx` — easy to tweak without
touching the scoring logic.
