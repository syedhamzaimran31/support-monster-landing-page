# GROWTH_PLAN — 90-day organic and programmatic plan for support.monster

**North Star:** qualified weekly inbound leads from organic search: Book a 30-Minute Deployment Review, Request a Callback, Live AI Demo.
**Data:** GSC export, web search, last 28 days (26 Oct – 22 Nov 2026), plus a crawl of the live site on 12 Dec 2026.

---

## 1. GSC and live-site diagnosis

### What the GSC data says

| Signal | Number | What it means |
|---|---|---|
| Total | **28 clicks / 120 impressions**, CTR 23.3% | Almost no search footprint. A high CTR on a tiny base is a brand-search signature, not a sign of health. |
| Brand dependence | Homepage has **25 of 28 clicks (89%)** at position 1.9. "support monster" = 10 clicks from 11 impressions (91% CTR). | Organic search only captures people who already know the name. No non-brand commercial query produced a click. |
| Commercial demand going uncaptured | `wati pricing` at position **55**, `respond io pricing` at **82**, `compare conciergr and respond.io` at 11. All 0 clicks. | Buyers in evaluation mode are searching competitor pricing and comparisons. We show up, but on page 5–9. |
| Comparison pages | `/vs-respond-io` pos 17 (6 impr), `/vs-interakt` pos 22 (5), `/vs-wati` pos **31.4** (5), `/vs-zendesk` pos 2 (2). All 0 clicks. | The right pages exist but rank on page 2–4. They are the closest pages to money and the cheapest to move. |
| Geography | Pakistan: **22 of 28 clicks (79%)**, 57 of 120 impressions (48%). US: 9 impressions, 0 clicks, pos 12.9. UK and UAE: 2 clicks each. | Reach is concentrated in the home market. The commercial pages need to rank in the US, UK and Gulf, where the competitor pricing queries come from. |
| Device | Mobile has **55% of impressions** (66) but CTR **16.7%**, against desktop **32.1%** (53 impr). Mobile ranks *better* (5.7 vs 8.3). | Mobile users see us and don't click: a snippet and mobile-experience problem. The new page is mobile-first, with a sticky CTA bar. |
| Search appearance | **Empty** | No rich results anywhere. FAQ and breadcrumb markup are not showing, and there is no Organization or Service entity for Google or AI engines to anchor to. |
| Wasted impressions | `/privacy` has **23 impressions** (the most after the homepage), `/terms` 14. `how to delete bykea account` (3) and `monster whatsapp` (10, pos 6.9, 0 clicks) are off-intent. | Legal pages outrank product pages, and brand-adjacent queries leak away. Both show weak topical authority on the commercial pages. |
| Trend | Clicks were near zero until 9 Nov, then rose to a peak of 6 on 18 Nov, and fell to 0 on 21–22 Nov. | The site is new to the index and volatile. Now is the time to set the commercial page structure, before rankings settle. |

### What the crawl found (12 Dec 2026)

- **Canonical gaps:** no `rel=canonical` on the homepage, `/pricing` or `/financial-services`. GSC already reports `http://support.monster/` as a separate URL (2 impressions), even though http redirects with a 301. `/vs-wati/` with a trailing slash returns a **404**, and `www.support.monster` does not resolve.
- **Structured data:** the homepage has only `FAQPage`. There is no `Organization`, `Service` or `WebSite` anywhere, and none on `/pricing`. The comparison pages have `BreadcrumbList` + `FAQPage` only.
- **Comparison pages are well written but mis-targeted.** `/vs-wati` has accurate, sourced content, but its title and H1 ("Wati vs Support.Monster: Features, Pricing and Fit") do not answer the two intents the data shows: *wati alternative* and *wati pricing*. Pricing sits below the fold, and the only conversion is a single "Book a deployment review" link, with no callback, no demo and no tracking.
- **Strong E-E-A-T material is buried on the homepage:** the managed engineering model, CRM architecture, direct LLM billing, human handoff, Urdu voice notes and the Meta Business Partner badge. None of it is carried onto the commercial pages where the buyer decides.
- **Heavy homepage:** 82 KB HTML, 25 images, 7 scripts and a live voice widget. Commercial landing pages should be lighter.

### What I built and why

**Rebuilt `/vs-wati` as the "WATI alternative + WATI pricing" landing page** ([`vs-wati/index.html`](vs-wati/index.html), canonical `https://support.monster/vs-wati`).

