/* Wikibox Nation Emulator — wikitext export ({{Infobox country}} compatible).
 * Powered by Patheon Team */
(function () {
  'use strict';
  var R = window.WNE_RENDER, I = window.I18N;
  var has = R.has, plain = R.plain;

  function fileName(src, fallback) {
    if (!has(src)) return '';
    var s = String(src);
    if (/^https?:\/\//i.test(s)) {
      var seg = s.split('?')[0].split('#')[0].split('/').pop();
      try { seg = decodeURIComponent(seg); } catch (e) { /* keep raw */ }
      return seg.replace(/_/g, ' ') || fallback;
    }
    return fallback;
  }

  // Footnote context: first use carries the text, later uses reference by name.
  function Notes(s) { this.s = s; this.used = {}; }
  Notes.prototype.ref = function (n) {
    n = parseInt(n, 10);
    var note = this.s.notes[n - 1];
    if (!note) return '';
    if (this.used[n]) return '{{efn|name=n' + n + '}}';
    this.used[n] = true;
    return '{{efn|name=n' + n + '|1=' + String(note.text || '').replace(/\[\^\d+\]/g, '').replace(/\n/g, ' ') + '}}';
  };

  // Convert a plain-field value (our inline markup is already wiki-like).
  function val(v, N) {
    if (!has(v)) return '';
    var s = String(v).replace(/\r/g, '').replace(/\[\^(\d+)\]/g, function (_, n) { return N ? N.ref(n) : ''; });
    var lines = s.split('\n');
    var isList = lines.filter(function (l) { return l.trim(); }).every(function (l) { return /^\s*[*•]\s+/.test(l); });
    if (isList && lines.length > 1) return '{{plainlist|\n' + lines.filter(function (l) { return l.trim(); }).map(function (l) { return '* ' + l.replace(/^\s*[*•]\s+/, ''); }).join('\n') + '\n}}';
    if (/^\s*[*•]\s+/.test(s) && lines.length === 1) return s.replace(/^\s*[*•]\s+/, '');
    return lines.map(function (l) { return l.replace(/^\s*[*•]\s+/, '• '); }).join('<br />');
  }

  function params(list) {
    var w = 0;
    list.forEach(function (p) { if (has(p[1]) && p[0].length > w) w = p[0].length; });
    return list.filter(function (p) { return has(p[1]); }).map(function (p) {
      var k = p[0]; while (k.length < w) k += ' ';
      return '| ' + k + ' = ' + p[1];
    }).join('\n');
  }

  function rawNum(v) { var n = R.num(v); return isNaN(n) ? v : String(n); }

  function infobox(s, N) {
    N = N || new Notes(s);
    var ib = s.ib, name = R.commonName(s), lang = R.pageLang(s);
    var p = [];
    function add(k, v) { p.push([k, v]); }
    add('conventional_long_name', val(ib.officialName, N));
    add('common_name', val(ib.commonName || name, N));
    add('native_name', val(ib.nativeName, N));
    add('other_name', val(ib.formerNames, N));
    if (ib.status !== 'sovereign' || has(ib.statusCustom)) add('status', plain(R.statusText(ib, lang)));
    add('image_flag', fileName(ib.flag, has(ib.flag) ? 'Flag of ' + name + '.svg' : ''));
    add('flag_caption', val(ib.flagCaption, N));
    add('image_coat', fileName(ib.coa, has(ib.coa) ? 'Coat of arms of ' + name + '.svg' : ''));
    add('symbol_type', val(ib.coaCaption, N));
    add('national_motto', has(ib.motto) ? "''" + val(ib.motto, N) + "''" + (has(ib.mottoTr) ? '<br />' + val(ib.mottoTr, N) : '') : '');
    add('national_anthem', has(ib.anthem) ? "''" + val(ib.anthem, N) + "''" + (has(ib.anthemNote) ? '<br />' + val(ib.anthemNote, N) : '') : '');
    add('image_map', fileName(ib.map, has(ib.map) ? name + ' (orthographic projection).svg' : ''));
    add('map_caption', val(ib.mapCaption, N));
    add('capital', val(ib.capital, N));
    add('coordinates', val(ib.coords, N));
    var same = !has(ib.largestCity) || plain(ib.largestCity) === plain(ib.capital);
    add('largest_city', same && has(ib.capital) ? 'capital' : val(ib.largestCity, N));
    add('official_languages', val(ib.offLang, N));
    if (has(ib.recLang)) { add('languages_type', I.tl('wRecLang', lang)); add('languages', val(ib.recLang, N)); }
    var gi = 0;
    (s.demo.groups || []).forEach(function (g) {
      if (!has(g.ibLabel) || !(g.items || []).length) return;
      var lst = '{{plainlist|\n' + g.items.filter(function (it) { return has(it.name); }).map(function (it) { return '* ' + (has(it.pct) ? it.pct + '% ' : '') + val(it.name, N); }).join('\n') + '\n}}';
      gi++;
      if (gi === 1) { add('ethnic_groups', lst); add('ethnic_groups_year', g.year); }
      else if (gi === 2) { add('religion', lst); add('religion_year', g.year); }
      else { add('ethnic_groups_ref', '<!-- ' + plain(g.ibLabel) + ' -->'); }
    });
    add('demonym', val(ib.demonym, N));
    add('government_type', val(ib.gov, N));
    (ib.leaders || []).forEach(function (l, i) { add('leader_title' + (i + 1), val(l.title, N)); add('leader_name' + (i + 1), val(l.name, N)); });
    add('legislature', val(ib.legislature, N));
    add('upper_house', val(ib.upper, N));
    add('lower_house', val(ib.lower, N));
    add('sovereignty_type', val(ib.estabTitle, N));
    (ib.estab || []).forEach(function (e, i) { add('established_event' + (i + 1), val(e.event, N)); add('established_date' + (i + 1), val(e.date, N)); });
    add('area_km2', rawNum(ib.areaTotal));
    add('area_rank', val(ib.areaRank, N));
    add('area_land_km2', rawNum(ib.areaLand));
    add('area_water_km2', rawNum(ib.areaWater));
    add('percent_water', val(ib.waterPct, N));
    add('population_estimate', has(ib.popEst) ? (isNaN(R.num(ib.popEst)) ? val(ib.popEst, N) : '{{formatnum:' + R.num(ib.popEst) + '}}') : '');
    add('population_estimate_year', ib.popEstYear);
    add('population_estimate_rank', val(ib.popEstRank, N));
    add('population_census', has(ib.popCensus) ? (isNaN(R.num(ib.popCensus)) ? val(ib.popCensus, N) : '{{formatnum:' + R.num(ib.popCensus) + '}}') : '');
    add('population_census_year', ib.popCensusYear);
    add('population_density_km2', has(ib.density) ? val(ib.density, N) : 'auto');
    add('population_density_rank', val(ib.densityRank, N));
    add('GDP_PPP', val(ib.gdpPpp, N));
    add('GDP_PPP_year', ib.gdpPppYear);
    add('GDP_PPP_rank', val(ib.gdpPppRank, N));
    add('GDP_PPP_per_capita', val(ib.gdpPppPc, N));
    add('GDP_PPP_per_capita_rank', val(ib.gdpPppPcRank, N));
    add('GDP_nominal', val(ib.gdpNom, N));
    add('GDP_nominal_year', ib.gdpNomYear);
    add('GDP_nominal_rank', val(ib.gdpNomRank, N));
    add('GDP_nominal_per_capita', val(ib.gdpNomPc, N));
    add('GDP_nominal_per_capita_rank', val(ib.gdpNomPcRank, N));
    add('Gini', plain(ib.gini).replace(/\s.*$/, ''));
    add('Gini_year', ib.giniYear);
    add('HDI', plain(ib.hdi).replace(/\s.*$/, ''));
    add('HDI_year', ib.hdiYear);
    add('currency', val(ib.currency, N));
    add('currency_code', val(ib.currencyCode, N));
    add('time_zone', val(ib.tz, N));
    add('utc_offset', val(ib.utc, N));
    add('time_zone_DST', val(ib.dst, N));
    add('date_format', val(ib.dateFmt, N));
    add('drives_on', val(ib.drive, N));
    add('calling_code', val(ib.calling, N));
    add('iso3166code', val(ib.iso, N));
    add('cctld', val(ib.tld, N));
    add('website', val(ib.website, N));
    String(ib.preceded || '').split('\n').filter(has).forEach(function (x, i) { add('p' + (i + 1), val(x.replace(/^\s*[*•]\s*/, ''), N)); });
    String(ib.succeeded || '').split('\n').filter(has).forEach(function (x, i) { add('s' + (i + 1), val(x.replace(/^\s*[*•]\s*/, ''), N)); });

    // Extra rows: custom rows, finance indicators and boxes go to a child module.
    var mod = [], k = 0;
    function mrow(type, label, value) {
      k++;
      if (type === 'header') mod.push('  | header' + k + ' = ' + val(label || value, N));
      else if (type === 'full') mod.push('  | data' + k + ' = ' + val(value || label, N));
      else { mod.push('  | label' + k + ' = ' + (type === 'sub' ? '&nbsp;•&nbsp;' : '') + val(label, N)); mod.push('  | data' + k + ' = ' + val(value, N)); }
    }
    (s.econ.indicators || []).forEach(function (it) { if (it.ib && has(it.label)) mrow('row', it.label + (has(it.year) ? ' (' + it.year + ')' : ''), it.value); });
    (ib.custom || []).forEach(function (c) { mrow(c.type, c.label, c.value); });
    (s.boxes || []).forEach(function (b) { if (b.placement === 'infobox') { mrow('header', b.title, ''); (b.rows || []).forEach(function (c) { mrow(c.type, c.label, c.value); }); } });
    if (mod.length) add('module', '{{Infobox\n  | child = yes\n' + mod.join('\n') + '\n  }}');
    if (Object.keys(N.used).length) add('footnotes', '<!-- notes: see {{notelist}} -->');

    return '{{Infobox country\n' + params(p) + '\n}}';
  }

  /* ---------- HTML → wikitext ---------- */
  function htmlToWiki(html, N) {
    var root = document.createElement('div');
    root.innerHTML = R.sanitize(html || '');
    function kids(el, d) { var o = ''; el.childNodes.forEach(function (c) { o += node(c, d); }); return o; }
    function node(el, depth) {
      if (el.nodeType === 3) {
        return el.nodeValue.replace(/\s+/g, ' ').replace(/\[\^(\d+)\]/g, function (_, n) { return N.ref(n); });
      }
      if (el.nodeType !== 1) return '';
      var t = el.tagName.toLowerCase(), inner;
      switch (t) {
        case 'b': case 'strong': return "'''" + kids(el, depth) + "'''";
        case 'i': case 'em': return "''" + kids(el, depth) + "''";
        case 'u': return '<u>' + kids(el, depth) + '</u>';
        case 's': case 'strike': case 'del': return '<s>' + kids(el, depth) + '</s>';
        case 'br': return '<br />';
        case 'sup':
          if (el.classList.contains('fn') && el.getAttribute('data-n')) return N.ref(el.getAttribute('data-n'));
          return '<sup>' + kids(el, depth) + '</sup>';
        case 'sub': return '<sub>' + kids(el, depth) + '</sub>';
        case 'code': return '<code>' + kids(el, depth) + '</code>';
        case 'a':
          inner = kids(el, depth);
          var href = el.getAttribute('href') || '';
          if (/^https?:/i.test(href)) return '[' + href + ' ' + inner + ']';
          var target = el.getAttribute('title') || el.textContent;
          return target === el.textContent ? '[[' + inner + ']]' : '[[' + target + '|' + inner + ']]';
        case 'p': return '\n' + kids(el, depth).trim() + '\n';
        case 'h1': case 'h2': return '\n== ' + el.textContent.trim() + ' ==\n';
        case 'h3': return '\n=== ' + el.textContent.trim() + ' ===\n';
        case 'h4': return '\n==== ' + el.textContent.trim() + ' ====\n';
        case 'h5': case 'h6': return '\n===== ' + el.textContent.trim() + ' =====\n';
        case 'ul': case 'ol':
          var pre = (depth || '') + (t === 'ul' ? '*' : '#'), out = '\n';
          el.childNodes.forEach(function (li) {
            if (li.nodeType !== 1) return;
            if (li.tagName.toLowerCase() !== 'li') { out += node(li, pre); return; }
            var txt = '', sub = '';
            li.childNodes.forEach(function (c) {
              if (c.nodeType === 1 && /^(ul|ol)$/i.test(c.tagName)) sub += node(c, pre);
              else txt += node(c, pre);
            });
            out += pre + ' ' + txt.trim() + '\n' + sub.replace(/^\n/, '');
          });
          return out;
        case 'blockquote': return '\n<blockquote>' + kids(el, depth).trim() + '</blockquote>\n';
        case 'hr': return '\n----\n';
        case 'figure':
          var img = el.querySelector('img'), cap = el.querySelector('figcaption');
          var align = el.classList.contains('tleft') ? 'left' : (el.classList.contains('tcenter') ? 'center' : 'right');
          return '\n[[File:' + fileName(img && img.getAttribute('src'), 'Image.png') + '|thumb|' + align + (cap ? '|' + kids(cap, depth).trim() : '') + ']]\n';
        case 'img': return '[[File:' + fileName(el.getAttribute('src'), 'Image.png') + '|frameless]]';
        case 'table':
          var o = '\n{| class="' + (el.getAttribute('class') || 'wikitable') + '"\n';
          var capEl = el.querySelector('caption');
          if (capEl) o += '|+ ' + kids(capEl, depth).trim() + '\n';
          el.querySelectorAll('tr').forEach(function (tr) {
            o += '|-\n';
            tr.childNodes.forEach(function (c) {
              if (c.nodeType !== 1) return;
              var tag = c.tagName.toLowerCase();
              if (tag !== 'td' && tag !== 'th') return;
              var attrs = '';
              if (c.getAttribute('colspan')) attrs += 'colspan="' + c.getAttribute('colspan') + '" ';
              if (c.getAttribute('rowspan')) attrs += 'rowspan="' + c.getAttribute('rowspan') + '" ';
              o += (tag === 'th' ? '! ' : '| ') + (attrs ? attrs + '| ' : '') + kids(c, depth).replace(/\n+/g, ' ').trim() + '\n';
            });
          });
          return o + '|}\n';
        case 'caption': case 'thead': case 'tbody': case 'tr': return '';
        case 'span':
          inner = kids(el, depth);
          return el.getAttribute('style') ? '<span style="' + el.getAttribute('style') + '">' + inner + '</span>' : inner;
        case 'div': case 'section': return '\n' + kids(el, depth).trim() + '\n';
        default: return kids(el, depth);
      }
    }
    return kids(root, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function barBox(g, N) {
    var items = (g.items || []).filter(function (it) { return has(it.name); });
    if (!items.length) return '';
    var colors = ['DodgerBlue', 'Crimson', 'Orange', 'ForestGreen', 'Purple', 'DarkCyan', 'HotPink', 'YellowGreen', 'Brown', 'SteelBlue'];
    var title = (g.title || '') + (has(g.year) ? ' (' + g.year + ')' : '');
    if (g.chart === 'pie') {
      var p = ['{{Pie chart', '| thumb = right', '| caption = ' + title];
      items.forEach(function (it, i) { p.push('| label' + (i + 1) + ' = ' + plain(it.name)); p.push('| value' + (i + 1) + ' = ' + rawNum(it.pct)); p.push('| color' + (i + 1) + ' = ' + colors[i % colors.length]); });
      return p.join('\n') + '\n}}';
    }
    if (g.chart === 'table') return '';
    return '{{Bar box\n| title = ' + title + '\n| titlebar = #ddd\n| left1 = ' + I.tl('wGroup', 'en') + '\n| right1 = %\n| float = right\n| bars =\n' +
      items.map(function (it, i) { return '{{bar percent|' + val(it.name, N) + '|' + colors[i % colors.length] + '|' + rawNum(it.pct) + '}}'; }).join('\n') + '\n}}';
  }

  function groupTable(g, N, lang) {
    var items = (g.items || []).filter(function (it) { return has(it.name); });
    if (!items.length) return '';
    var desc = items.some(function (it) { return has(it.desc); });
    var o = '{| class="wikitable sortable"\n|+ ' + (g.title || '') + (has(g.year) ? ' (' + g.year + ')' : '') + '\n! ' + I.tl('wGroup', lang) + ' !! ' + I.tl('wShare', lang) + (desc ? ' !! ' + I.tl('wDescription', lang) : '') + '\n';
    items.forEach(function (it) { o += '|-\n| ' + val(it.name, N) + ' || ' + (has(it.pct) ? it.pct + '%' : '') + (desc ? ' || ' + val(it.desc, N) : '') + '\n'; });
    return o + '|}';
  }

  function econTable(s, N, lang) {
    var ib = s.ib, rows = [];
    function add(l, v, y) { if (has(v)) rows.push('|-\n| ' + l + ' || ' + val(v, N) + ' || ' + (y || '')); }
    add(I.tl('wGdpPpp', lang), ib.gdpPpp, ib.gdpPppYear);
    add(I.tl('wGdpPpp', lang) + ' — ' + I.tl('wPerCapita', lang), ib.gdpPppPc, ib.gdpPppYear);
    add(I.tl('wGdpNom', lang), ib.gdpNom, ib.gdpNomYear);
    add(I.tl('wGdpNom', lang) + ' — ' + I.tl('wPerCapita', lang), ib.gdpNomPc, ib.gdpNomYear);
    (s.econ.indicators || []).forEach(function (it) { if (has(it.label)) add(val(it.label, N), it.value, it.year); });
    add(I.tl('wGini', lang), plain(ib.gini), ib.giniYear);
    add(I.tl('wHdi', lang), plain(ib.hdi), ib.hdiYear);
    if (has(ib.currency)) add(I.tl('wCurrency', lang), ib.currency + (has(ib.currencyCode) ? ' (' + ib.currencyCode + ')' : ''), '');
    if (!rows.length) return '';
    return '{| class="wikitable"\n! ' + I.tl('wIndicator', lang) + ' !! ' + I.tl('wValue', lang) + ' !! ' + I.tl('wYear', lang) + '\n' + rows.join('\n') + '\n|}';
  }

  function timelineTable(s, N, lang) {
    var ev = (s.timeline || []).filter(function (e) { return has(e.date) || has(e.title); });
    if (!ev.length) return '';
    return '{| class="wikitable"\n|+ ' + I.tl('wTimelineOf', lang, { n: R.commonName(s) }) + '\n! ' + I.tl('wDate', lang) + ' !! ' + I.tl('wEvent', lang) + ' !! ' + I.tl('wDescription', lang) + '\n' +
      ev.map(function (e) { return '|-\n| ' + val(e.date, N) + ' || ' + val(e.title, N) + ' || ' + val(e.desc, N); }).join('\n') + '\n|}';
  }

  function membersTable(s, N, lang) {
    var m = (s.members.list || []).filter(function (x) { return has(x.name); });
    if (!m.length) return '';
    return '{| class="wikitable sortable"\n! ' + I.tl('wOrganization', lang) + ' !! ' + I.tl('wSince', lang) + ' !! ' + I.tl('wRole', lang) + '\n' +
      m.map(function (x) { return '|-\n| ' + val(x.name, N) + (has(x.abbr) ? ' (' + x.abbr + ')' : '') + ' || ' + val(x.since, N) + ' || ' + val(x.role, N); }).join('\n') + '\n|}';
  }

  function navbox(s, N, lang) {
    var m = (s.members.list || []).filter(function (x) { return has(x.name); });
    if (!m.length || !s.members.navbox) return '';
    var groups = {}, order = [];
    m.forEach(function (x) { var k = plain(x.role) || '—'; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(x); });
    var o = '{{Navbox\n| name = ' + R.commonName(s) + ' international memberships\n| title = ' + I.tl('wMembershipsOf', lang, { n: R.commonName(s) }) + '\n';
    order.forEach(function (k, i) {
      o += '| group' + (i + 1) + ' = ' + k + '\n| list' + (i + 1) + ' = {{flatlist|\n' + groups[k].map(function (x) { return '* ' + val(x.name, N); }).join('\n') + '\n}}\n';
    });
    return o + '}}';
  }

  function sideBox(b, N) {
    var o = '{{Infobox\n| title = ' + val(b.title, N) + '\n', k = 0;
    (b.rows || []).forEach(function (c) {
      k++;
      if (c.type === 'header') o += '| header' + k + ' = ' + val(c.label || c.value, N) + '\n';
      else if (c.type === 'full') o += '| data' + k + ' = ' + val(c.value || c.label, N) + '\n';
      else o += '| label' + k + ' = ' + val(c.label, N) + '\n| data' + k + ' = ' + val(c.value, N) + '\n';
    });
    return o + '}}';
  }

  function cats(s) {
    return String(s.page.categories || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).map(function (c) { return '[[Category:' + c + ']]'; }).join('\n');
  }

  function page(s) {
    var N = new Notes(s), lang = R.pageLang(s), name = R.commonName(s), out = [];
    if (has(s.page.hatnote)) out.push('{{Hatnote|' + val(s.page.hatnote, N) + '}}');
    out.push(infobox(s, N));
    (s.boxes || []).forEach(function (b) { if (b.placement === 'article' && !has(b.section)) out.push(sideBox(b, N)); });
    out.push(htmlToWiki(s.page.lead, N));
    (s.page.sections || []).forEach(function (sec) {
      var eq = new Array((Math.min(Math.max(+sec.level || 2, 2), 5)) + 1).join('=');
      out.push(eq + ' ' + plain(sec.title) + ' ' + eq);
      (s.boxes || []).forEach(function (b) { if (b.placement === 'article' && b.section === sec.id) out.push(sideBox(b, N)); });
      if (sec.widget === 'demo') out.push('{{Main|' + I.tl('wDemographicsOf', lang, { n: name }) + '}}');
      if (sec.widget === 'econ') out.push('{{Main|' + I.tl('wEconomyOf', lang, { n: name }) + '}}');
      var body = htmlToWiki(sec.html, N);
      if (body) out.push(body);
      if (sec.widget === 'demo') (s.demo.groups || []).forEach(function (g) { var x = barBox(g, N) || groupTable(g, N, lang); if (x) out.push(x); });
      if (sec.widget === 'econ') { var e = econTable(s, N, lang); if (e) out.push(e); }
      if (sec.widget === 'timeline') { var t = timelineTable(s, N, lang); if (t) out.push(t); }
      if (sec.widget === 'members') { var m = membersTable(s, N, lang); if (m) out.push(m); }
    });
    if ((s.notes || []).length) {
      // make sure every note appears even if never referenced
      var rest = s.notes.map(function (x, i) { return N.used[i + 1] ? '' : N.ref(i + 1); }).join('');
      out.push('== ' + I.tl('wNotes', lang) + ' ==\n' + (rest ? '<!-- unreferenced notes -->' + rest + '\n' : '') + '{{notelist}}');
    }
    var nb = navbox(s, N, lang); if (nb) out.push(nb);
    var c = cats(s); if (c) out.push(c);
    return out.filter(function (x) { return has(x); }).join('\n\n') + '\n';
  }

  function demoPage(s) {
    var N = new Notes(s), lang = R.pageLang(s), out = [];
    out.push(htmlToWiki(s.demo.intro, N));
    (s.demo.groups || []).forEach(function (g) {
      out.push('== ' + (g.title || '—') + ' ==');
      if (has(g.text)) out.push(val(g.text, N));
      var b = barBox(g, N); if (b) out.push(b);
      var t = groupTable(g, N, lang); if (t) out.push(t);
    });
    if (Object.keys(N.used).length) out.push('== ' + I.tl('wNotes', lang) + ' ==\n{{notelist}}');
    return out.filter(has).join('\n\n') + '\n';
  }

  function econPage(s) {
    var N = new Notes(s), lang = R.pageLang(s), out = [];
    out.push(htmlToWiki(s.econ.intro, N));
    var t = econTable(s, N, lang); if (t) out.push('== ' + I.tl('wIndicators', lang) + ' ==\n' + t);
    var m = membersTable(s, N, lang); if (m) out.push('== ' + I.tl('wMemberships', lang) + ' ==\n' + m);
    if (Object.keys(N.used).length) out.push('== ' + I.tl('wNotes', lang) + ' ==\n{{notelist}}');
    return out.filter(has).join('\n\n') + '\n';
  }

  window.WNE_WIKITEXT = {
    infobox: function (s) { var N = new Notes(s); var ibx = infobox(s, N); return ibx + (Object.keys(N.used).length ? '\n\n{{notelist}}' : '') + '\n'; },
    page: page, demoPage: demoPage, econPage: econPage, htmlToWiki: htmlToWiki
  };
})();
