# AGENTS.md — lcpostlab-site

Instructions for Codex (ASUS-SUPER) and any other agent working in this repository.

## Purpose
- This repo is the source of the static website **https://lcpostlab.com** (LC Post Lab).
- It is deployed by **GitHub Pages** from the `main` branch, root folder `/`.
- Every push to `main` goes live within about 1–2 minutes. Treat pushes to `main` as publishing.

## Local preview
```bash
# from the repo root
python -m http.server 8000
# then open http://localhost:8000
```
Or simply open `index.html` in a browser.

## Files
- `index.html` — the single-page landing page (HTML + inline CSS, no build step).
- `CNAME` — must stay exactly `lcpostlab.com` (custom domain for GitHub Pages).
- `.nojekyll` — must stay (tells Pages to serve files as-is).
- `DESIGN.md` — visual design system (Linear-inspired dark minimal style). Follow it for colors, type, spacing, and components. Borrow the style only: never use another company's name, logo, or trademarks on the site.

## Rules
1. Keep `CNAME` and `.nojekyll` intact. Do not rename, edit, or delete them.
2. Keep the site pure static HTML/CSS/JS. No server-side code. If the project later moves to Vite/Next.js, add a GitHub Actions workflow to build and deploy to Pages instead of relying on the root `/` source.
3. Never commit secrets, tokens, passwords, API keys, or credentials.
4. Privacy: the public site may name only **LC Post Lab**, **LongChang Network Technology**, and **Leo Wang** (if a person is needed). Never add other personal names, phone numbers, physical addresses, internal tool or bot codenames, client data, or business financials/market figures.
5. Keep copy English-first, concise, and credible. No external assets that can break (fonts load from the system stack; icons are inline SVG).
6. Check desktop and mobile widths before pushing. Show changes to Leo for review before pushing to `main`.

## Suggested workflow
```bash
git pull
# edit files, preview locally
git add -A && git commit -m "Describe the change"
git push origin main
```