Why this page, of all of them:
1. **It sits on the only proven non-brand demand.** `wati pricing` is a real query already giving impressions. WATI is one of the best-known self-serve WhatsApp inbox brands, and the competitor whose plan limits (integrations, chatbots, no native Zendesk) contrast most clearly with a managed service. Keyword volumes should be confirmed in Ahrefs or Semrush before the next spokes are prioritised.
2. **It is an upgrade, not a new URL.** The page already has history and links, so it avoids splitting relevance between a new `/wati-alternative` and `/vs-wati`. The title, H1 and FAQ now explicitly cover "WATI alternative" and "WATI pricing".
3. **The buyer is ready to talk.** Someone comparing a named competitor's pricing is a few days from a call. That is the shortest path to the North Star.
4. **It is a template.** The same structure becomes the programmatic engine in section 3 (`/vs-respond-io`, `/vs-interakt`, `/vs-zendesk`, then more).

What changed against the live page: an intent-matched title and H1; a direct-definition paragraph and a "short answer" box above the fold (made for AI extraction); a filterable 20-row comparison table; pricing moved up; the homepage E-E-A-T proof brought onto the page; three working conversion paths (booking form with solution and integration capture, phone callback, live AI on WhatsApp or voice) plus a sticky mobile bar; full JSON-LD (Organization, WebPage, Service with offers, BreadcrumbList, FAQPage); and full dataLayer tracking. Result on the live URL: PageSpeed Insights mobile 100 / 100 / 100 / 100; Lighthouse CLI mobile 98–99 / 100 / 100 / 100 (report in `lighthouse/vs-wati-mobile-live.report.html`), CLS 0.

### Deprioritised, on purpose

- **Branded queries ("support monster", "monster whatsapp")**: already at position 1 with 91% CTR. No upside.
- **`how to delete bykea account`**: Bykea ride-hailing user intent, not a buyer. Don't target it. If anything, link to Bykea's own help page from `/data-deletion`.
- **`/privacy` and `/terms` impressions**: no commercial value. They are a symptom of thin commercial pages, not a target.
- **Industry pages (`/retail`, `/travel`, `/healthcare`)** at positions 4.8–5.3 with 0 clicks: the impressions are probably brand-adjacent. Worth snippet work in month 2, but the buyer intent is weaker than a competitor comparison.
- **`/vs-zendesk`**: already at position 2. It needs CTR work, not a rebuild.
- **Top-of-funnel blog content** ("what is a WhatsApp chatbot"): high volume, low intent, slow to rank on a new domain.

---

## 2. Prioritised 90-day page roadmap

Ten bottom-of-funnel queries, ranked by expected lead impact (purchase intent × reachable volume × how close we already rank × fit with the managed-service offer).

| # | Query (cluster) | URL | Action | When |
|---|---|---|---|---|
| 1 | **wati alternative** / wati pricing / wati vs | `/vs-wati` | **Shipped in this repo**: rebuilt as above. Next: request indexing, internal links from the homepage and `/pricing`. | Week 1 |
| 2 | **respond.io alternative** / respond io pricing | `/vs-respond-io` | Apply the template. It already ranks at 17 and "respond io pricing" gives impressions. Add a pricing table and the "choose X if" box. | Weeks 2–3 |
| 3 | **managed whatsapp ai support** / whatsapp ai support outsourcing | `/managed-ai-support` (new) | A service pillar page for the core offer that no competitor can claim: engineers embedded, sprint then retainer, what's included, pricing from $450/month. | Weeks 2–4 |
| 4 | **whatsapp ai agent pricing** / whatsapp chatbot pricing | `/pricing` | Add a canonical, `Offer` schema, a pricing FAQ (Meta pass-through, LLM billing, extra messages) and a "vs WATI / Respond.io total cost" link block. | Week 2 |
| 5 | **whatsapp zendesk integration** / zendesk whatsapp ai | `/integrations/zendesk` (new) | First integration spoke. WATI has no native Zendesk integration, and we do. Architecture diagram, data fields, handoff flow. | Weeks 3–5 |
| 6 | **salesforce whatsapp integration** / whatsapp ai for salesforce | `/integrations/salesforce` (new) | Second integration spoke; WATI only offers it on Business. Enterprise-heavy ICP. | Weeks 4–6 |
| 7 | **interakt alternative** | `/vs-interakt` | Apply the template (position 22 now). | Weeks 4–5 |
| 8 | **ai voice agent for call center** / ai call center software (Genesys) | `/line` or `/ai-call-center` (new) | The "Line" solution: AI transcription, QA scoring and an off-shift voice agent on existing telephony. Genesys integration as proof. | Weeks 5–8 |
| 9 | **whatsapp business api provider pakistan** / whatsapp ai support urdu | `/pk/whatsapp-business-api` (new) | Home market, where 79% of clicks are. Urdu voice notes, local 021 numbers (Dispatch), PKR context. | Weeks 6–8 |
| 10 | **zendesk whatsapp alternative** / zendesk ai agent pricing | `/vs-zendesk` | Already at position 2 on low volume: rewrite the title and meta for CTR, add "works alongside Zendesk" positioning. | Weeks 8–10 |

