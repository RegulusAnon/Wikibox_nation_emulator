/* Wikibox Nation Emulator — editor panel (forms, lists, rich text, images).
 * Powered by Patheon Team */
(function () {
  'use strict';
  var I = window.I18N, R = window.WNE_RENDER;
  var t = function (k, v) { return I.t(k, v); };
  var App; // set by init

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    (kids || []).forEach(function (c) { if (c == null || c === false) return; el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }

  /* ---------- state path helpers ---------- */
  function get(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, App.state);
  }
  function set(path, value, opts) {
    var ks = path.split('.'), o = App.state;
    for (var i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; }
    o[ks[ks.length - 1]] = value;
    App.changed(opts);
  }

  /* ---------- field components ---------- */
  function field(labelKey, control, hint, cls) {
    return h('label', { class: 'fld' + (cls ? ' ' + cls : '') }, [
      h('span', { class: 'fld-l', text: I.has(labelKey) ? t(labelKey) : labelKey }),
      control,
      hint ? h('small', { class: 'fld-h', text: hint }) : null
    ]);
  }
  function text(path, labelKey, o) {
    o = o || {};
    var v = get(path); v = v == null ? '' : v;
    var ctl = o.rows ? h('textarea', { rows: o.rows, value: v, placeholder: o.ph || '', 'data-path': path, oninput: function (e) { set(path, e.target.value); } })
      : h('input', { type: o.type || 'text', value: v, placeholder: o.ph || '', step: o.type === 'number' ? 'any' : null, 'data-path': path, oninput: function (e) { set(path, e.target.value); } });
    if (o.bare) return ctl;
    return field(labelKey, ctl, o.hint, o.cls);
  }
  function select(path, labelKey, options, o) {
    o = o || {};
    var v = get(path);
    var ctl = h('select', { 'data-path': path, onchange: function (e) { set(path, e.target.value); if (o.rerender) render(); } },
      options.map(function (op) { return h('option', { value: op[0], selected: String(op[0]) === String(v) ? 'selected' : null, text: I.has(op[1]) ? t(op[1]) : op[1] }); }));
    if (o.bare) return ctl;
    return field(labelKey, ctl, o.hint, o.cls);
  }
  function check(path, labelKey, o) {
    o = o || {};
    var ctl = h('input', { type: 'checkbox', checked: !!get(path), onchange: function (e) { set(path, e.target.checked); } });
    if (o.bare) return h('label', { class: 'chk-bare', title: t(labelKey) }, [ctl]);
    return h('label', { class: 'chk' }, [ctl, h('span', { text: t(labelKey) })]);
  }

  function readImage(file, cb) {
    var r = new FileReader();
    r.onload = function () {
      var data = r.result;
      if (/svg/.test(file.type) || /gif/.test(file.type)) return cb(data);
      var img = new Image();
      img.onload = function () {
        var max = 1200, w = img.naturalWidth, hh = img.naturalHeight;
        if (w <= max && hh <= max && file.size < 400000) return cb(data);
        var k = Math.min(1, max / Math.max(w, hh));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(/png|webp/.test(file.type) ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = function () { cb(data); };
      img.src = data;
    };
    r.readAsDataURL(file);
  }

  function image(path, labelKey) {
    var v = get(path) || '';
    var thumb = h('div', { class: 'img-thumb' }, [v ? h('img', { src: v, alt: '' }) : h('span', { text: '—' })]);
    var url = h('input', { type: 'url', placeholder: t('imgUrl'), value: /^data:/.test(v) ? '' : v, oninput: function (e) { set(path, e.target.value.trim()); refresh(); } });
    var file = h('input', { type: 'file', accept: 'image/*', class: 'hidden', onchange: function (e) {
      var f = e.target.files[0]; if (!f) return;
      readImage(f, function (d) { set(path, d); url.value = ''; refresh(); });
    } });
    function refresh() { var nv = get(path); thumb.innerHTML = ''; thumb.appendChild(nv ? h('img', { src: nv, alt: '' }) : h('span', { text: '—' })); }
    return h('div', { class: 'fld' }, [
      h('span', { class: 'fld-l', text: t(labelKey) }),
      h('div', { class: 'img-row' }, [thumb, h('div', { class: 'img-ctl' }, [
        h('div', { class: 'btnrow' }, [
          h('button', { type: 'button', class: 'btn sm', onclick: function () { file.click(); }, text: '⬆ ' + t('imgUpload') }),
          h('button', { type: 'button', class: 'btn sm ghost', onclick: function () { set(path, ''); url.value = ''; refresh(); }, text: t('imgClear') })
        ]), url, file])])
    ]);
  }

  /* ---------- rich text editor ---------- */
  function rich(path, labelKey, o) {
    o = o || {};
    var area = h('div', { class: 'rte-area', contenteditable: 'true', 'data-rich': path, html: get(path) || '' });
    var src = h('textarea', { class: 'rte-src hidden', rows: 10 });
    function sync() { set(path, area.innerHTML); }
    area.addEventListener('input', sync);
    area.addEventListener('paste', function (e) {
      // paste as clean HTML (sanitized) to avoid foreign styles/scripts
      var html = e.clipboardData && e.clipboardData.getData('text/html');
      if (html) { e.preventDefault(); document.execCommand('insertHTML', false, R.sanitize(html).replace(/ style="[^"]*"/g, '').replace(/ class="(?!wl|thumb|wikitable)[^"]*"/g, '')); }
    });
    src.addEventListener('input', function () { area.innerHTML = R.sanitize(src.value); set(path, src.value); });
    function cmd(c, arg) { area.focus(); document.execCommand(c, false, arg); sync(); }
    function ins(html) { area.focus(); document.execCommand('insertHTML', false, html); sync(); }
    function B(label, title, fn, cls) {
      return h('button', { type: 'button', class: 'rte-b' + (cls ? ' ' + cls : ''), title: title, html: label, onmousedown: function (e) { e.preventDefault(); }, onclick: fn });
    }
    var bar = h('div', { class: 'rte-bar' }, [
      B('<b>B</b>', 'Bold', function () { cmd('bold'); }),
      B('<i>I</i>', 'Italic', function () { cmd('italic'); }),
      B('<u>U</u>', 'Underline', function () { cmd('underline'); }),
      B('<s>S</s>', 'Strike', function () { cmd('strikeThrough'); }),
      B('x²', 'Superscript', function () { cmd('superscript'); }),
      h('span', { class: 'rte-sep' }),
      B('¶', 'Paragraph', function () { cmd('formatBlock', '<p>'); }),
      B('H3', 'Heading', function () { cmd('formatBlock', '<h3>'); }),
      B('H4', 'Subheading', function () { cmd('formatBlock', '<h4>'); }),
      B('•', 'List', function () { cmd('insertUnorderedList'); }),
      B('1.', 'Numbered list', function () { cmd('insertOrderedList'); }),
      B('❝', 'Quote', function () { cmd('formatBlock', '<blockquote>'); }),
      h('span', { class: 'rte-sep' }),
      B('🔗', 'Link', function () {
        var sel = window.getSelection(), txt = sel ? String(sel) : '';
        var target = prompt(t('rtLinkPrompt'), txt); if (!target) return;
        var label = txt || target;
        if (/^https?:\/\//i.test(target)) ins('<a href="' + R.esc(target) + '">' + R.esc(label) + '</a>');
        else ins('<a class="wl" title="' + R.esc(target) + '">' + R.esc(label) + '</a>');
      }),
      B('🖼', t('rtImage'), function () {
        var url = prompt(t('rtImgPrompt'), '');
        function put(srcv) {
          var cap = prompt(t('rtCaptionPrompt'), '') || '';
          var align = (prompt('right / left / center', 'right') || 'right').toLowerCase();
          var cls = align.indexOf('l') === 0 ? 'thumb tleft' : (align.indexOf('c') === 0 ? 'thumb tcenter' : 'thumb');
          ins('<figure class="' + cls + '"><img src="' + R.esc(srcv) + '" alt="" style="width:220px"><figcaption>' + R.esc(cap) + '</figcaption></figure><p><br></p>');
        }
        if (url) return put(url);
        if (url === null) return;
        var fi = h('input', { type: 'file', accept: 'image/*' });
        fi.onchange = function () { if (fi.files[0]) readImage(fi.files[0], put); };
        fi.click();
      }),
      B('▦', t('rtTable'), function () {
        ins('<table class="wikitable"><caption>Caption</caption><tbody><tr><th>Header</th><th>Header</th><th>Header</th></tr><tr><td>—</td><td>—</td><td>—</td></tr><tr><td>—</td><td>—</td><td>—</td></tr></tbody></table><p><br></p>');
      }),
      B('▭', t('rtBox'), function () {
        ins('<table class="sidebox"><tbody><tr><th colspan="2" style="text-align:center;background:#c9d6ec">Box title</th></tr><tr><th>Label</th><td>Value</td></tr></tbody></table><p><br></p>');
      }),
      B('[a]', t('rtNote'), function () {
        var n = prompt('Footnote # (1, 2, 3…)', String(Math.max(1, (App.state.notes || []).length)));
        if (n && /^\d+$/.test(n)) ins('[^' + n + ']');
      }),
      B('⌫', 'Clear formatting', function () { cmd('removeFormat'); }),
      h('span', { class: 'rte-sep' }),
      B('&lt;/&gt;', t('rtSource'), function (e) {
        var on = src.classList.toggle('hidden');
        area.classList.toggle('hidden', !on);
        e.currentTarget.classList.toggle('on', !on);
        if (!on) src.value = area.innerHTML;
      })
    ]);
    return h('div', { class: 'fld' }, [
      labelKey ? h('span', { class: 'fld-l', text: I.has(labelKey) ? t(labelKey) : labelKey }) : null,
      h('div', { class: 'rte' + (o.tall ? ' tall' : '') }, [bar, area, src])
    ]);
  }

  /* ---------- generic list editor ---------- */
  function list(path, cfg) {
    var arr = get(path);
    if (!Array.isArray(arr)) { arr = []; set(path, arr, { silent: true }); }
    var wrap = h('div', { class: 'lst' + (cfg.cards ? ' cards' : '') });
    arr.forEach(function (item, i) {
      var p = path + '.' + i;
      var tools = h('div', { class: 'lst-tools' }, [
        h('button', { type: 'button', class: 'ib', title: t('up'), text: '↑', disabled: i === 0 ? 'disabled' : null, onclick: function () { move(path, i, -1); } }),
        h('button', { type: 'button', class: 'ib', title: t('down'), text: '↓', disabled: i === arr.length - 1 ? 'disabled' : null, onclick: function () { move(path, i, 1); } }),
        h('button', { type: 'button', class: 'ib del', title: t('remove'), text: '✕', onclick: function () { arr.splice(i, 1); App.changed(); render(); } })
      ]);
      var fields = cfg.cols.map(function (c) {
        var cp = p + '.' + c.k, el;
        if (c.type === 'select') el = select(cp, c.label, c.options, { bare: !cfg.cards, rerender: c.rerender });
        else if (c.type === 'check') el = check(cp, c.label, { bare: !cfg.cards });
        else if (c.type === 'rich') el = rich(cp, c.label);
        else if (c.type === 'list') el = h('div', { class: 'fld' }, [h('span', { class: 'fld-l', text: t(c.label) }), list(cp, c.sub)]);
        else el = text(cp, c.label, { bare: !cfg.cards, rows: c.rows, type: c.type === 'number' ? 'number' : null, ph: cfg.cards ? '' : (I.has(c.label) ? t(c.label) : c.label) });
        if (!cfg.cards) el.style.flex = c.w || '1';
        return el;
      });
      if (cfg.cards) {
        var head = h('div', { class: 'card-h' }, [h('b', { text: '#' + (i + 1) + ' ' + (cfg.title ? R.plain(cfg.title(item)) : '') }), tools]);
        wrap.appendChild(h('div', { class: 'card' }, [head, h('div', { class: 'card-b' + (cfg.grid ? ' grid' : '') }, fields)]));
      } else {
        wrap.appendChild(h('div', { class: 'lst-row' }, fields.concat([tools])));
      }
    });
    wrap.appendChild(h('button', { type: 'button', class: 'btn sm add', text: '+ ' + t(cfg.add || 'add'), onclick: function () { arr.push(cfg.make()); App.changed(); render(); } }));
    return wrap;
  }
  function move(path, i, d) {
    var arr = get(path), j = i + d;
    if (j < 0 || j >= arr.length) return;
    var x = arr[i]; arr[i] = arr[j]; arr[j] = x;
    App.changed(); render();
  }

  function sec(titleKey, kids, o) {
    o = o || {};
    return h('details', { class: 'sec', open: o.closed ? null : 'open' }, [h('summary', { text: I.has(titleKey) ? t(titleKey) : titleKey })].concat([h('div', { class: 'sec-b' + (o.grid ? ' grid' : '') }, kids)]));
  }
  function grid(kids) { return h('div', { class: 'grid' }, kids); }
  function help(txt) { return h('p', { class: 'help', text: txt }); }

  /* ---------- tabs ---------- */
  var TABS = [
    ['general', 'tGeneral'], ['gov', 'tGov'], ['geo', 'tGeo'], ['demo', 'tDemo'], ['econ', 'tEcon'], ['codes', 'tCodes'],
    ['members', 'tMember'], ['timeline', 'tTimeline'], ['notes', 'tNotes'], ['custom', 'tCustom'], ['page', 'tPage']
  ];
  var STATUS = [['sovereign', 'stSovereign'], ['partial', 'stPartial'], ['unrecognized', 'stUnrecognized'], ['proto', 'stProto'], ['territory', 'stTerritory'], ['autonomous', 'stAutonomous'], ['constituent', 'stConstituent'], ['historical', 'stHistorical'], ['micronation', 'stMicronation'], ['custom', 'stCustom']];
  var ROWTYPES = [['row', 'rtRow'], ['sub', 'rtSub'], ['header', 'rtHeader'], ['full', 'rtFull']];

  var builders = {
    general: function () {
      return [
        sec('secNames', [
          text('ib.officialName', 'fOfficial'),
          text('ib.commonName', 'fCommon'),
          text('ib.nativeName', 'fNative', { rows: 2 }),
          text('ib.formerNames', 'fFormer', { rows: 2 }),
          grid([select('ib.status', 'fStatus', STATUS), text('ib.statusCustom', 'fStatusCustom')])
        ]),
        sec('secSymbols', [
          grid([image('ib.flag', 'fFlag'), image('ib.coa', 'fCoa')]),
          grid([text('ib.flagCaption', 'fFlagCaption', { ph: t('wFlag') }), text('ib.coaCaption', 'fCoaCaption', { ph: t('wCoa') })]),
          grid([text('ib.motto', 'fMotto'), text('ib.mottoTr', 'fMottoTr')]),
          grid([text('ib.anthem', 'fAnthem'), text('ib.anthemNote', 'fAnthemNote')]),
          image('ib.map', 'fMap'),
          text('ib.mapCaption', 'fMapCaption'),
          text('ib.website', 'fWebsite'),
          grid([text('ib.preceded', 'fPreceded', { rows: 2 }), text('ib.succeeded', 'fSucceeded', { rows: 2 })])
        ]),
        help(t('markupHelp'))
      ];
    },
    gov: function () {
      return [
        sec('secCapital', [
          grid([text('ib.capital', 'fCapital'), text('ib.coords', 'fCoords')]),
          text('ib.largestCity', 'fLargest'),
          text('ib.offLang', 'fOffLang', { rows: 3 }),
          text('ib.recLang', 'fRecLang', { rows: 3 }),
          text('ib.demonym', 'fDemonym')
        ]),
        sec('secGov', [
          text('ib.gov', 'fGov'),
          h('div', { class: 'fld' }, [h('span', { class: 'fld-l', text: t('fLeaders') }),
            list('ib.leaders', { cols: [{ k: 'title', label: 'fLeaderTitle' }, { k: 'name', label: 'fLeaderName' }], make: function () { return { title: '', name: '' }; } })]),
          text('ib.legislature', 'fLegislature'),
          grid([text('ib.upper', 'fUpper'), text('ib.lower', 'fLower')])
        ]),
        sec('secEstab', [
          text('ib.estabTitle', 'fSovType', { ph: t('wEstab') }),
          list('ib.estab', { cols: [{ k: 'event', label: 'fEvent', w: '1.4' }, { k: 'date', label: 'fDate' }], make: function () { return { event: '', date: '' }; } })
        ]),
        help(t('markupHelp'))
      ];
    },
    geo: function () {
      return [
        sec('secArea', [
          grid([text('ib.areaTotal', 'fAreaTotal', { type: 'number' }), text('ib.areaRank', 'fRank')]),
          grid([text('ib.areaLand', 'fAreaLand', { type: 'number' }), text('ib.areaWater', 'fAreaWaterKm', { type: 'number' })]),
          text('ib.waterPct', 'fWater'),
          help(t('fNumHint'))
        ]),
        sec('secPop', [
          grid([text('ib.popEst', 'fPopEst', { type: 'number' }), text('ib.popEstYear', 'fYear'), text('ib.popEstRank', 'fRank')]),
          grid([text('ib.popCensus', 'fPopCensus', { type: 'number' }), text('ib.popCensusYear', 'fYear')]),
          grid([text('ib.density', 'fDensity'), text('ib.densityRank', 'fRank')])
        ])
      ];
    },
    demo: function () {
      return [
        rich('demo.intro', 'fDemoIntro'),
        h('h4', { class: 'sub', text: t('demoGroups') }),
        list('demo.groups', {
          cards: true, add: 'addGroup', title: function (g) { return g.title || ''; },
          make: function () { return { title: t('newSection'), year: '', chart: 'bar', ibLabel: '', text: '', items: [] }; },
          cols: [
            { k: 'title', label: 'fGroupTitle' }, { k: 'year', label: 'fYear' },
            { k: 'chart', label: 'fChart', type: 'select', options: [['bar', 'chartBar'], ['pie', 'chartPie'], ['table', 'chartTable']] },
            { k: 'ibLabel', label: 'fInfoboxRow' },
            { k: 'text', label: 'fGroupDesc', rows: 2 },
            { k: 'items', label: 'fItemName', type: 'list', sub: { add: 'addItem', cols: [{ k: 'name', label: 'fItemName', w: '1.3' }, { k: 'pct', label: 'fPct', w: '.45' }, { k: 'desc', label: 'fDesc', w: '1.5' }], make: function () { return { name: '', pct: '', desc: '' }; } } }
          ]
        })
      ];
    },
    econ: function () {
      return [
        sec('secGdpPpp', [
          grid([text('ib.gdpPpp', 'fTotal'), text('ib.gdpPppYear', 'fYear'), text('ib.gdpPppRank', 'fRank')]),
          grid([text('ib.gdpPppPc', 'fPerCapita'), text('ib.gdpPppPcRank', 'fPerCapitaRank')])
        ]),
        sec('secGdpNom', [
          grid([text('ib.gdpNom', 'fTotal'), text('ib.gdpNomYear', 'fYear'), text('ib.gdpNomRank', 'fRank')]),
          grid([text('ib.gdpNomPc', 'fPerCapita'), text('ib.gdpNomPcRank', 'fPerCapitaRank')])
        ]),
        sec('secIndices', [
          grid([text('ib.gini', 'fGini'), text('ib.giniYear', 'fYear')]),
          grid([text('ib.hdi', 'fHdi'), text('ib.hdiYear', 'fYear')]),
          grid([text('ib.currency', 'fCurrency'), text('ib.currencyCode', 'fCurrencyCode')])
        ]),
        sec('fIndicators', [
          list('econ.indicators', { cols: [{ k: 'label', label: 'fLabel', w: '1.3' }, { k: 'value', label: 'fValue', w: '1.2' }, { k: 'year', label: 'fYear', w: '.5' }, { k: 'ib', label: 'fShowIb', type: 'check', w: '0 0 26px' }], make: function () { return { label: '', value: '', year: '', ib: false }; } }),
          help('☑ = ' + t('fShowIb'))
        ]),
        rich('econ.intro', 'fEconIntro')
      ];
    },
    codes: function () {
      return [sec('tCodes', [
        grid([text('ib.tz', 'fTz'), text('ib.utc', 'fUtc')]),
        text('ib.dst', 'fDst'),
        grid([text('ib.dateFmt', 'fDateFmt'), text('ib.drive', 'fDrive')]),
        grid([text('ib.calling', 'fCalling'), text('ib.iso', 'fIso'), text('ib.tld', 'fTld')])
      ])];
    },
    members: function () {
      return [
        list('members.list', { cols: [{ k: 'name', label: 'fOrg', w: '1.6' }, { k: 'abbr', label: 'fAbbr', w: '.5' }, { k: 'since', label: 'fSince', w: '.5' }, { k: 'role', label: 'fRole', w: '1' }], make: function () { return { name: '', abbr: '', since: '', role: '' }; } }),
        check('members.navbox', 'fShowNavbox'),
        help(t('markupHelp'))
      ];
    },
    timeline: function () {
      return [
        list('timeline', { cards: true, grid: true, title: function (e) { return (e.date || '') + ' ' + (e.title || ''); }, cols: [{ k: 'date', label: 'fDate' }, { k: 'title', label: 'fTitle' }, { k: 'desc', label: 'fDescription', rows: 2 }], make: function () { return { date: '', title: '', desc: '' }; } })
      ];
    },
    notes: function () {
      var arr = App.state.notes || [];
      return [
        help(t('notesHint')),
        list('notes', { cards: true, title: function (n) { var i = arr.indexOf(n) + 1; return '[^' + i + '] → [' + R.letter(i) + ']'; }, cols: [{ k: 'text', label: 'fNoteText', rows: 2 }], make: function () { return { text: '' }; } })
      ];
    },
    custom: function () {
      var secOpts = [['', 'leadOpt']].concat((App.state.page.sections || []).map(function (s) { return [s.id, R.plain(s.title) || s.id]; }));
      return [
        sec('secTheme', [grid([text('ib.width', 'fIbWidth', { type: 'number' }), h('label', { class: 'fld' }, [h('span', { class: 'fld-l', text: t('fIbHeader') }), h('div', { class: 'color-row' }, [
          h('input', { type: 'color', value: App.state.ib.headerColor || '#c9d6ec', oninput: function (e) { set('ib.headerColor', e.target.value); this.nextSibling.value = e.target.value; } }),
          text('ib.headerColor', '', { bare: true, ph: '#c9d6ec' })])])])]),
        sec('customRows', [list('ib.custom', { cols: [{ k: 'type', label: 'fRowType', type: 'select', options: ROWTYPES, w: '.8' }, { k: 'label', label: 'fLabel' }, { k: 'value', label: 'fValue', w: '1.3' }], make: function () { return { type: 'row', label: '', value: '' }; } })]),
        sec('extraBoxes', [list('boxes', {
          cards: true, add: 'addBox', title: function (b) { return b.title || ''; },
          make: function () { return { title: t('fBoxTitle'), placement: 'article', section: '', color: '#c9d6ec', rows: [{ type: 'row', label: '', value: '' }] }; },
          cols: [
            { k: 'title', label: 'fBoxTitle' },
            { k: 'placement', label: 'fPlacement', type: 'select', options: [['article', 'plArticle'], ['infobox', 'plInfobox']] },
            { k: 'section', label: 'fSection', type: 'select', options: secOpts },
            { k: 'color', label: 'fColor' },
            { k: 'rows', label: 'customRows', type: 'list', sub: { cols: [{ k: 'type', label: 'fRowType', type: 'select', options: ROWTYPES, w: '.8' }, { k: 'label', label: 'fLabel' }, { k: 'value', label: 'fValue', w: '1.3' }], make: function () { return { type: 'row', label: '', value: '' }; } } }
          ]
        })]),
        help(t('markupHelp'))
      ];
    },
    page: function () {
      var langs = [['', '— ' + I.LANG_NAMES[I.getLang()] + ' —']].concat(I.LANGS.map(function (l) { return [l, I.LANG_NAMES[l]]; }));
      return [
        sec('secPageMeta', [
          grid([text('page.title', 'fPageTitle'), select('page.lang', 'fPageLang', langs)]),
          text('page.site', 'fSiteName'),
          text('page.hatnote', 'fHatnote'),
          check('page.toc', 'fShowToc'),
          text('page.categories', 'fCategories', { rows: 3 })
        ]),
        rich('page.lead', 'fLead', { tall: true }),
        h('h4', { class: 'sub', text: t('sections') }),
        list('page.sections', {
          cards: true, add: 'addSection', title: function (s) { return s.title || ''; },
          make: function () { return { id: window.WNE_DATA.uid(), title: t('newSection'), level: 2, widget: '', html: '<p></p>' }; },
          cols: [
            { k: 'title', label: 'fTitle' },
            { k: 'level', label: 'fLevel', type: 'select', options: [['2', 'H2'], ['3', 'H3'], ['4', 'H4']] },
            { k: 'widget', label: 'fWidget', type: 'select', options: [['', 'wgNone'], ['demo', 'wgDemo'], ['econ', 'wgEcon'], ['timeline', 'wgTimeline'], ['members', 'wgMembers']] },
            { k: 'html', label: 'fContent', type: 'rich' }
          ]
        }),
        help(t('markupHelp'))
      ];
    }
  };

  var current = 'general';
  function render() {
    var nav = document.getElementById('etabs'), panel = document.getElementById('epanel');
    if (!nav.childNodes.length) {
      TABS.forEach(function (tb) {
        nav.appendChild(h('button', { type: 'button', class: 'etab', 'data-tab': tb[0], text: t(tb[1]), onclick: function () { current = tb[0]; try { localStorage.setItem('wne.tab', current); } catch (e) { /* ignore */ } panel.scrollTop = 0; render(); } }));
      });
    }
    nav.querySelectorAll('.etab').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-tab') === current); });
    var st = panel.scrollTop;
    panel.innerHTML = '';
    builders[current]().forEach(function (el) { panel.appendChild(el); });
    panel.scrollTop = st;
  }

  // Called when the preview's inline editing changes rich content.
  function syncRich(path) {
    var el = document.querySelector('[data-rich="' + path + '"]');
    if (el && document.activeElement !== el) el.innerHTML = get(path) || '';
  }

  window.WNE_EDITOR = {
    init: function (app) { App = app; try { var tb = localStorage.getItem('wne.tab'); if (tb && builders[tb]) current = tb; } catch (e) { /* ignore */ } render(); },
    render: render, syncRich: syncRich, h: h, get: get, set: set
  };
})();
