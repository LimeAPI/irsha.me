/* Irsha Global · studio.js
   Drives the "how an AI workflow keeps a person in it" vignette.
   Illustrative only: it shows the shape of the work, not live data. */
(function () {
  var root = document.getElementById('flow');
  if (!root) return;

  var FLOWS = {
    support: {
      lead: 'Replies go out <em>faster</em>. A person still sends them.',
      steps: [
        { kind: 'Arrives', title: 'A customer asks', sub: 'WhatsApp, email or the site form', recv: 'A message in whatever channel they already use.', does: 'Collects it in one inbox with the order or account it belongs to.', out: 'A single, tidy thread.' },
        { kind: 'Assistant', title: 'A draft is written', sub: 'From your own documents', recv: 'The thread, plus your policies, menus or product pages.', does: 'Finds the answer in your material and drafts a reply in your tone. Cites where it looked.', out: 'A draft and its sources.' },
        { kind: 'Your person', title: 'Someone approves', sub: 'Edit, send or take over', person: true, recv: 'The draft, with sources one tap away.', does: 'Reads it, changes what is off, sends it. Hard or unusual cases stay human from the start.', out: 'An approved reply.' },
        { kind: 'Done', title: 'It is logged', sub: 'Searchable later', recv: 'The approved reply.', does: 'Sends it, saves the thread, and notes what the person changed so the next draft improves.', out: 'A record you can review.' }
      ]
    },
    orders: {
      lead: 'Orders move <em>themselves</em>. You see the numbers without asking.',
      steps: [
        { kind: 'Arrives', title: 'An order lands', sub: 'QR, storefront or booking', recv: 'An order or booking from the table, the shop or a link.', does: 'Checks it is complete and takes payment properly.', out: 'A confirmed order.' },
        { kind: 'System', title: 'Stock and slots check', sub: 'Against what you really have', recv: 'The confirmed order.', does: 'Matches it to stock, opening hours or availability and flags clashes before they become apologies.', out: 'A clean, valid order.' },
        { kind: 'Your team', title: 'The right person sees it', sub: 'Kitchen, counter or dispatch', person: true, recv: 'A valid order, already sorted by who needs it.', does: 'Prepares, packs or confirms it. Exceptions are one tap, not a phone call.', out: 'Work done, marked done.' },
        { kind: 'Done', title: 'The numbers update', sub: 'Dashboard, not spreadsheet', recv: 'The finished order.', does: 'Updates sales, stock and the day’s totals as it happens.', out: 'What sold, as it sold.' }
      ]
    },
    docs: {
      lead: 'Paperwork stops being <em>a person’s job</em>. Judgement stays one.',
      steps: [
        { kind: 'Arrives', title: 'A document comes in', sub: 'Invoice, form or email', recv: 'A PDF, a photo or an email with an attachment.', does: 'Collects it from the inbox or folder it already lands in.', out: 'A file to read.' },
        { kind: 'Assistant', title: 'Fields are extracted', sub: 'Amounts, dates, names', recv: 'The file.', does: 'Reads it, pulls out the fields you care about and checks them against what you expect.', out: 'Structured data and a confidence note.' },
        { kind: 'Your person', title: 'Exceptions get a look', sub: 'Only what looks off', person: true, recv: 'Only the entries that do not match.', does: 'Confirms or corrects them. The ordinary ones go straight through.', out: 'Verified entries.' },
        { kind: 'Done', title: 'It lands where it belongs', sub: 'Your books or your sheet', recv: 'Verified entries.', does: 'Writes them into the system you already use and files the original beside them.', out: 'A complete, auditable trail.' }
      ]
    }
  };

  var tabs = root.querySelectorAll('.flow-tab');
  var stage = root.querySelector('.flow-stage');
  var lead = root.querySelector('[data-f="lead"]');
  var recv = root.querySelector('[data-f="recv"]');
  var does = root.querySelector('[data-f="does"]');
  var out = root.querySelector('[data-f="out"]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = 'support', active = 0, timer = null, touched = false, visible = false;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function paintNodes() {
    var nodes = stage.querySelectorAll('.fnode');
    nodes.forEach(function (n, i) {
      n.classList.toggle('is-on', i === active);
      n.classList.toggle('is-done', i < active);
      n.setAttribute('aria-pressed', i === active ? 'true' : 'false');
    });
    var s = FLOWS[current].steps[active];
    recv.textContent = s.recv; does.textContent = s.does; out.textContent = s.out;
  }

  function build(key) {
    current = key; active = 0;
    var f = FLOWS[key];
    stage.innerHTML = f.steps.map(function (s, i) {
      return '<button type="button" class="fnode' + (s.person ? ' is-person' : '') + '" data-i="' + i + '">' +
        '<span class="fdot"></span><span class="fkind">' + esc(s.kind) + '</span>' +
        '<span class="ftitle">' + esc(s.title) + '</span><span class="fsub">' + esc(s.sub) + '</span></button>';
    }).join('');
    lead.innerHTML = f.lead;
    stage.querySelectorAll('.fnode').forEach(function (n) {
      n.addEventListener('click', function () { touched = true; stop(); active = +n.dataset.i; paintNodes(); });
    });
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.flow === key ? 'true' : 'false'); });
    paintNodes();
  }

  function tick() { active = (active + 1) % FLOWS[current].steps.length; paintNodes(); }
  function start() { if (reduce || touched || timer || !visible) return; timer = setInterval(tick, 2800); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { touched = true; stop(); build(t.dataset.flow); });
  });

  build('support');

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; visible ? start() : stop(); });
    }, { threshold: 0.35 }).observe(root);
  }
})();
