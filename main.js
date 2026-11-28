/* Renders the portfolio from content.json */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = null;

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function safeUrl(u) { u = String(u || '').trim(); if (!u) return ''; return (/^(https?:|mailto:)/i.test(u) || /^[\w\-./%]+$/.test(u)) ? u : ''; }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function doiUrl(p) { return p.doi ? 'https://doi.org/' + String(p.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, '') : safeUrl(p.url); }
  function svg(paths, vb) { return '<svg viewBox="' + (vb || '0 0 24 24') + '" aria-hidden="true">' + paths + '</svg>'; }

  var ICON = {
    particle: svg('<path d="M3 15c2.5-3 4.5 1.5 7-1.5S14 9 16 11"/><path d="m15 4 4 1.5-1 4-3.5-1z"/><circle cx="7" cy="7" r="1.8"/><circle cx="17.5" cy="17" r="2.2"/><path d="m8 18 3-1 1 2.5-3 1z"/>'),
    element: svg('<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8.5 15V9h2a1.8 1.8 0 0 1 0 3.6h-2"/><path d="M14 15V9m0 6h2.5"/>'),
    curve: svg('<path d="M3 20h18"/><path d="M4 19c2.5 0 3.5-12 8-12s5.5 12 8 12"/><path d="M12 7v12" stroke-dasharray="2 2"/>'),
    network: svg('<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="m6.7 7.2 3.5 3.5m-3.5 6.1 3.5-3.5m3.6-1.6 3.5-3.5m-3.5 6.1 3.5 3.5"/>'),
    coast: svg('<path d="M3 17c2 0 2-1.5 4.5-1.5S9.5 17 12 17s2.5-1.5 4.5-1.5S19 17 21 17"/><path d="M3 21c2 0 2-1.5 4.5-1.5S9.5 21 12 21s2.5-1.5 4.5-1.5S19 21 21 21"/><path d="M12 3.5s-4 4.4-4 7.2a4 4 0 0 0 8 0c0-2.8-4-7.2-4-7.2z"/>'),
    pin: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
    flask: svg('<path d="M9.5 3h5M10 3v6l-5.2 9.2A1.9 1.9 0 0 0 6.4 21h11.2a1.9 1.9 0 0 0 1.6-2.8L14 9V3"/><path d="M7.5 15h9"/>'),
    grid: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.5h17M3.5 15h17M9.5 3.5v17"/>'),
    shield: svg('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12.2 2.2 2.2 4.4-4.6"/>'),
    calendar: svg('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4m8-4v4"/>'),
    ext: svg('<path d="M7 17 17 7M8 7h9v9"/>')
  };
  var BRAND = {
    scholar: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 1 9.5l4 2.3V17c0 .3.2.6.5.8C7.4 19.2 9.6 20 12 20s4.6-.8 6.5-2.2c.3-.2.5-.5.5-.8v-5.2l2-1.2V16h2V9.5L12 3zm0 2.3 7.3 4.2L12 13.7 4.7 9.5 12 5.3zM7 13l5 2.9 5-2.9v3.5c-1.5 1-3.2 1.5-5 1.5s-3.5-.5-5-1.5V13z"/></svg>',
    orcid: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8.3 7.6v9.3M10.7 9.6h2.4a3.65 3.65 0 0 1 0 7.3h-2.4z" fill="none" stroke="#0B2540" stroke-width="1.8"/><circle cx="8.3" cy="6" r="1.1" fill="#0B2540"/></svg>',
    researchgate: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor"/><text x="12" y="16.3" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="#0B2540">RG</text></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.84-2.05 3.78-2.05 4.05 0 4.8 2.66 4.8 6.12V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    link: svg('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 12h19M12 2.5c2.6 2.7 3.9 5.9 3.9 9.5s-1.3 6.8-3.9 9.5c-2.6-2.7-3.9-5.9-3.9-9.5s1.3-6.8 3.9-9.5z" fill="none" stroke="currentColor" stroke-width="1.6"/>')
  };
  function brandIcon(url) {
    if (/scholar\.google/i.test(url)) return BRAND.scholar;
    if (/orcid\.org/i.test(url)) return BRAND.orcid;
    if (/researchgate/i.test(url)) return BRAND.researchgate;
    if (/linkedin/i.test(url)) return BRAND.linkedin;
    if (/facebook/i.test(url)) return BRAND.facebook;
    if (/github\.com/i.test(url)) return BRAND.github;
    return BRAND.link;
  }

  /* ---------- decorative contour lines (coastline motif) ---------- */
  function drawLines(id, seed) {
    var el = document.getElementById(id); if (!el) return;
    var out = '';
    for (var i = 0; i < 16; i++) {
      var y0 = 40 + i * 38, d = 'M-20 ' + y0;
      for (var x = 0; x <= 1480; x += 40) {
        var y = y0 + Math.sin((x / 1440) * Math.PI * 2 * 1.3 + i * .45 + seed) * (18 + i * 1.6) + Math.sin((x / 1440) * Math.PI * 7 + i * .9) * 5;
        d += ' L' + x + ' ' + y.toFixed(1);
      }
      out += '<path d="' + d + '"/>';
    }
    el.innerHTML = out;
  }

  /* ---------- sections ---------- */
  function renderHero(p, s) {
    $$('[data-bind]').forEach(function (el) { var v = p[el.getAttribute('data-bind')]; if (v) el.textContent = v; });
    if (p.status) $('#status').hidden = false;
    var place = arr(p.current).filter(function (c) { return /based/i.test(c.label); })[0];
    if (place) $('#heroPlace').textContent = place.value;
    var kw = arr(p.keywords);
    var one = kw.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('');
    var dup = kw.map(function (k) { return '<li aria-hidden="true">' + esc(k) + '</li>'; }).join('');
    // repeat so the strip is always wider than the screen, then duplicate for a seamless loop
    $('#ticker').innerHTML = one + dup + dup + dup;
    if (!kw.length) $('.ticker').hidden = true;

    var img = $('#portraitImg'), photo = safeUrl(p.photo);
    if (photo) { img.src = photo; img.alt = p.photoAlt || ('Portrait of ' + p.name); img.onerror = function () { $('#heroPhoto').hidden = true; }; }
    else $('#heroPhoto').hidden = true;

    $$('[data-href="cv"]').forEach(function (a) { var u = safeUrl(p.cv); if (u) a.href = u; else a.hidden = true; });
    $$('[data-href="mailto"]').forEach(function (a) { if (p.email) a.href = 'mailto:' + p.email; else a.hidden = true; });

    var prof = arr(p.links).map(function (l) {
      var u = safeUrl(l.url); if (!u) return '';
      return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener me">' + brandIcon(u) + esc(l.label) + '</a></li>';
    }).join('');
    $('#heroProfiles').innerHTML = prof;
    $('#ctaProfiles').innerHTML = prof;
    var sch = arr(p.links).filter(function (l) { return /scholar\.google/i.test(l.url); })[0];
    if (sch) { $('#scholarBtn').href = sch.url; $('#scholarBtn').hidden = false; }

    $('#affilList').innerHTML = arr(p.affiliations).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('');
    $('#aboutBody').innerHTML = arr(p.about).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    $('#currentList').innerHTML = arr(p.current).map(function (c) { return '<div><dt>' + esc(c.label) + '</dt><dd>' + esc(c.value) + '</dd></div>'; }).join('');
    if (s.showPhone && p.phone) { $('#phoneLine').textContent = p.phone; $('#phoneLine').hidden = false; }
  }

  function renderStats(d) {
    var pubs = arr(d.publications);
    var n = function (t) { return pubs.filter(function (p) { return t.indexOf(p.type) >= 0; }).length; };
    var items = [
      { v: n(['article', 'chapter']), l: 'Peer-reviewed outputs' },
      { v: n(['review']), l: 'Under review' },
      { v: arr(d.projects).length, l: 'Research projects' },
      { v: n(['conference']), l: 'Conference posters' }
    ].filter(function (i) { return i.v > 0; });
    $('#stats').innerHTML = items.map(function (i) { return '<li><strong data-count="' + i.v + '">' + i.v + '</strong><span>' + esc(i.l) + '</span></li>'; }).join('');
  }

  function renderThemes(list) {
    $('#themeList').innerHTML = list.map(function (t) {
      return '<li class="theme reveal"><span class="theme__icon">' + (ICON[t.icon] || ICON.particle) + '</span><h3>' + esc(t.title) + '</h3><p>' + esc(t.text) + '</p>' +
        (arr(t.methods).length ? '<ul class="tags">' + arr(t.methods).map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('');
  }

  function renderFlow(list) {
    if (!list.length) { $('.flow').hidden = true; return; }
    $('#flowSteps').innerHTML = list.map(function (s) {
      return '<li class="flow__step reveal"><span class="flow__icon">' + (ICON[s.icon] || ICON.grid) + '</span><h4>' + esc(s.title) + '</h4><p>' + esc(s.text) + '</p></li>';
    }).join('');
  }

  function renderFinding(f) {
    var views = arr(f && f.views).filter(function (v) { return v && v.label; });
    if (!f || !f.title || !views.length) return;
    $('#finding').hidden = false;
    $$('[data-bind-finding]').forEach(function (el) { var v = f[el.getAttribute('data-bind-finding')]; if (v) el.textContent = v; else el.hidden = true; });
    $('#findingFacts').innerHTML = arr(f.facts).map(function (x) { return '<li><strong>' + esc(x.value) + '</strong><span>' + esc(x.label) + '</span></li>'; }).join('');
    var tabs = $('#metricTabs');
    tabs.innerHTML = views.map(function (v, i) {
      return '<button class="metric__tab" type="button" role="tab" id="mtab' + i + '" aria-controls="metricPanel" aria-selected="' + (i === 0) + '" tabindex="' + (i ? -1 : 0) + '" data-i="' + i + '">' + esc(v.label) + '</button>';
    }).join('');
    if (views.length < 2) tabs.hidden = true;
    var C = 314.16, cur = 0, raf, val = $('#metricShare');
    function show(i, anim) {
      var v = views[i], to = Math.max(0, Math.min(100, +v.share || 0));
      $$('.metric__tab', tabs).forEach(function (b, j) { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
      $('#metricPanel').setAttribute('aria-labelledby', 'mtab' + i);
      $('#metricSource').textContent = v.source || '';
      $('#metricRest').textContent = 'All other sources: ' + (100 - to) + '%';
      $('#donutFill').style.strokeDashoffset = (C * (1 - to / 100)).toFixed(2);
      cancelAnimationFrame(raf);
      if (!anim || reduce) { val.textContent = to + '%'; cur = to; return; }
      var from = cur, t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3); val.textContent = Math.round(from + (to - from) * e) + '%'; if (k < 1) raf = requestAnimationFrame(step); else cur = to; })(t0);
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('.metric__tab'); if (b) show(+b.dataset.i, true); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = +document.activeElement.dataset.i, n = (i + (e.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length;
      $('#mtab' + n).focus(); show(n, true);
    });
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { show(0, true); io.disconnect(); } }, { threshold: .35 });
      io.observe($('.metric'));
    } else show(0, false);
  }

  function renderProjects(list) {
    var order = ['Published', 'Under review', 'Ongoing', 'Completed', 'Conference'];
    var statuses = [];
    list.forEach(function (p) { if (p.status && statuses.indexOf(p.status) < 0) statuses.push(p.status); });
    statuses.sort(function (a, b) { return (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99; });
    var f = $('#projectFilters');
    f.innerHTML = '<button class="filter" type="button" data-s="" aria-pressed="true">All <span class="n">' + list.length + '</span></button>' +
      statuses.map(function (s) { return '<button class="filter" type="button" data-s="' + esc(s) + '" aria-pressed="false">' + esc(s) + ' <span class="n">' + list.filter(function (p) { return p.status === s; }).length + '</span></button>'; }).join('');
    function draw(st) {
      $('#projectList').innerHTML = list.filter(function (p) { return !st || p.status === st; }).map(function (p) {
        var link = safeUrl(p.link);
        return '<li class="project st-' + slug(p.status) + '">' +
          '<div class="project__top"><span class="badge">' + esc(p.status) + '</span><span class="project__year">' + esc(p.year) + '</span></div>' +
          '<h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>' +
          (link ? '<a class="project__link" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || 'Read more') + ICON.ext + '</a>' : '') +
          '<div class="project__meta">' + (p.place ? '<span>' + ICON.pin + esc(p.place) + '</span>' : '') + (p.theme ? '<span>' + ICON.grid + esc(p.theme) + '</span>' : '') + '</div></li>';
      }).join('');
    }
    f.addEventListener('click', function (e) {
      var b = e.target.closest('.filter'); if (!b) return;
      $$('.filter', f).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      draw(b.dataset.s);
    });
    draw('');
  }

  function renderPublications(list) {
    var groups = [
      { t: 'Published', k: ['article', 'chapter'] }, { t: 'Under review', k: ['review'] },
      { t: 'Preprints', k: ['preprint'] }, { t: 'Conference presentations', k: ['conference'] }, { t: 'Other', k: ['thesis', 'other'] }
    ];
    var FILTERS = [
      { l: 'All', k: null }, { l: 'Journal articles', k: ['article'] }, { l: 'Book chapters', k: ['chapter'] },
      { l: 'Under review', k: ['review'] }, { l: 'Preprints', k: ['preprint'] }, { l: 'Conference', k: ['conference'] }
    ].filter(function (f) { return !f.k || list.some(function (p) { return f.k.indexOf(p.type) >= 0; }); });
    var fbox = $('#pubFilters');
    fbox.innerHTML = FILTERS.map(function (f, i) {
      var n = f.k ? list.filter(function (p) { return f.k.indexOf(p.type) >= 0; }).length : list.length;
      return '<button class="filter" type="button" data-f="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(f.l) + ' <span class="n">' + n + '</span></button>';
    }).join('');
    var box = $('#pubGroups');
    function item(x) {
      var p = x.p, link = doiUrl(p), meta = [];
      if (p.doi) meta.push('<a href="' + esc(link) + '" target="_blank" rel="noopener">DOI</a>');
      else if (link) meta.push('<a href="' + esc(link) + '" target="_blank" rel="noopener">Link</a>');
      meta.push('<button type="button" data-cite="' + x.i + '">Copy citation</button>');
      if (p.type === 'chapter') meta.push('<span class="pub__tag">Book chapter</span>');
      arr(p.tags).forEach(function (t) { meta.push('<span class="pub__tag">' + esc(t) + '</span>'); });
      return '<li class="pub"><span class="pub__year">' + esc(p.year) + '</span><div>' +
        '<h4 class="pub__title">' + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a>' : esc(p.title)) + '</h4>' +
        '<p class="pub__authors">' + esc(p.authors).replace(/(Raju,\s*M\.\s*H\.)/g, '<b>$1</b>') + '</p>' +
        '<p class="pub__venue"><i>' + esc(p.venue) + '</i>' + (p.details ? ', ' + esc(p.details) : '') + '</p>' +
        (p.summary ? '<p class="pub__summary">' + esc(p.summary) + '</p>' : '') +
        '<div class="pub__meta">' + meta.join('') + '</div></div></li>';
    }
    function draw(f) {
      box.innerHTML = groups.map(function (g) {
        var items = list.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) {
          return g.k.indexOf(x.p.type) >= 0 && (!f.k || f.k.indexOf(x.p.type) >= 0);
        });
        if (!items.length) return '';
        return '<div class="pub-group"><h3 class="pub-group__title">' + esc(g.t) + ' <span class="n">' + items.length + '</span></h3><ol>' + items.map(item).join('') + '</ol></div>';
      }).join('');
    }
    fbox.addEventListener('click', function (e) {
      var b = e.target.closest('.filter'); if (!b) return;
      $$('.filter', fbox).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      draw(FILTERS[+b.dataset.f]);
    });
    draw(FILTERS[0]);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cite]'); if (!b) return;
      var p = list[+b.dataset.cite], c = p.authors + ' (' + p.year + '). ' + p.title + '. ' + p.venue + (p.details ? ', ' + p.details : '') + '.' + (doiUrl(p) ? ' ' + doiUrl(p) : '');
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy citation'; }, 1500); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(c).then(done);
      else { var t = document.createElement('textarea'); t.value = c; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (er) {} t.remove(); done(); }
    });
  }

  function renderExperience(d) {
    $('#expList').innerHTML = arr(d.experience).map(function (e) {
      return '<li class="reveal"><p class="tl__when">' + esc(e.period) + '</p><h3 class="tl__role">' + esc(e.role) + '</h3><p class="tl__org">' + esc(e.org) + '</p>' +
        (arr(e.bullets).length ? '<ul class="tl__list">' + arr(e.bullets).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('');
    $('#eduList').innerHTML = arr(d.education).map(function (e) {
      return '<li class="reveal"><p class="edu__when">' + esc(e.period) + '</p><h3>' + esc(e.degree) + '</h3><p class="edu__inst">' + esc(e.institution) + '</p>' +
        (arr(e.details).length ? '<ul class="edu__details">' + arr(e.details).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('');
  }

  function renderNews(list, limit) {
    limit = +limit || 6;
    function draw(all) {
      $('#newsList').innerHTML = (all ? list : list.slice(0, limit)).map(function (n) {
        var u = safeUrl(n.url);
        return '<li><time>' + esc(n.date) + '</time><p>' + esc(n.text) + (u ? ' <a href="' + esc(u) + '" target="_blank" rel="noopener">Read</a>' : '') + '</p></li>';
      }).join('');
    }
    draw(false);
    if (list.length > limit) { var b = $('#newsMore'); b.hidden = false; b.textContent = 'Show all ' + list.length; b.onclick = function () { draw(true); b.hidden = true; }; }
  }

  function renderWriting(list) {
    $('#writingList').innerHTML = list.map(function (w) {
      var u = safeUrl(w.url);
      return '<li><p class="meta">' + esc([w.date, w.source].filter(Boolean).join(' · ')) + '</p><h3>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(w.title) + '</a>' : esc(w.title)) + '</h3>' + (w.text ? '<p>' + esc(w.text) + '</p>' : '') + '</li>';
    }).join('');
  }

  function renderOutreach(list) {
    var feat = -1;
    list.some(function (o, i) { if (safeUrl(o.image)) { feat = i; return true; } return false; });
    $('#outreachList').innerHTML = list.map(function (o, i) {
      var img = safeUrl(o.image);
      return '<li class="out reveal' + (i === feat ? ' out--feature' : '') + '">' +
        (img ? '<img class="out__img" src="' + esc(img) + '" alt="' + esc(o.imageAlt || '') + '" loading="lazy" width="635" height="475">' : '') +
        '<div class="out__body"><p class="out__date">' + esc(o.date) + '</p><h3>' + esc(o.title) + '</h3><p class="out__org">' + esc(o.org) + '</p>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + '</div></li>';
    }).join('');
  }

  function renderService(d) {
    $('#leadList').innerHTML = arr(d.leadership).map(function (r) {
      var u = safeUrl(r.url);
      return '<li><h3>' + esc(r.role) + '</h3><span class="when">' + esc(r.period) + '</span><p class="org">' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(r.org) + '</a>' : esc(r.org)) + '</p>' + (r.note ? '<p class="note">' + esc(r.note) + '</p>' : '') + '</li>';
    }).join('');
    $('#skillsList').innerHTML = arr(d.skills).map(function (g) {
      return '<div class="skill"><h3>' + esc(g.group) + '</h3><ul class="tags">' + arr(g.items).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    var langs = arr(d.languages);
    if (langs.length) $('#langLine').innerHTML = 'Languages: ' + langs.map(function (l) { return '<strong>' + esc(l.name) + '</strong> (' + esc(l.level) + ')'; }).join(', ');
  }

  /* ---------- behaviour ---------- */
  function initNav() {
    var btn = $('#menuBtn'), nav = $('#nav');
    function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); }
    btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); } });
    if (!('IntersectionObserver' in window)) return;
    var map = {};
    $$('#nav a[href^="#"]').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting && map[x.target.id]) { $$('#nav a').forEach(function (a) { a.classList.remove('is-active'); }); map[x.target.id].classList.add('is-active'); } });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('main section[id]').forEach(function (s) { io.observe(s); });
  }

  function initReveal() {
    var els = $$('.reveal');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var sibs = $$(':scope > .reveal', x.target.parentElement), i = Math.max(0, sibs.indexOf(x.target));
        x.target.style.transitionDelay = Math.min(i * 60, 300) + 'ms';
        x.target.classList.add('in'); io.unobserve(x.target);
      });
    }, { threshold: .1, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  function render(d) {
    D = d;
    var p = d.profile || {}, s = d.settings || {};
    if (s.siteTitle) document.title = s.siteTitle;
    drawLines('heroLines', 0); drawLines('ctaLines', 2.1);
    renderHero(p, s);
    renderStats(d);
    renderThemes(arr(d.interests));
    renderFlow(arr(d.workflow));
    renderFinding(d.finding);
    renderProjects(arr(d.projects));
    renderPublications(arr(d.publications));
    renderExperience(d);
    renderNews(arr(d.news), s.newsLimit);
    renderWriting(arr(d.writing));
    renderOutreach(arr(d.outreach));
    renderService(d);
    $$('[data-section]').forEach(function (el) { if (!arr(d[el.getAttribute('data-section')]).length) el.hidden = true; });
    if (!arr(d.projects).length) $('#projects').hidden = true;
    $$('#nav a[href^="#"]').forEach(function (a) { var t = $(a.getAttribute('href')); if (t && t.hidden) a.hidden = true; });
    $('#year').textContent = new Date().getFullYear();
    initNav(); initReveal();
  }

  fetch('content.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(render)
    .catch(function (err) {
      console.error(err);
      var m = document.createElement('div'); m.className = 'load-error wrap';
      m.innerHTML = '<strong>Content could not be loaded.</strong> If you opened this file directly, run a local server (see README) or view it on GitHub Pages.';
      $('#main').prepend(m);
    });
})();
