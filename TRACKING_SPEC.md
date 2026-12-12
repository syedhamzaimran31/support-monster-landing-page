# TRACKING_SPEC — Lead attribution for support.monster commercial pages

**Stack:** page code → `window.dataLayer` → GTM (web container) → GA4. Optional later: server-side GTM and CRM offline conversions.
**Code:** [`assets/js/tracking.js`](assets/js/tracking.js) (attribution, `smTrack()`), [`assets/js/page.js`](assets/js/page.js) (event triggers). The GTM loader is in the `<head>` of [`vs-wati/index.html`](vs-wati/index.html).

> **Replace `GTM-XXXXXXX`** in `vs-wati/index.html` (`window.SM_GTM_ID`) with the real container ID. While the placeholder is in place the loader does nothing, so the page never requests a container that does not exist, but every `dataLayer.push` still runs. Add `?sm_debug=1` to any URL to log each push to the console.

**PII rule:** name, email and phone are never pushed to the dataLayer or sent to GA4. The form keeps them for the CRM/booking handoff only. We send derived, non-identifying fields instead (`email_type: business|free`, `country_code`).

---

## 1. GA4 + GTM event schema

### Parameters on every event (added by `smTrack()`)

| Parameter | Example | Source |
|---|---|---|
| `page_path` | `/vs-wati/` | `location.pathname` |
| `page_title` | `WATI Alternative: …` | `document.title` |
| `page_category` | `competitor_comparison` | `<body data-page-category>`; values: `competitor_comparison`, `integration`, `industry`, `pricing`, `home` |
| `competitor` | `wati` | `<body data-competitor>` |
| `utm_source` / `utm_medium` / `utm_campaign` / `utm_term` / `utm_content` | `google` / `organic` / … | Last non-direct touch in this session (sessionStorage `sm_last_touch`) |
| `traffic_channel` | `organic_search` | Classified: `organic_search`, `paid_search`, `ai_assistant`, `social`, `email`, `referral`, `campaign`, `direct` |
| `is_organic` | `true` | `traffic_channel === 'organic_search'` |
| `first_source` / `first_medium` / `first_campaign` / `first_channel` / `first_landing_page` | `google` / `organic` / … / `/vs-wati/` | First touch, localStorage `sm_first_touch`, 90-day TTL |
| `gclid_present` | `false` | `gclid` in a stored touch |
| `event_id` | `book_deployment_review.mxk2…` | Unique ID, for deduplication against server-side / CRM events |

**Attribution logic** (`classify()` in `tracking.js`):
1. UTM parameters win. The medium decides the channel (`cpc|ppc|paid` → paid_search, `email`, `social`, `organic`, else `campaign`).
2. `gclid` with no UTMs → `google / cpc`.
3. Otherwise `document.referrer`: ChatGPT, Perplexity, Gemini, Copilot or Claude → `ai_assistant` (tracked apart from organic, so AEO work can be measured); Google, Bing, DuckDuckGo, Yahoo, Yandex, Baidu, Ecosia, Brave and others → `organic_search`; known social hosts → `social`; any other external host → `referral`; empty or own host → `direct`.
4. First touch is written once and kept for 90 days. Last touch is session-scoped, and a direct visit never overwrites a known source.

### Conversion events (mark as GA4 Key events)

| Event | Trigger | Event-specific parameters |
|---|---|---|
| `book_deployment_review` | Booking form passes validation and is submitted (`#form-book`) | `form_name`, `lead_type: deployment_review`, `selected_solution` (`channels`, `embed`, `line`, `dispatch`, `migrate_from_wati`), `selected_integration` (`salesforce`, `zendesk`, `shopify`, `genesys`, `bigquery`, `hubspot`, `freshdesk`, `custom`, `none`), `monthly_volume` (`lt_25k`, `25k_200k`, `gt_200k`, `unknown`), `email_type`, `value`, `currency` |
| `request_phone_callback` | Callback form passes validation (`#form-callback`) | `form_name`, `lead_type: phone_callback`, `country_code`, `selected_solution`, `selected_integration` (from the booking form if filled, else `(not set)`) |
| `start_live_ai_demo` | Click on a demo launcher (`[data-demo]`) | `demo_channel` (`whatsapp`, `voice_web`), `cta_location` |
| `whatsapp_or_social_chat_click` | Click on a WhatsApp/social chat link (`[data-chat]`, or the WhatsApp demo button) | `chat_channel` (`whatsapp`, `messenger`, `instagram`), `cta_location`, `link_url` |

