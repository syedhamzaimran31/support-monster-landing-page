**To:** Sarwat Bhojani
**Subject:** Technical Web Growth Engineer case study — [Your Name]

Hi Sarwat,

Thank you for the case study. My submission is below.

1. **Live deployed URL:** [LIVE_URL]/vs-wati/
2. **Public Git repository:** [REPO_URL]
   (code, `sitemap.xml`, `robots.txt`, `GROWTH_PLAN.md`, `TRACKING_SPEC.md`)
3. **Mobile Lighthouse report:** [REPO_URL]/blob/main/lighthouse/vs-wati-mobile.report.html (screenshot attached). Scores (local run): Performance 96, Accessibility 100, Best Practices 100, SEO 100. [Update after re-running on the live URL.]
4. **AI workflow note:**
   - Used Claude Code to read the brief and GSC export, crawl support.monster, draft the page and docs, and run Lighthouse and browser checks.
   - Every Support.Monster fact (pricing, integrations, direct LLM billing, Urdu voice notes, Meta Business Partner) is taken from the live site; nothing was invented, and unverifiable claims were removed.
   - Recomputed the GSC findings from the raw CSVs by hand (89% of clicks branded, mobile CTR 16.7% vs desktop 32.1%, `wati pricing` at position 55) and found crawl issues myself (missing canonicals, a 404 on `/vs-wati/`, no Organization schema).
   - Fixed accessibility and tracking details the first draft missed: a contrast failure, PII kept out of the dataLayer, and the GTM placeholder made inert.

In short: I rebuilt `/vs-wati` as the "WATI alternative / WATI pricing" page, because competitor-pricing searches are the only non-brand commercial demand in the data and the comparison pages already rank on pages 2–4.

Best regards,
[Your Name]
[Phone] · [LinkedIn]
