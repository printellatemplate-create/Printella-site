/* Rosie portfolio: builds the page from content.js and runs the interactions */
(function () {
  'use strict';
  var C = window.CONTENT || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var A = function (a) { return Array.isArray(a) ? a : []; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function plain(s) { return String(s || '').replace(/\*/g, ''); }
  function html(id, v) { var e = document.getElementById(id); if (e) e.innerHTML = v; }
  function txt(id, v) { var e = document.getElementById(id); if (e) e.textContent = plain(v); }
  function img(id, src) { var e = document.getElementById(id); if (e && src) e.src = src; }
  function ext(u) { return /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : ''; }
  function link(cls, url, label) { return '<a class="btn ' + cls + '" href="' + esc(url) + '"' + ext(url) + '>' + esc(label) + '</a>'; }

  /* ---------- Intro notification (once per visit) ---------- */
  var intro = $('#intro');
  var seen = false;
  try { seen = sessionStorage.getItem('rosie-intro') === '1'; } catch (e) {}
  function closeIntro() {
    intro.classList.add('is-gone');
    try { sessionStorage.setItem('rosie-intro', '1'); } catch (e) {}
    setTimeout(function () { intro.hidden = true; }, 600);
    startHero();
  }
  txt('introFrom', (C.intro || {}).from || 'Rosie');
  txt('introText', (C.intro || {}).text);
  if (seen || reduce) { intro.hidden = true; } else {
    document.body.style.overflow = 'hidden';
    var autoClose = setTimeout(go, 5200);
    function go() { clearTimeout(autoClose); document.body.style.overflow = ''; closeIntro(); }
    $('#introOpen').addEventListener('click', go);
    $('#introSkip').addEventListener('click', go);
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' && !intro.hidden) { go(); document.removeEventListener('keydown', k); } });
  }

  /* ---------- Hero ---------- */
  var h = C.hero || {};
  txt('heroStatus', h.status);
  txt('heroSub', h.sub);
  txt('heroLoc', h.location);
  html('heroRoles', A(h.roles).map(function (r) { return '<span>' + esc(r) + '</span>'; }).join(''));
  img('heroImg', h.image);
  A(h.stickers).forEach(function (s, i) { txt('st' + (i + 1), s); });
  var title = $('#heroTitle');
  title.setAttribute('aria-label', plain(h.title));
  // split into words, keep *accent* groups
  var k = 0;
  title.innerHTML = String(h.title || '').split(/(\*[^*]+\*)/).map(function (part) {
    if (!part) return '';
    var accent = /^\*.*\*$/.test(part);
    var words = part.replace(/\*/g, '').trim().split(/\s+/);
    var inner = words.map(function (w) { return '<span class="w" aria-hidden="true" style="animation-delay:' + (0.05 + (k++) * 0.06).toFixed(2) + 's">' + esc(w) + '</span>'; }).join(' ');
    return (accent ? '<em>' + inner + '</em>' : inner) + ' ';
  }).join('');
  if (!seen && !reduce) { $$('.w', title).forEach(function (w) { w.style.animationPlayState = 'paused'; }); }

  var heroStarted = false;
  function startHero() {
    if (heroStarted) return; heroStarted = true;
    $$('.w', title).forEach(function (w) { w.style.animationPlayState = 'running'; });
    var list = $('#comments'), cs = A(h.comments), i = 0;
    function add() {
      if (!cs.length) return;
      var c = cs[i % cs.length]; i++;
      var li = document.createElement('li');
      li.innerHTML = '<b>' + esc(c.u) + '</b>' + esc(c.t);
      list.appendChild(li);
      while (list.children.length > 3) list.removeChild(list.firstChild);
      if (!reduce) setTimeout(add, 2600);
    }
    if (reduce) { cs.slice(0, 3).forEach(function () { add(); }); } else setTimeout(add, 900);
    countUp($('#likes'), 10812, 0, '');
  }
  if (seen || reduce) startHero();

  // like + double-tap heart
  var likes = 10812, liked = false;
  function like(force) {
    if (liked && force) { pop(); return; }
    liked = force ? true : !liked;
    likes += liked ? 1 : -1;
    $('#likes').textContent = likes.toLocaleString('en-US');
    $('#likeBtn').setAttribute('aria-pressed', String(liked));
    $('#likeBtn').textContent = liked ? '♥' : '♡';
    if (liked) pop();
  }
  function pop() { var hb = $('#heart'); hb.classList.remove('pop'); void hb.offsetWidth; hb.classList.add('pop'); }
  $('#likeBtn').addEventListener('click', function () { like(false); });
  $('#heart').addEventListener('dblclick', function () { like(true); });
  $('#heart').addEventListener('click', function (e) { if (e.detail === 0) like(true); });

  /* ---------- Hashtags ---------- */
  html('tags', A(C.hashtags).map(function (t) { return '<li class="rv">' + esc(t) + '</li>'; }).join(''));

  /* ---------- Work: profile grid ---------- */
  var w = C.work || {};
  html('workH', fmt(w.heading));
  img('profAv', h.image);
  var decks = A(w.decks);
  var total = decks.reduce(function (n, d) { return n + A(d.cards).length; }, 0);
  html('profNums', [[total, 'posts'], ['10.8K', 'followers'], ['10K+', 'creators']].map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join(''));
  html('tabs', decks.map(function (d, i) {
    return '<button role="tab" id="tab' + i + '" aria-controls="grid" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(d.name) + '</button>';
  }).join(''));
  var curDeck = 0;
  function showDeck(i, focus) {
    curDeck = i;
    $$('#tabs button').forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; if (j === i && focus) b.focus(); });
    $('#grid').setAttribute('aria-labelledby', 'tab' + i);
    html('grid', A(decks[i].cards).map(function (c, j) {
      var n = A(c.images).length;
      return '<li style="animation-delay:' + (j * 0.04) + 's"><button class="tile" type="button" data-card="' + j + '" aria-label="Open ' + esc(c.title) + '"><img src="' + esc(c.images[0]) + '" alt="" loading="lazy" decoding="async">' +
        (n > 1 ? '<span class="tile__multi">1/' + n + '</span>' : '') + '<span class="tile__hover"><small>' + esc(c.tag) + '</small><b>' + esc(c.title) + '</b></span></button></li>';
    }).join(''));
    $('#grid').setAttribute('role', 'tabpanel');
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showDeck($$('#tabs button').indexOf(b)); });
  $('#tabs').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') showDeck((curDeck + 1) % decks.length, true);
    if (e.key === 'ArrowLeft') showDeck((curDeck - 1 + decks.length) % decks.length, true);
  });
  $('#grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-card]'); if (!b) return;
    var c = decks[curDeck].cards[+b.dataset.card];
    Lightbox.open(c, b);
  });
  if (decks.length) showDeck(0);

  /* ---------- Inbox demo ---------- */
  var ib = C.inbox || {};
  txt('ibK', ib.kicker); html('ibH', fmt(ib.heading)); txt('ibSub', ib.sub); txt('ibNote', ib.note);
  var threads = A(ib.threads), timers = [];
  html('threads', threads.map(function (t, i) {
    return '<button class="thread unread" role="tab" aria-selected="false" data-t="' + i + '"><span class="thread__av">' + esc(t.avatar) + '</span><span><b>' + esc(t.from) + '</b><small>' + esc(t.preview) + '</small></span></button>';
  }).join(''));
  function openThread(i) {
    timers.forEach(clearTimeout); timers = [];
    var t = threads[i];
    $$('.thread').forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); if (j === i) b.classList.remove('unread'); });
    $('#chatHead').textContent = t.from;
    var box = $('#msgs');
    box.innerHTML = '<div class="msg msg--in">' + esc(t.preview) + '</div>';
    var tb = $('#typebar');
    tb.textContent = 'Rosie is typing…';
    var typing = document.createElement('div');
    typing.className = 'msg msg--typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    var d = reduce ? 0 : 1;
    timers.push(setTimeout(function () { box.appendChild(typing); }, 500 * d));
    timers.push(setTimeout(function () {
      typing.remove();
      var out = document.createElement('div'); out.className = 'msg msg--out'; box.appendChild(out);
      var s = t.reply, p = 0;
      (function type() {
        p += reduce ? s.length : 3;
        out.textContent = s.slice(0, p);
        if (p < s.length) timers.push(setTimeout(type, 18));
        else {
          var m = document.createElement('p'); m.className = 'msg__meta'; m.textContent = 'Seen · replied in ' + (1 + i) + ' min ✓✓'; box.appendChild(m);
          tb.textContent = 'Another happy customer 💜';
        }
      })();
    }, 1700 * d));
  }
  $('#threads').addEventListener('click', function (e) { var b = e.target.closest('.thread'); if (b) openThread(+b.dataset.t); });

  /* ---------- Services ---------- */
  var sv = C.services || {};
  html('svcH', fmt(sv.heading));
  html('svcGrid', A(sv.main).map(function (s, i) {
    return '<article class="svc rv" style="transition-delay:' + i * 0.1 + 's"><span class="svc__tag">' + esc(s.tag) + '</span><h3>' + esc(s.title) + '</h3><p class="svc__line">' + esc(s.line) + '</p><ul>' +
      A(s.points).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><a class="btn btn--ghost" href="#apply" data-need="' + esc(i === 0 ? 'Social Media Management' : 'Chat & Email Support') + '">I need this →</a></article>';
  }).join(''));
  txt('extrasH', sv.extrasHeading);
  html('extras', A(sv.extras).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join(''));
  $('#svcGrid').addEventListener('click', function (e) { var a = e.target.closest('[data-need]'); if (a) setNeed(a.dataset.need); });

  /* ---------- About + stats ---------- */
  var ab = C.about || {};
  html('aboutH', fmt(ab.heading));
  html('aboutBody', A(ab.body).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''));
  html('facts', A(ab.facts).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join(''));
  img('aboutImg', ab.image); img('aboutImg2', ab.image2);
  html('stats', A(C.stats).map(function (s) {
    return '<li class="stat rv"><b data-count="' + esc(s.value) + '" data-suffix="' + esc(s.suffix) + '"' + (s.plain ? ' data-plain="1"' : '') + '>' + esc(fnum(s.value, s.value, s.plain) + s.suffix) + '</b><span>' + esc(s.label) + '</span></li>';
  }).join(''));

  /* ---------- Proof ---------- */
  var pf = C.proof || {};
  txt('proofKicker', pf.kicker); html('proofH', fmt(pf.heading)); txt('proofLine', pf.line); img('proofLogo', pf.logo);
  var pn = $('#proofNum'); pn.dataset.count = pf.followers; pn.dataset.suffix = pf.suffix || '';
  pn.textContent = pf.followers + (pf.suffix || '');
  var pb = [];
  if (C.facebookPageUrl) pb.push(link('btn--violet', C.facebookPageUrl, 'Visit my page'));
  if (C.printellaSiteUrl) pb.push(link('btn--ghost', C.printellaSiteUrl, 'See the Printella shop'));
  html('proofBtns', pb.join(''));
  var fb = $('#followBtn');
  fb.addEventListener('click', function () {
    var on = fb.getAttribute('aria-pressed') !== 'true';
    fb.setAttribute('aria-pressed', String(on));
    fb.textContent = on ? '✓ Following' : '+ Follow';
    if (on && C.facebookPageUrl) window.open(C.facebookPageUrl, '_blank', 'noopener');
  });

  /* ---------- Process: highlights ---------- */
  var pr = C.process || {};
  html('procH', fmt(pr.heading)); txt('procSub', pr.sub);
  var steps = A(pr.steps), stepI = 0, stepT = null;
  html('hl', steps.map(function (s, i) {
    return '<button role="tab" aria-selected="' + (i === 0) + '" aria-controls="hlPanel" data-s="' + i + '"><span class="hl__ring"><span>' + esc(s.emoji) + '</span></span>' + esc(s.title) + '</button>';
  }).join(''));
  function showStep(i, auto) {
    stepI = i; clearTimeout(stepT);
    var s = steps[i];
    $$('#hl button').forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); });
    html('hlPanel', '<div class="hl__bars">' + steps.map(function (_, j) { return '<i class="' + (j < i ? 'done' : j === i && auto ? 'now' : j === i ? 'done' : '') + '"></i>'; }).join('') + '</div>' +
      '<small>Step ' + (i + 1) + ' of ' + steps.length + '</small><h3>' + esc(s.emoji + ' ' + s.title) + '</h3><p>' + esc(s.text) + '</p>');
    if (auto && !reduce) stepT = setTimeout(function () { showStep((i + 1) % steps.length, true); }, 5000);
  }
  $('#hl').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) showStep(+b.dataset.s, false); });
  if (steps.length) showStep(0, false);
  onSeen($('#hl'), function () { if ($('#hl button[aria-selected="true"]') && stepI === 0) showStep(0, true); });

  /* ---------- Reviews + tools ---------- */
  var rv = C.reviews || {};
  html('revH', fmt(rv.heading));
  html('chats', A(rv.items).map(function (r) {
    return '<figure class="chatcard rv" style="margin:0"><figcaption class="chatcard__head"><span class="chatcard__av" aria-hidden="true">' + esc(r.name.charAt(0)) + '</span><span><b>' + esc(r.name) + '</b><small>' + esc(r.role) + '</small></span><span class="chatcard__stars" aria-label="5 stars">★★★★★</span></figcaption>' +
      '<blockquote>' + esc(r.text) + '</blockquote><p class="chatcard__seen">Seen ✓✓</p></figure>';
  }).join(''));
  html('tools', A(C.tools).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''));

  /* ---------- Quiz ---------- */
  var qz = C.quiz || {}, qs = A(qz.questions), answers = [], qi = 0;
  html('quizH', fmt(qz.heading));
  function renderQ() {
    $('#quizBar').style.width = (qi / qs.length * 100) + '%';
    if (qi >= qs.length) return renderResult();
    var q = qs[qi], sel = answers[qi] || [];
    html('quizStage', '<div class="poll"><p class="poll__q">' + esc(q.q) + '</p><p class="poll__hint">Question ' + (qi + 1) + ' of ' + qs.length + (q.multi ? ' · pick all that apply' : '') + '</p><div class="poll__opts">' +
      q.options.map(function (o, j) { return '<button class="opt" type="button" data-o="' + j + '" aria-pressed="' + (sel.indexOf(j) > -1) + '"><span class="opt__dot"></span>' + esc(o.label) + '</button>'; }).join('') +
      '</div><div class="poll__nav">' + (qi > 0 ? '<button class="poll__back" type="button" data-back>← Back</button>' : '<span></span>') +
      (q.multi ? '<button class="btn btn--violet btn--sm" type="button" data-next' + (sel.length ? '' : ' disabled') + '>Next →</button>' : '') + '</div></div>');
  }
  function pickedKey() {
    var first = qs[0] && answers[0] && qs[0].options[answers[0][0]];
    return (first && first.key) || 'both';
  }
  function renderResult() {
    var key = pickedKey(), r = (qz.results || {})[key] || {};
    html('quizStage', '<div class="poll result"><small>Your perfect fit</small><h3>' + esc(r.name) + '</h3><p>' + esc(r.text) + '</p><div class="result__btns"><button class="btn btn--violet" type="button" data-apply>Apply with this →</button><button class="btn btn--ghost" type="button" data-restart>Retake quiz</button></div></div>');
    confetti();
  }
  $('#quizStage').addEventListener('click', function (e) {
    var t = e.target;
    var o = t.closest('[data-o]');
    if (o) {
      var j = +o.dataset.o, q = qs[qi];
      if (q.multi) {
        var a = answers[qi] = answers[qi] || [];
        var at = a.indexOf(j); if (at > -1) a.splice(at, 1); else a.push(j);
        o.setAttribute('aria-pressed', String(at < 0));
        var nx = $('[data-next]'); if (nx) nx.disabled = !a.length;
      } else {
        answers[qi] = [j];
        $$('.opt').forEach(function (b) { b.setAttribute('aria-pressed', String(b === o)); });
        setTimeout(function () { qi++; renderQ(); focusStage(); }, reduce ? 0 : 320);
      }
      return;
    }
    if (t.closest('[data-next]')) { qi++; renderQ(); focusStage(); }
    if (t.closest('[data-back]')) { qi--; renderQ(); focusStage(); }
    if (t.closest('[data-restart]')) { qi = 0; answers = []; renderQ(); focusStage(); }
    if (t.closest('[data-apply]')) applyFromQuiz();
  });
  function focusStage() { var f = $('#quizStage button'); if (f) f.focus({ preventScroll: true }); }
  function applyFromQuiz() {
    var key = pickedKey(), r = (qz.results || {})[key] || {};
    var map = { feed: 'Social Media Management', inbox: 'Chat & Email Support', both: 'Social Media + Support (both)', creators: 'Creator / Influencer Outreach' };
    setNeed(map[key]);
    var f = $('#form');
    if (qs[1] && answers[1]) f.platforms.value = answers[1].map(function (j) { return qs[1].options[j].label; }).join(', ');
    if (qs[2] && answers[2]) f.hours.value = qs[2].options[answers[2][0]].label;
    var pick = $('#formPick'); pick.hidden = false; pick.textContent = '✨ Quiz result: ' + r.name + '. I filled in a few answers for you.';
    $('#apply').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { f.name.focus({ preventScroll: true }); }, 600);
  }
  function confetti() {
    if (reduce) return;
    var box = $('.quiz__box'), cols = ['#ffcf4a', '#fff', '#e7dcff', '#2a0b55'];
    for (var i = 0; i < 40; i++) {
      var c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % 4];
      c.style.animationDelay = Math.random() * .6 + 's'; c.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
      box.appendChild(c); setTimeout(c.remove.bind(c), 3600);
    }
  }
  renderQ();

  /* ---------- Apply form ---------- */
  var ap = C.apply || {};
  html('applyH', fmt(ap.heading)); txt('applySub', ap.sub);
  function setNeed(v) { var s = $('#form').need; if (!v) return; for (var i = 0; i < s.options.length; i++) if (s.options[i].text === v) s.selectedIndex = i; }
  function buildMsg(f) {
    return 'Hi Rosie! I\'d like to work with you.\n\n' +
      'Name: ' + f.name.value + '\nEmail: ' + f.email.value + '\nBrand / page: ' + (f.brand.value || '-') +
      '\nI need: ' + f.need.value + '\nPlatforms: ' + (f.platforms.value || '-') + '\nHow much help: ' + f.hours.value +
      '\n\n' + (f.msg.value || '');
  }
  function valid(f) {
    var err = '';
    if (!f.name.value.trim()) err = 'Please add your name.';
    else if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) err = 'Please add a valid email so I can reply.';
    $('#formErr').textContent = err;
    if (err) (f.name.value.trim() ? f.email : f.name).focus();
    return !err;
  }
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!valid(f)) return;
    var subject = 'New client application: ' + f.need.value + ' (' + f.name.value + ')';
    location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildMsg(f));
    $('#formOk').textContent = 'Your email app should open with everything filled in. Just hit send! 💜';
  });
  $('#copyBtn').addEventListener('click', function () {
    var f = $('#form');
    if (!valid(f)) return;
    var m = buildMsg(f);
    (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(function () {
      $('#formOk').textContent = 'Copied! Paste it in Messenger or email: ' + C.email;
    }, function () { $('#formOk').textContent = 'Copy didn\'t work here. Please email me at ' + C.email; });
  });

  /* ---------- Envelope ---------- */
  var dr = C.door || {};
  html('doorH', fmt(dr.heading)); txt('envLabel', dr.button); txt('doorNote', dr.note);
  var el = [link('btn--violet', 'mailto:' + C.email, 'Email me')];
  if (C.messengerUrl) el.push(link('btn--ghost', C.messengerUrl, 'Messenger'));
  if (C.facebookPageUrl) el.push(link('btn--ghost', C.facebookPageUrl, 'Facebook'));
  if (C.phone) el.push(link('btn--ghost', 'tel:' + C.phone.replace(/[^\d+]/g, ''), C.phone));
  if (C.cvUrl) el.push(link('btn--ghost', C.cvUrl, 'My CV'));
  html('envLinks', el.join(''));
  $('#envBtn').addEventListener('click', function () {
    $('#env').classList.add('is-open');
    this.setAttribute('aria-expanded', 'true');
    setTimeout(function () { var a = $('#envLinks a'); if (a) a.focus({ preventScroll: true }); }, reduce ? 0 : 1200);
  });
  txt('footer', C.footer);

  /* ---------- Lightbox ---------- */
  var Lightbox = (function () {
    var lb = $('#lb'), im = $('#lbImg'), data, i = 0, opener;
    function show(n) {
      var ims = A(data.images); i = (n + ims.length) % ims.length;
      im.src = ims[i]; im.alt = data.title + (ims.length > 1 ? ' (' + (i + 1) + ' of ' + ims.length + ')' : '');
      $('#lbC').textContent = ims.length > 1 ? (i + 1) + ' / ' + ims.length : '';
      $('#lbP').hidden = $('#lbN').hidden = ims.length < 2;
    }
    function open(d, from) {
      data = d; opener = from;
      txt('lbTag', d.tag); txt('lbT', d.title); txt('lbL', d.line);
      lb.hidden = false; document.body.style.overflow = 'hidden';
      show(0); $('.lb__x').focus();
    }
    function close() { lb.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); }
    $$('[data-close]', lb).forEach(function (b) { b.addEventListener('click', close); });
    $('#lbP').addEventListener('click', function () { show(i - 1); });
    $('#lbN').addEventListener('click', function () { show(i + 1); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'Tab') {
        var f = $$('button:not([hidden])', lb), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
      }
    });
    var sx = null;
    im.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    im.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); sx = null; });
    return { open: open };
  })();

  /* ---------- Nav ---------- */
  var burger = $('#burger'), links = $('#navLinks');
  burger.addEventListener('click', function () { var o = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', String(o)); links.classList.toggle('is-open', o); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); links.classList.remove('is-open'); } });

  /* ---------- Reveal + counters ---------- */
  function fnum(v, target, plainNum) {
    if (plainNum) return String(Math.round(v));
    var dec = (String(target).split('.')[1] || '').length;
    var n = Number(v).toFixed(dec);
    return Number(target) >= 1000 ? Number(n).toLocaleString('en-US') : n;
  }
  function countUp(el, target, dec, suf, plainNum) {
    if (!el) return;
    if (reduce) { el.textContent = fnum(target, target, plainNum) + suf; return; }
    var t0 = null, from = plainNum ? Math.max(0, target - 6) : 0;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fnum(from + (target - from) * e, target, plainNum) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  function onSeen(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return fn();
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.4 });
    io.observe(el);
  }
  $$('[data-count]').forEach(function (el) {
    onSeen(el, function () { countUp(el, parseFloat(el.dataset.count), 0, el.dataset.suffix || '', el.dataset.plain === '1'); });
  });
  var rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rvs.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.12 });
    rvs.forEach(function (e) { io.observe(e); });
  }
})();
