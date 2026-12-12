/*!
 * Page behaviour: comparison filter, forms (validation + success state), CTA / chat / demo / scroll tracking.
 * No backend: forms validate client-side, fire the conversion event, and show a success state.
 */
(function (w, d) {
  'use strict';
  var track = w.smTrack || function () {};
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  /* ---------- CTA clicks (micro-conversion) ---------- */
  $$('[data-cta]').forEach(function (el) {
    el.addEventListener('click', function () {
      track('cta_click', {
        cta_type: el.getAttribute('data-cta'),
        cta_location: el.getAttribute('data-cta-location') || '',
        cta_text: (el.textContent || '').trim().slice(0, 80)
      });
    });
  });

  /* ---------- WhatsApp / social chat ---------- */
  $$('[data-chat]').forEach(function (el) {
    el.addEventListener('click', function () {
      track('whatsapp_or_social_chat_click', {
        chat_channel: el.getAttribute('data-chat'),
        cta_location: el.getAttribute('data-chat-location') || '',
        link_url: el.href
      });
    });
  });

  /* ---------- Live AI demo ---------- */
  $$('[data-demo]').forEach(function (el) {
    el.addEventListener('click', function () {
      var ch = el.getAttribute('data-demo');
      track('start_live_ai_demo', { demo_channel: ch, cta_location: 'demo_card' });
      if (ch === 'whatsapp') {
        track('whatsapp_or_social_chat_click', { chat_channel: 'whatsapp', cta_location: 'demo_card', link_url: el.href });
      }
    });
  });

  /* ---------- Comparison table filter ---------- */
  var table = $('#cmp-table');
  $$('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      $$('tbody tr', table).forEach(function (tr) { tr.hidden = !(f === 'all' || tr.getAttribute('data-cat') === f); });
      track('comparison_table_interaction', { interaction_type: 'filter', filter_value: f, competitor: 'wati' });
    });
  });
  var tableSeen = false;
  if ('IntersectionObserver' in w && table) {
    new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting && !tableSeen) {
        tableSeen = true; obs.disconnect();
        track('comparison_table_interaction', { interaction_type: 'view', filter_value: 'all', competitor: 'wati' });
      }
    }, { threshold: 0.3 }).observe(table);
  }

  /* ---------- FAQ ---------- */
  $$('.faq details').forEach(function (el) {
    el.addEventListener('toggle', function () {
      if (el.open) track('faq_expand', { faq_question: ($('h3', el).textContent || '').trim().slice(0, 100) });
    });
  });

  /* ---------- Scroll depth (25/50/75/90) ---------- */
  var marks = [25, 50, 75, 90]; var hit = {}; var ticking = false;
  function onScroll() {
    ticking = false;
    var h = d.documentElement; var max = h.scrollHeight - w.innerHeight;
    if (max <= 0) return;
    var pct = Math.round((w.scrollY / max) * 100);
    marks.forEach(function (m) { if (pct >= m && !hit[m]) { hit[m] = 1; track('scroll_depth', { percent_scrolled: m }); } });
    if (hit[90]) w.removeEventListener('scroll', schedule);
  }
  function schedule() { if (!ticking) { ticking = true; w.requestAnimationFrame(onScroll); } }
  w.addEventListener('scroll', schedule, { passive: true });

  /* ---------- Forms ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var FREE_MAIL = /@(gmail|yahoo|hotmail|outlook|live|icloud|aol|proton(mail)?)\./i;

  function setErr(input, msg) {
    var field = input.closest('.field'); var err = d.getElementById(input.id + '-err');
    if (field) field.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg || '';
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', input.id + '-err'); }
    else input.removeAttribute('aria-invalid');
  }

  function validate(input) {
    var v = (input.value || '').trim();
    if (input.required && !v) return input.tagName === 'SELECT' ? 'Please choose an option.' : 'This field is required.';
    if (input.type === 'email' && v && !EMAIL.test(v)) return 'Enter a valid email address.';
    if (input.type === 'tel' && v) {
      var digits = v.replace(/[^\d]/g, '');
      if (digits.length < 7 || digits.length > 13) return 'Enter a valid phone number, 7 to 13 digits.';
    }
    if (input.name === 'name' && v && v.length < 2) return 'Enter your name.';
    return '';
  }

  function wireForm(form, onValid) {
    var started = false;
    var formName = form.getAttribute('data-form');
    form.addEventListener('focusin', function () {
      if (!started) { started = true; track('form_start', { form_name: formName }); }
    });
    $$('input,select,textarea', form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value) setErr(el, validate(el)); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) setErr(el, validate(el)); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = []; var fields = $$('input,select,textarea', form);
      fields.forEach(function (el) { var m = validate(el); setErr(el, m); if (m) bad.push(el.name); });
      if (bad.length) {
        track('form_validation_error', { form_name: formName, error_fields: bad.join(',') });
        d.getElementById(form.querySelector('[aria-invalid="true"]').id).focus();
        return;
      }
      onValid(form);
    });
  }

  function showSuccess(form, id) {
    form.hidden = true;
    var s = d.getElementById(id); s.hidden = false; s.focus();
  }

  var book = $('#form-book');
  if (book) wireForm(book, function (f) {
    var email = f.email.value.trim();
    track('book_deployment_review', {
      form_name: 'book_deployment_review',
      lead_type: 'deployment_review',
      selected_solution: f.solution.value,
      selected_integration: f.integration.value,
      monthly_volume: f.volume.value,
      email_type: FREE_MAIL.test(email) ? 'free' : 'business',
      value: 1, currency: 'USD'
    });
    showSuccess(f, 'book-success');
  });

  var cb = $('#form-callback');
  if (cb) wireForm(cb, function (f) {
    track('request_phone_callback', {
      form_name: 'request_phone_callback',
      lead_type: 'phone_callback',
      country_code: f.country_code.value,
      selected_solution: (book && book.solution.value) || '(not set)',
      selected_integration: (book && book.integration.value) || '(not set)'
    });
    showSuccess(f, 'callback-success');
  });

  $$('[data-track="calendly_open"]').forEach(function (el) {
    el.addEventListener('click', function () { track('calendly_open', { cta_location: 'book_success' }); });
  });
})(window, document);
