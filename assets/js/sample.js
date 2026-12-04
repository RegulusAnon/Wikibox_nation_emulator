/* Wikibox Nation Emulator — data model, blank state and sample polity (fictional).
 * Powered by Patheon Team */
(function () {
  'use strict';

  function svgUri(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }

  // Original artwork for the fictional sample nation (no third-party assets).
  var FLAG = svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#0b5e6b"/><rect y="200" width="900" height="200" fill="#fff"/><rect y="400" width="900" height="200" fill="#a4161a"/><path d="M0 0 L380 300 L0 600Z" fill="#14213d"/><g transform="translate(130 300)" fill="#f2b705"><circle r="58"/><g id="r"><path d="M0-112 L13-70 L-13-70Z"/></g><use href="#r" transform="rotate(30)"/><use href="#r" transform="rotate(60)"/><use href="#r" transform="rotate(90)"/><use href="#r" transform="rotate(120)"/><use href="#r" transform="rotate(150)"/><use href="#r" transform="rotate(180)"/><use href="#r" transform="rotate(210)"/><use href="#r" transform="rotate(240)"/><use href="#r" transform="rotate(270)"/><use href="#r" transform="rotate(300)"/><use href="#r" transform="rotate(330)"/></g></svg>');
  var COA = svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><path d="M100 6 L190 30 L190 120 C190 180 140 215 100 234 C60 215 10 180 10 120 L10 30Z" fill="#14213d" stroke="#f2b705" stroke-width="6"/><path d="M22 120 L178 120 L178 125 C176 175 136 205 100 222 C64 205 24 175 22 125Z" fill="#0b5e6b"/><path d="M28 150 q18-12 36 0 t36 0 t36 0 t36 0" stroke="#fff" stroke-width="6" fill="none"/><path d="M36 178 q16-10 32 0 t32 0 t32 0 t32 0" stroke="#fff" stroke-width="6" fill="none"/><g transform="translate(100 78)" fill="#f2b705"><circle r="26"/><g stroke="#f2b705" stroke-width="6"><line y1="-34" y2="-48"/><line y1="34" y2="48"/><line x1="-34" x2="-48"/><line x1="34" x2="48"/><line x1="24" y1="-24" x2="34" y2="-34"/><line x1="-24" y1="-24" x2="-34" y2="-34"/><line x1="24" y1="24" x2="34" y2="34"/><line x1="-24" y1="24" x2="-34" y2="34"/></g></g><path d="M60 12 L70 0 L80 12 L90 0 L100 12 L110 0 L120 12 L130 0 L140 12" fill="none" stroke="#f2b705" stroke-width="5"/></svg>');
  var MAP = svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><clipPath id="g"><circle cx="200" cy="200" r="190"/></clipPath></defs><circle cx="200" cy="200" r="190" fill="#b5d3e7"/><g clip-path="url(#g)" fill="#dfdfdf" stroke="#fff" stroke-width="2"><path d="M40 90 C90 60 160 70 200 110 C230 140 300 120 340 150 C380 180 380 260 330 290 C290 315 250 290 220 320 C190 350 120 360 90 320 C60 280 20 240 30 180Z"/><path d="M250 30 C290 20 340 40 360 80 C330 100 290 90 260 70Z"/></g><path d="M150 170 C175 150 215 160 228 185 C240 210 225 245 195 252 C165 258 140 235 138 210 C136 192 140 180 150 170Z" fill="#1f7a3a" stroke="#fff" stroke-width="2"/><circle cx="200" cy="200" r="190" fill="none" stroke="#888" stroke-width="2"/></svg>');

  function uid() { return 's' + Math.random().toString(36).slice(2, 9); }

  function blank() {
    return {
      v: 1,
      ib: {
        officialName: '', commonName: '', nativeName: '', formerNames: '', status: 'sovereign', statusCustom: '',
        flag: '', flagCaption: '', coa: '', coaCaption: '', motto: '', mottoTr: '', anthem: '', anthemNote: '',
        map: '', mapCaption: '', website: '', preceded: '', succeeded: '',
        capital: '', coords: '', largestCity: '', offLang: '', recLang: '', demonym: '',
        gov: '', leaders: [], legislature: '', upper: '', lower: '', estabTitle: '', estab: [],
        areaTotal: '', areaRank: '', areaLand: '', areaWater: '', waterPct: '',
        popEst: '', popEstYear: '', popEstRank: '', popCensus: '', popCensusYear: '', density: '', densityRank: '',
        gdpPpp: '', gdpPppYear: '', gdpPppRank: '', gdpPppPc: '', gdpPppPcRank: '',
        gdpNom: '', gdpNomYear: '', gdpNomRank: '', gdpNomPc: '', gdpNomPcRank: '',
        gini: '', giniYear: '', hdi: '', hdiYear: '', currency: '', currencyCode: '',
        tz: '', utc: '', dst: '', dateFmt: '', drive: '', calling: '', iso: '', tld: '',
        custom: [], width: 22, headerColor: ''
      },
      demo: { intro: '', groups: [
        { title: '', year: '', chart: 'bar', ibLabel: '', text: '', items: [] }
      ] },
      econ: { intro: '', indicators: [] },
      members: { list: [], navbox: true },
      timeline: [],
      notes: [],
      boxes: [],
      page: { title: '', lang: '', site: 'Wikibox Nation', hatnote: '', lead: '', toc: true, sections: [], categories: '' }
    };
  }

  function sample(lang) {
    var pt = lang === 'pt';
    function T(en, p) { return pt ? p : en; }
    var s = blank();
    var ib = s.ib;
    ib.officialName = T('Federal Republic of Aurelia', 'República Federativa da Aurélia');
    ib.commonName = T('Aurelia', 'Aurélia');
    ib.nativeName = "''República Federal d'Aurèlia''";
    ib.formerNames = T('Aurelian Commonwealth (1821–1889)', 'Comunidade Aureliana (1821–1889)');
    ib.status = 'sovereign';
    ib.flag = FLAG; ib.flagCaption = ''; ib.coa = COA; ib.coaCaption = '';
    ib.motto = 'Lux et Concordia'; ib.mottoTr = T('"Light and Harmony"', '"Luz e Harmonia"');
    ib.anthem = T('[[Hymn of the Rising Sun]]', '[[Hino do Sol Nascente]]');
    ib.map = MAP; ib.mapCaption = T('Location of Aurelia (dark green)', 'Localização da Aurélia (em verde-escuro)');
    ib.capital = '[[Solenne]]'; ib.coords = "42°18′N 14°52′E";
    ib.largestCity = '[[Port Varenne]]';
    ib.offLang = T('[[Aurelian language|Aurelian]]\n[[Portuguese language|Portuguese]]', '[[Língua aureliana|Aureliano]]\n[[Língua portuguesa|Português]]');
    ib.recLang = T('* [[Varennic]]\n* [[Coastal Creole]][^1]', '* [[Varênico]]\n* [[Crioulo costeiro]][^1]');
    ib.demonym = T('Aurelian', 'Aureliano(a)');
    ib.gov = T('[[Federal republic|Federal]] [[Presidential system|presidential]] [[republic]]', '[[República federal|Federal]] [[Presidencialismo|presidencialista]] [[república]]');
    ib.leaders = [
      { title: T('[[President of Aurelia|President]]', '[[Presidente da Aurélia|Presidente]]'), name: '[[Helena Marisol Duarte]]' },
      { title: T('[[Vice President of Aurelia|Vice President]]', '[[Vice-presidente da Aurélia|Vice-presidente]]'), name: '[[Tomas Ferrand]]' },
      { title: T('[[Speaker of the Assembly|Speaker]]', '[[Presidente da Assembleia]]'), name: '[[Ines Calvo]]' }
    ];
    ib.legislature = T('[[Federal Congress (Aurelia)|Federal Congress]]', '[[Congresso Federal (Aurélia)|Congresso Federal]]');
    ib.upper = T('[[Senate of Aurelia|Senate]]', '[[Senado da Aurélia|Senado]]');
    ib.lower = T('[[National Assembly (Aurelia)|National Assembly]]', '[[Assembleia Nacional (Aurélia)|Assembleia Nacional]]');
    ib.estabTitle = T('Independence', 'Independência');
    ib.estab = [
      { event: T('from the [[Kingdom of Castrelle]]', 'do [[Reino de Castrelle]]'), date: T('14 May 1821', '14 de maio de 1821') },
      { event: T('Republic proclaimed', 'Proclamação da República'), date: T('2 March 1889', '2 de março de 1889') },
      { event: T('Current constitution', 'Constituição atual'), date: T('5 October 1988', '5 de outubro de 1988') }
    ];
    ib.areaTotal = '312450'; ib.areaRank = T('68th', '68º'); ib.areaWater = ''; ib.waterPct = '2.4';
    ib.popEst = '38512000'; ib.popEstYear = '2025'; ib.popEstRank = T('37th', '37º');
    ib.popCensus = '37104882'; ib.popCensusYear = '2020'; ib.densityRank = T('82nd', '82º');
    ib.gdpPpp = T('$1.214 trillion', 'US$ 1,214 trilhão'); ib.gdpPppYear = '2025'; ib.gdpPppRank = T('29th', '29º');
    ib.gdpPppPc = T('$31,522', 'US$ 31.522'); ib.gdpPppPcRank = T('54th', '54º');
    ib.gdpNom = T('$742 billion', 'US$ 742 bilhões'); ib.gdpNomYear = '2025'; ib.gdpNomRank = T('24th', '24º');
    ib.gdpNomPc = T('$19,267', 'US$ 19.267'); ib.gdpNomPcRank = T('61st', '61º');
    ib.gini = T('34.1 <span style="color:#fc0">medium</span>', '34,1 <span style="color:#fc0">médio</span>'); ib.giniYear = '2023';
    ib.hdi = T('0.861 <span style="color:#090">very high</span>', '0,861 <span style="color:#090">muito alto</span>'); ib.hdiYear = '2023';
    ib.currency = T('[[Aurelian sol]] (₳)', '[[Sol aureliano]] (₳)'); ib.currencyCode = 'AUS';
    ib.tz = 'UTC+1 (AUT)'; ib.dst = 'UTC+2 (AUST)';
    ib.dateFmt = T('dd/mm/yyyy', 'dd/mm/aaaa'); ib.drive = T('right', 'direita');
    ib.calling = '+389'; ib.iso = 'AU-X'; ib.tld = '.au.x[^2]';
    ib.website = 'gov.aurelia.example';
    ib.custom = [{ type: 'row', label: T('National day', 'Data nacional'), value: T('14 May', '14 de maio') }];

    s.demo.intro = T('<p>The <b>demographics of Aurelia</b> are shaped by centuries of coastal trade, inland agricultural settlement and twentieth-century industrial migration. Most of the population lives along the southern coast and the Varenne river valley.</p>',
      '<p>A <b>demografia da Aurélia</b> foi moldada por séculos de comércio costeiro, colonização agrícola do interior e migração industrial no século XX. A maior parte da população vive no litoral sul e no vale do rio Varenne.</p>');
    s.demo.groups = [
      { title: T('Ethnic groups', 'Grupos étnicos'), year: '2020', chart: 'bar', ibLabel: T('Ethnic groups', 'Grupos étnicos'),
        text: T('The 2020 census allowed self-identification with one primary ethnic group.', 'O censo de 2020 permitiu a autoidentificação com um grupo étnico principal.'),
        items: [
          { name: T('Aurelians', 'Aurelianos'), pct: '71.2', desc: T('Descendants of the founding coastal communities.', 'Descendentes das comunidades costeiras fundadoras.') },
          { name: T('Varennics', 'Varênicos'), pct: '14.6', desc: T('Concentrated in the northern highlands.', 'Concentrados nas terras altas do norte.') },
          { name: T('Castrellans', 'Castrelanos'), pct: '7.9', desc: '' },
          { name: T('Others', 'Outros'), pct: '6.3', desc: '' }
        ] },
      { title: T('Race', 'Raça / cor'), year: '2020', chart: 'pie', ibLabel: '',
        text: T('Racial categories follow the federal statistics office classification.', 'As categorias seguem a classificação do instituto federal de estatística.'),
        items: [
          { name: T('White', 'Branca'), pct: '48.3', desc: '' },
          { name: T('Mixed', 'Parda / mista'), pct: '36.1', desc: '' },
          { name: T('Black', 'Preta'), pct: '9.4', desc: '' },
          { name: T('Asian', 'Amarela'), pct: '4.2', desc: '' },
          { name: T('Indigenous', 'Indígena'), pct: '2.0', desc: '' }
        ] },
      { title: T('Religion', 'Religião'), year: '2020', chart: 'bar', ibLabel: T('Religion', 'Religião'),
        text: T('Aurelia is a secular state; freedom of religion is guaranteed by the constitution.', 'A Aurélia é um Estado laico; a liberdade religiosa é garantida pela constituição.'),
        items: [
          { name: T('[[Christianity]]', '[[Cristianismo]]'), pct: '62.5', desc: '' },
          { name: T('No religion', 'Sem religião'), pct: '27.8', desc: '' },
          { name: T('[[Solar tradition]]', '[[Tradição solar]]'), pct: '5.1', desc: '' },
          { name: T('Other', 'Outras'), pct: '4.6', desc: '' }
        ] }
    ];

    s.econ.intro = T('<p>The <b>economy of Aurelia</b> is a diversified, upper-middle-income mixed economy built on shipping, agriculture, renewable energy and a growing technology sector.</p>',
      '<p>A <b>economia da Aurélia</b> é uma economia mista diversificada, de renda média-alta, baseada em transporte marítimo, agricultura, energia renovável e um setor de tecnologia em expansão.</p>');
    s.econ.indicators = [
      { label: T('Government revenue', 'Receita do governo'), value: T('$228 billion', 'US$ 228 bilhões'), year: '2024', ib: false },
      { label: T('Public debt', 'Dívida pública'), value: T('58.3% of GDP', '58,3% do PIB'), year: '2024', ib: true },
      { label: T('Budget balance', 'Saldo orçamentário'), value: T('−2.1% of GDP', '−2,1% do PIB'), year: '2024', ib: false },
      { label: T('Inflation (CPI)', 'Inflação (IPC)'), value: '3.4%', year: '2024', ib: false },
      { label: T('Unemployment', 'Desemprego'), value: '6.8%', year: '2024', ib: false },
      { label: T('Foreign reserves', 'Reservas internacionais'), value: T('$96 billion', 'US$ 96 bilhões'), year: '2024', ib: false }
    ];

    s.members.list = [
      { name: T('[[United Nations]]', '[[Organização das Nações Unidas]]'), abbr: T('UN', 'ONU'), since: '1946', role: T('Member state', 'Estado-membro') },
      { name: T('[[Coastal Trade Union]]', '[[União Comercial Costeira]]'), abbr: 'CTU', since: '1974', role: T('Founding member', 'Membro fundador') },
      { name: T('[[World Trade Organization]]', '[[Organização Mundial do Comércio]]'), abbr: T('WTO', 'OMC'), since: '1995', role: T('Member', 'Membro') },
      { name: T('[[Southern Defence Pact]]', '[[Pacto de Defesa do Sul]]'), abbr: 'SDP', since: '2009', role: T('Observer', 'Observador') }
    ];

    s.timeline = [
      { date: '1488', title: T('First settlement', 'Primeiro assentamento'), desc: T('Founding of the port of Varenne.', 'Fundação do porto de Varenne.') },
      { date: '1821', title: T('Independence', 'Independência'), desc: T('Break from the Kingdom of Castrelle.', 'Ruptura com o Reino de Castrelle.') },
      { date: '1889', title: T('Republic', 'República'), desc: T('End of the Commonwealth; republic proclaimed.', 'Fim da Comunidade; proclamação da república.') },
      { date: '1946', title: T('UN membership', 'Entrada na ONU'), desc: '' },
      { date: '1988', title: T('New constitution', 'Nova constituição'), desc: T('Current federal constitution adopted.', 'Adoção da atual constituição federal.') },
      { date: '2009', title: T('Energy transition', 'Transição energética'), desc: T('National renewable energy plan launched.', 'Lançamento do plano nacional de energia renovável.') }
    ];

    s.notes = [
      { text: T('Recognized as a regional language in the provinces of Varenne and Litoral.', 'Reconhecido como língua regional nas províncias de Varenne e Litoral.') },
      { text: T('Fictional top-level domain used for the sample.', 'Domínio fictício usado no exemplo.') },
      { text: T('Estimate by the Federal Statistics Office.', 'Estimativa do Instituto Federal de Estatística.') }
    ];

    s.boxes = [
      { title: T('Administrative divisions', 'Divisões administrativas'), placement: 'article', section: 'politics', color: '#c9d6ec', rows: [
        { type: 'row', label: T('Provinces', 'Províncias'), value: '12' },
        { type: 'row', label: T('Federal district', 'Distrito federal'), value: '1' },
        { type: 'row', label: T('Municipalities', 'Municípios'), value: '1,284' }
      ] }
    ];

    var P = s.page;
    P.site = 'Wikibox Nation';
    P.hatnote = T('This article is about the fictional federal republic. For the coastal region, see [[Aurelia (region)]].', 'Este artigo é sobre a república federal fictícia. Para a região costeira, veja [[Aurélia (região)]].');
    P.lead = T('<p><b>Aurelia</b>, officially the <b>Federal Republic of Aurelia</b>, is a country on the southern coast of the Inner Sea. It covers an area of 312,450 km² and has a population of about 38.5 million.[^3] Its capital is <a class="wl">Solenne</a> and its largest city is <a class="wl">Port Varenne</a>.</p><p>Aurelia gained independence in 1821 and became a federal republic in 1889. It is a founding member of the <a class="wl">Coastal Trade Union</a> and a member of the <a class="wl">United Nations</a>.</p>',
      '<p>A <b>Aurélia</b>, oficialmente <b>República Federativa da Aurélia</b>, é um país na costa sul do Mar Interior. Tem uma área de 312.450 km² e uma população de cerca de 38,5 milhões de habitantes.[^3] Sua capital é <a class="wl">Solenne</a> e sua maior cidade é <a class="wl">Port Varenne</a>.</p><p>A Aurélia tornou-se independente em 1821 e república federal em 1889. É membro fundador da <a class="wl">União Comercial Costeira</a> e membro das <a class="wl">Nações Unidas</a>.</p>');
    P.sections = [
      { id: 'history', title: T('History', 'História'), level: 2, widget: 'timeline', html: T('<p>The coast was settled by seafaring communities in the late fifteenth century. After three centuries of rule from Castrelle, a coalition of port cities declared independence in 1821.</p>', '<p>O litoral foi colonizado por comunidades marítimas no fim do século XV. Após três séculos de domínio de Castrelle, uma coalizão de cidades portuárias declarou independência em 1821.</p>') },
      { id: 'geography', title: T('Geography', 'Geografia'), level: 2, widget: '', html: T('<p>Aurelia stretches from the Inner Sea coast to the Varennic Highlands, whose highest point, Mount Clair, reaches 3,104 m.</p>', '<p>A Aurélia estende-se do litoral do Mar Interior até as Terras Altas Varênicas, cujo ponto mais alto, o Monte Clair, atinge 3.104 m.</p>') },
      { id: 'climate', title: T('Climate', 'Clima'), level: 3, widget: '', html: T('<p>The coast has a Mediterranean climate; the highlands are temperate with snowy winters.</p>', '<p>O litoral tem clima mediterrânico; as terras altas são temperadas, com invernos nevados.</p>') },
      { id: 'politics', title: T('Politics', 'Política'), level: 2, widget: '', html: T('<p>Aurelia is a federal presidential republic. The president is both head of state and head of government and is elected for a five-year term.</p>', '<p>A Aurélia é uma república federal presidencialista. O presidente é chefe de Estado e de governo, eleito para um mandato de cinco anos.</p>') },
      { id: 'foreign', title: T('Foreign relations', 'Relações exteriores'), level: 3, widget: 'members', html: '' },
      { id: 'economy', title: T('Economy', 'Economia'), level: 2, widget: 'econ', html: T('<p>Shipping, agriculture and renewable energy are the main sectors of the economy.</p>', '<p>Transporte marítimo, agricultura e energia renovável são os principais setores da economia.</p>') },
      { id: 'demographics', title: T('Demographics', 'Demografia'), level: 2, widget: 'demo', html: T('<p>According to the 2020 census, Aurelia had 37,104,882 inhabitants.</p>', '<p>Segundo o censo de 2020, a Aurélia tinha 37.104.882 habitantes.</p>') },
      { id: 'culture', title: T('Culture', 'Cultura'), level: 2, widget: '', html: T('<p>Aurelian culture blends coastal, highland and immigrant traditions. The Festival of Light, held each summer solstice, is the most important national celebration.</p>', '<p>A cultura aureliana mistura tradições costeiras, das terras altas e de imigrantes. O Festival da Luz, realizado a cada solstício de verão, é a principal celebração nacional.</p>') }
    ];
    P.categories = T('Countries of the Inner Sea\nFederal republics\nFictional countries', 'Países do Mar Interior\nRepúblicas federais\nPaíses fictícios');
    return s;
  }

  // Fill missing keys of a loaded/old state from the blank template.
  function normalize(obj) {
    var b = blank();
    function merge(t, src) {
      if (!src || typeof src !== 'object') return t;
      for (var k in t) {
        if (!(k in src)) continue;
        if (Array.isArray(t[k])) t[k] = Array.isArray(src[k]) ? src[k] : t[k];
        else if (t[k] && typeof t[k] === 'object') merge(t[k], src[k]);
        else t[k] = src[k];
      }
      return t;
    }
    var out = merge(b, obj);
    (out.page.sections || []).forEach(function (s) { if (!s.id) s.id = uid(); });
    return out;
  }

  window.WNE_DATA = { blank: blank, sample: sample, normalize: normalize, uid: uid };
})();