### Micro-conversions

| Event | Trigger | Parameters |
|---|---|---|
| `cta_click` | Any `[data-cta]` link (header, hero, sticky mobile bar) | `cta_type` (which conversion it leads to), `cta_location`, `cta_text` |
| `form_start` | First focus inside a form | `form_name` |
| `form_validation_error` | Submit blocked by validation | `form_name`, `error_fields` (field names only, never values) |
| `comparison_table_interaction` | Table 30% in view (once), or a filter clicked | `interaction_type` (`view`, `filter`), `filter_value`, `competitor` |
| `faq_expand` | A FAQ `<details>` opened | `faq_question` |
| `scroll_depth` | 25 / 50 / 75 / 90 % of the page | `percent_scrolled` |
| `calendly_open` | "Choose a time" clicked in the booking success state | `cta_location` |
| `sm_page_context` | On load, before any interaction | page context + attribution (for GTM variables) |

### The working push (from `page.js`, on the primary conversion)

```js
// Fired only after the booking form passes client-side validation.
window.smTrack('book_deployment_review', {
  form_name: 'book_deployment_review',
  lead_type: 'deployment_review',
  selected_solution: f.solution.value,        // e.g. 'migrate_from_wati'
  selected_integration: f.integration.value,  // e.g. 'zendesk'
  monthly_volume: f.volume.value,
  email_type: FREE_MAIL.test(email) ? 'free' : 'business',
  value: 1, currency: 'USD'
});
```

`smTrack()` merges the page context and attribution, then calls `window.dataLayer.push`. A real payload captured in the browser during testing (landing on `/vs-wati/?utm_source=google&utm_medium=organic`):

```js
window.dataLayer.push({
  event: 'book_deployment_review',
  page_path: '/vs-wati/', page_title: 'WATI Alternative: Support.Monster vs WATI (Pricing & Features)',
  page_category: 'competitor_comparison', competitor: 'wati',
  first_source: 'google', first_medium: 'organic', first_campaign: '', first_channel: 'organic_search', first_landing_page: '/vs-wati/',
  utm_source: 'google', utm_medium: 'organic', utm_campaign: '', utm_term: '', utm_content: '',
  traffic_channel: 'organic_search', is_organic: true, gclid_present: false,
  form_name: 'book_deployment_review', lead_type: 'deployment_review',
  selected_solution: 'migrate_from_wati', selected_integration: 'zendesk', monthly_volume: '25k_200k',
  email_type: 'business', value: 1, currency: 'USD',
  event_id: 'book_deployment_review.mxk2akpa.i6ieu4'
});
```

### GTM container setup

1. **Data Layer Variables** (version 2) for every parameter above: `dlv - page_category`, `dlv - selected_solution`, and so on.
2. **Custom Event triggers**: one per event name. To keep it short, one regex trigger `^(book_deployment_review|request_phone_callback|start_live_ai_demo|whatsapp_or_social_chat_click)$` for conversions and one for micro-conversions.
3. **Tags**: a Google tag (GA4 config) firing on Initialization, plus one *GA4 Event* tag per trigger group with Event Name `{{Event}}` and the parameters mapped from the variables.
4. **GA4 admin**: mark the four conversion events as Key events. Register custom dimensions (event scope): `page_category`, `competitor`, `selected_solution`, `selected_integration`, `monthly_volume`, `lead_type`, `traffic_channel`, `first_source`, `first_channel`, `first_landing_page`, `cta_location`, `demo_channel`, `chat_channel`, `email_type`.
5. **Consent**: set Consent Mode v2 defaults in GTM before the GA4 tag (`analytics_storage` denied until accepted where the law requires it). The first-party attribution storage only holds source and medium, no personal data.
6. **Ads (later)**: forward `book_deployment_review` and `request_phone_callback` to Google Ads / Meta CAPI with the same `event_id` for deduplication.

