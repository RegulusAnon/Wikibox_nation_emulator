# Wikibox Nation Emulator (Português)

**Wikibox Nation Emulator** (ou **Wikibox Polity Emulator**) é um editor visual de infoboxes de países, nações, estados, protoestados, territórios, repúblicas, reinos, regiões autônomas e entidades políticas similares. Ele também emula, dentro do próprio app, uma página completa no estilo enciclopédia, com artigo, página de demografia e página de economia.

> **Powered by Patheon Team** — Desenvolvido por Patheon Team

▶ **Abrir o app (Português):** [https://regulusanon.github.io/Wikibox_nation_emulator/pt/](https://regulusanon.github.io/Wikibox_nation_emulator/pt/)

Todas as versões de idioma: [English](https://regulusanon.github.io/Wikibox_nation_emulator/) · [Português](https://regulusanon.github.io/Wikibox_nation_emulator/pt/) · [Español](https://regulusanon.github.io/Wikibox_nation_emulator/es/) · [Français](https://regulusanon.github.io/Wikibox_nation_emulator/fr/) · [Русский](https://regulusanon.github.io/Wikibox_nation_emulator/ru/)

🌐 [English](../README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Русский](../ru/README.md)

## Funcionalidades

- **Infobox fiel ao estilo das wikis**: estrutura, tipografia, bordas, separadores, sub-linhas com `•` e ordem das seções.
- **Edição completa**: nomes (oficial, comum, nativo e anteriores), status (Estado soberano, parcialmente reconhecido, não reconhecido, protoestado, território, região autônoma, Estado extinto, micronação ou personalizado), bandeira, brasão e mapa (upload ou URL), lema, hino, capital com coordenadas, maior cidade, idiomas oficiais e reconhecidos, forma de governo, líderes (adicionar, remover e reordenar), legislativo, independência/formação, área (com conversão km² → sq mi), população (estimativa e censo) e densidade automática.
- **Dados financeiros**: PIB PPC e nominal (total e per capita, com posição), Gini, IDH, moeda e quantos indicadores quiser (receita, dívida, orçamento, inflação, reservas…). Cada indicador pode aparecer na infobox.
- **Fuso horário, horário de verão, formato de data, mão de direção, código de chamada, ISO 3166 e TLD.**
- **Demografia**: seções totalmente personalizáveis para etnias, raças e religiões, ou quaisquer outras que você criar. Cada uma tem grupos com percentual e descrição, gráfico de barras, pizza ou tabela, e linha opcional na infobox.
- **Organizações internacionais**: tabela e navbox no fim do artigo.
- **Linha do tempo histórica** editável.
- **Notas de rodapé**: escreva `[^1]` em qualquer campo. A nota aparece como `[a]` na infobox e na seção “Notas”.
- **Linhas e boxes adicionais**: dentro da infobox ou ao lado de qualquer seção do artigo.
- **Emulador de página wiki**: introdução, índice, nota de topo, categorias e seções editáveis (H2, H3, H4) com editor de texto rico (negrito, listas, links, imagens com legenda, tabelas, boxes, citações, notas, modo HTML). Abas **Artigo**, **Demografia**, **Economia**, Discussão, **Ler / Editar** (edição direta no texto da página) / **Ver código** (wikitext).
- **Pré-visualização em tempo real** da página completa ou só da infobox, com modo celular.
- **Exportação**: PNG só da infobox, wikitext da infobox (`{{Infobox country}}`), wikitext do artigo, da demografia ou da economia, e HTML completo e independente da página.
- **Salvar e carregar**: salvamento automático no `localStorage`, além de importação e exportação em JSON.

## Como publicar no GitHub Pages

1. Envie esta pasta para um repositório no GitHub.
2. Em **Settings → Pages**, escolha **Deploy from a branch** → `main` → `/ (root)`.
3. Acesse `https://regulusanon.github.io/Wikibox_nation_emulator/pt/`.

O projeto é 100% estático: sem servidor e sem etapa de build. Também funciona abrindo `index.html` direto do disco.

## Dicas

- **Marcação nos campos:** `[[Página]]`, `[[Alvo|Rótulo]]`, `'''negrito'''`, `''itálico''`, `[https://exemplo.org rótulo]`, `[^1]`. Uma nova linha vira quebra de linha, e linhas iniciadas com `* ` viram lista.
- **Imagens enviadas** ficam salvas no navegador e no JSON. Fotos grandes são reduzidas automaticamente. Imagens de sites sem CORS podem não sair no PNG; nesse caso, faça upload delas.
- **Faça backup** com **Salvar JSON**.

## Créditos

Inspirado no espírito do [Wikibox Military Editor](https://github.com/RegulusAnon/wikiboxmileditor). Usa [html2canvas](https://html2canvas.hertzen.com) (MIT). A bandeira, o brasão e o mapa do exemplo são originais e representam um país fictício. Este é um emulador independente, sem vínculo com nenhuma wiki, enciclopédia ou fundação.

**Powered by Patheon Team**
