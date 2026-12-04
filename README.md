# Wikibox Nation Emulator

**Wikibox Nation Emulator** (also called **Wikibox Polity Emulator**) is a visual editor for infoboxes of countries, nations, states, proto-states, territories, republics, kingdoms, autonomous regions and similar polities. It also emulates a complete encyclopedia-style page, with an article, a demographics page and an economy page, all inside the app.

> **Powered by Patheon Team**

▶ **Open the app (English):** [https://RegulusAnon.github.io/wikibox-nation-emulator/](https://RegulusAnon.github.io/wikibox-nation-emulator/)

All language versions: [English](https://RegulusAnon.github.io/wikibox-nation-emulator/) · [Português](https://RegulusAnon.github.io/wikibox-nation-emulator/pt/) · [Español](https://RegulusAnon.github.io/wikibox-nation-emulator/es/) · [Français](https://RegulusAnon.github.io/wikibox-nation-emulator/fr/) · [Русский](https://RegulusAnon.github.io/wikibox-nation-emulator/ru/)

🌐 **Translations:** [Português](pt/README.md) · [Español](es/README.md) · [Français](fr/README.md) · [Русский](ru/README.md)

---

## Features

- **Faithful infobox look**: the structure, typography, borders, separators, `•` sub-rows and section order of country infoboxes on encyclopedia wikis.
- **Full polity editing**
  - Official, common, native and former names, plus status (sovereign, partially recognized, unrecognized, proto-state, dependent territory, autonomous region, constituent state, former state, micronation or custom)
  - Flag, coat of arms and location map (file upload or URL), motto and anthem
  - Capital (with coordinates), largest city, official and recognized languages, demonym
  - Government type, leaders and legislature. You can add, remove and reorder leader rows.
  - Independence, formation or unification timeline, with a custom heading
  - Area (total, land, water, with automatic km² → sq mi conversion), population (estimate and census), with density computed automatically
  - GDP (PPP and nominal, total and per capita, with ranks), Gini, HDI and currency, plus any number of extra financial indicators such as revenue, debt, budget, inflation or reserves. Each indicator can be shown in the infobox.
  - Time zone, DST, date format, driving side, calling code, ISO 3166 code and TLD
  - Extra infobox rows (row, sub-row, header or full-width) and **additional boxes**, placed inside the infobox or beside any article section
- **Demographics**: fully customizable sections for ethnic groups, races and religions, and any section you add. Each group has a name, a percentage and a description. Charts can be bar boxes, pie charts or tables, and each section can feed an infobox row.
- **Memberships** in international organizations and blocs, shown as a table and as a navbox at the bottom of the article.
- **Historical timeline**: an editable bar of the main historical milestones.
- **Footnotes**: type `[^1]` in any field or text. The note renders as `[a]` and is listed under the infobox and in a “Notes” section.
- **Wiki page emulator**
  - Lead section, table of contents, hatnote and categories
  - Editable sections (History, Geography, Politics, Economy, Demographics, Culture…), which you can add, remove and reorder, at levels H2, H3 or H4
  - A rich text editor with bold, italic, lists, links, images with captions, tables, boxes, quotes, footnotes and an HTML source view
  - “Auto content” per section: demographic charts, economic indicators, the historical timeline or the memberships table
  - Page tabs: **Article**, **Demographics**, **Economy**, Talk, plus **Read / Edit** (edit text directly in the page) / **View source** (the generated wikitext)
- **Real-time preview** of the full page or of the infobox only, with a mobile-width preview
- **Export**
  - **PNG** of the infobox only (high resolution, transparent background)
  - **Wikitext** of the infobox, compatible with `{{Infobox country}}`
  - **Wikitext** of the full article, the demographics page or the economy page
  - **Standalone HTML** of the whole page (article, demographics, economy and source view), with working tabs
- **Save and load**: automatic save to `localStorage`, plus JSON import and export
- **Multilingual UI**: English, Portuguese, Spanish, French and Russian. The page labels can use a different language from the UI.

## Live use (GitHub Pages)

1. Fork or upload this repository to GitHub.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then select `main` and `/ (root)`.
3. Open `https://RegulusAnon.github.io/Wikibox_nation_emulator/`.

There is no server and no build step: it is plain HTML, CSS and JavaScript. It also works when you open `index.html` straight from disk (`file://`), because every asset is local.

## Files

```
index.html            English app (root)
pt/ es/ fr/ ru/       Same app with Portuguese, Spanish, French and Russian UI (+ README)
assets/css/app.css    Editor UI styles
assets/js/i18n.js     Translations (UI + page labels)
assets/js/wikicss.js  Styles of the emulated page and infobox (also embedded in HTML exports)
assets/js/sample.js   Data model, blank state and the fictional sample polity (“Aurelia”)
assets/js/render.js   Infobox and page rendering
assets/js/wikitext.js Wikitext export
assets/js/editor.js   Editor panel (forms, lists, rich text, images)
assets/js/app.js      State, storage, preview and exports
vendor/html2canvas.min.js  PNG export (MIT, bundled, so it works offline)
.nojekyll             Serve files as-is on GitHub Pages
```

## Quick guide

- **Inline markup in fields:** `[[Page]]`, `[[Target|Label]]`, `'''bold'''`, `''italic''`, `[https://example.org label]`, footnote `[^1]`. A new line creates a line break, and lines starting with `* ` become a plain list.
- **Images:** uploaded images are stored inside your browser and JSON file. Large photos are downscaled automatically. For very large projects, prefer image URLs. Images hosted on sites without CORS may not appear in the PNG export, so upload them instead.
- **Back up your work** with **Save JSON**. The browser keeps one automatic copy per site.

## Credits

- Concept inspired by the spirit of [Wikibox Military Editor](https://github.com/RegulusAnon/wikiboxmileditor).
- [html2canvas](https://html2canvas.hertzen.com) © Niklas von Hertzen (MIT), bundled in `vendor/`.
- The sample flag, coat of arms and map were drawn for this project and depict a fictional country.
- This is an independent visual emulator/editor. It is not affiliated with, or endorsed by, any wiki, encyclopedia or foundation, and it does not use their names or logos.

## Powered by Patheon Team

| Language | |
|---|---|
| English | **Powered by Patheon Team** |
| Português | **Desenvolvido por Patheon Team** (*Powered by Patheon Team*) |
| Español | **Desarrollado por Patheon Team** (*Powered by Patheon Team*) |
| Français | **Propulsé par Patheon Team** (*Powered by Patheon Team*) |
| Русский | **При поддержке Patheon Team** (*Powered by Patheon Team*) |

License: MIT (see `LICENSE`).