### Closing the loop to revenue

With no backend in this build, a submission is a *lead*, not a *booked meeting*. In production:
- POST the form, plus `first_*`, `utm_*` and `event_id` in hidden fields, to the CRM (HubSpot or Salesforce).
- Use the Calendly webhook `invitee.created` to fire a server-side `deployment_review_booked` event (GA4 Measurement Protocol, same `event_id`).
- Import CRM stages (SQL, opportunity, won) as offline conversions. The KPI is **qualified booked reviews per week by landing page and first-touch channel**, not form submits.

---

## 2. Funnel and indexing diagnostics

*Scenario: commercial pages earn 2,500+ organic impressions a month in Month 2, but booked deployment reviews stay at zero.* The first three checks, in order:

### Check 1 — Google Search Console: is the demand real, and does it click?
- **Performance → Pages filter** on the commercial URLs, compared against Queries. Look at query intent and position. 2,500 impressions at position 30–60 on "wati pricing"-type queries produces almost no clicks: that is a ranking problem, not a conversion problem. Impressions from off-target queries (for example "how to delete bykea account" shows up today) or off-target countries are vanity.
- **CTR by position band**: positions 1–5 with CTR under ~3% point to the snippet. Rewrite the title and meta, add the year and pricing hooks, and check that FAQ and breadcrumb rich results render (Search appearance is empty today).
- **URL Inspection + Pages (indexing) report**: is the canonical Google chose the one we declared? Check for cannibalisation between `/vs-wati` and `/compare`, and for "Crawled – currently not indexed" on the spokes.
- **Outcome:** organic clicks per week by page. If clicks are under ~20 a week, zero bookings is statistically expected. Fix rankings and snippets before CRO.

### Check 2 — GA4 + GTM: are we measuring, and where does the funnel break?
- **Tag Assistant / GTM Preview + GA4 DebugView** on the live page: submit each form and confirm `book_deployment_review` arrives with parameters, is marked a Key event, and is not dropped by consent mode or an ad blocker. Confirm the GTM ID placeholder was replaced. Compare GA4 key events with CRM and Calendly records for the same week.
- **Attribution sanity**: check that `traffic_channel = organic_search` sessions exist on these landing pages. Missing values mean referrer stripping, a redirect that drops the referrer, or a cross-domain break to the booking tool.
- **Funnel exploration**: `session_start (landing = commercial page)` → `scroll_depth 50` → `comparison_table_interaction` → `cta_click` → `form_start` → `book_deployment_review` → `calendly_open`. Segment by device: GSC shows mobile CTR at 16.7% against 32.1% on desktop, so mobile is the first suspect. The biggest step drop decides the fix: low `cta_click` is messaging or offer; high `form_start` with low submit is form friction (look at `form_validation_error.error_fields`); submits without bookings is the Calendly handoff.

### Check 3 — On-page CRO: does the page earn the click for this visitor?
- **Intent match**: a "wati pricing" searcher must see prices above the fold or one tap away. A "wati alternative" searcher needs the "choose X if" answer at once. Check the hero against the top three queries per page.
- **Session recordings** (Microsoft Clarity, free) on mobile: rage clicks on the table, dead clicks, form abandonment, sticky bar overlap, slow INP on the form.
- **Offer and friction**: is "30-minute review" too heavy for a cold comparison visitor? Make sure the lower-commitment paths (callback, WhatsApp AI demo) are visible, and A/B test one variable at a time: the hero CTA order, a shorter booking form (3 fields, then enrichment), and a pricing anchor in the hero.
- **Qualification**: are the impressions from buyers? Pakistan has 57 of 120 impressions in the current data. Check that the page serves the target ICP (operations leaders and CTOs at businesses with real conversation volume), not students or job seekers searching the brand.
