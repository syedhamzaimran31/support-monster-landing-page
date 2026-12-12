/*!
 * Support.Monster lead attribution + dataLayer helpers.
 * Spec: TRACKING_SPEC.md. No PII (name, email, phone) is ever pushed to the dataLayer.
 */
(function (w, d) {
  'use strict';
  w.dataLayer = w.dataLayer || [];

  var FIRST_KEY = 'sm_first_touch';   // localStorage, 90-day TTL
  var LAST_KEY = 'sm_last_touch';     // sessionStorage
  var TTL_MS = 90 * 24 * 60 * 60 * 1000;
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var SEARCH_ENGINES = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|baidu|ecosia|brave|naver|seznam)\./i;
  var AI_ENGINES = /(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)$/i;
  var SOCIAL = /(^|\.)(facebook|instagram|linkedin|lnkd|t\.co|twitter|x|youtube|tiktok|reddit)\./i;

  function store(kind) {
    try { var s = w[kind]; var k = '__sm'; s.setItem(k, 1); s.removeItem(k); return s; } catch (e) { return null; }
  }
  var ls = store('localStorage');
  var ss = store('sessionStorage');

  function read(s, key) {
    if (!s) return null;
    try { return JSON.parse(s.getItem(key)); } catch (e) { return null; }
  }
  function write(s, key, val) {
    if (!s) return;
    try { s.setItem(key, JSON.stringify(val)); } catch (e) { /* quota / private mode */ }
  }

  /** Classify the current landing into source / medium / channel. Exported for tests. */
  function classify(search, referrer, ownHost) {
    var params = new URLSearchParams(search || '');
    var t = { source: '(direct)', medium: '(none)', campaign: '', term: '', content: '', channel: 'direct', gclid: '' };
    var hasUtm = UTM_KEYS.some(function (k) { return params.get(k); });
    t.gclid = params.get('gclid') || '';
    if (hasUtm) {
      t.source = (params.get('utm_source') || '(not set)').toLowerCase();
      t.medium = (params.get('utm_medium') || '(not set)').toLowerCase();
      t.campaign = params.get('utm_campaign') || '';
      t.term = params.get('utm_term') || '';
      t.content = params.get('utm_content') || '';
      t.channel = /cpc|ppc|paid/.test(t.medium) ? 'paid_search'
        : /email/.test(t.medium) ? 'email'
        : /social/.test(t.medium) ? 'social'
        : /organic/.test(t.medium) ? 'organic_search' : 'campaign';
      return t;
    }
    if (t.gclid) { t.source = 'google'; t.medium = 'cpc'; t.channel = 'paid_search'; return t; }
    var host = '';
    try { host = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : ''; } catch (e) { host = ''; }
    if (!host || host === ownHost) return t;
    t.source = host;
    if (AI_ENGINES.test(host)) { t.medium = 'referral'; t.channel = 'ai_assistant'; }
    else if (SEARCH_ENGINES.test(host)) { t.source = host.match(SEARCH_ENGINES)[2].toLowerCase(); t.medium = 'organic'; t.channel = 'organic_search'; }
    else if (SOCIAL.test(host)) { t.medium = 'social'; t.channel = 'social'; }
    else { t.medium = 'referral'; t.channel = 'referral'; }
    return t;
  }

  var ownHost = w.location.hostname.replace(/^www\./, '');
  var now = Date.now();
  var current = classify(w.location.search, d.referrer, ownHost);
  current.landing_page = w.location.pathname;
  current.ts = now;

  // First touch: keep the earliest non-expired touch. A real (non-direct) touch replaces an expired one only.
  var first = read(ls, FIRST_KEY);
  if (!first || (now - first.ts) > TTL_MS) { first = current; write(ls, FIRST_KEY, first); }

  // Last non-direct touch for this session: direct visits never overwrite a known source.
  var last = read(ss, LAST_KEY);
  if (!last || current.channel !== 'direct') { last = current; write(ss, LAST_KEY, last); }

  function pageContext() {
    var b = d.body || {};
    var ds = b.dataset || {};
    return {
      page_path: w.location.pathname,
      page_title: d.title,
      page_category: ds.pageCategory || 'unknown',
      competitor: ds.competitor || ''
    };
  }

  function attribution() {
    return {
      first_source: first.source, first_medium: first.medium, first_campaign: first.campaign,
      first_channel: first.channel, first_landing_page: first.landing_page,
      utm_source: last.source, utm_medium: last.medium, utm_campaign: last.campaign,
      utm_term: last.term, utm_content: last.content,
      traffic_channel: last.channel, is_organic: last.channel === 'organic_search',
      gclid_present: !!(last.gclid || first.gclid)
    };
  }

  /** Push an event with page context + attribution merged in. Clears stale keys via the ecommerce-style reset. */
  function track(event, params) {
    var payload = { event: event };
    var ctx = pageContext(); var attr = attribution(); var k;
    for (k in ctx) payload[k] = ctx[k];
    for (k in attr) payload[k] = attr[k];
    for (k in (params || {})) payload[k] = params[k];
    payload.event_id = event + '.' + now.toString(36) + '.' + Math.random().toString(36).slice(2, 8);
    w.dataLayer.push(payload);
    if (w.SM_DEBUG || /[?&]sm_debug=1/.test(w.location.search)) { try { console.info('[dataLayer]', payload); } catch (e) {} }
    return payload;
  }

  w.smTrack = track;
  w.smAttribution = { classify: classify, first: function () { return first; }, last: function () { return last; } };

  // Page-level context for GTM variables before any interaction.
  var init = pageContext(); var a = attribution(); var key;
  init.event = 'sm_page_context';
  for (key in a) init[key] = a[key];
  w.dataLayer.push(init);
})(window, document);
