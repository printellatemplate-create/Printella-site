/* Rosie Nulada portfolio: renders everything from content.json */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // *word* becomes pink italic serif accent
  function fmt(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function plain(s) { return String(s == null ? '' : s).replace(/\*/g, ''); }
  function paras(s) {
    return String(s || '').split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '#';
    if (/^(javascript|data|vbscript):/i.test(u)) return '#';
    return u;
  }
  function isExternal(u) { return /^https?:\/\//i.test(u); }
  function linkAttrs(u) {
    var url = safeUrl(u);
    return 'href="' + esc(url) + '"' + (isExternal(url) ? ' target="_blank" rel="noopener"' : '');
  }
  function setLink(el, u, label) {
    if (!el) return;
    var url = safeUrl(u);
    el.setAttribute('href', url);
    if (isExternal(url)) { el.target = '_blank'; el.rel = 'noopener'; } else { el.removeAttribute('target'); el.removeAttribute('rel'); }
    if (label != null) {
      var span = el.querySelector('span');
      if (span) span.textContent = label; else el.textContent = label;
    }
  }
  function text(id, v) { var el = document.getElementById(id); if (el) el.textContent = plain(v); }
  function html(id, v) { var el = document.getElementById(id); if (el) el.innerHTML = v; }
  function arr(a) { return Array.isArray(a) ? a : []; }

  var ICONS = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
    tt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.8 2.4 4.6 5 5"/></svg>',
    cv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>'
  };
  var AI_ICONS = [
    '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14l-2 2 2 2M12 18l2-4"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 4 4v5.5M15.5 18H10a4 4 0 0 1-4-4V8.5"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7 13h4M7 17h8"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>'
  ];

  /* ---------------- Load content ---------------- */
  function loadContent() {
    try {
      if (/[?&]preview=1/.test(location.search)) {
        var p = localStorage.getItem('rosie-preview');
        if (p) return Promise.resolve(JSON.parse(p));
      }
    } catch (e) { /* ignore */ }
    return fetch('content.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('content.json ' + r.status);
      return r.json();
    });
  }

  loadContent().then(render).catch(function (err) {
    console.error(err);
    document.getElementById('main').insertAdjacentHTML('afterbegin', '<p class="noscript" role="alert">Sorry, the content could not load. Please refresh the page.</p>');
  });

  /* ---------------- Render ---------------- */
  function render(c) {
    var site = c.site || {};
    if (site.title) document.title = site.title;
    text('footerText', site.footerText);
    var brand = document.querySelector('[data-bind="site.brandMark"]');
    if (brand && site.brandMark) brand.textContent = site.brandMark;

    // nav
    var nav = c.nav || {};
    html('navLinks', arr(nav.links).map(function (l) {
      return '<li><a ' + linkAttrs(l.url) + '>' + esc(l.label) + '</a></li>';
    }).join(''));
    setLink($('#navHire'), nav.hireUrl || '#contact', nav.hireLabel || 'Hire me');
    setLink($('#fab'), nav.hireUrl || '#contact', null);
    $('#fab span').textContent = nav.hireLabel || 'Hire me';
    $('#fab').setAttribute('aria-label', nav.hireLabel || 'Hire me');

    renderHero(c.hero || {});
    renderMarquee(c.marquee || {});

    // about
    var a = c.about || {};
    html('aboutH', fmt(a.heading));
    html('aboutBody', paras(a.body));
    setImg('#aboutImg', a.image, a.imageAlt);
    setImg('#aboutImg2', a.secondImage, a.secondImageAlt);

    // stats
    var proof = c.proof || {};
    html('stats', arr(c.stats).map(function (s, i) {
      var v = s.useFollowers ? proof.followers : s.value;
      var suf = s.useFollowers ? (proof.followersSuffix || '') : (s.suffix || '');
      return '<li class="stat reveal" style="--d:' + (i * 0.08) + 's"><span class="stat__num" data-count="' + esc(v) + '" data-suffix="' + esc(suf) + '">' + esc(formatNum(v, v) + suf) + '</span><span class="stat__label">' + esc(s.label) + '</span></li>';
    }).join(''));

    // why
    var w = c.whyMe || {};
    html('whyH', fmt(w.heading));
    html('whyList', arr(w.items).map(function (it, i) {
      return '<li class="why__item reveal" style="--d:' + (i * 0.1) + 's"><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p></li>';
    }).join(''));
    var v = c.value || {};
    html('valueH', fmt(v.heading));
    html('valueList', arr(v.items).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''));

    // services
    var sv = c.services || {};
    html('servicesH', fmt(sv.heading));
    html('servicesGrid', arr(sv.items).map(function (s, i) {
      return '<article class="svc reveal" style="--d:' + ((i % 2) * 0.1) + 's"><span class="svc__no">' + String(i + 1).padStart(2, '0') + ' ✦</span><h3>' + esc(s.title) + '</h3><p class="svc__sum">' + esc(s.summary) + '</p><ul>' +
        arr(s.points).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') +
        '</ul><a class="svc__cta" href="#contact">Let\'s talk <span aria-hidden="true">→</span><span class="sr-only"> about ' + esc(s.title) + '</span></a></article>';
    }).join(''));

    // process
    var pr = c.process || {};
    html('processH', fmt(pr.heading));
    html('processList', arr(pr.steps).map(function (s, i) {
      return '<li class="step reveal" style="--d:' + (i * 0.1) + 's"><div><h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></div></li>';
    }).join(''));

    // experience
    var ex = c.experience || {};
    html('expH', fmt(ex.heading));
    html('expList', arr(ex.items).map(function (e, i) {
      var id = 'exp' + i;
      return '<div class="exp__item reveal"><button class="exp__btn" aria-expanded="' + (i === 0) + '" aria-controls="' + id + '"><span class="exp__role">' + esc(e.role) + '</span><span class="exp__type">' + esc(e.type) + '</span><span class="exp__icon" aria-hidden="true"></span></button>' +
        '<div class="exp__panel" id="' + id + '" role="region"><div><p>' + esc(e.text) + '</p></div></div></div>';
    }).join(''));
    $$('.exp__btn').forEach(function (b) {
      b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); });
    });

    renderWork(c.projects || {});

    // highlights
    var hl = c.highlights || {};
    html('hlH', fmt(hl.heading));
    text('hlIntro', hl.intro);
    html('hlLinks', arr(hl.links).map(function (l, i) {
      return '<li class="reveal" style="--d:' + (i * 0.06) + 's"><a ' + linkAttrs(l.url) + '><small>' + esc(l.group) + '</small><span>' + esc(l.label) + '</span>' + ICONS.arrow + '</a></li>';
    }).join(''));

    // creators
    var cr = c.creators || {};
    html('creatorsH', fmt(cr.heading));
    text('creatorsNote', cr.note);
    var crImgs = arr(cr.images);
    html('creatorsGrid', crImgs.map(function (im, i) {
      return '<li class="reveal" style="--d:' + ((i % 2) * 0.1) + 's"><button type="button" data-cr="' + i + '" aria-label="Enlarge: ' + esc(im.alt) + '"><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy" decoding="async"></button></li>';
    }).join(''));
    $$('[data-cr]').forEach(function (b) {
      b.addEventListener('click', function () {
        Lightbox.open({ title: plain(cr.heading), meta: 'TikTok creator collaborations', desc: '<p>' + esc(cr.note) + '</p>', images: crImgs }, +b.dataset.cr, b);
      });
    });

    // data
    var d = c.dataProjects || {};
    html('dataH', fmt(d.heading));
    text('dataIntro', d.intro);
    var dItems = arr(d.items);
    html('dataGrid', dItems.map(function (it, i) {
      return '<li class="dcard reveal" style="--d:' + (i * 0.1) + 's"><button class="dcard__img" type="button" data-dp="' + i + '" aria-label="Open details: ' + esc(it.title) + '"><img src="' + esc(it.cover || (arr(it.images)[0] || {}).src) + '" alt="" loading="lazy" decoding="async"></button>' +
        '<div class="dcard__body"><h3>' + esc(it.title) + '</h3><p>' + esc(it.summary) + '</p>' +
        (it.tools ? '<p class="dcard__tools"><b>Tools:</b> ' + esc(it.tools) + '</p>' : '') +
        '<button class="btn btn--ghost btn--sm" type="button" data-dp="' + i + '">See samples (' + arr(it.images).length + ')</button></div></li>';
    }).join(''));
    $$('[data-dp]').forEach(function (b) {
      b.addEventListener('click', function () { var it = dItems[+b.dataset.dp]; Lightbox.open(detailOf(it, 'Spreadsheet & data'), 0, b); });
    });

    renderClaude(c.claude || {});
    renderProof(proof);

    // skills + toolkit
    var sk = c.skills || {};
    html('personalH', fmt(sk.personalHeading));
    html('technicalH', fmt(sk.technicalHeading));
    html('personalList', arr(sk.personal).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''));
    html('technicalList', arr(sk.technical).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''));
    var tk = c.toolkit || {};
    html('toolkitH', fmt(tk.heading));
    html('toolkit', arr(tk.groups).map(function (g, i) {
      return '<div class="tgroup reveal" style="--d:' + ((i % 3) * 0.08) + 's"><h3>' + esc(g.name) + '</h3><ul>' + arr(g.tools).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    }).join(''));

    renderTestimonials(c.testimonials || {});
    renderContact(c.contact || {});

    initReveal();
    initCounters();
    initNavSpy();
  }

  function setImg(sel, src, alt) {
    var el = $(sel);
    if (!el) return;
    if (!src) { el.style.display = 'none'; return; }
    el.src = src; el.alt = alt || '';
  }

  function formatNum(v, target) {
    var n = Number(v) || 0, t = Number(target) || 0;
    var dec = (String(target).split('.')[1] || '').length;
    var s = n.toFixed(dec);
    if (t >= 10000) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return s;
  }

  /* ---------------- Hero ---------------- */
  function renderHero(h) {
    text('heroLoc', h.location);
    text('heroEyebrow', h.eyebrow);
    text('heroTagline', h.tagline);
    var name = plain(h.name || '');
    var nameEl = $('#heroName');
    nameEl.setAttribute('aria-label', name);
    var k = 0;
    nameEl.innerHTML = name.split(/\s+/).map(function (word) {
      return '<span class="line" aria-hidden="true">' + word.split('').map(function (ch) {
        return '<span class="ch" style="animation-delay:' + (0.15 + (k++) * 0.045).toFixed(3) + 's">' + esc(ch) + '</span>';
      }).join('') + '</span>';
    }).join('');
    setLink($('#heroCta'), (h.primaryCta || {}).url, (h.primaryCta || {}).label);
    setLink($('#heroCta2'), (h.secondaryCta || {}).url, (h.secondaryCta || {}).label);
    setImg('#heroImg', h.image, h.imageAlt);
    var roles = arr(h.roles);
    text('heroRolesAll', roles.join(', '));
    rotateRoles(roles);
  }

  function rotateRoles(roles) {
    var el = $('#heroRole');
    if (!roles.length) return;
    if (reduceMotion) { el.textContent = roles[0]; el.style.animation = 'none'; return; }
    var i = 0, pos = 0, deleting = false;
    el.parentElement.setAttribute('aria-live', 'off');
    (function tick() {
      var word = roles[i];
      if (!deleting) {
        pos++;
        el.textContent = word.slice(0, pos);
        if (pos === word.length) { deleting = true; return setTimeout(tick, 1900); }
        return setTimeout(tick, 55);
      }
      pos--;
      el.textContent = word.slice(0, pos);
      if (pos === 0) { deleting = false; i = (i + 1) % roles.length; return setTimeout(tick, 250); }
      setTimeout(tick, 28);
    })();
  }

  function renderMarquee(m) {
    function fill(id, items) {
      var one = arr(items).map(function (t) { return '<span class="marquee__item">' + esc(t) + '</span>'; }).join('');
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = one;
      // duplicate the track so the loop is seamless
      var clone = el.cloneNode(true);
      clone.removeAttribute('id');
      clone.setAttribute('aria-hidden', 'true');
      el.parentElement.appendChild(clone);
    }
    fill('marqueeServices', m.services);
    fill('marqueeTools', m.tools);
  }

  /* ---------------- Work ---------------- */
  function detailOf(p, fallbackMeta) {
    var meta = [p.category || fallbackMeta, p.type, p.year].filter(Boolean).join('  ✦  ');
    var desc = '';
    if (p.description) desc += paras(p.description);
    else if (p.summary) desc += '<p>' + esc(p.summary) + '</p>';
    if (arr(p.bullets).length) desc += '<ul>' + p.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
    var dl = '';
    if (p.tools) dl += '<dt>Tools used</dt><dd>' + esc(p.tools) + '</dd>';
    if (p.focus) dl += '<dt>Focus areas</dt><dd>' + esc(p.focus) + '</dd>';
    if (p.outcome) dl += '<dt>Outcome</dt><dd>' + esc(p.outcome) + '</dd>';
    if (dl) desc += '<dl>' + dl + '</dl>';
    if (p.linkUrl) desc += '<a class="btn btn--pink btn--sm" ' + linkAttrs(p.linkUrl) + '>' + esc(p.linkLabel || 'View project') + '</a>';
    return { title: p.title, meta: meta, desc: desc, images: arr(p.images).length ? p.images : (p.cover ? [{ src: p.cover, alt: p.title }] : []) };
  }

  function renderWork(pj) {
    html('workH', fmt(pj.heading));
    text('workIntro', pj.intro);
    var items = arr(pj.items);
    var cats = [];
    items.forEach(function (p) { if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category); });
    html('filters', ['All'].concat(cats).map(function (c, i) {
      return '<button class="chip" type="button" aria-pressed="' + (i === 0) + '" data-filter="' + esc(c) + '">' + esc(c) + '</button>';
    }).join(''));
    html('workGrid', items.map(function (p, i) {
      var n = arr(p.images).length;
      return '<li class="card reveal" style="--d:' + ((i % 3) * 0.08) + 's" data-cat="' + esc(p.category) + '"><button class="card__btn" type="button" data-proj="' + i + '" aria-haspopup="dialog">' +
        '<div class="card__img"><img src="' + esc(p.cover || (arr(p.images)[0] || {}).src || '') + '" alt="' + esc((arr(p.images)[0] || {}).alt || p.title) + '" loading="lazy" decoding="async">' +
        (n > 1 ? '<span class="card__count">' + n + ' images</span>' : '') + '<span class="card__view" aria-hidden="true">View project ↗</span></div>' +
        '<div class="card__meta"><b>' + esc(p.category) + '</b><span>' + esc([p.type, p.year].filter(Boolean).join(' · ')) + '</span></div>' +
        '<h3 class="card__title">' + esc(p.title) + '</h3><p class="card__sum">' + esc(p.summary) + '</p></button></li>';
    }).join(''));
    $$('[data-proj]').forEach(function (b) {
      b.addEventListener('click', function () { Lightbox.open(detailOf(items[+b.dataset.proj]), 0, b); });
    });
    var LIMIT = Number(pj.showFirst) || 9, expanded = false;
    var grid = $('#workGrid');
    var more = document.createElement('div');
    more.className = 'work__more';
    more.innerHTML = '<button class="btn btn--ghost" type="button">Show all ' + items.length + ' projects</button>';
    grid.after(more);
    function applyFilter(f) {
      var shown = 0;
      $$('#workGrid .card').forEach(function (card) {
        var match = f === 'All' || card.dataset.cat === f;
        var show = match && (f !== 'All' || expanded || shown < LIMIT);
        if (match) shown++;
        card.hidden = !show;
        if (show) card.classList.add('in');
      });
      more.hidden = !(f === 'All' && !expanded && items.length > LIMIT);
    }
    more.querySelector('button').addEventListener('click', function () {
      expanded = true;
      var firstNew = $$('#workGrid .card')[LIMIT];
      applyFilter('All');
      var b = firstNew && firstNew.querySelector('button');
      if (b) b.focus();
    });
    $$('#filters .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $$('#filters .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        applyFilter(chip.dataset.filter);
      });
    });
    applyFilter('All');
  }

  /* ---------------- Built with Claude ---------------- */
  function renderClaude(cl) {
    text('claudeKicker', cl.kicker);
    html('claudeH', fmt(cl.heading));
    text('claudeIntro', cl.intro);
    text('claudeFoot', cl.footnote);
    html('claudeCards', arr(cl.items).map(function (it, i) {
      return '<li class="ccard reveal" style="--d:' + (i * 0.08) + 's"><div class="ccard__ico" aria-hidden="true">' + AI_ICONS[i % AI_ICONS.length] + '</div><h3>' + esc(it.title) + '</h3><p>' + esc(it.text) + '</p></li>';
    }).join(''));

    var demo = arr(cl.demo);
    var body = $('#termBody');
    body.innerHTML = demo.map(function (m) {
      return '<div class="msg msg--' + (m.from === 'me' ? 'me' : 'ai') + '">' + esc(m.text) + '</div>';
    }).join('');
    var msgs = $$('.msg', body);
    if (reduceMotion || !('IntersectionObserver' in window)) { msgs.forEach(function (m) { m.classList.add('show'); }); return; }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      msgs.forEach(function (m, i) { setTimeout(function () { m.classList.add('show'); }, 400 + i * 1100); });
    }, { threshold: 0.4 });
    io.observe(body);
  }

  /* ---------------- Proof ---------------- */
  function renderProof(p) {
    text('proofKicker', p.kicker);
    html('proofH', fmt(p.heading));
    text('proofLine', p.line);
    var num = $('#proofNum');
    num.dataset.count = p.followers;
    num.dataset.suffix = p.followersSuffix || '';
    num.textContent = formatNum(p.followers, p.followers) + (p.followersSuffix || '');
    text('proofLabel', p.followersLabel);
    setLink($('#proofPage'), p.pageUrl, p.pageButton);
    setLink($('#proofSite'), p.websiteUrl, p.websiteButton);
    if (!p.websiteUrl) $('#proofSite').style.display = 'none';
    text('proofUrl', (p.pageUrl || '').replace(/^https?:\/\//, ''));
    var scr = $('#proofScreen');
    if (p.screenshot) {
      scr.innerHTML = '<img class="shot" src="' + esc(p.screenshot) + '" alt="' + esc(p.screenshotAlt) + '" loading="lazy">';
    } else {
      scr.innerHTML = '<div class="ph">' + (p.logo ? '<img src="' + esc(p.logo) + '" alt="' + esc(p.logoAlt) + '" loading="lazy">' : '') +
        '<b>' + esc(p.pageName) + '</b><span>' + esc(p.pageDescription) + '</span><em>Screenshot coming soon</em></div>';
    }
  }

  /* ---------------- Testimonials ---------------- */
  function renderTestimonials(t) {
    html('reviewsH', fmt(t.heading));
    text('reviewsIntro', t.intro);
    var items = arr(t.items);
    html('sliderTrack', items.map(function (q, i) {
      var initials = plain(q.name).split(/\s+/).map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase();
      return '<li class="slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' of ' + items.length + '" id="slide' + i + '"><figure class="chat" style="margin:0">' +
        '<figcaption class="chat__head"><span class="avatar" aria-hidden="true">' + (q.avatar ? '<img src="' + esc(q.avatar) + '" alt="" loading="lazy">' : esc(initials)) + '</span><span><span class="chat__name">' + esc(q.name) + '</span><br><span class="chat__role">' + esc(q.role) + '</span></span><span class="chat__stars" aria-hidden="true">★★★★★</span></figcaption>' +
        (q.ask ? '<p class="bubble bubble--me"><span class="sr-only">Rosie asked: </span>' + esc(q.ask) + '<span class="bubble__tick" aria-hidden="true">✓✓</span></p>' : '') +
        '<blockquote class="bubble bubble--them" style="margin:0">' + esc(q.quote) + '</blockquote></figure></li>';
    }).join(''));
    html('sliderDots', items.map(function (q, i) {
      return '<button role="tab" aria-selected="' + (i === 0) + '" aria-controls="slide' + i + '" aria-label="Testimonial ' + (i + 1) + ': ' + esc(q.name) + '"></button>';
    }).join(''));

    var track = $('#sliderTrack'), dots = $$('#sliderDots button'), cur = 0, timer = null;
    function go(i, focusDot) {
      if (!items.length) return;
      cur = (i + items.length) % items.length;
      track.style.transform = 'translateX(' + (-100 * cur) + '%)';
      var curSlide = track.children[cur];
      if (curSlide) track.parentElement.style.height = curSlide.offsetHeight + 'px';
      $$('.slide', track).forEach(function (s, k) {
        s.setAttribute('aria-hidden', String(k !== cur));
        if (k !== cur) s.setAttribute('inert', ''); else s.removeAttribute('inert');
      });
      dots.forEach(function (d, k) { d.setAttribute('aria-selected', String(k === cur)); d.tabIndex = k === cur ? 0 : -1; });
      if (focusDot) dots[cur].focus();
    }
    function play() { stop(); if (!reduceMotion && items.length > 1) timer = setInterval(function () { go(cur + 1); }, 7000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    $('#prevT').addEventListener('click', function () { go(cur - 1); play(); });
    $('#nextT').addEventListener('click', function () { go(cur + 1); play(); });
    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { go(k); play(); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { go(cur + 1, true); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { go(cur - 1, true); e.preventDefault(); }
      });
    });
    var slider = $('#slider');
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', play);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', play);
    // swipe
    var x0 = null;
    track.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      x0 = null; play();
    });
    window.addEventListener('resize', function () { go(cur); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { go(cur); });
    go(0); play();
  }

  /* ---------------- Contact ---------------- */
  function renderContact(ct) {
    html('contactH', fmt(ct.heading));
    text('contactSub', ct.sub);
    var mail = $('#contactMail');
    mail.textContent = ct.email || '';
    mail.href = 'mailto:' + (ct.email || '');
    var btns = [];
    if (ct.email) btns.push(['btn--pink', 'mailto:' + ct.email, ICONS.mail, 'Email me']);
    if (ct.instagramUrl) btns.push(['btn--ghost', ct.instagramUrl, ICONS.ig, 'Instagram']);
    if (ct.tiktokUrl) btns.push(['btn--ghost', ct.tiktokUrl, ICONS.tt, 'TikTok']);
    if (ct.cvUrl) btns.push(['btn--ghost', ct.cvUrl, ICONS.cv, ct.cvLabel || 'Download CV', true]);
    if (ct.canvaUrl) btns.push(['btn--ghost', ct.canvaUrl, ICONS.globe, ct.canvaLabel || 'Portfolio']);
    if (ct.phone && ct.showPhone) btns.push(['btn--ghost', 'tel:' + String(ct.phone).replace(/[^\d+]/g, ''), ICONS.phone, ct.phone]);
    arr(ct.extraLinks).forEach(function (l) { if (l && l.url) btns.push(['btn--ghost', l.url, ICONS.arrow, l.label || l.url]); });
    html('contactBtns', btns.map(function (b) {
      return '<a class="btn ' + b[0] + '" ' + linkAttrs(b[1]) + (b[4] ? ' download' : '') + '>' + b[2] + '<span>' + esc(b[3]) + '</span></a>';
    }).join(''));
  }

  /* ---------------- Lightbox ---------------- */
  var Lightbox = (function () {
    var lb = $('#lb'), img = $('#lbImg'), prev = $('#lbPrev'), next = $('#lbNext');
    var data = null, idx = 0, opener = null;
    function show(i) {
      var ims = data.images;
      idx = (i + ims.length) % ims.length;
      var im = ims[idx] || {};
      img.src = im.src || ''; img.alt = im.alt || data.title || '';
      $('#lbCount').textContent = ims.length > 1 ? (idx + 1) + ' / ' + ims.length : '';
      prev.hidden = next.hidden = ims.length < 2;
      $$('#lbThumbs button').forEach(function (b, k) { b.setAttribute('aria-current', String(k === idx)); });
    }
    function open(d, i, from) {
      data = d; opener = from || document.activeElement;
      $('#lbTitle').textContent = plain(d.title);
      $('#lbMeta').textContent = d.meta || '';
      $('#lbDesc').innerHTML = d.desc || '';
      var ims = arr(d.images);
      $('#lbThumbs').innerHTML = ims.length > 1 ? ims.map(function (im, k) {
        return '<button type="button" data-k="' + k + '" aria-label="Show image ' + (k + 1) + '"><img src="' + esc(im.src) + '" alt="" loading="lazy"></button>';
      }).join('') : '';
      $$('#lbThumbs button').forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.k); }); });
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      show(i || 0);
      $('.lb__close', lb).focus();
    }
    function close() {
      lb.hidden = true;
      document.body.style.overflow = '';
      img.removeAttribute('src');
      if (opener && opener.focus) opener.focus();
    }
    $$('[data-close]', lb).forEach(function (b) { b.addEventListener('click', close); });
    prev.addEventListener('click', function () { show(idx - 1); });
    next.addEventListener('click', function () { show(idx + 1); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && data.images.length > 1) show(idx - 1);
      else if (e.key === 'ArrowRight' && data.images.length > 1) show(idx + 1);
      else if (e.key === 'Tab') {
        var f = $$('button:not([hidden]), a[href]', lb).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
      }
    });
    // swipe images on touch
    var sx = null;
    img.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', function (e) {
      if (sx == null || !data || data.images.length < 2) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
    return { open: open };
  })();

  /* ---------------- Reveal, counters, nav ---------------- */
  function initReveal() {
    var els = $$('.reveal:not(.in)');
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  function initCounters() {
    var els = $$('[data-count]');
    function run(el) {
      var target = parseFloat(el.dataset.count) || 0, suf = el.dataset.suffix || '';
      if (reduceMotion) { el.textContent = formatNum(target, el.dataset.count) + suf; return; }
      var t0 = null, dur = 1800;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = formatNum(target * e, el.dataset.count) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) return;
    els.forEach(function (el) { el.textContent = formatNum(0, el.dataset.count) + (el.dataset.suffix || ''); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initNavSpy() {
    var links = $$('#navLinks a[href^="#"]');
    var map = {};
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) map[s.id] = a; });
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
          map[en.target.id].classList.add('is-active');
          map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------------- Static UI (nav, fab) ---------------- */
  var navEl = $('.nav'), toggle = $('#navToggle'), menu = $('#navMenu'), fab = $('#fab');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    menu.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    navEl.classList.toggle('is-scrolled', y > 20);
    var contact = document.getElementById('contact');
    var nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.8;
    var showFab = y > window.innerHeight * 0.7 && !nearContact;
    fab.classList.toggle('is-visible', showFab);
    fab.tabIndex = showFab ? 0 : -1;
    fab.setAttribute('aria-hidden', String(!showFab));
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
})();
