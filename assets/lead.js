/* Irsha Global · lead.js
   The conversion layer: starter board, readiness scorecard, service prefill,
   attribution capture, sticky mobile CTA and click tracking.
   No third-party code. Works with Plausible, GA4 or GTM if you add them later. */
(function () {
  'use strict';
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $all(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  var SERVICES = {
    website:  { name: 'Website design & development', url: '/services/website-design/',          topic: 'Brand / website', line: 'A site that says what you do in ten seconds and makes the next step obvious.' , start: 'Start with a 30-minute audit, then a pilot site in 2–4 weeks.' },
    brand:    { name: 'Brand identity & logo',        url: '/services/brand-identity/',          topic: 'Brand / website', line: 'A logo and a visual system that look like one business everywhere.',            start: 'Start with a short brief. Logo and guidelines come as one piece of work.' },
    email:    { name: 'Branded business email (BIMI)', url: '/services/business-email-branding/', topic: 'Digital & AI',   line: 'Authenticate your domain and show your logo beside every email you send.',         start: 'Fastest start: the packaged service from $60.' },
    ecommerce:{ name: 'E-commerce store',             url: '/services/ecommerce-store/',         topic: 'Brand / website', line: 'A storefront, checkout and payments you own, not a marketplace you rent.',      start: 'Start with an audit of your catalogue and checkout path.' },
    ai:       { name: 'AI assistants & automation',   url: '/services/ai-automation/',           topic: 'Digital & AI',   line: 'Assistants and workflows that remove real hours, with a person still in the loop.', start: 'Start with one workflow in a 2–4 week pilot.' },
    systems:  { name: 'Business systems & dashboards', url: '/services/business-systems/',       topic: 'Digital & AI',   line: 'Bookings, orders, payments and numbers in one place instead of five.',          start: 'Start with a systems audit of how the work really happens.' }
  };
  var FIVERR = 'https://www.fiverr.com/shabihul_qadri/add-branded-logo-to-your-business-email';

  /* ── tracking ───────────────────────────────────────────── */
  var API = (window.IRSHA_API && window.IRSHA_API.base || '').replace(/\/+$/, '');
  var T0 = Date.now();
  var SEND = /^(starter_|scorecard_|score_|lead_|bimi_|svc_wa|svc_audit|svc_band|sticky_|hero_|band_|ladder_|card_|proof_|nav_cta|footer_cta|hub_)/;
  function beacon(name, props) {
    if (!API || !SEND.test(name) || !navigator.sendBeacon) return;
    try {
      var p = {}; if (props) { ['choice', 'label', 'service', 'score'].forEach(function (k) { if (props[k] !== undefined) p[k] = props[k]; }); }
      navigator.sendBeacon(API + '/v1/event', new Blob([JSON.stringify({ name: name, page: location.pathname, props: p })], { type: 'text/plain;charset=UTF-8' }));
    } catch (e) {}
  }
  function track(name, props) {
    try {
      if (window.plausible) window.plausible(name, { props: props || {} });
      if (window.gtag) window.gtag('event', name, props || {});
      (window.dataLayer = window.dataLayer || []).push({ event: name, props: props || {} });
    } catch (e) {}
    beacon(name, props);
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-track]') : null;
    if (a) track(a.getAttribute('data-track'), { label: (a.textContent || '').trim().slice(0, 40), page: location.pathname });
  });

  /* ── attribution: know where every lead came from ───────── */
  var q = new URLSearchParams(location.search), attr = [];
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'].forEach(function (k) { if (q.get(k)) attr.push(k + '=' + q.get(k)); });
  try { if (attr.length) sessionStorage.setItem('irshaAttr', attr.join('&')); } catch (e) {}
  var stored = ''; try { stored = sessionStorage.getItem('irshaAttr') || ''; } catch (e) {}
  function hidden(form, name, value) {
    var el = form.querySelector('input[name="' + name + '"]');
    if (!el) { el = doc.createElement('input'); el.type = 'hidden'; el.name = name; form.appendChild(el); }
    el.value = value;
  }
  $all('form[action*="web3forms"]').forEach(function (f) {
    hidden(f, 'landing_page', location.pathname);
    hidden(f, 'referrer', doc.referrer || 'direct');
    hidden(f, 'campaign', stored || 'none');
  });

  /* ── prefill the contact form from ?service= or buttons ─── */
  function prefill(key, extra) {
    var f = $('#contactForm'); if (!f) return;
    var s = SERVICES[key];
    if (s) {
      var r = $all('input[name="topic"]', f).filter(function (i) { return i.value === s.topic; })[0];
      if (r) r.checked = true;
      hidden(f, 'service_interest', s.name);
    } else if (key === 'audit') { hidden(f, 'service_interest', '30-minute audit'); }
    var m = f.querySelector('textarea[name="message"]');
    if (m && extra && !m.value) m.value = extra;
  }
  var qs = q.get('service'); if (qs) prefill(qs);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-service]') : null;
    if (!b) return;
    prefill(b.getAttribute('data-service'), b.getAttribute('data-msg') || '');
  });

  /* ── forms: our own API first, Web3Forms as a safety net ─── */
  function lazyTurnstile(form) {
    var key = window.IRSHA_API && window.IRSHA_API.turnstileSiteKey; if (!key || form.__ts) return; form.__ts = 1;
    var box = doc.createElement('div'); box.className = 'cf-turnstile'; box.setAttribute('data-sitekey', key); box.setAttribute('data-appearance', 'interaction-only');
    var bottom = form.querySelector('.cform-bottom'); form.insertBefore(box, bottom || null);
    var s = doc.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; s.async = true; s.defer = true; doc.head.appendChild(s);
  }
  $all('form[action*="web3forms"]').forEach(function (form) {
    form.addEventListener('focusin', function () { lazyTurnstile(form); }, { once: true });
    var status = $('.form-status', form), btn = $('button[type="submit"]', form), label = btn ? btn.innerHTML : '';
    var el = function (n) { return form.elements.namedItem(n); };
    var show = function (k, h) { if (status) { status.className = 'form-status is-' + k; status.innerHTML = h; } };
    var mark = function (x, bad) { if (x) x.style.borderBottomColor = bad ? '#c4483f' : ''; };
    function viaApi() {
      var fd = new FormData(form), body = {
        name: fd.get('name'), email: fd.get('email'), message: fd.get('message'), topic: fd.get('topic') || '',
        service_interest: fd.get('service_interest') || '', landing_page: fd.get('landing_page') || location.pathname,
        referrer: fd.get('referrer') || doc.referrer || 'direct', campaign: fd.get('campaign') || 'none',
        botcheck: fd.get('botcheck') ? 'on' : '', elapsed: Date.now() - T0, turnstile: fd.get('cf-turnstile-response') || '',
        scorecard: window.IRSHA_SCORE || null
      };
      var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
      return fetch(API + '/v1/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { clearTimeout(to); return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); });
    }
    function viaWeb3() {
      return fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok && d.success }; }); });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = el('name'), em = el('email'), ms = el('message');
      [n, em, ms].forEach(function (x) { mark(x, false); });
      if (!n.value.trim()) { mark(n, true); n.focus(); show('err', '<b>Almost there.</b> We just need a name to reply to.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) { mark(em, true); em.focus(); show('err', '<b>That email looks incomplete.</b> Mind checking it?'); return; }
      if (ms.value.trim().length < 10) { mark(ms, true); ms.focus(); show('err', '<b>A little more detail helps.</b> Even one sentence is fine.'); return; }
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.innerHTML = 'Sending…'; if (status) status.className = 'form-status';
      var done = function (ok, msg) {
        if (ok) { form.reset(); show('ok', '<b>Message received.</b> Thank you — we’ll be in touch within two working days.'); track('lead_submitted', { page: location.pathname }); if (status && status.scrollIntoView) status.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        else show('err', msg || '<b>That didn’t send.</b> Please try again, or email <a href="mailto:hello@irsha.me">hello@irsha.me</a>.');
        btn.removeAttribute('aria-busy'); btn.disabled = false; btn.innerHTML = label;
      };
      var fallback = function () { viaWeb3().then(function (x) { done(x.ok); }).catch(function () { done(false, '<b>Connection problem.</b> Please try again, or email <a href="mailto:hello@irsha.me">hello@irsha.me</a>.'); }); };
      if (!API) { fallback(); return; }
      viaApi().then(function (x) {
        if (x.ok) { done(true); return; }
        if (x.status >= 400 && x.status < 500) { done(false, '<b>' + (x.status === 429 ? 'Slow down a moment.' : 'Please check your message.') + '</b> ' + (x.j && x.j.error ? String(x.j.error).replace(/</g, '&lt;') : '')); return; }
        fallback();
      }).catch(fallback);
    });
  });

  /* ── mobile menu for pages without their own handler ───── */
  var t = $('#menuToggle'), n = $('#navLinks');
  if (t && n && !t.hasAttribute('data-wired') && !doc.body.hasAttribute('data-menu')) {
    t.addEventListener('click', function () { var o = n.classList.toggle('open'); t.setAttribute('aria-expanded', String(o)); t.textContent = o ? 'CLOSE −' : 'MENU +'; });
    $all('a', n).forEach(function (a) { a.addEventListener('click', function () { n.classList.remove('open'); t.setAttribute('aria-expanded', 'false'); t.textContent = 'MENU +'; }); });
  }

  /* ── starter board ──────────────────────────────────────── */
  var st = $('#starter');
  if (st) {
    var res = $('.st-res', st);
    $all('.st-opt', st).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'), s = SERVICES[k]; if (!s) return;
        $all('.st-opt', st).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        var primary = k === 'email'
          ? '<a class="btn btn-blue" href="' + FIVERR + '" target="_blank" rel="noopener" data-track="starter_fiverr">Order from $60 <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M8 3l5 5-5 5"/></svg></a>'
          : '<a class="btn btn-blue" href="#contact" data-service="' + k + '" data-track="starter_talk">Talk to us <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 8h10M8 3l5 5-5 5"/></svg></a>';
        res.innerHTML = '<small>Best first move</small><h3>' + s.name + '</h3><p>' + s.line + ' ' + s.start + '</p><div class="st-act">' + primary + '<a class="btn btn-line" href="' + s.url + '" data-track="starter_service">See the service</a></div>';
        prefill(k);
        track('starter_pick', { choice: k });
      });
    });
  }

  /* ── readiness scorecard ────────────────────────────────── */
  var sc = $('#scorecard');
  if (sc) {
    var qs2 = $all('.sq', sc), out = $('.score-out', sc), ans = {};
    var segs = $all('.meter i', sc), head = $('[data-o="h"]', sc), body = $('[data-o="p"]', sc), list = $('[data-o="l"]', sc), cta = $('[data-o="c"]', sc);
    function render() {
      var done = Object.keys(ans).length, yes = 0, gaps = [];
      qs2.forEach(function (row, i) { if (ans[i] === 1) yes++; if (ans[i] === 0) gaps.push(row.getAttribute('data-s')); });
      segs.forEach(function (s, i) { s.classList.toggle('on', i < yes); });
      if (!done) { head.innerHTML = 'Answer six quick questions.'; body.textContent = 'You will get a plain-English read on where to start, and which service fits. Nothing is sent anywhere.'; list.innerHTML = ''; cta.style.display = 'none'; return; }
      var g = gaps.length, line;
      if (done < qs2.length) line = ['Keep going — ' + (qs2.length - done) + ' to go.', 'Your read updates as you answer.'];
      else if (g <= 1) line = ['Strong <em>foundations.</em>', 'You are in good shape. The next gain is usually an AI pilot on one repetitive task, or polishing the last gap below.'];
      else if (g <= 3) line = ['A few <em>quiet leaks.</em>', 'Nothing is broken, but each gap below costs customers or hours every week. Fix them in order and the rest gets easier.'];
      else line = ['Plenty of <em>quick wins.</em>', 'That is good news: the biggest improvements are cheap and fast. Start with an audit so the order of work is right.'];
      head.innerHTML = line[0]; body.textContent = line[1];
      var uniq = []; gaps.forEach(function (k) { if (uniq.indexOf(k) < 0) uniq.push(k); });
      list.innerHTML = uniq.map(function (k) { var s = SERVICES[k]; return '<li><a href="' + s.url + '" data-track="score_gap"><b style="font-weight:500">' + s.name + '</b><span>→</span></a></li>'; }).join('');
      cta.style.display = done === qs2.length ? '' : 'none';
      cta.setAttribute('data-msg', 'My readiness scorecard: ' + yes + '/' + qs2.length + ' in place. Gaps: ' + (uniq.map(function (k) { return SERVICES[k].name; }).join('; ') || 'none') + '.');
      if (done === qs2.length) { window.IRSHA_SCORE = { score: yes, total: qs2.length, gaps: uniq }; track('scorecard_complete', { score: yes }); }
    }
    qs2.forEach(function (row, i) {
      $all('.yn button', row).forEach(function (b) {
        b.addEventListener('click', function () {
          ans[i] = +b.getAttribute('data-v');
          $all('.yn button', row).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
          render();
        });
      });
    });
    render();
  }

  /* ── sticky mobile CTA ──────────────────────────────────── */
  var bar = $('.stickycta');
  if (bar && 'IntersectionObserver' in window) {
    var hero = $('.hero, .sp-hero'), contact = $('#contact'), heroGone = false, inContact = false;
    function upd() { bar.classList.toggle('show', heroGone && !inContact); }
    if (hero) new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; upd(); }).observe(hero);
    if (contact) new IntersectionObserver(function (es) { inContact = es[0].isIntersecting; upd(); }, { threshold: .15 }).observe(contact);
  }
})();
