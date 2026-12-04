/* Wikibox Nation Emulator — rendering of the infobox and the emulated wiki page.
 * Powered by Patheon Team */
(function () {
  'use strict';
  var I = window.I18N;

  var PALETTE = ['#3366cc', '#dc3912', '#ff9900', '#109618', '#990099', '#0099c6', '#dd4477', '#66aa00', '#b82e2e', '#316395', '#994499', '#22aa99'];

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function has(v) { return v != null && String(v).trim() !== ''; }

  var BAD_TAGS = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, LINK: 1, META: 1, BASE: 1, FORM: 1, INPUT: 1, BUTTON: 1, TEXTAREA: 1, SELECT: 1, FRAME: 1, FRAMESET: 1 };
  function sanitize(html) {
    if (!has(html)) return '';
    var t = document.createElement('template');
    t.innerHTML = String(html);
    (function walk(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      kids.forEach(function (el) {
        if (el.nodeType === 8) { el.remove(); return; }
        if (el.nodeType !== 1) return;
        if (BAD_TAGS[el.tagName]) { el.remove(); return; }
        Array.prototype.slice.call(el.attributes).forEach(function (a) {
          var n = a.name.toLowerCase(), v = String(a.value).trim().toLowerCase().replace(/\s+/g, '');
          if (n.indexOf('on') === 0) el.removeAttribute(a.name);
          else if ((n === 'href' || n === 'src' || n === 'xlink:href' || n === 'action' || n === 'formaction') &&
            (v.indexOf('javascript:') === 0 || v.indexOf('vbscript:') === 0 || (v.indexOf('data:') === 0 && !(n === 'src' && v.indexOf('data:image/') === 0)))) el.removeAttribute(a.name);
          else if (n === 'style' && /expression|url\s*\(\s*['"]?\s*javascript/i.test(a.value)) el.removeAttribute(a.name);
        });
        if (el.tagName === 'A' && el.getAttribute('href') && /^https?:/i.test(el.getAttribute('href'))) {
          el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer');
        }
        walk(el.content || el);
      });
    })(t.content);
    return t.innerHTML;
  }

  function letter(n) {
    var s = '', x = n;
    while (x > 0) { var m = (x - 1) % 26; s = String.fromCharCode(97 + m) + s; x = Math.floor((x - 1) / 26); }
    return s;
  }
  function fnSup(n, ctx) {
    n = parseInt(n, 10);
    if (ctx && ctx.refs) ctx.refs[n] = true;
    return '<sup class="fn" data-n="' + n + '"><a href="#wne-note-' + n + '">[' + letter(n) + ']</a></sup>';
  }

  // Inline wiki-like markup used in all plain fields.
  function inl(src, ctx) {
    if (!has(src)) return '';
    var s = String(src).replace(/\r/g, '');
    s = s.replace(/\[\^(\d+)\]/g, function (_, n) { return fnSup(n, ctx); });
    s = s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, function (_, a, b) { return '<a class="wl" title="' + esc(a) + '">' + b + '</a>'; });
    s = s.replace(/\[\[([^\]]+)\]\]/g, function (_, a) { return '<a class="wl" title="' + esc(a) + '">' + a + '</a>'; });
    s = s.replace(/\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]/g, '<a href="$1">$2</a>');
    s = s.replace(/'''(.+?)'''/g, '<b>$1</b>').replace(/''(.+?)''/g, '<i>$1</i>');
    var lines = s.split('\n'), out = [], list = null;
    lines.forEach(function (ln) {
      var m = /^\s*[*•]\s+(.*)$/.exec(ln);
      if (m) { if (!list) list = []; list.push('<li>' + m[1] + '</li>'); }
      else {
        if (list) { out.push({ l: '<ul class="plain">' + list.join('') + '</ul>' }); list = null; }
        out.push({ t: ln });
      }
    });
    if (list) out.push({ l: '<ul class="plain">' + list.join('') + '</ul>' });
    var html = '', prevText = false;
    out.forEach(function (o) {
      if (o.l) { html += o.l; prevText = false; }
      else { if (prevText) html += '<br>'; html += o.t; prevText = true; }
    });
    return sanitize(html);
  }
  // Rich (HTML) content: sanitize + footnote markers.
  function rich(html, ctx) {
    return sanitize(html).replace(/\[\^(\d+)\]/g, function (_, n) { return fnSup(n, ctx); });
  }
  // Strip markup to plain text (for titles).
  function plain(src) {
    if (!has(src)) return '';
    var s = String(src).replace(/\[\^\d+\]/g, '')
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/'''|''/g, '');
    var d = document.createElement('div'); d.innerHTML = s; return (d.textContent || '').trim();
  }

  function num(v) {
    if (!has(v)) return NaN;
    var s = String(v).trim();
    if (!/^-?[\d\s.,]+$/.test(s)) return NaN;
    s = s.replace(/\s/g, '');
    // accept "1234.5", "1,234.5" or "1.234,5"
    if (/,\d{1,2}$/.test(s) && s.indexOf('.') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    var n = parseFloat(s);
    return isNaN(n) ? NaN : n;
  }
  function fmt(v, lang, digits) {
    var n = typeof v === 'number' ? v : num(v);
    if (isNaN(n)) return has(v) ? String(v) : '';
    try { return new Intl.NumberFormat(I.LOCALES[lang] || 'en-US', { maximumFractionDigits: digits == null ? 2 : digits }).format(n); }
    catch (e) { return String(n); }
  }

  function pageLang(s) { return (s.page && s.page.lang) || I.getLang(); }
  function L(key, lang, vars) { return I.tl(key, lang, vars); }
  function commonName(s) { return plain(s.ib.commonName) || plain(s.ib.officialName) || '—'; }

  function statusText(ib, lang) {
    var map = { partial: 'stPartial', unrecognized: 'stUnrecognized', proto: 'stProto', territory: 'stTerritory', autonomous: 'stAutonomous', constituent: 'stConstituent', historical: 'stHistorical', micronation: 'stMicronation' };
    if (ib.status === 'custom') return ib.statusCustom || '';
    if (ib.status === 'sovereign' || !map[ib.status]) return has(ib.statusCustom) ? ib.statusCustom : '';
    return L(map[ib.status], lang) + (has(ib.statusCustom) ? '<br><small>' + ib.statusCustom + '</small>' : '');
  }

  /* ---------------- infobox ---------------- */
  function infobox(s, ctx, opts) {
    opts = opts || {};
    var ib = s.ib, lang = pageLang(s), r = [];
    var c = ctx || { refs: {} };
    function X(v) { return inl(v, c); }
    function row(label, value, cls) { if (!has(value)) return; r.push('<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row" class="ib-label">' + label + '</th><td>' + value + '</td></tr>'); }
    function full(html, tdcls, trcls, style) { if (!has(html)) return; r.push('<tr' + (trcls ? ' class="' + trcls + '"' : '') + '><td colspan="2" class="' + (tdcls || '') + '"' + (style ? ' style="' + style + '"' : '') + '>' + html + '</td></tr>'); }
    function headerRow(label, value) { r.push('<tr class="ib-top"><th scope="row" class="ib-label">' + label + '</th><td>' + (value || '') + '</td></tr>'); }
    function rank(v) { return has(v) ? ' <span class="ib-rank">(' + X(v) + ')</span>' : ''; }
    function yr(label, y) { return label + (has(y) ? ' <span style="font-weight:normal">(' + esc(y) + ')</span>' : ''); }

    // Title
    var title = X(ib.officialName) || X(ib.commonName) || '&nbsp;';
    var native = has(ib.nativeName) ? '<span class="ib-native">' + X(ib.nativeName) + '</span>' : '';
    var hc = has(ib.headerColor) ? ' style="background:' + esc(ib.headerColor) + '"' : '';
    r.push('<tr><th colspan="2" class="ib-above"' + hc + '>' + title + native + '</th></tr>');

    var st = statusText(ib, lang);
    if (has(st)) full('<b>' + L('wStatus', lang) + ':</b> ' + X(st), 'ib-status');

    // Flag & coat of arms
    if (has(ib.flag) || has(ib.coa)) {
      var im = '';
      if (has(ib.flag)) im += '<span class="ib-sym ib-flag"><img src="' + esc(ib.flag) + '" alt="" crossorigin="anonymous"><span class="ib-cap"><a class="wl">' + (X(ib.flagCaption) || L('wFlag', lang)) + '</a></span></span>';
      if (has(ib.coa)) im += '<span class="ib-sym ib-coa"><img src="' + esc(ib.coa) + '" alt="" crossorigin="anonymous"><span class="ib-cap"><a class="wl">' + (X(ib.coaCaption) || L('wCoa', lang)) + '</a></span></span>';
      full(im, 'ib-images');
    }
    var ma = '';
    if (has(ib.motto)) ma += '<b>' + L('wMotto', lang) + ':</b> <i>' + X(ib.motto) + '</i>' + (has(ib.mottoTr) ? '<br>' + X(ib.mottoTr) : '');
    if (has(ib.anthem)) ma += (ma ? '<br>' : '') + '<b>' + L('wAnthem', lang) + ':</b> <i>' + X(ib.anthem) + '</i>' + (has(ib.anthemNote) ? '<br>' + X(ib.anthemNote) : '');
    if (ma) full(ma, 'ib-anthem', 'ib-top');
    if (has(ib.map)) full('<img src="' + esc(ib.map) + '" alt="" crossorigin="anonymous">' + (has(ib.mapCaption) ? '<span class="ib-mapcap">' + X(ib.mapCaption) + '</span>' : ''), 'ib-map', 'ib-top');

    row(L('wFormer', lang), X(ib.formerNames), 'ib-top');

    // Capital
    var same = !has(ib.largestCity) || plain(ib.largestCity) === plain(ib.capital);
    if (has(ib.capital)) row(same ? L('wCapLargest', lang) : L('wCapital', lang), X(ib.capital) + (has(ib.coords) ? '<span class="ib-coord">' + X(ib.coords) + '</span>' : ''), 'ib-top');
    if (!same) row(L('wLargest', lang), X(ib.largestCity));
    row(L('wOffLang', lang), X(ib.offLang), 'ib-top');
    row(L('wRecLang', lang), X(ib.recLang), 'ib-top');
    (s.demo.groups || []).forEach(function (g) {
      if (!has(g.ibLabel) || !g.items || !g.items.length) return;
      var lis = g.items.filter(function (it) { return has(it.name); }).map(function (it) {
        return '<li>' + (has(it.pct) ? fmt(it.pct, lang, 2) + '% ' : '') + X(it.name) + '</li>';
      }).join('');
      row(yr(esc(g.ibLabel), g.year), '<ul class="plain">' + lis + '</ul>', 'ib-top');
    });
    row(L('wDemonym', lang), X(ib.demonym), 'ib-top');

    // Government
    if (has(ib.gov) || (ib.leaders || []).length) {
      headerRow(L('wGov', lang), X(ib.gov));
      (ib.leaders || []).forEach(function (l) { if (has(l.title) || has(l.name)) row(X(l.title), X(l.name) || '&nbsp;', 'ib-sub'); });
    }
    if (has(ib.legislature)) {
      headerRow(L('wLegislature', lang), X(ib.legislature));
      row(L('wUpper', lang), X(ib.upper), 'ib-sub');
      row(L('wLower', lang), X(ib.lower), 'ib-sub');
    }
    var est = (ib.estab || []).filter(function (e) { return has(e.event) || has(e.date); });
    if (est.length || has(ib.estabTitle)) {
      headerRow(X(ib.estabTitle) || L('wEstab', lang), '');
      est.forEach(function (e) { row(X(e.event) || '&nbsp;', X(e.date) || '&nbsp;', 'ib-sub'); });
    }

    // Area
    var at = num(ib.areaTotal), al = num(ib.areaLand), aw = num(ib.areaWater);
    if (has(ib.areaTotal) || has(ib.areaLand) || has(ib.waterPct)) {
      headerRow(L('wArea', lang), '');
      var sq = L('wSqmi', lang);
      function area(v, raw) { return isNaN(v) ? X(raw) : fmt(v, lang, 0) + '&nbsp;km<sup>2</sup> (' + fmt(v * 0.386102, lang, 0) + '&nbsp;' + sq + ')'; }
      if (has(ib.areaTotal)) row(L('wTotal', lang), area(at, ib.areaTotal) + rank(ib.areaRank), 'ib-sub');
      if (has(ib.areaLand)) row(L('wLand', lang), area(al, ib.areaLand), 'ib-sub');
      var wp = has(ib.waterPct) ? ib.waterPct : (!isNaN(aw) && at > 0 ? (aw / at * 100) : '');
      if (has(wp)) row(L('wWater', lang), isNaN(num(wp)) ? X(wp) : fmt(wp, lang, 2), 'ib-sub');
    }

    // Population
    var pe = num(ib.popEst), pc = num(ib.popCensus);
    if (has(ib.popEst) || has(ib.popCensus)) {
      headerRow(L('wPopulation', lang), '');
      if (has(ib.popEst)) row(has(ib.popEstYear) ? L('wEstimate', lang, { y: esc(ib.popEstYear) }) : L('wEstimateNoY', lang), (isNaN(pe) ? X(ib.popEst) : fmt(pe, lang, 0)) + rank(ib.popEstRank), 'ib-sub');
      if (has(ib.popCensus)) row(has(ib.popCensusYear) ? L('wCensus', lang, { y: esc(ib.popCensusYear) }) : L('wCensusNoY', lang), isNaN(pc) ? X(ib.popCensus) : fmt(pc, lang, 0), 'ib-sub');
      var dens = num(ib.density);
      if (isNaN(dens) && !has(ib.density)) {
        var p = !isNaN(pe) ? pe : pc, a = !isNaN(al) ? al : at;
        if (!isNaN(p) && a > 0) dens = p / a;
      }
      if (!isNaN(dens)) row(L('wDensity', lang), fmt(dens, lang, 1) + '/km<sup>2</sup> (' + fmt(dens / 0.386102, lang, 1) + '/' + L('wSqmi', lang) + ')' + rank(ib.densityRank), 'ib-sub');
      else if (has(ib.density)) row(L('wDensity', lang), X(ib.density) + rank(ib.densityRank), 'ib-sub');
    }

    // GDP
    function gdp(lbl, tot, y, rk, pcv, pcr) {
      if (!has(tot) && !has(pcv)) return;
      headerRow(L(lbl, lang), has(y) ? L('wEstimate', lang, { y: esc(y) }) : '');
      row(L('wTotal', lang), X(tot) + rank(rk), 'ib-sub');
      row(L('wPerCapita', lang), X(pcv) + rank(pcr), 'ib-sub');
    }
    gdp('wGdpPpp', ib.gdpPpp, ib.gdpPppYear, ib.gdpPppRank, ib.gdpPppPc, ib.gdpPppPcRank);
    gdp('wGdpNom', ib.gdpNom, ib.gdpNomYear, ib.gdpNomRank, ib.gdpNomPc, ib.gdpNomPcRank);
    (s.econ.indicators || []).forEach(function (it) { if (it.ib && has(it.label)) row(yr(X(it.label), it.year), X(it.value), 'ib-top'); });
    row(yr(L('wGini', lang), ib.giniYear), X(ib.gini), 'ib-top');
    row(yr(L('wHdi', lang), ib.hdiYear), X(ib.hdi), 'ib-top');
    if (has(ib.currency)) row(L('wCurrency', lang), X(ib.currency) + (has(ib.currencyCode) ? ' (' + X(ib.currencyCode) + ')' : ''), 'ib-top');

    // Time & codes
    if (has(ib.tz)) {
      row(L('wTz', lang), X(ib.tz) + (has(ib.utc) ? ' (' + X(ib.utc) + ')' : ''), 'ib-top');
      row(L('wSummer', lang), X(ib.dst), 'ib-sub');
    }
    row(L('wDateFmt', lang), X(ib.dateFmt), 'ib-top');
    row(L('wDrive', lang), X(ib.drive), 'ib-top');
    row(L('wCalling', lang), X(ib.calling), 'ib-top');
    row(L('wIso', lang), X(ib.iso), 'ib-top');
    row(L('wTld', lang), X(ib.tld), 'ib-top');
    if (has(ib.website)) row(L('wWebsite', lang), '<a class="wl">' + X(ib.website) + '</a>', 'ib-top');

    // Custom rows
    (ib.custom || []).forEach(function (cr) { customRow(cr, r, X); });

    // Extra boxes placed inside the infobox
    (s.boxes || []).forEach(function (b) {
      if (b.placement !== 'infobox') return;
      r.push('<tr class="ib-top"><td colspan="2" class="ib-boxtitle"' + (has(b.color) ? ' style="background:' + esc(b.color) + '"' : '') + '>' + X(b.title) + '</td></tr>');
      (b.rows || []).forEach(function (cr) { customRow(cr, r, X, true); });
    });

    // Predecessors / successors
    if (has(ib.preceded) || has(ib.succeeded)) {
      var list = function (v) { return '<ul class="plain">' + String(v || '').split('\n').filter(has).map(function (x) { return '<li>' + X(x.replace(/^\s*[*•]\s*/, '')) + '</li>'; }).join('') + '</ul>'; };
      full('<table style="width:100%;border-collapse:collapse"><tr><th style="width:50%">' + L('wPreceded', lang) + '</th><th>' + L('wSucceeded', lang) + '</th></tr><tr class="ib-succ"><td>' + list(ib.preceded) + '</td><td>' + list(ib.succeeded) + '</td></tr></table>', '', 'ib-top');
    }

    // Footnotes referenced inside the infobox
    var refs = Object.keys(c.refs).map(Number).sort(function (a, b) { return a - b; });
    if (refs.length && (s.notes || []).length) {
      var nl = refs.filter(function (n) { return s.notes[n - 1]; }).map(function (n) {
        return '<li value="' + n + '">' + inl(s.notes[n - 1].text, {}) + '</li>';
      }).join('');
      if (nl) full('<ol>' + nl + '</ol>', 'ib-notes');
    }

    var w = parseFloat(ib.width) || 22;
    return '<table class="infobox ib-country"' + (opts.id ? ' id="' + opts.id + '"' : '') + ' style="width:' + w + 'em">' + r.join('') + '</table>';
  }

  function customRow(cr, r, X, sub) {
    if (!cr) return;
    var t = cr.type || 'row';
    if (t === 'header') { if (has(cr.label) || has(cr.value)) r.push('<tr class="ib-top"><td colspan="2" class="ib-header">' + X(cr.label || cr.value) + '</td></tr>'); return; }
    if (t === 'full') { if (has(cr.value) || has(cr.label)) r.push('<tr class="ib-top"><td colspan="2" class="ib-center">' + X(cr.value || cr.label) + '</td></tr>'); return; }
    if (!has(cr.label) && !has(cr.value)) return;
    var cls = t === 'sub' ? 'ib-sub' : (sub ? '' : 'ib-top');
    r.push('<tr class="' + cls + '"><th scope="row" class="ib-label">' + X(cr.label) + '</th><td>' + X(cr.value) + '</td></tr>');
  }

  function sideBox(b, ctx) {
    var X = function (v) { return inl(v, ctx); }, r = [];
    (b.rows || []).forEach(function (cr) { customRow(cr, r, X, true); });
    return '<table class="sidebox"><tr><th colspan="2" class="ib-above" style="text-align:center;font-size:110%;' + (has(b.color) ? 'background:' + esc(b.color) : '') + '">' + X(b.title) + '</th></tr>' + r.join('') + '</table>';
  }

  /* ---------------- charts & widgets ---------------- */
  function color(i) { return PALETTE[i % PALETTE.length]; }

  function groupChart(g, ctx, lang) {
    var items = (g.items || []).filter(function (it) { return has(it.name); });
    if (!items.length) return '';
    var title = esc(g.title) + (has(g.year) ? ' (' + esc(g.year) + ')' : '');
    if (g.chart === 'table') return '';
    if (g.chart === 'pie') {
      var acc = 0, stops = [];
      items.forEach(function (it, i) {
        var p = Math.max(0, num(it.pct) || 0); var a = acc; acc = Math.min(100, acc + p);
        stops.push(color(i) + ' ' + a + '% ' + acc + '%');
      });
      if (acc < 100) stops.push('#eaecf0 ' + acc + '% 100%');
      var leg = items.map(function (it, i) { return '<li><i style="background:' + color(i) + '"></i>' + inl(it.name, ctx) + (has(it.pct) ? ' (' + fmt(it.pct, lang, 2) + '%)' : '') + '</li>'; }).join('');
      return '<div class="barbox"><div class="bb-title">' + title + '</div><div class="piebox"><div class="pie" style="background:conic-gradient(' + stops.join(',') + ')"></div><ul class="legend">' + leg + '</ul></div></div>';
    }
    var rows = items.map(function (it, i) {
      var p = Math.max(0, Math.min(100, num(it.pct) || 0));
      return '<tr><td class="bb-name">' + inl(it.name, ctx) + '</td><td><div class="bb-track"><div class="bb-bar" style="width:' + p + '%;background:' + color(i) + '"></div></div></td><td class="bb-pct">' + (has(it.pct) ? fmt(it.pct, lang, 2) + '%' : '') + '</td></tr>';
    }).join('');
    return '<div class="barbox"><div class="bb-title">' + title + '</div><table>' + rows + '</table></div>';
  }

  function groupTable(g, ctx, lang) {
    var items = (g.items || []).filter(function (it) { return has(it.name); });
    if (!items.length) return '';
    var anyDesc = items.some(function (it) { return has(it.desc); });
    var tot = items.reduce(function (a, it) { return a + (num(it.pct) || 0); }, 0);
    var body = items.map(function (it) {
      return '<tr><td>' + inl(it.name, ctx) + '</td><td class="num">' + (has(it.pct) ? fmt(it.pct, lang, 2) + '%' : '—') + '</td>' + (anyDesc ? '<td>' + inl(it.desc, ctx) + '</td>' : '') + '</tr>';
    }).join('');
    return '<table class="wikitable"><caption>' + esc(g.title) + (has(g.year) ? ' (' + esc(g.year) + ')' : '') + '</caption><tr><th>' + L('wGroup', lang) + '</th><th>' + L('wShare', lang) + '</th>' + (anyDesc ? '<th>' + L('wDescription', lang) + '</th>' : '') + '</tr>' + body +
      '<tr><th>' + I.tl('pctTotal', lang) + '</th><th class="num">' + fmt(tot, lang, 2) + '%</th>' + (anyDesc ? '<th></th>' : '') + '</tr></table>';
  }

  function timelineBar(s, ctx, lang) {
    var ev = (s.timeline || []).filter(function (e) { return has(e.date) || has(e.title); });
    if (!ev.length) return '';
    return '<div class="htl"><div class="htl-title">' + L('wTimelineOf', lang, { n: esc(commonName(s)) }) + '</div><div class="htl-track">' + ev.map(function (e) {
      return '<div class="htl-item"><span class="htl-date">' + inl(e.date, ctx) + '</span>' + inl(e.title, ctx) + (has(e.desc) ? '<span class="htl-desc">' + inl(e.desc, ctx) + '</span>' : '') + '</div>';
    }).join('') + '</div></div>';
  }

  function membersTable(s, ctx, lang) {
    var m = (s.members.list || []).filter(function (x) { return has(x.name); });
    if (!m.length) return '';
    return '<table class="wikitable"><tr><th>' + L('wOrganization', lang) + '</th><th>' + L('wSince', lang) + '</th><th>' + L('wRole', lang) + '</th></tr>' + m.map(function (x) {
      return '<tr><td>' + inl(x.name, ctx) + (has(x.abbr) ? ' (' + esc(x.abbr) + ')' : '') + '</td><td>' + inl(x.since, ctx) + '</td><td>' + inl(x.role, ctx) + '</td></tr>';
    }).join('') + '</table>';
  }

  function membersNavbox(s, ctx, lang) {
    var m = (s.members.list || []).filter(function (x) { return has(x.name); });
    if (!m.length || !s.members.navbox) return '';
    var groups = {}, order = [];
    m.forEach(function (x) { var k = plain(x.role) || '—'; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(x); });
    var rows = order.map(function (k, i) {
      return '<tr><th class="nb-group">' + esc(k) + '</th><td class="nb-list' + (i % 2 ? ' odd' : '') + '">' + groups[k].map(function (x) { return '<span>' + (has(x.abbr) ? '<a class="wl" title="' + esc(plain(x.name)) + '">' + esc(x.abbr) + '</a>' : inl(x.name, ctx)) + '</span>'; }).join('') + '</td></tr>';
    }).join('');
    return '<div class="navbox"><table><tr><th colspan="2" class="nb-title">' + L('wMembershipsOf', lang, { n: esc(commonName(s)) }) + '</th></tr>' + rows + '</table></div>';
  }

  function econRows(s, ctx, lang) {
    var ib = s.ib, rows = [];
    function add(label, value, year) { if (has(value)) rows.push('<tr><td>' + label + '</td><td>' + inl(value, ctx) + '</td><td>' + esc(year || '') + '</td></tr>'); }
    add(L('wGdpPpp', lang), ib.gdpPpp, ib.gdpPppYear);
    add(L('wGdpPpp', lang) + ' — ' + L('wPerCapita', lang).toLowerCase(), ib.gdpPppPc, ib.gdpPppYear);
    add(L('wGdpNom', lang), ib.gdpNom, ib.gdpNomYear);
    add(L('wGdpNom', lang) + ' — ' + L('wPerCapita', lang).toLowerCase(), ib.gdpNomPc, ib.gdpNomYear);
    (s.econ.indicators || []).forEach(function (it) { if (has(it.label)) add(inl(it.label, ctx), it.value, it.year); });
    add(L('wGini', lang), ib.gini, ib.giniYear);
    add(L('wHdi', lang), ib.hdi, ib.hdiYear);
    if (has(ib.currency)) add(L('wCurrency', lang), ib.currency + (has(ib.currencyCode) ? ' (' + ib.currencyCode + ')' : ''), '');
    if (!rows.length) return '';
    return '<table class="wikitable"><tr><th>' + L('wIndicator', lang) + '</th><th>' + L('wValue', lang) + '</th><th>' + L('wYear', lang) + '</th></tr>' + rows.join('') + '</table>';
  }

  function hatMain(text, view) {
    return '<div class="hatnote">' + text.split(':')[0] + ': <a class="wl" data-goto="' + view + '">' + text.slice(text.indexOf(':') + 1).trim() + '</a></div>';
  }
  function mainArticle(lang, key, n, view) {
    var lbl = L('wMainArticle', lang);
    return '<div class="hatnote">' + lbl + ' <a class="wl" data-goto="' + view + '">' + L(key, lang, { n: esc(n) }) + '</a></div>';
  }

  function widget(kind, s, ctx, lang) {
    var n = commonName(s);
    if (kind === 'demo') {
      return mainArticle(lang, 'wDemographicsOf', n, 'demo') + (s.demo.groups || []).map(function (g) { return groupChart(g, ctx, lang) || groupTable(g, ctx, lang); }).join('');
    }
    if (kind === 'econ') return mainArticle(lang, 'wEconomyOf', n, 'econ') + econRows(s, ctx, lang);
    if (kind === 'timeline') return timelineBar(s, ctx, lang);
    if (kind === 'members') return membersTable(s, ctx, lang);
    return '';
  }

  function notesList(s, lang) {
    var n = (s.notes || []).filter(function (x) { return has(x.text); });
    if (!n.length) return '';
    return '<div class="notelist"><ol>' + (s.notes || []).map(function (x, i) {
      return '<li id="wne-note-' + (i + 1) + '">' + inl(x.text, {}) + '</li>';
    }).join('') + '</ol></div>';
  }

  /* ---------------- views ---------------- */
  function article(s, opts) {
    opts = opts || {};
    var lang = pageLang(s), ctx = { refs: {} }, P = s.page, out = [];
    var ed = function (path) { return opts.edit ? ' contenteditable="true" data-edit="' + path + '"' : ''; };
    if (has(P.hatnote)) out.push('<div class="hatnote">' + inl(P.hatnote, ctx) + '</div>');
    out.push(infobox(s, { refs: {} }, { id: opts.ibId }));
    (s.boxes || []).forEach(function (b) { if (b.placement === 'article' && !has(b.section)) out.push(sideBox(b, ctx)); });
    out.push('<div class="w-lead"' + ed('page.lead') + '>' + rich(P.lead, ctx) + '</div>');
    var secs = P.sections || [];
    if (P.toc && secs.length >= 3) {
      var a = 0, b = 0, items = '', open = false;
      secs.forEach(function (sec) {
        if ((+sec.level || 2) <= 2) { if (open) { items += '</ul></li>'; open = false; } a++; b = 0; items += '<li><a href="#sec-' + esc(sec.id) + '"><span class="tocnumber">' + a + '</span>' + esc(plain(sec.title)) + '</a>'; items += '<ul>'; open = true; }
        else { b++; items += '<li><a href="#sec-' + esc(sec.id) + '"><span class="tocnumber">' + a + '.' + b + '</span>' + esc(plain(sec.title)) + '</a></li>'; }
      });
      if (open) items += '</ul></li>';
      if ((s.notes || []).length) items += '<li><a href="#sec-notes"><span class="tocnumber">' + (a + 1) + '</span>' + L('wNotes', lang) + '</a></li>';
      items = items.replace(/<ul><\/ul>/g, '');
      out.push('<div class="toc"><div class="toctitle">' + L('wContents', lang) + '</div><ul>' + items + '</ul></div>');
    }
    secs.forEach(function (sec, i) {
      var h = (+sec.level || 2) >= 4 ? 'h4' : ((+sec.level || 2) === 3 ? 'h3' : 'h2');
      out.push('<' + h + ' id="sec-' + esc(sec.id) + '">' + inl(sec.title, ctx) + '</' + h + '>');
      (s.boxes || []).forEach(function (b) { if (b.placement === 'article' && b.section === sec.id) out.push(sideBox(b, ctx)); });
      var wg = widget(sec.widget, s, ctx, lang);
      // Hatnotes go above the text; charts/tables below.
      if (sec.widget === 'demo' || sec.widget === 'econ') {
        var cut = wg.indexOf('</div>') + 6; out.push(wg.slice(0, cut)); wg = wg.slice(cut);
      }
      out.push('<div class="w-sec"' + ed('page.sections.' + i + '.html') + '>' + rich(sec.html, ctx) + '</div>');
      if (wg) out.push(wg);
    });
    if ((s.notes || []).length) out.push('<h2 id="sec-notes">' + L('wNotes', lang) + '</h2>' + notesList(s, lang));
    out.push(membersNavbox(s, ctx, lang));
    out.push(categories(s, lang));
    return { title: inl(P.title, {}) || esc(commonName(s)), html: out.join('') };
  }

  function categories(s, lang) {
    var cats = String(s.page.categories || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!cats.length) return '';
    return '<div class="catlinks"><a class="wl">' + L('wCategories', lang) + '</a>: ' + cats.map(function (c) { return '<span><a class="wl">' + esc(c) + '</a></span>'; }).join('') + '</div>';
  }

  function miniBox(title, rows, s) {
    var hc = has(s.ib.headerColor) ? 'background:' + esc(s.ib.headerColor) : '';
    var flag = has(s.ib.flag) ? '<tr><td colspan="2" class="ib-images"><img src="' + esc(s.ib.flag) + '" alt=""></td></tr>' : '';
    return '<table class="infobox" style="width:' + (parseFloat(s.ib.width) || 22) + 'em"><tr><th colspan="2" class="ib-above" style="' + hc + '">' + title + '</th></tr>' + flag + rows.filter(Boolean).join('') + '</table>';
  }
  function mrow(label, value, top) { return has(value) ? '<tr' + (top ? ' class="ib-top"' : '') + '><th class="ib-label">' + label + '</th><td>' + value + '</td></tr>' : ''; }

  function demoPage(s) {
    var lang = pageLang(s), ctx = { refs: {} }, ib = s.ib, n = commonName(s), out = [];
    var pe = num(ib.popEst);
    var rows = [
      mrow(L('wPopulation', lang), (isNaN(pe) ? inl(ib.popEst, ctx) : fmt(pe, lang, 0)) + (has(ib.popEstYear) ? ' (' + esc(ib.popEstYear) + ')' : ''), true),
      mrow(L('wCensusNoY', lang), has(ib.popCensus) ? fmt(ib.popCensus, lang, 0) + (has(ib.popCensusYear) ? ' (' + esc(ib.popCensusYear) + ')' : '') : '', true),
      mrow(L('wDemonym', lang), inl(ib.demonym, ctx), true),
      mrow(L('wOffLang', lang), inl(ib.offLang, ctx), true)
    ];
    (s.demo.groups || []).forEach(function (g) {
      var top = (g.items || []).filter(function (it) { return has(it.name); }).slice(0, 4);
      if (top.length) rows.push(mrow(esc(g.title), '<ul class="plain">' + top.map(function (it) { return '<li>' + inl(it.name, ctx) + (has(it.pct) ? ' ' + fmt(it.pct, lang, 2) + '%' : '') + '</li>'; }).join('') + '</ul>', true));
    });
    out.push(miniBox(L('wDemographicsOf', lang, { n: esc(n) }), rows, s));
    out.push('<div class="w-lead">' + rich(s.demo.intro, ctx) + '</div>');
    (s.demo.groups || []).forEach(function (g) {
      out.push('<h2>' + esc(g.title || '—') + '</h2>');
      if (has(g.text)) out.push('<p>' + inl(g.text, ctx) + '</p>');
      out.push(groupChart(g, ctx, lang));
      out.push(groupTable(g, ctx, lang));
    });
    if (has(ib.offLang) || has(ib.recLang)) {
      out.push('<h2>' + L('wLanguages', lang) + '</h2><table class="wikitable">' +
        (has(ib.offLang) ? '<tr><th>' + L('wOffLang', lang) + '</th><td>' + inl(ib.offLang, ctx) + '</td></tr>' : '') +
        (has(ib.recLang) ? '<tr><th>' + L('wRecLang', lang) + '</th><td>' + inl(ib.recLang, ctx) + '</td></tr>' : '') + '</table>');
    }
    if ((s.notes || []).length) out.push('<h2>' + L('wNotes', lang) + '</h2>' + notesList(s, lang));
    return { title: L('wDemographicsOf', lang, { n: esc(n) }), html: out.join('') };
  }

  function econPage(s) {
    var lang = pageLang(s), ctx = { refs: {} }, ib = s.ib, n = commonName(s), out = [];
    var rows = [
      mrow(L('wCurrency', lang), inl(ib.currency, ctx) + (has(ib.currencyCode) ? ' (' + esc(ib.currencyCode) + ')' : ''), true),
      mrow(L('wGdpPpp', lang), inl(ib.gdpPpp, ctx) + (has(ib.gdpPppYear) ? ' (' + esc(ib.gdpPppYear) + ')' : ''), true),
      mrow(L('wPerCapita', lang), inl(ib.gdpPppPc, ctx)),
      mrow(L('wGdpNom', lang), inl(ib.gdpNom, ctx) + (has(ib.gdpNomYear) ? ' (' + esc(ib.gdpNomYear) + ')' : ''), true),
      mrow(L('wPerCapita', lang), inl(ib.gdpNomPc, ctx)),
      mrow(L('wGini', lang), inl(ib.gini, ctx), true),
      mrow(L('wHdi', lang), inl(ib.hdi, ctx), true)
    ];
    (s.econ.indicators || []).forEach(function (it) { if (has(it.label)) rows.push(mrow(inl(it.label, ctx), inl(it.value, ctx) + (has(it.year) ? ' (' + esc(it.year) + ')' : ''), true)); });
    out.push(miniBox(L('wEconomyOf', lang, { n: esc(n) }), rows, s));
    out.push('<div class="w-lead">' + rich(s.econ.intro, ctx) + '</div>');
    var t = econRows(s, ctx, lang);
    if (t) out.push('<h2>' + L('wIndicators', lang) + '</h2>' + t);
    var m = membersTable(s, ctx, lang);
    if (m) out.push('<h2>' + L('wMemberships', lang) + '</h2>' + m);
    if ((s.notes || []).length) out.push('<h2>' + L('wNotes', lang) + '</h2>' + notesList(s, lang));
    return { title: L('wEconomyOf', lang, { n: esc(n) }), html: out.join('') };
  }

  var LOGO = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#f8f9fa" stroke="#54595d" stroke-width="1.6"/><ellipse cx="20" cy="20" rx="7.5" ry="17" fill="none" stroke="#54595d" stroke-width="1.2"/><path d="M3 20h34M6 11h28M6 29h28" stroke="#54595d" stroke-width="1.2" fill="none"/><path d="M27 4v14" stroke="#202122" stroke-width="1.4"/><path d="M27 4h9l-2.5 3 2.5 3h-9z" fill="#36c"/></svg>';

  // Full emulated page (chrome + selected view).
  function page(s, view, opts) {
    opts = opts || {};
    var lang = pageLang(s), P = s.page, body, title;
    view = view || 'article';
    if (view === 'demo') { var d = demoPage(s); body = d.html; title = d.title; }
    else if (view === 'econ') { var e = econPage(s); body = e.html; title = e.title; }
    else if (view === 'talk') { title = L('wTalkTitle', lang, { n: esc(commonName(s)) }); body = '<div class="w-msg">' + I.tl('talkEmpty', I.getLang()) + '</div>'; }
    else if (view === 'source') { title = esc(commonName(s)); body = '<div class="w-msg">' + I.tl('sourceNote', I.getLang()) + '</div><pre class="w-source">' + esc(window.WNE_WIKITEXT ? window.WNE_WIKITEXT.page(s) : '') + '</pre>'; }
    else { var a = article(s, { edit: view === 'edit', ibId: opts.ibId }); body = a.html; title = a.title; }
    var T = function (k) { return I.tl(k, lang); };
    var tab = function (v, k, extra) { return '<button type="button" class="w-tab' + ((view === v || (v === 'article' && view === 'edit')) ? ' sel' : '') + (extra || '') + '" data-view="' + v + '">' + T(k) + '</button>'; };
    var rtab = function (v, k) { return '<button type="button" class="w-tab' + (view === v || (v === 'read' && view !== 'edit' && view !== 'source') ? ' sel' : '') + '" data-view="' + v + '">' + T(k) + '</button>'; };
    var tabs = opts.noTabs ? '' : '<nav class="w-tabs"><div>' + tab('article', 'vArticle') + tab('demo', 'vDemo') + tab('econ', 'vEcon') + tab('talk', 'vTalk') + '</div><div>' + rtab('read', 'vRead') + rtab('edit', 'vEdit') + rtab('source', 'vSource') + '</div></nav>';
    return '<div class="wne-wiki' + (opts.narrow ? ' narrow' : '') + '">' +
      '<header class="w-header"><div class="w-logo">' + LOGO + '<div><b>' + esc(P.site || 'Wikibox Nation') + '</b><small>' + T('wTagline') + '</small></div></div><div class="w-search">🔍︎ ' + esc(commonName(s)) + '</div></header>' +
      '<div class="w-body">' + tabs +
      '<h1 class="w-title">' + title + '</h1><div class="w-tagline">' + T('wTagline') + ' — ' + esc(P.site || 'Wikibox Nation') + '</div>' +
      (view === 'edit' ? '<div class="w-msg">✎ ' + I.tl('editModeHint', I.getLang()) + '</div>' : '') +
      '<div class="w-content">' + body + '<div class="clear"></div></div></div>' +
      '<footer class="w-footer">Wikibox Nation Emulator · Powered by Patheon Team</footer></div>';
  }

  window.WNE_RENDER = {
    esc: esc, has: has, sanitize: sanitize, inl: inl, rich: rich, plain: plain, num: num, fmt: fmt, letter: letter,
    infobox: infobox, page: page, article: article, demoPage: demoPage, econPage: econPage,
    commonName: commonName, pageLang: pageLang, statusText: statusText, hatMain: hatMain
  };
})();