Across all of them: weekly GSC review of query → page mapping, and kill or merge any page that cannibalises another.

---

## 3. Programmatic SEO blueprint: integration pages

Comparison pages are a handful (one per real competitor), so they are hand-edited. The **scalable engine is integration pages**. Every system the engineers connect is a commercial query ("whatsapp + {system}", "{system} ai agent") from a buyer who already owns that stack. That buyer fits the managed-engineering offer best, and it is where self-serve tools like WATI are weakest.

### URL pattern and hub-and-spoke structure

```
/integrations/                                   ← hub (all systems, filter by category)
/integrations/{system}                           ← spoke, e.g. /integrations/zendesk
/integrations/{system}/{channel}                 ← only when the data is unique, e.g. /integrations/zendesk/whatsapp-calling
/integrations/category/{crm|helpdesk|ecommerce|database|telephony}   ← category hubs
```

- Lowercase, hyphenated, no trailing slash (matches the site's current convention). The trailing-slash version 301s to the canonical, fixing the current 404.
- **Hub → spokes:** the hub lists every spoke, grouped by category, with one-line summaries.
- **Spoke → hub + siblings:** a breadcrumb (Home › Integrations › Zendesk); "Often connected together" (2–3 siblings, e.g. Zendesk ↔ Shopify ↔ BigQuery); a link to the solution page (Channels / Line / Embed); and a link to the matching comparison page where relevant (`/integrations/zendesk` ↔ `/vs-wati`, because WATI lacks Zendesk).
- **Up-links:** the homepage "Connect everything" section, `/pricing` and the comparison tables link to the spokes. Each integration name in a table cell becomes a link.
- Initial set (about 12): Salesforce, Zendesk, Shopify, Genesys, BigQuery, AWS, HubSpot, Zoho, Freshdesk, Microsoft Dynamics 365, Intercom (if supported), custom REST/DB.

### Unique data fields per page (no thin or duplicate content)

A spoke is published only when at least the **required** fields are filled with system-specific content, enforced as a build-time check that fails the build.

| Field | Required | Example (Zendesk) |
|---|---|---|
| `system_name`, `category`, `logo` (with permission) | ✓ | Zendesk · helpdesk |
| `objects_read` — the records the AI reads | ✓ | Tickets, users, organizations, macros, Help Center articles |
| `actions_written` — what the AI can do | ✓ | Create or update ticket, add internal note, set priority, tag, assign group |
| `handoff_flow` — how a human takes over, in this system | ✓ | WhatsApp thread becomes a Zendesk ticket with transcript; agent replies from Zendesk |
| `auth_method` and `data_residency_notes` | ✓ | OAuth app / API token; data stays in customer's Zendesk |
| `typical_setup_time` (from real deployments) | ✓ | e.g. "inside the implementation sprint" — must come from engineering, never invented |
| `competitor_support` — native / via Zapier / none, per competitor, with source URL and date | ✓ | WATI: no native integration (Zapier/Pabbly), source and review date |
| `use_cases` (2–4, industry-specific) | ✓ | Order-status deflection for retail; KYC status for lenders |
| `architecture_diagram` (generated from the fields) | ✓ | Database → Zendesk → AI agent → WhatsApp → customer |
| `faq` (3–5 system-specific Q&As, also into FAQPage schema) | ✓ | "Does the AI see private Zendesk notes?" |
| `engineer_byline` — the engineer who built it, with role | ✓ | Name, title, LinkedIn |
| `case_snippet` (approved by the client) | optional | Metric + quote, only with written approval |
| `last_verified` date | ✓ | Shown on the page and in the sitemap `lastmod` |

Pages with the same template but different nouns are what search engines treat as thin. The required `objects_read`, `actions_written`, `handoff_flow` and `competitor_support` fields cannot be filled without real engineering knowledge, so every page carries information that only exists there.

### Canonicals, sitemaps and freshness

- **Canonical:** every spoke is self-canonical, absolute, https, no trailing slash. `/{system}/{channel}` pages exist only with unique data. Otherwise they are not built (no canonicalised near-duplicates). Filtered hub views (`?category=crm`) canonicalise to the hub and are not linked as crawlable URLs.
- **Sitemaps:** a sitemap index, `/sitemap.xml` → `/sitemaps/core.xml`, `/sitemaps/compare.xml`, `/sitemaps/integrations.xml`. Generated at build. `lastmod` is the real `last_verified` or content-change date, never the build date. Only indexable 200 pages go in. Submit each child sitemap in GSC, so indexing coverage can be read per page type.
- **Indexing gate:** launch about 12 spokes, then watch "Crawled – currently not indexed" in GSC for 3 weeks before adding more. Expand only when at least 80% are indexed.
- **Freshness:** competitor rows are re-verified every 90 days, and integration fields at each product release. A stale page (over 120 days) shows a warning in CI and is removed from the sitemap until verified. The visible "Last verified {date} by {engineer}" line updates only on real review.
- **E-E-A-T rules:** a named engineer byline on every spoke, linked to an author page with role and experience; sources linked for every competitor claim; no invented metrics, client names or setup times; a disclaimer block on comparison claims, as on the current pages.
- **Schema per spoke:** `WebPage` + `BreadcrumbList` + `FAQPage` + `Service` (provider = Organization `@id`), with `about` pointing to the third-party system as a `SoftwareApplication` with `sameAs` to its official URL.

---

## 4. AEO and E-E-A-T: three upgrades for days 1–60

### 1. Entity foundation and site-wide structured data (days 1–14)
- Add a single `Organization` (`@id: https://support.monster/#organization`) with `parentOrganization: Bykea`, logo, `sameAs` (LinkedIn, Meta Business Partner directory listing, Bykea), and `contactPoint`. Add `WebSite` on the homepage and `Service` / `Offer` on `/pricing`. Reference that `@id` from every page.
- Fix the canonical gaps (homepage, `/pricing`, industries), 301 the trailing-slash URLs, decide on `www`, and request reindexing of `http://`.
- Publish `/llms.txt` with a short company definition, the four solutions, pricing facts and links to the comparison and integration hubs, so AI crawlers get a clean, current summary.
- Check `robots.txt` lets AI crawlers in (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended): the current `Allow: /` already does.
- **Measure:** GSC Search appearance shows FAQ and breadcrumb results; Rich Results Test passes on all commercial URLs.

### 2. Answer-first content blocks on every commercial page (days 10–40)
- Each comparison, integration and pricing page opens with: a one-sentence **direct definition** ("Support.Monster is…"); a **"Choose X if / Choose Y if"** box; a **dated, sourced comparison table** in plain HTML (not images or JS-rendered); and **5–6 FAQ answers of 40–60 words each** that hold up when quoted out of context. This is the structure shipped on `/vs-wati`.
- Write the facts AI engines are asked about as stable, quotable sentences, with numbers and dates: "Meta charges passed through with no markup", "managed service plans from $450/month with no platform fee", "you choose the LLM and pay its usage directly".
- **Measure:** a fixed prompt set (for example "best WATI alternative with managed setup", "WhatsApp AI support for Zendesk", "Respond.io pricing alternatives") run each week across ChatGPT, Perplexity, Gemini and Google AI Overviews, logging whether Support.Monster is cited and which URL. GA4 `traffic_channel = ai_assistant` (already classified in `tracking.js`) counts the visits.

### 3. First-hand proof engineers can stand behind (days 20–60)
- **Engineer bylines and author pages**: the person who built each integration or comparison, with role, years and stack, linked from every commercial page. This is the "Experience" in E-E-A-T and something self-serve competitors can't copy.
- **One public deployment write-up per month**: anonymised if needed, published only with client approval. The architecture (which CRM, which objects, which LLM), the handoff design, Urdu and English voice-note handling, and the real before/after metrics the client approves. Mark up as `Article` with `author` → `Person`.
- **Third-party corroboration**: get the Meta Business Partner listing and Bykea's own site to link to support.monster with consistent naming, and list on G2/Capterra in the "WhatsApp Business API" category. AI engines weight sources that agree with each other.
- **Measure:** referring domains to commercial pages; branded plus "review" queries in GSC; citation share in the weekly prompt set.

---

## 90-day targets (to be confirmed once the baseline is clean)

| Metric | Baseline (28 days) | Day 90 target |
|---|---|---|
| Non-brand organic clicks / week | ~0 | 40+ |
| Commercial pages in the top 10 | 1 (`/vs-zendesk`, low volume) | 6+ |
| Mobile CTR on commercial pages | 0% | match desktop |
| Organic → `book_deployment_review` + `request_phone_callback` | not tracked | measured weekly; 3–5 qualified/week |
| AI-assistant citations (fixed prompt set) | not measured | cited in 30%+ of prompts |
