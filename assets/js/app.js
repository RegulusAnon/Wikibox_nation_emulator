/* Wikibox Nation Emulator — application controller (state, storage, preview, exports).
 * 100% static: no server, no build step. Powered by Patheon Team */
(function () {
  'use strict';
  var I = window.I18N, R = window.WNE_RENDER, W = window.WNE_WIKITEXT, D = window.WNE_DATA, E = window.WNE_EDITOR;
  var KEY = 'wne.state.v1';
  var root = document.documentElement;
  var BASE = root.getAttribute('data-base') || './';

  // Language: folder page sets data-lang; ?lang= overrides.
  var qs = new URLSearchParams(location.search);
  var lang = qs.get('lang') || root.getAttribute('data-lang') || 'en';
  I.setLang(lang);
  root.lang = I.getLang();

  var App = {
    state: null,
    view: 'article',
    mode: 'page',     // page | infobox
    narrow: false,
    changed: function (opts) {
      opts = opts || {};
      if (opts.silent) return;
      scheduleSave();
      if (opts.from !== 'preview') schedulePreview();
    }
  };
  window.WNE_APP = App;

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return D.normalize(JSON.parse(raw));
    } catch (e) { /* fall through */ }
    return D.sample(I.getLang());
  }
  var saveTimer, warned = false;
  function scheduleSave() {
    clearTimeout(saveTimer);
    status('…');
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(App.state)); status('✓ ' + I.t('saved')); }
      catch (e) { status('⚠'); if (!warned) { warned = true; alert(I.t('storageFull')); } }
    }, 500);
  }
  function status(s) { var el = document.getElementById('savestate'); if (el) el.textContent = s; }

  /* ---------- preview ---------- */
  var pvTimer;
  function schedulePreview() { clearTimeout(pvTimer); pvTimer = setTimeout(renderPreview, 120); }
  function renderPreview() {
    var pv = document.getElementById('pv');
    var st = pv.scrollTop;
    if (App.mode === 'infobox') {
      pv.innerHTML = '<div class="wne-wiki ib-only">' + R.infobox(App.state, { refs: {} }, { id: 'ib-main' }) + '</div>';
    } else {
      pv.innerHTML = R.page(App.state, App.view, { narrow: App.narrow, ibId: 'ib-main' });
    }
    pv.scrollTop = st;
    document.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-mode') === App.mode); });
    var nb = document.getElementById('btn-narrow'); if (nb) nb.classList.toggle('sel', App.narrow);
    pv.classList.toggle('narrow-frame', App.narrow);
  }

  function setView(v) {
    if (v === 'read') v = 'article';
    App.view = v; App.mode = 'page';
    renderPreview();
    document.getElementById('pv').scrollTop = 0;
  }

  function bindPreview() {
    var pv = document.getElementById('pv');
    pv.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-view]');
      if (tab) { e.preventDefault(); setView(tab.getAttribute('data-view')); return; }
      var go = e.target.closest('[data-goto]');
      if (go) { e.preventDefault(); setView(go.getAttribute('data-goto')); return; }
      var a = e.target.closest('a');
      if (!a) return;
      if (e.target.closest('[contenteditable="true"]')) { e.preventDefault(); return; }
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) === '#') {
        e.preventDefault();
        var tg = pv.querySelector('[id="' + href.slice(1).replace(/"/g, '') + '"]');
        if (tg) tg.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (!/^https?:/i.test(href)) e.preventDefault();
    });
    // Inline editing (Edit tab)
    pv.addEventListener('input', function (e) {
      var el = e.target.closest('[data-edit]');
      if (!el) return;
      var clone = el.cloneNode(true);
      clone.querySelectorAll('sup.fn[data-n]').forEach(function (s) { s.replaceWith(document.createTextNode('[^' + s.getAttribute('data-n') + ']')); });
      var path = el.getAttribute('data-edit');
      E.set(path, clone.innerHTML, { from: 'preview' });
      E.syncRich(path);
    });
  }

  /* ---------- helpers ---------- */
  function slug() {
    return (R.commonName(App.state) || 'polity').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'polity';
  }
  function download(name, content, type) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---------- modal (wikitext) ---------- */
  var modalKind = 'infobox';
  function wikitextFor(kind) {
    if (kind === 'page') return W.page(App.state);
    if (kind === 'demo') return W.demoPage(App.state);
    if (kind === 'econ') return W.econPage(App.state);
    return W.infobox(App.state);
  }
  function openModal(kind) {
    modalKind = kind;
    var m = document.getElementById('modal');
    document.getElementById('m-kind').value = kind;
    document.getElementById('m-text').value = wikitextFor(kind);
    m.classList.add('open');
  }
  function closeModal() { document.getElementById('modal').classList.remove('open'); }

  /* ---------- exports ---------- */
  function exportPng() {
    if (typeof window.html2canvas !== 'function') { alert(I.t('pngError')); return; }
    var host = document.createElement('div');
    host.className = 'wne-wiki png-host';
    host.style.cssText = 'position:fixed;left:-10000px;top:0;padding:0;background:transparent;width:auto';
    host.innerHTML = R.infobox(App.state, { refs: {} }, {});
    var tb = host.querySelector('.infobox');
    tb.style.float = 'none'; tb.style.margin = '0';
    document.body.appendChild(host);
    var imgs = Array.prototype.slice.call(host.querySelectorAll('img'));
    Promise.all(imgs.map(function (im) { return im.complete ? Promise.resolve() : new Promise(function (r) { im.onload = im.onerror = r; }); }))
      .then(function () {
        // Rasterize images at their laid-out size: html2canvas mis-scales SVGs without intrinsic size.
        return Promise.all(imgs.map(function (im) {
          var rc = im.getBoundingClientRect(), w = Math.round(rc.width), hgt = Math.round(rc.height);
          if (!w || !hgt) return Promise.resolve();
          im.style.width = w + 'px'; im.style.height = hgt + 'px'; im.style.maxWidth = 'none'; im.style.maxHeight = 'none';
          try {
            var c = document.createElement('canvas'); c.width = w * 3; c.height = hgt * 3;
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            var data = c.toDataURL('image/png');
            return new Promise(function (r) { im.onload = im.onerror = r; im.removeAttribute('crossorigin'); im.src = data; });
          } catch (e) { return Promise.resolve(); } // cross-origin image: keep as is
        }));
      })
      .then(function () { return window.html2canvas(tb, { backgroundColor: null, scale: 2, useCORS: true, logging: false }); })
      .then(function (canvas) {
        canvas.toBlob(function (b) { if (b) download(slug() + '_infobox.png', b); else alert(I.t('pngError')); host.remove(); }, 'image/png');
      })
      .catch(function (err) { console.error(err); alert(I.t('pngError')); host.remove(); });
  }

  function exportHtml() {
    var s = App.state, views = ['article', 'demo', 'econ', 'talk', 'source'];
    var body = views.map(function (v) {
      return '<div class="wne-view" data-v="' + v + '"' + (v === 'article' ? '' : ' hidden') + '>' + R.page(s, v, {}) + '</div>';
    }).join('\n');
    var script = "document.addEventListener('click',function(e){var t=e.target.closest('[data-view],[data-goto]');if(t){e.preventDefault();var v=t.getAttribute('data-view')||t.getAttribute('data-goto');if(v==='read'||v==='edit')v='article';document.querySelectorAll('.wne-view').forEach(function(x){x.hidden=x.getAttribute('data-v')!==v});window.scrollTo(0,0);return;}var a=e.target.closest('a.wl');if(a&&!a.getAttribute('href'))e.preventDefault();});";
    var html = '<!DOCTYPE html>\n<html lang="' + R.esc(R.pageLang(s)) + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="generator" content="Wikibox Nation Emulator — Powered by Patheon Team">\n<title>' + R.esc(R.commonName(s)) + ' — ' + R.esc(s.page.site || 'Wikibox Nation') + '</title>\n<style>\nbody{margin:0;background:#fff}\n' + window.WNE_WIKI_CSS + '\n</style>\n</head>\n<body>\n' + body + '\n<script>' + script + '<\/script>\n</body>\n</html>\n';
    download(slug() + '.html', html, 'text/html;charset=utf-8');
  }

  function exportJson() {
    download(slug() + '.wne.json', JSON.stringify(App.state, null, 2), 'application/json');
  }
  function importJson(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        App.state = D.normalize(JSON.parse(r.result));
        scheduleSave(); E.render(); renderPreview();
      } catch (e) { alert(I.t('importError')); }
    };
    r.readAsText(file);
  }

  /* ---------- static UI text ---------- */
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = I.t(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) { el.title = I.t(el.getAttribute('data-i18n-title')); });
    var sel = document.getElementById('lang');
    I.LANGS.forEach(function (l) {
      var o = document.createElement('option'); o.value = l; o.textContent = I.LANG_NAMES[l]; if (l === I.getLang()) o.selected = true; sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      var l = sel.value;
      location.href = BASE + (l === 'en' ? '' : l + '/') + 'index.html';
    });
  }

  function bindUi() {
    var $ = function (id) { return document.getElementById(id); };
    $('btn-new').onclick = function () { if (confirm(I.t('confirmNew'))) { App.state = D.blank(); scheduleSave(); E.render(); renderPreview(); } };
    $('btn-sample').onclick = function () { if (confirm(I.t('confirmSample'))) { App.state = D.sample(I.getLang()); scheduleSave(); E.render(); renderPreview(); } };
    $('btn-import').onclick = function () { $('file-json').click(); };
    $('file-json').onchange = function (e) { if (e.target.files[0]) importJson(e.target.files[0]); e.target.value = ''; };
    $('btn-json').onclick = exportJson;
    $('btn-png').onclick = exportPng;
    $('btn-wt').onclick = function () { openModal('infobox'); };
    $('btn-wtp').onclick = function () { openModal('page'); };
    $('btn-html').onclick = exportHtml;
    $('m-close').onclick = closeModal;
    $('modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
    $('m-kind').onchange = function (e) { modalKind = e.target.value; $('m-text').value = wikitextFor(modalKind); };
    $('m-copy').onclick = function () {
      var ta = $('m-text'), btn = $('m-copy');
      var done = function () { btn.textContent = I.t('copied'); setTimeout(function () { btn.textContent = I.t('copy'); }, 1400); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand('copy'); done(); });
      else { ta.select(); document.execCommand('copy'); done(); }
    };
    $('m-dl').onclick = function () { download(slug() + (modalKind === 'infobox' ? '_infobox' : modalKind === 'page' ? '' : '_' + modalKind) + '.wikitext.txt', $('m-text').value); };
    document.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { App.mode = b.getAttribute('data-mode'); renderPreview(); }; });
    $('btn-narrow').onclick = function () { App.narrow = !App.narrow; renderPreview(); };
    // Mobile: switch between editor and preview
    document.querySelectorAll('[data-pane]').forEach(function (b) {
      b.onclick = function () {
        document.body.setAttribute('data-pane', b.getAttribute('data-pane'));
        document.querySelectorAll('[data-pane]').forEach(function (x) { x.classList.toggle('sel', x === b); });
      };
    });
    // Export dropdown
    var menu = $('export-menu');
    $('btn-export').onclick = function (e) { e.stopPropagation(); menu.classList.toggle('open'); };
    document.addEventListener('click', function () { menu.classList.remove('open'); });
    // Resizable split
    var split = $('split'), layout = document.querySelector('.layout');
    split.addEventListener('mousedown', function (e) {
      e.preventDefault();
      function mv(ev) { var w = Math.min(Math.max(ev.clientX, 320), window.innerWidth - 360); layout.style.gridTemplateColumns = w + 'px 6px 1fr'; }
      function up() { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); }
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    App.state = load();
    applyI18n();
    bindUi();
    bindPreview();
    E.init(App);
    renderPreview();
    status('✓ ' + I.t('saved'));
  });
})();
