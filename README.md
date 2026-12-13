# Support.Monster vs WATI — Technical Web Growth Engineer case study

A rebuilt, conversion-focused **`/vs-wati`** page for [support.monster](https://support.monster/) (Support.Monster by Bykea), targeting the *WATI alternative* and *WATI pricing* searches found in the Search Console data. Plain HTML5, CSS3 and vanilla JS: no framework, no build step.

| Deliverable | Where |
|---|---|
| Page build (50%) | [`vs-wati/index.html`](vs-wati/index.html), [`robots.txt`](robots.txt), [`sitemap.xml`](sitemap.xml), [`favicon.ico`](favicon.ico) |
| 90-day plan (25%) | [`GROWTH_PLAN.md`](GROWTH_PLAN.md) |
| Tracking spec + code (25%) | [`TRACKING_SPEC.md`](TRACKING_SPEC.md), [`assets/js/tracking.js`](assets/js/tracking.js), [`assets/js/page.js`](assets/js/page.js) |
| Lighthouse (mobile) | Live URL: [`lighthouse/vs-wati-mobile-live.report.html`](lighthouse/vs-wati-mobile-live.report.html) (99 / 100 / 100 / 100). PageSpeed Insights on the live URL: 100 / 100 / 100 / 100. Local build: [`lighthouse/vs-wati-mobile.report.html`](lighthouse/vs-wati-mobile.report.html) |
| AI workflow note | [`AI_WORKFLOW.md`](AI_WORKFLOW.md) |

## Structure

```
index.html            → redirects to /vs-wati/ (noindex)
vs-wati/index.html    → the page (inline critical CSS, JSON-LD, GTM loader)
assets/js/tracking.js → UTM / referrer attribution + smTrack() dataLayer helper
assets/js/page.js     → forms, table filter, CTA / chat / demo / scroll events
assets/fonts/         → self-hosted Plus Jakarta Sans (latin, variable, 27 KB)
assets/img/           → logo (WebP), favicon
robots.txt, sitemap.xml, llms.txt, _redirects, _headers, vercel.json
(brief/ — the PDF and GSC export — is git-ignored: it is Bykea's data, not for a public repo)
```

## Run locally

Any static server works; the page uses root-relative paths, so serve the repo root:

```powershell
python -m http.server 8080
```

Open http://localhost:8080/vs-wati/ . Add `?sm_debug=1&utm_source=google&utm_medium=organic` to see every `dataLayer` push in the console.

## Deploy

No build step. Output directory = repo root.

- **Cloudflare Pages / Netlify:** connect the repo, framework preset *None*, build command empty, output `/`. `_redirects` and `_headers` are picked up automatically.
- **Vercel:** import the repo, framework *Other*, no build command. `vercel.json` handles the root redirect and cache headers.
- **GitHub Pages:** Settings → Pages → deploy from `main` / root. The root `index.html` meta-refresh does the redirect.

Re-run Lighthouse against the live URL afterwards (`npx lighthouse <url> --form-factor=mobile --view`).

## Notes for reviewers

- **Canonical and sitemap point at production** (`https://support.monster/vs-wati`), because this page is built as the replacement for the live URL. On the preview domain that means the preview is not indexed in its own right, which is what you want for a staging copy.
- **No backend.** Both forms validate client-side, push the conversion event to `dataLayer` and show a success state. The booking success state links to Support.Monster's real Calendly. In production, POST to the CRM; see *Closing the loop* in `TRACKING_SPEC.md`.
- **GTM placeholder:** replace `GTM-XXXXXXX` in `vs-wati/index.html`. Until then the loader stays off on purpose, so the page doesn't request a container that doesn't exist (which would also cost Best Practices points).
- **Facts:** every Support.Monster fact (pricing, integrations, LLM billing, handoff, Urdu voice notes, Meta Business Partner, setup time) comes from the live site on 12 Dec 2026. WATI facts are from support.monster's own sourced comparison (reviewed Oct 2026). No figures, client names or metrics were invented.
- **Lighthouse (mobile, local, simulated throttling):** see the report in `lighthouse/`. CLS is 0: explicit image dimensions, `font-display: optional` with a preloaded font, so the text never reflows, and nothing injected above the fold.
