/* Renders the site from data/content.json */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5"/></svg>';
  var GROUPS = [
    { key: 'published', title: 'Published', types: ['article', 'chapter'] },
    { key: 'review', title: 'Under review', types: ['review'] },
    { key: 'preprint', title: 'Preprints', types: ['preprint'] },
    { key: 'conference', title: 'Conference presentations', types: ['conference'] },
    { key: 'other', title: 'Other', types: ['thesis', 'other'] }
  ];
  var TYPE_NOTE = { chapter: 'Book chapter' };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^(https?:|mailto:)/i.test(u) || /^[\w\-./%]+$/.test(u)) return u;
    return '';
  }
  function extLink(url, label, cls) {
    var u = safeUrl(url);
    if (!u) return '';
    var ext = /^https?:/i.test(u);
    return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(label) + (ext ? ARROW : '') + '</a>';
  }
  function doiUrl(p) {
    if (p.doi) return 'https://doi.org/' + String(p.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
    return safeUrl(p.url);
  }
  function hide(sel, empty) { var el = $(sel); if (el) el.hidden = !!empty; }

  /* ---------- sections ---------- */
  function renderIntro(p, s) {
    $$('[data-bind]').forEach(function (el) {
      var v = p[el.getAttribute('data-bind')];
      if (v) el.textContent = v;
    });
    var h = esc(p.headline || p.name || '');
    if (p.name) h = h.replace(esc(p.name), '<strong>' + esc(p.name) + '</strong>');
    h = h.replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
    $('#headline').innerHTML = h;

    if (p.status) $('#status').hidden = false;

    $$('[data-href="cv"]').forEach(function (a) { var u = safeUrl(p.cv); if (u) a.href = u; else a.hidden = true; });
    $$('[data-href="mailto"]').forEach(function (a) { if (p.email) a.href = 'mailto:' + p.email; else a.hidden = true; });

    var links = [];
    if (p.email) links.push('<li><a href="mailto:' + esc(p.email) + '">Email</a></li>');
    if (safeUrl(p.cv)) links.push('<li><a href="' + esc(p.cv) + '" target="_blank" rel="noopener">CV (PDF)</a></li>');
    arr(p.links).slice(0, 4).forEach(function (l) { var a = extLink(l.url, l.label); if (a) links.push('<li>' + a + '</li>'); });
    $('#introLinks').innerHTML = links.join('');

    var photo = safeUrl(p.photo);
    if (photo) {
      var img = $('#portraitImg');
      img.src = photo; img.alt = p.photoAlt || ('Portrait of ' + (p.name || ''));
      img.onerror = function () { $('#portrait').hidden = true; };
      $('#portrait').hidden = false;
    }
    $('#currentList').innerHTML = arr(p.current).map(function (c) {
      return '<div><dt>' + esc(c.label) + '</dt><dd>' + esc(c.value) + '</dd></div>';
    }).join('');

    $('#aboutBody').innerHTML = arr(p.about).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');

    var cl = [];
    arr(p.links).forEach(function (l) { var a = extLink(l.url, l.label); if (a) cl.push('<li>' + a + '</li>'); });
    if (p.orcid && !arr(p.links).some(function (l) { return /orcid/i.test(l.url); })) cl.push('<li>' + extLink('https://orcid.org/' + p.orcid, 'ORCID') + '</li>');
    $('#contactLinks').innerHTML = cl.join('');
    if (s.showPhone && p.phone) { $('#phoneLine').textContent = p.phone; $('#phoneLine').hidden = false; }
  }

  function renderFinding(f) {
    var views = arr(f && f.views).filter(function (v) { return v && v.label && +v.share >= 0; });
    if (!f || !f.title || !views.length) return;
    $('#finding').hidden = false;
    $$('[data-bind-finding]').forEach(function (el) {
      var v = f[el.getAttribute('data-bind-finding')];
      if (v) el.textContent = v; else el.hidden = true;
    });
    var tabs = $('#metricTabs');
    tabs.innerHTML = views.map(function (v, i) {
      return '<button class="metric__tab" type="button" role="tab" id="mtab' + i + '" aria-controls="metricPanel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '">' + esc(v.label) + '</button>';
    }).join('');
    if (views.length < 2) tabs.hidden = true;

    var shareEl = $('#metricShare'), current = 0, raf;
    function show(i, animate) {
      var v = views[i], to = Math.max(0, Math.min(100, +v.share));
      $$('.metric__tab', tabs).forEach(function (b, j) { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
      $('#metricPanel').setAttribute('aria-labelledby', 'mtab' + i);
      $('#metricSource').textContent = v.source || '';
      $('#metricRest').textContent = 'All other sources ' + (100 - to) + '%';
      $('#metricFill').style.transform = 'scaleX(' + (to / 100) + ')';
      cancelAnimationFrame(raf);
      if (!animate || reduceMotion) { shareEl.textContent = to + '%'; current = to; return; }
      var from = current, t0 = performance.now(), dur = 600;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        shareEl.textContent = Math.round(from + (to - from) * e) + '%';
        if (k < 1) raf = requestAnimationFrame(step); else current = to;
      })(t0);
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('.metric__tab'); if (b) show(+b.getAttribute('data-i'), true); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = +document.activeElement.getAttribute('data-i');
      var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length;
      $('#mtab' + n).focus(); show(n, true);
    });

    // first reveal when scrolled into view
    if ('IntersectionObserver' in window && !reduceMotion) {
      shareEl.textContent = '0%';
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { show(0, true); io.disconnect(); } }, { threshold: 0.4 });
      io.observe($('#metricPanel'));
    } else show(0, false);

    $('#findingFacts').innerHTML = arr(f.facts).map(function (x) {
      return '<li><strong>' + esc(x.value) + '</strong><span>' + esc(x.label) + '</span></li>';
    }).join('');
  }

  function renderInterests(list) {
    $('#interestsList').innerHTML = list.map(function (i) {
      return '<li><div><h3>' + esc(i.title) + '</h3><p>' + esc(i.text) + '</p></div></li>';
    }).join('');
  }

  function citation(p) {
    var c = (p.authors || '') + ' (' + (p.year || 'n.d.') + '). ' + (p.title || '') + '. ' + (p.venue || '');
    if (p.details) c += ', ' + p.details;
    c += '.';
    var d = doiUrl(p); if (d) c += ' ' + d;
    return c;
  }

  function renderPublications(list) {
    $('#pubCount').textContent = list.length;
    var html = GROUPS.map(function (g) {
      var items = list.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return g.types.indexOf(x.p.type) >= 0; });
      if (!items.length) return '';
      return '<div class="pub-group"><h3 class="pub-group__title">' + esc(g.title) + ' <span class="count">' + items.length + '</span></h3><ol>' +
        items.map(function (x) {
          var p = x.p, link = doiUrl(p);
          var title = link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a>' : esc(p.title);
          var authors = esc(p.authors).replace(/(Raju,\s*M\.\s*H\.)/g, '<b>$1</b>');
          var meta = [];
          if (p.doi) meta.push('<a href="' + esc(link) + '" target="_blank" rel="noopener">DOI ' + esc(p.doi) + '</a>');
          else if (link) meta.push('<a href="' + esc(link) + '" target="_blank" rel="noopener">Link</a>');
          if (TYPE_NOTE[p.type]) meta.push('<span class="pub__tag">' + TYPE_NOTE[p.type] + '</span>');
          arr(p.tags).forEach(function (t) { meta.push('<span class="pub__tag">' + esc(t) + '</span>'); });
          meta.push('<button type="button" data-cite="' + x.i + '">Copy citation</button>');
          return '<li class="pub">' +
            '<h4 class="pub__title">' + title + '</h4>' +
            '<p class="pub__authors">' + authors + ' (' + esc(p.year) + ')</p>' +
            '<p class="pub__venue"><i>' + esc(p.venue) + '</i>' + (p.details ? ', ' + esc(p.details) : '') + '</p>' +
            (p.summary ? '<p class="pub__summary">' + esc(p.summary) + '</p>' : '') +
            '<div class="pub__meta">' + meta.join('') + '</div>' +
          '</li>';
        }).join('') + '</ol></div>';
    }).join('');
    var box = $('#pubGroups');
    box.innerHTML = html;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cite]'); if (!b) return;
      copy(citation(list[+b.getAttribute('data-cite')])).then(function () {
        b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy citation'; }, 1500);
      });
    });
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res) {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); res();
    });
  }

  function entry(when, role, org, inner) {
    return '<li><div class="entry__when">' + esc(when) + '</div><div><h3 class="entry__role">' + esc(role) + '</h3><p class="entry__org">' + org + '</p>' + (inner || '') + '</div></li>';
  }
  function bullets(b) { return arr(b).length ? '<ul class="entry__list">' + arr(b).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }

  function renderEntries(d) {
    $('#expList').innerHTML = arr(d.experience).map(function (e) { return entry(e.period, e.role, esc(e.org), bullets(e.bullets)); }).join('');
    $('#eduList').innerHTML = arr(d.education).map(function (e) { return entry(e.period, e.degree, esc(e.institution), bullets(e.details)); }).join('');
    $('#leadList').innerHTML = arr(d.leadership).map(function (r) {
      var u = safeUrl(r.url);
      var org = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(r.org) + '</a>' : esc(r.org);
      return entry(r.period, r.role, org, r.note ? '<p class="entry__note">' + esc(r.note) + '</p>' : '');
    }).join('');
  }

  function renderNews(list, limit) {
    limit = +limit || 6;
    function draw(all) {
      $('#newsList').innerHTML = (all ? list : list.slice(0, limit)).map(function (n) {
        var link = extLink(n.url, 'Read');
        var img = safeUrl(n.image);
        return '<li><time>' + esc(n.date) + '</time><div><p>' + esc(n.text) + (link ? ' ' + link : '') + '</p></div>' +
          (img ? '<figure><img src="' + esc(img) + '" alt="' + esc(n.imageAlt || '') + '" loading="lazy" width="635" height="475"></figure>' : '') + '</li>';
      }).join('');
    }
    draw(false);
    var btn = $('#newsMore');
    if (list.length > limit) {
      btn.hidden = false;
      btn.textContent = 'Show all ' + list.length + ' updates';
      btn.onclick = function () { draw(true); btn.hidden = true; };
    }
  }

  function renderWriting(list) {
    $('#writingList').innerHTML = list.map(function (w) {
      var u = safeUrl(w.url);
      var t = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(w.title) + '</a>' : esc(w.title);
      return '<li><h3>' + t + '</h3><p class="meta">' + esc([w.date, w.source].filter(Boolean).join(' · ')) + '</p>' + (w.text ? '<p>' + esc(w.text) + '</p>' : '') + '</li>';
    }).join('');
  }

  function renderSkills(list) {
    $('#skillsList').innerHTML = list.map(function (g) {
      return '<div><dt>' + esc(g.group) + '</dt><dd>' + arr(g.items).map(esc).join(', ') + '</dd></div>';
    }).join('');
  }

  /* ---------- behaviour ---------- */
  function initNav() {
    var bar = $('.bar');
    var onScroll = function () { bar.classList.toggle('is-scrolled', window.scrollY > 4); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    var btn = $('#menuBtn'), nav = $('#nav');
    function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; }
    btn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu';
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); } });

    if ('IntersectionObserver' in window) {
      var map = {};
      $$('#nav a[href^="#"]').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (x.isIntersecting && map[x.target.id]) {
            $$('#nav a').forEach(function (a) { a.classList.remove('is-active'); });
            map[x.target.id].classList.add('is-active');
          }
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      $$('main section[id]').forEach(function (s) { io.observe(s); });
    }
  }

  function render(d) {
    var p = d.profile || {}, s = d.settings || {};
    if (s.siteTitle) document.title = s.siteTitle;
    renderIntro(p, s);
    renderFinding(d.finding);
    renderInterests(arr(d.interests));
    renderPublications(arr(d.publications));
    renderEntries(d);
    renderNews(arr(d.news), s.newsLimit);
    renderWriting(arr(d.writing));
    renderSkills(arr(d.skills));
    $$('[data-section]').forEach(function (sec) { if (!arr(d[sec.getAttribute('data-section')]).length) sec.hidden = true; });
    $$('#nav a[href^="#"]').forEach(function (a) { var t = $(a.getAttribute('href')); if (t && t.hidden) a.hidden = true; });
    $('#year').textContent = new Date().getFullYear();
    initNav();
  }

  fetch('data/content.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(render)
    .catch(function (err) {
      console.error(err);
      var m = document.createElement('div');
      m.className = 'load-error wrap';
      m.innerHTML = '<strong>Content could not be loaded.</strong> If you opened this file directly from your computer, run a local server (see README) or view it on GitHub Pages.';
      $('#main').prepend(m);
    });
})();
