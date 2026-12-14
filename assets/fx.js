/* Irsha Global · fx.js
   The finishing layer. Everything here is decoration or enhancement:
   the site is complete and readable without it, and all motion is skipped
   when the visitor asks for reduced motion. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $all(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function smooth(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  /* ── 1. Flowing line field (hero backdrop) ─────────────────── */
  function field(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var quiet = canvas.getAttribute('data-variant') === 'quiet';
    var N = parseInt(canvas.getAttribute('data-lines'), 10) || (quiet ? 12 : 24);
    var w = 0, h = 0, dpr = 1, t = 0, px = -9999, py = -9999, tx = -9999, ty = -9999;
    var raf = 0, visible = false, inkG, blueG;

    function size() {
      var r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      inkG = ctx.createLinearGradient(0, 0, w, 0);
      inkG.addColorStop(0, 'rgba(25,26,24,0)'); inkG.addColorStop(quiet ? .66 : .22, 'rgba(25,26,24,0)');
      inkG.addColorStop(quiet ? .95 : .62, 'rgba(25,26,24,' + (quiet ? .13 : .26) + ')'); inkG.addColorStop(1, 'rgba(25,26,24,' + (quiet ? .16 : .3) + ')');
      blueG = ctx.createLinearGradient(0, 0, w, 0);
      blueG.addColorStop(0, 'rgba(69,77,255,0)'); blueG.addColorStop(quiet ? .7 : .22, 'rgba(69,77,255,0)');
      blueG.addColorStop(quiet ? .96 : .62, 'rgba(69,77,255,.7)'); blueG.addColorStop(1, 'rgba(69,77,255,.9)');
      if (reduce) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      px += (tx - px) * .1; py += (ty - py) * .1;
      var top = h * .1, span = h * .8, accent = Math.round(N * .38);
      ctx.lineWidth = 1;
      for (var i = 0; i < N; i++) {
        var y0 = top + (span * i) / (N - 1);
        ctx.beginPath();
        for (var x = 0; x <= w + 8; x += 8) {
          var nx = x / w;
          var s = smooth(quiet ? .35 : .2, .9, nx) * (quiet ? .6 : 1);
          var wave = Math.sin(nx * 5.4 + i * .34 + t * .55) * 15 + Math.sin(nx * 11.5 - i * .21 + t * .85) * 6;
          var dx = x - px, dy = y0 - py;
          var bump = -Math.exp(-(dx * dx + dy * dy) / (2 * 150 * 150)) * 40;
          var y = y0 + wave * s + bump;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        var isA = i === accent;
        ctx.strokeStyle = isA ? blueG : inkG;
        ctx.lineWidth = isA ? 1.4 : 1;
        ctx.stroke();
      }
    }

    function loop() { t += .012; draw(); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && !reduce && visible && !doc.hidden) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    window.addEventListener('resize', size, { passive: true });
    if (fine && !reduce) {
      window.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        tx = e.clientX - r.left; ty = e.clientY - r.top;
      }, { passive: true });
    }
    doc.addEventListener('visibilitychange', function () { doc.hidden ? stop() : start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(canvas);
    } else { visible = true; start(); }
    size();
    if (!reduce) { t = 0; } else { t = 2.2; draw(); }
  }
  $all('canvas.fieldbg').forEach(field);

  /* ── 2. Scroll progress + header state ─────────────────────── */
  var fill = null, head = doc.querySelector('header.sh'), ticking = false;
  if (!doc.querySelector('.reading-progress')) {
    var bar = doc.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>'; doc.body.appendChild(bar); fill = bar.firstChild;
  }
  function onScroll() {
    var max = root.scrollHeight - window.innerHeight;
    if (fill) fill.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    if (head) head.classList.toggle('is-scrolled', window.scrollY > 24);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ── 3. Count-up for proof numbers ─────────────────────────── */
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var node = e.target.firstChild;
        if (!node || node.nodeType !== 3) return;
        var end = parseInt(node.nodeValue, 10); if (isNaN(end) || end < 2) return;
        var t0 = performance.now(), dur = 1100;
        (function step(now) {
          var p = Math.min(1, (now - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          node.nodeValue = String(v);
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: .6 });
    $all('.pb b').forEach(function (b) { co.observe(b); });
  }

  /* ── 4. Cursor spotlight on cards ──────────────────────────── */
  if (fine) {
    $all('.service-item,.brow,.qa details,.pb,.eng,.proof,.track,.step').forEach(function (el) {
      el.setAttribute('data-spot', '');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  /* ── 5. Refined reveals ────────────────────────────────────── */
  if (!reduce && 'IntersectionObserver' in window) {
    var sel = '.section-head h2,.head h2,.section-head>div:last-child>p,.head>div:last-child>p,.service-item,.track,.step,.eng,.proof,.studio-step,.flow,.pb,.qa details,.faq-side,.ledger tbody tr,.dur,.board-rows li';
    var targets = $all(sel);
    var seen = new Set();
    targets.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', (Math.min(sibs, 6) * 70) + 'ms');
      el.classList.add('fx');
    });
    root.classList.add('fx-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('fx-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    targets.forEach(function (el) { io.observe(el); });
    setTimeout(function () { targets.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight) el.classList.add('fx-in'); }); }, 1200);
  }
})();
