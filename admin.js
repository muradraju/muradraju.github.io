/* Site editor: edits data/content.json and commits it to GitHub via the Contents API. */
(function () {
  'use strict';

  var DATA_PATH = 'content.json';
  var DRAFT_KEY = 'mhr-draft';
  var GH_KEY = 'mhr-gh';
  var TOKEN_KEY = 'mhr-gh-token';

  var PUB_TYPES = [
    ['article', 'Journal article (peer reviewed)'],
    ['chapter', 'Book chapter'],
    ['review', 'Manuscript under review'],
    ['conference', 'Conference presentation'],
    ['preprint', 'Preprint'],
    ['thesis', 'Thesis'],
    ['other', 'Other']
  ];

  var ICONS = [['particle','Microplastic particles'],['element','Element tile'],['curve','Distribution curve'],['network','Network / ML'],['coast','Coast and water'],['pin','Map pin'],['flask','Lab flask'],['grid','Data grid'],['shield','Shield / risk']];
  var STATUSES = [['Published','Published'],['Under review','Under review'],['Ongoing','Ongoing'],['Completed','Completed'],['Conference','Conference']];
  var TABS = [
    { id: 'profile', label: 'Profile', kind: 'object', path: 'profile',
      lede: 'Your intro, keywords, about text and contact details.',
      fields: [
        { k: 'name', label: 'Full name' },
        { k: 'role', label: 'Role (above your name)' },
        { k: 'tagline', label: 'Intro text under your name', type: 'textarea', full: true },
        { k: 'keywords', label: 'Keywords (scrolling strip under the intro)', type: 'lines', hint: 'One per line' },
        { k: 'affiliations', label: 'Affiliations strip', type: 'lines', hint: 'One per line' },
        { k: 'status', label: 'Status line', full: true, hint: 'Leave empty to hide' },
        { k: 'about', label: 'About paragraphs', type: 'paras', full: true, hint: 'Leave a blank line between paragraphs. The first is shown larger.' },
        { k: 'email', label: 'Email' },
        { k: 'phone', label: 'Phone', hint: 'Shown only if enabled in Settings' },
        { k: 'orcid', label: 'ORCID iD' },
        { k: 'affiliation', label: 'Address (contact section)', type: 'textarea', full: true },
        { k: 'photo', label: 'Portrait photo', type: 'file', accept: 'image/*', hint: 'A 4:5 portrait works best. Empty hides it.' },
        { k: 'photoAlt', label: 'Photo description (for screen readers)' },
        { k: 'cv', label: 'CV file', type: 'file', accept: 'application/pdf' }
      ] },
    { id: 'current', label: 'Current positions', kind: 'list', path: 'profile.current', titleKey: 'value', metaKey: 'label',
      lede: 'The Currently box in the About section. A row labelled Based in also sets the place next to your role.',
      blank: { label: '', value: '' },
      fields: [ { k: 'label', label: 'Label', hint: 'For example: Lab' }, { k: 'value', label: 'Text' } ] },
    { id: 'links', label: 'Profile links', kind: 'list', path: 'profile.links', titleKey: 'label',
      lede: 'Shown with icons in the intro and contact sections. Google Scholar, ORCID, ResearchGate, LinkedIn, Facebook and GitHub links get their own icon automatically.',
      blank: { label: 'New link', url: 'https://' },
      fields: [ { k: 'label', label: 'Label' }, { k: 'url', label: 'URL', type: 'url' } ] },
    { id: 'finding', label: 'Key finding', kind: 'object', path: 'finding',
      lede: 'The highlighted result with the switchable ring chart. Leave the title empty to hide the whole block.',
      fields: [
        { k: 'eyebrow', label: 'Label', hint: 'For example: From my BSc thesis' },
        { k: 'title', label: 'Title', type: 'textarea', full: true },
        { k: 'text', label: 'Explanation', type: 'textarea', full: true },
        { k: 'note', label: 'Small note under the chart', type: 'textarea', full: true }
      ] },
    { id: 'views', label: 'Key finding: bars', kind: 'list', path: 'finding.views', titleKey: 'label', metaKey: 'share',
      lede: 'Each item is one tab of the chart. Share is a percentage from 0 to 100.',
      blank: { label: 'By surface area', source: '', share: 0 },
      fields: [ { k: 'label', label: 'Tab label' }, { k: 'source', label: 'Leading source' }, { k: 'share', label: 'Share (%)', type: 'number' } ] },
    { id: 'facts', label: 'Key finding: figures', kind: 'list', path: 'finding.facts', titleKey: 'label', metaKey: 'value',
      blank: { value: '', label: '' },
      fields: [ { k: 'value', label: 'Number' }, { k: 'label', label: 'Label' } ] },
    { id: 'projects', label: 'Projects', kind: 'list', path: 'projects', titleKey: 'title', metaKey: 'status', addTop: true,
      lede: 'Project cards with a coloured status. Visitors can filter by status.',
      blank: { title: '', status: 'Ongoing', theme: '', place: '', year: String(new Date().getFullYear()), text: '', link: '', linkLabel: '' },
      fields: [
        { k: 'title', label: 'Title', full: true },
        { k: 'status', label: 'Status', type: 'select', options: STATUSES },
        { k: 'year', label: 'Year or period' },
        { k: 'place', label: 'Place' },
        { k: 'theme', label: 'Theme' },
        { k: 'text', label: 'Short description', type: 'textarea', full: true },
        { k: 'link', label: 'Link (optional)', type: 'url' },
        { k: 'linkLabel', label: 'Link text', hint: 'For example: Marine Pollution Bulletin' }
      ] },
    { id: 'outreach', label: 'Outreach', kind: 'list', path: 'outreach', titleKey: 'title', metaKey: 'date', addTop: true,
      lede: 'Events, talks and community work. The first item with a photo is shown large.',
      blank: { date: '', title: '', org: '', text: '', image: '', imageAlt: '' },
      fields: [
        { k: 'title', label: 'Title', full: true }, { k: 'date', label: 'Date' }, { k: 'org', label: 'Organiser or host' },
        { k: 'text', label: 'Description', type: 'textarea', full: true },
        { k: 'image', label: 'Photo (optional)', type: 'file', accept: 'image/*' }, { k: 'imageAlt', label: 'Photo description' }
      ] },
    { id: 'workflow', label: 'Field to policy steps', kind: 'list', path: 'workflow', titleKey: 'title',
      lede: 'The five-step diagram in the Research section.',
      blank: { icon: 'grid', title: '', text: '' },
      fields: [ { k: 'title', label: 'Step name' }, { k: 'icon', label: 'Icon', type: 'select', options: ICONS }, { k: 'text', label: 'Description', type: 'textarea', full: true } ] },
    { id: 'news', label: 'News', kind: 'list', path: 'news', titleKey: 'text', metaKey: 'date', addTop: true,
      lede: 'Newest first. The first few are shown, the rest behind a button (see Settings).',
      blank: { date: '', text: '', url: '', image: '', imageAlt: '' },
      fields: [
        { k: 'date', label: 'Date', hint: 'For example: Jan 2027' },
        { k: 'url', label: 'Link (optional)', type: 'url' },
        { k: 'text', label: 'Text', type: 'textarea', full: true }
      ] },
    { id: 'publications', label: 'Publications', kind: 'list', path: 'publications', titleKey: 'title', metaKey: 'type', addTop: true,
      lede: 'Grouped on the site as Published, Under review and Conference. Your name (Raju, M. H.) is bolded automatically. When a manuscript is accepted, change its type and add the DOI.',
      blank: { type: 'article', year: String(new Date().getFullYear()), authors: '', title: '', venue: '', details: '', doi: '', url: '', tags: [], summary: '' },
      fields: [
        { k: 'type', label: 'Type', type: 'select', options: PUB_TYPES },
        { k: 'year', label: 'Year' },
        { k: 'title', label: 'Title', type: 'textarea', full: true },
        { k: 'authors', label: 'Authors', type: 'textarea', full: true, hint: 'Format: Raju, M. H., and Ibnat, A.' },
        { k: 'venue', label: 'Journal, book or conference', full: true },
        { k: 'details', label: 'Volume, article number, pages or manuscript ID' },
        { k: 'doi', label: 'DOI', hint: 'For example: 10.1016/j.marpolbul.2026.120348' },
        { k: 'url', label: 'Other link (used if no DOI)', type: 'url' },
        { k: 'tags', label: 'Tags', type: 'lines', hint: 'One per line, for example: Open access' },
        { k: 'summary', label: 'One-line summary (optional)', type: 'textarea', full: true }
      ] },
    { id: 'writing', label: 'Writing', kind: 'list', path: 'writing', titleKey: 'title', metaKey: 'date', addTop: true,
      lede: 'Opinion pieces, blog posts and articles.',
      blank: { date: '', title: '', text: '', url: '', source: 'LinkedIn' },
      fields: [
        { k: 'title', label: 'Title', full: true },
        { k: 'date', label: 'Date' },
        { k: 'source', label: 'Where it was published' },
        { k: 'url', label: 'Link', type: 'url', full: true },
        { k: 'text', label: 'Short summary', type: 'textarea', full: true }
      ] },
    { id: 'interests', label: 'Research themes', kind: 'list', path: 'interests', titleKey: 'title',
      blank: { icon: 'particle', title: '', text: '', methods: [] },
      fields: [ { k: 'title', label: 'Title' }, { k: 'icon', label: 'Icon', type: 'select', options: ICONS }, { k: 'text', label: 'Description', type: 'textarea', full: true }, { k: 'methods', label: 'Method tags', type: 'lines', full: true, hint: 'One per line' } ] },
    { id: 'experience', label: 'Experience', kind: 'list', path: 'experience', titleKey: 'role', metaKey: 'period', addTop: true,
      blank: { role: '', org: '', period: '', bullets: [] },
      fields: [
        { k: 'role', label: 'Role' }, { k: 'period', label: 'Period', hint: 'For example: Jul 2024 to Present' },
        { k: 'org', label: 'Organisation', full: true },
        { k: 'bullets', label: 'Bullet points', type: 'lines', full: true, hint: 'One per line' }
      ] },
    { id: 'education', label: 'Education', kind: 'list', path: 'education', titleKey: 'degree', metaKey: 'period', addTop: true,
      blank: { degree: '', institution: '', period: '', details: [] },
      fields: [
        { k: 'degree', label: 'Degree', full: true }, { k: 'institution', label: 'Institution' }, { k: 'period', label: 'Period' },
        { k: 'details', label: 'Details', type: 'lines', full: true, hint: 'One per line' }
      ] },
    { id: 'leadership', label: 'Service', kind: 'list', path: 'leadership', titleKey: 'role', metaKey: 'period', addTop: true,
      blank: { role: '', org: '', period: '', note: '', url: '' },
      fields: [
        { k: 'role', label: 'Role' }, { k: 'period', label: 'Period' }, { k: 'org', label: 'Organisation' },
        { k: 'url', label: 'Link (optional)', type: 'url' }, { k: 'note', label: 'Description (optional)', type: 'textarea', full: true }
      ] },
    { id: 'skills', label: 'Skills', kind: 'list', path: 'skills', titleKey: 'group',
      blank: { group: '', items: [] },
      fields: [ { k: 'group', label: 'Group name', full: true }, { k: 'items', label: 'Skills', type: 'lines', full: true, hint: 'One per line' } ] },
    { id: 'settings', label: 'Settings', kind: 'object', path: 'settings',
      fields: [
        { k: 'siteTitle', label: 'Browser tab title', full: true },
        { k: 'newsLimit', label: 'News items shown before "Show all"', type: 'number' },
        { k: 'showPhone', label: 'Show phone number on site', type: 'bool' }
      ] }
  ];

  /* ---------- state ---------- */
  var state = null, live = null, current = 'profile', open = {}, dirty = false, lastDeleted = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? undefined : a[k]; }, o); }
  function setPath(o, p, v) {
    var ks = p.split('.'), last = ks.pop();
    var tgt = ks.reduce(function (a, k) { if (a[k] == null) a[k] = {}; return a[k]; }, o);
    tgt[last] = v;
  }
  function tabById(id) { return TABS.filter(function (t) { return t.id === id; })[0]; }

  function toast(html, ms) {
    var t = $('#toast');
    t.innerHTML = html;
    t.classList.add('show');
    t.style.pointerEvents = 'auto';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); t.style.pointerEvents = 'none'; }, ms || 2400);
  }

  function setDirty(v) {
    dirty = v;
    var el = $('#saveState');
    el.textContent = v ? 'Unpublished changes (draft saved in this browser)' : 'All changes published';
    el.classList.toggle('dirty', v);
    if (v) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch (e) {} }
    else { try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }
    renderTabs();
  }

  /* ---------- rendering ---------- */
  function renderTabs() {
    $('#tabs').innerHTML = TABS.map(function (t) {
      var c = t.kind === 'list' ? (getPath(state, t.path) || []).length : '';
      return '<button type="button" data-tab="' + t.id + '"' + (t.id === current ? ' aria-current="true"' : '') + '>' + esc(t.label) + '<span class="count">' + c + '</span></button>';
    }).join('');
  }

  function fieldHtml(f, base, obj) {
    var path = base + '.' + f.k;
    var v = getPath(obj, f.k);
    var id = 'f_' + path.replace(/\./g, '_');
    var cls = f.full ? ' class="full"' : '';
    var hint = f.hint ? ' <span class="hint">' + esc(f.hint) + '</span>' : '';
    var attrs = ' id="' + id + '" data-path="' + esc(path) + '" data-type="' + (f.type || 'text') + '"';
    var input;
    switch (f.type) {
      case 'textarea':
        input = '<textarea' + attrs + '>' + esc(v) + '</textarea>'; break;
      case 'lines':
        input = '<textarea' + attrs + ' class="tall">' + esc((v || []).join('\n')) + '</textarea>'; break;
      case 'paras':
        input = '<textarea' + attrs + ' class="tall">' + esc((v || []).join('\n\n')) + '</textarea>'; break;
      case 'select':
        input = '<select' + attrs + '>' + f.options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; break;
      case 'bool':
        return '<label class="check full"><input type="checkbox"' + attrs + (v ? ' checked' : '') + '> ' + esc(f.label) + '</label>';
      case 'file':
        input = '<span class="inline"><input' + attrs + ' value="' + esc(v) + '" autocomplete="off"><button class="btn btn--ghost btn--sm" type="button" data-act="upload" data-target="' + id + '" data-accept="' + esc(f.accept || '*/*') + '">Upload</button></span>'; break;
      case 'number':
        input = '<input type="number" step="any"' + attrs + ' value="' + esc(v) + '">'; break;
      case 'url':
        input = '<input type="url"' + attrs + ' value="' + esc(v) + '" autocomplete="off" spellcheck="false">'; break;
      default:
        input = '<input' + attrs + ' value="' + esc(v) + '" autocomplete="off">';
    }
    return '<label' + cls + ' for="' + id + '">' + esc(f.label) + hint + input + '</label>';
  }

  function summaryText(t, item) {
    var s = String(item[t.titleKey] || '').trim();
    return s ? (s.length > 90 ? s.slice(0, 90) + '...' : s) : 'Untitled';
  }
  function metaText(t, item) {
    if (!t.metaKey) return '';
    var m = item[t.metaKey] || '';
    if (t.id === 'publications') { var f = PUB_TYPES.filter(function (x) { return x[0] === m; })[0]; m = (item.year ? item.year + ' · ' : '') + (f ? f[1].split(' (')[0] : m); }
    if (t.id === 'views' && m !== '') m = m + '%';
    return m;
  }

  function renderPanel() {
    var t = tabById(current);
    var html = '<h1>' + esc(t.label) + '</h1>' + (t.lede ? '<p class="lede">' + esc(t.lede) + '</p>' : '');
    var draftBanner = $('#draftBanner');
    if (t.kind === 'object') {
      var obj = getPath(state, t.path) || {};
      html += '<div class="card"><div class="card__body"><div class="fields">' + t.fields.map(function (f) { return fieldHtml(f, t.path, obj); }).join('') + '</div></div></div>';
    } else {
      var list = getPath(state, t.path) || [];
      html += '<div class="bar"><span class="sub">' + list.length + ' item' + (list.length === 1 ? '' : 's') + '. The order here is the order on the site.</span>' +
        '<button class="btn" type="button" data-act="add">+ Add ' + esc(t.label.toLowerCase().replace(/s$/, '')) + '</button></div>';
      if (!list.length) html += '<div class="empty">Nothing here yet. Add the first item.</div>';
      var openSet = open[t.id] || (open[t.id] = {});
      html += list.map(function (item, i) {
        return '<details class="card" data-i="' + i + '"' + (openSet[i] ? ' open' : '') + '>' +
          '<summary><span class="idx">' + String(i + 1).padStart(2, '0') + '</span><span class="title">' + esc(summaryText(t, item)) + '</span><span class="meta">' + esc(metaText(t, item)) + '</span><span class="chev" aria-hidden="true">&#9656;</span></summary>' +
          '<div class="card__body"><div class="fields">' + t.fields.map(function (f) { return fieldHtml(f, t.path + '.' + i, item); }).join('') + '</div>' +
          '<div class="card__tools">' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="up" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + '>Move up</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="down" data-i="' + i + '"' + (i === list.length - 1 ? ' disabled' : '') + '>Move down</button>' +
            '<button class="btn btn--ghost btn--sm" type="button" data-act="dup" data-i="' + i + '">Duplicate</button>' +
            '<button class="btn btn--danger btn--sm" type="button" data-act="del" data-i="' + i + '">Delete</button>' +
          '</div></div></details>';
      }).join('');
    }
    var panel = $('#panel');
    panel.innerHTML = html;
    if (draftBanner) panel.prepend(draftBanner);
  }

  function parseValue(el) {
    var type = el.getAttribute('data-type');
    if (type === 'bool') return el.checked;
    if (type === 'number') return el.value === '' ? '' : Number(el.value);
    if (type === 'lines') return el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    if (type === 'paras') return el.value.split(/\n\s*\n/).map(function (s) { return s.replace(/\s*\n\s*/g, ' ').trim(); }).filter(Boolean);
    return el.value;
  }

  /* ---------- events ---------- */
  function onInput(e) {
    var el = e.target;
    var path = el.getAttribute('data-path');
    if (!path) return;
    setPath(state, path, parseValue(el));
    setDirty(true);
    // live-update list summary
    var card = el.closest('details.card');
    if (card) {
      var t = tabById(current);
      var item = (getPath(state, t.path) || [])[+card.getAttribute('data-i')];
      $('.title', card).textContent = summaryText(t, item);
      $('.meta', card).textContent = metaText(t, item);
    }
  }

  function onClick(e) {
    var tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) { current = tabBtn.getAttribute('data-tab'); renderTabs(); renderPanel(); $('#panel').focus(); window.scrollTo(0, 0); return; }

    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    var t = tabById(current);
    var list = t.kind === 'list' ? (getPath(state, t.path) || (setPath(state, t.path, []), getPath(state, t.path))) : null;
    var i = +btn.getAttribute('data-i');
    var openSet = open[t.id] || (open[t.id] = {});

    if (act === 'add') {
      var item = clone(t.blank);
      if (t.addTop) { list.unshift(item); shiftOpen(openSet, 0, 1); openSet[0] = true; }
      else { list.push(item); openSet[list.length - 1] = true; }
      setDirty(true); renderPanel();
      var target = $('details.card[data-i="' + (t.addTop ? 0 : list.length - 1) + '"] input, details.card[data-i="' + (t.addTop ? 0 : list.length - 1) + '"] textarea');
      if (target) { target.focus(); target.scrollIntoView({ block: 'center' }); }
    } else if (act === 'del') {
      lastDeleted = { tab: t.id, path: t.path, i: i, item: list[i] };
      list.splice(i, 1);
      open[t.id] = {};
      setDirty(true); renderPanel();
      toast('Item deleted. <button class="btn btn--sm" type="button" data-act="undo" style="margin-left:8px;min-height:28px">Undo</button>', 6000);
    } else if (act === 'up' || act === 'down') {
      var j = act === 'up' ? i - 1 : i + 1;
      if (j < 0 || j >= list.length) return;
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
      var oi = openSet[i]; openSet[i] = openSet[j]; openSet[j] = oi;
      setDirty(true); renderPanel();
      var moved = $('details.card[data-i="' + j + '"] [data-act="' + act + '"]');
      if (moved && !moved.disabled) moved.focus();
    } else if (act === 'dup') {
      list.splice(i + 1, 0, clone(list[i]));
      shiftOpen(openSet, i + 1, 1); openSet[i + 1] = true;
      setDirty(true); renderPanel();
    } else if (act === 'upload') {
      uploadAsset(btn);
    }
  }

  function onToastClick(e) {
    if (!e.target.closest('[data-act="undo"]') || !lastDeleted) return;
    var list = getPath(state, lastDeleted.path);
    list.splice(lastDeleted.i, 0, lastDeleted.item);
    current = lastDeleted.tab; lastDeleted = null;
    setDirty(true); renderPanel();
    toast('Restored');
  }

  function shiftOpen(set, from, by) {
    var keys = Object.keys(set).map(Number).sort(function (a, b) { return b - a; });
    keys.forEach(function (k) { if (k >= from) { set[k + by] = set[k]; delete set[k]; } });
  }

  function onToggle(e) {
    var d = e.target;
    if (!d.matches || !d.matches('details.card')) return;
    var set = open[current] || (open[current] = {});
    set[+d.getAttribute('data-i')] = d.open;
  }

  /* ---------- import / export ---------- */
  function download() {
    var blob = new Blob([JSON.stringify(state, null, 2) + '\n'], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'content.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('Downloaded. Replace data/content.json in your repository with this file.', 4000);
  }

  function importFile(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d.profile) throw new Error('Missing "profile"');
        state = d; open = {}; setDirty(true); renderPanel();
        toast('Imported ' + file.name);
      } catch (err) { toast('Could not read that file: ' + esc(err.message), 4000); }
    };
    r.readAsText(file);
  }

  /* ---------- GitHub ---------- */
  function ghConfig() {
    var c = {};
    try { c = JSON.parse(localStorage.getItem(GH_KEY) || '{}'); } catch (e) {}
    if (!c.owner && /\.github\.io$/i.test(location.hostname)) {
      c.owner = location.hostname.split('.')[0];
      var seg = location.pathname.split('/').filter(Boolean)[0];
      c.repo = seg && !/\.html$/.test(seg) ? seg : c.owner + '.github.io';
    }
    c.branch = c.branch || 'main';
    var tok = '';
    try { tok = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
    c.token = tok;
    c.remember = !!(function () { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } })();
    return c;
  }

  function saveGhConfig(c) {
    try {
      localStorage.setItem(GH_KEY, JSON.stringify({ owner: c.owner, repo: c.repo, branch: c.branch }));
      if (c.remember) { localStorage.setItem(TOKEN_KEY, c.token); sessionStorage.removeItem(TOKEN_KEY); }
      else { sessionStorage.setItem(TOKEN_KEY, c.token); localStorage.removeItem(TOKEN_KEY); }
    } catch (e) {}
  }

  function b64utf8(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  function gh(c, method, path, body) {
    var url = 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
    if (method === 'GET') url += '?ref=' + encodeURIComponent(c.branch);
    return fetch(url, {
      method: method,
      headers: { 'Authorization': 'Bearer ' + c.token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, ok: r.ok, json: j }; });
    });
  }

  function putFile(c, path, b64, message) {
    return gh(c, 'GET', path).then(function (res) {
      if (res.status === 401) throw new Error('Token rejected (401). Check the token and its expiry.');
      if (res.status === 404 && res.json && /Not Found/.test(res.json.message) && path === DATA_PATH) {
        // File missing is fine; repo missing will fail on PUT with a clearer message
      }
      var body = { message: message, content: b64, branch: c.branch };
      if (res.ok && res.json.sha) body.sha = res.json.sha;
      return gh(c, 'PUT', path, body);
    }).then(function (res) {
      if (!res.ok) {
        var m = (res.json && res.json.message) || ('HTTP ' + res.status);
        if (res.status === 404) m = 'Repository or branch not found, or the token has no access to it.';
        if (res.status === 403) m = 'Permission denied. The token needs Contents: Read and write for this repository.';
        if (res.status === 409) m = 'Conflict: the file changed on GitHub. Reload this page and try again.';
        throw new Error(m);
      }
      return res.json;
    });
  }

  function openPublish(afterSuccess) {
    var dlg = $('#ghDialog'), f = $('#ghForm'), c = ghConfig();
    f.owner.value = c.owner || ''; f.repo.value = c.repo || ''; f.branch.value = c.branch || 'main';
    f.token.value = c.token || ''; f.remember.checked = c.remember;
    f.message.value = 'Update site content';
    $('#ghMsg').textContent = ''; $('#ghMsg').className = 'msg';
    openPublish._after = afterSuccess || null;
    dlg.showModal();
  }

  function doPublish(e) {
    e.preventDefault();
    var f = $('#ghForm');
    var c = { owner: f.owner.value.trim(), repo: f.repo.value.trim(), branch: f.branch.value.trim() || 'main', token: f.token.value.trim(), remember: f.remember.checked };
    var msg = $('#ghMsg'), go = $('#ghGo');
    if (!c.owner || !c.repo || !c.token) { msg.textContent = 'Fill in owner, repository and token.'; msg.className = 'msg err'; return; }
    saveGhConfig(c);
    if (openPublish._after) { var fn = openPublish._after; openPublish._after = null; $('#ghDialog').close(); fn(c); return; }
    go.disabled = true; msg.textContent = 'Committing...'; msg.className = 'msg';
    putFile(c, DATA_PATH, b64utf8(JSON.stringify(state, null, 2) + '\n'), f.message.value || 'Update site content')
      .then(function (res) {
        live = clone(state); setDirty(false);
        msg.innerHTML = 'Published. The site updates in about a minute. ' + (res.commit && res.commit.html_url ? '<a href="' + esc(res.commit.html_url) + '" target="_blank" rel="noopener">View commit</a>' : '');
        msg.className = 'msg ok';
      })
      .catch(function (err) { msg.textContent = err.message; msg.className = 'msg err'; })
      .then(function () { go.disabled = false; });
  }

  function uploadAsset(btn) {
    var c = ghConfig();
    var proceed = function (cfg) {
      var inp = document.createElement('input');
      inp.type = 'file'; inp.accept = btn.getAttribute('data-accept') || '*/*';
      inp.onchange = function () {
        var file = inp.files[0]; if (!file) return;
        if (file.size > 20 * 1024 * 1024) { toast('File is larger than 20 MB. Please compress it first.', 4000); return; }
        var name = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
        var path = 'assets/' + name;
        var r = new FileReader();
        r.onload = function () {
          var b64 = String(r.result).split(',')[1];
          toast('Uploading ' + esc(name) + '...', 10000);
          putFile(cfg, path, b64, 'Upload ' + name).then(function () {
            var target = document.getElementById(btn.getAttribute('data-target'));
            target.value = path;
            target.dispatchEvent(new Event('input', { bubbles: true }));
            toast('Uploaded. Now click Publish to GitHub to save the change.', 4500);
          }).catch(function (err) { toast('Upload failed: ' + esc(err.message), 5000); });
        };
        r.readAsDataURL(file);
      };
      inp.click();
    };
    if (c.owner && c.repo && c.token) proceed(c); else openPublish(proceed);
  }

  /* ---------- boot ---------- */
  function showDraftBanner(draft) {
    var b = document.createElement('div');
    b.id = 'draftBanner'; b.className = 'card';
    b.innerHTML = '<div class="card__body" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding-top:14px"><span>You have unpublished changes saved in this browser.</span><span style="display:flex;gap:8px"><button class="btn btn--sm" type="button" id="draftRestore">Restore draft</button><button class="btn btn--ghost btn--sm" type="button" id="draftDiscard">Discard</button></span></div>';
    $('#panel').prepend(b);
    $('#draftRestore').onclick = function () { state = draft; b.remove(); open = {}; setDirty(true); renderPanel(); toast('Draft restored'); };
    $('#draftDiscard').onclick = function () { b.remove(); try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} };
  }

  function start(data) {
    var draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) {}
    live = data; state = clone(data);
    renderTabs(); renderPanel();
    dirty = false; $('#saveState').textContent = 'Loaded from site';
    if (draft && JSON.stringify(draft) !== JSON.stringify(live)) showDraftBanner(draft);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var panel = $('#panel');
    panel.addEventListener('input', onInput);
    panel.addEventListener('change', onInput);
    panel.addEventListener('toggle', onToggle, true);
    document.addEventListener('click', function (e) { if (e.target.closest('#tabs') || e.target.closest('#panel')) onClick(e); });
    $('#toast').addEventListener('click', onToastClick);
    $('#btnDownload').onclick = download;
    $('#btnImport').onclick = function () { $('#importFile').click(); };
    $('#importFile').onchange = function (e) { if (e.target.files[0]) importFile(e.target.files[0]); e.target.value = ''; };
    $('#btnPublish').onclick = function () { openPublish(); };
    $('#ghForm').addEventListener('submit', doPublish);
    $('#ghCancel').onclick = function () { openPublish._after = null; $('#ghDialog').close(); };
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

    fetch(DATA_PATH, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(start)
      .catch(function () {
        $('#saveState').textContent = 'Could not load content.json';
        $('#panel').innerHTML = '<div class="empty">Could not load <code>data/content.json</code>. Open this page through GitHub Pages or a local server, or use Import JSON.</div>';
        state = { settings: {}, profile: { links: [] } };
        renderTabs();
      });
  });
})();
