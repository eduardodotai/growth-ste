---
name: Maná
description: A revisão do 1º ano da BSSM, uma porção por dia, mostrada como a tela de palco de um culto.
colors:
  nevoa: "#EEEDF2"
  nevoa-2: "#E4E2EA"
  papel: "#FFFFFF"
  palco: "#17161B"
  palco-2: "#24222B"
  palco-tinta: "#F4F2F8"
  palco-tinta-2: "#C9C4D6"
  tinta: "#17161B"
  tinta-2: "#5E596E"
  tinta-3: "#8C879A"
  linha: "#DEDBE6"
  lirio: "#C8BCF4"
  lirio-forte: "#5B48B5"
  lirio-claro: "#EFEBFD"
  rosa: "#F5C8E3"
  rosa-claro: "#FCEBF5"
  pervinca: "#BFD0F6"
  manteiga: "#F3E5B3"
  alerta: "#A4471B"
  alerta-claro: "#FBE6DA"
  ok: "#2E7D5B"
typography:
  display:
    fontFamily: "Host Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "84px"
    fontWeight: 350
    lineHeight: 0.85
    letterSpacing: "-0.05em"
    fontFeature: "\"tnum\" on, \"ss01\" on"
  headline:
    fontFamily: "Host Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 520
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Host Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Host Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"ss01\" on"
  body-sm:
    fontFamily: "Host Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14.5px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Host Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.005em"
rounded:
  campo: "16px"
  bloco: "22px"
  card: "28px"
  folha: "30px"
  pilula: "999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  card: "20px"
  palco: "24px"
  palco-lg: "32px"
components:
  button-escuro:
    backgroundColor: "{colors.palco}"
    textColor: "{colors.papel}"
    rounded: "{rounded.pilula}"
    padding: "0 20px"
    height: "48px"
  button-claro:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "0 20px"
    height: "48px"
  button-claro-hover:
    backgroundColor: "{colors.lirio-claro}"
  button-lirio:
    backgroundColor: "{colors.lirio}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "0 24px"
    height: "48px"
  button-fantasma:
    backgroundColor: "transparent"
    textColor: "{colors.tinta-2}"
    rounded: "{rounded.pilula}"
    padding: "0 14px"
    height: "44px"
  button-perigo:
    backgroundColor: "{colors.alerta-claro}"
    textColor: "{colors.alerta}"
    rounded: "{rounded.pilula}"
    padding: "0 20px"
    height: "48px"
  tag-aula:
    backgroundColor: "{colors.lirio}"
    textColor: "{colors.tinta}"
    typography: "{typography.label}"
    rounded: "{rounded.pilula}"
    padding: "0 11px"
    height: "26px"
  tag-papo:
    backgroundColor: "{colors.rosa}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    height: "26px"
  tag-biblia:
    backgroundColor: "{colors.pervinca}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    height: "26px"
  tag-livro:
    backgroundColor: "{colors.manteiga}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    height: "26px"
  card:
    backgroundColor: "{colors.papel}"
    rounded: "{rounded.card}"
    padding: "20px"
  palco:
    backgroundColor: "{colors.palco}"
    textColor: "{colors.palco-tinta}"
    rounded: "{rounded.card}"
    padding: "24px"
  entrada:
    backgroundColor: "{colors.nevoa}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.campo}"
    padding: "0 16px"
    height: "52px"
  segmentado:
    backgroundColor: "{colors.nevoa-2}"
    textColor: "{colors.tinta-2}"
    rounded: "{rounded.pilula}"
    padding: "4px"
  segmentado-ativo:
    backgroundColor: "{colors.palco}"
    textColor: "{colors.papel}"
    rounded: "{rounded.pilula}"
    height: "38px"
---

# Design System: Maná

## Overview

**Creative North Star: "A tela de palco do culto"**

O Maná trata o dia de estudo como o set list de um culto e cada tela como o monitor de palco que o músico olha: a peça de agora em letra grande num card preto, o vaso do maná enchendo conforme o dia fecha, o resto da ordem embaixo e menor. Em volta do palco, tudo é claro e calmo: fundo cinza-névoa, cards brancos de cantos muito redondos, pílulas para tudo que se toca. O contraste preto contra névoa é a hierarquia; a cor entra como luz (lírio e rosa) e como etiqueta de seção.

A densidade é baixa e o uso é curto (um a três minutos por dia, no celular). Cada tela tem um foco escuro e poucos cards brancos; números aparecem grandes e tabulares, como interface e não como enfeite. O movimento é de mola sem quique: a peça concluída sai para cima com desfoque, a próxima sobe para o palco, a pílula de seleção desliza entre opções e a data do plano vira letra por letra como placa de estação.

O sistema recusa o rastreador de hábitos: sem chamas, sem anéis de progresso, sem lista de checkbox cinza.

**Key Characteristics:**
- Um card preto "palco" como foco de cada tela, com o vaso do maná (Êxodo 16) em canvas: flocos de luz caem e enchem o vaso.
- Fundo névoa, cards brancos com raio de 28px e sombra difusa quase invisível.
- Pílula para todo controle: botões, etiquetas, faixa da semana, abas, segmentado.
- Etiquetas de seção coloridas por tipo de conteúdo (Aula, Papo de Mesa, Sessão Principal, Bíblia, Livro).
- Uma única família (Host Grotesk), números tabulares, títulos com tracking negativo.
- Tema claro e escuro completos, trocados por `data-theme`.

## Colors

Névoas lilás-acinzentadas e um preto quase violeta seguram a estrutura; lírio, rosa, pervinca e manteiga são luzes pastel que nunca viram fundo de tela.

### Primary
- **Lírio** (lirio): a luz principal. Botão de concluir no palco ("Feito", "Lido"), pílula ativa da barra de abas e da navegação lateral, etiqueta de Aula, seleção de texto, pontos da faixa da semana sobre a pílula preta.
- **Lírio Profundo** (lirio-forte): o lírio legível sobre claro. Anel de foco, cursor de texto, borda do campo focado, pontos de aula na faixa da semana, links de estado ("feita depois"). No tema escuro inverte para um lírio claro.
- **Lírio Véu** (lirio-claro): hover do botão claro e base clara dos mapas de constância.

### Secondary
- **Rosa Palco** (rosa): a luz secundária. Etiqueta de Papo de Mesa, etiqueta de recuperação ("Recuperando", "Porção dobrada") e notas de remarcação dentro do palco.
- **Rosa Véu** (rosa-claro): fundo dos avisos de remarcação e do convite "Recuperar aqui".

### Tertiary
- **Pervinca** (pervinca): etiqueta e medidor da Bíblia.
- **Manteiga** (manteiga): etiqueta e medidor do Livro, feriados no calendário, botão "Li até a página" no palco de Leituras.

### Neutral
- **Névoa** (nevoa): fundo de toda tela e fundo dos campos de texto.
- **Névoa Funda** (nevoa-2): trilho do segmentado, trilho dos medidores, botão desabilitado, hover de campo, etiqueta neutra.
- **Papel** (papel): cards, folhas (sheets) e pílulas não selecionadas da faixa da semana.
- **Palco** (palco) e **Palco Fundo** (palco-2): o card preto, a navegação lateral e a pílula preta de seleção. No tema escuro o palco vira preto puro e ganha um fio interno de luz branca a 7%.
- **Tinta Clara de Palco** (palco-tinta) e **Tinta Suave de Palco** (palco-tinta-2): texto principal e texto corrido dentro do palco.
- **Tinta** (tinta), **Tinta Média** (tinta-2), **Tinta Leve** (tinta-3): título, texto secundário, metadado e rótulo de dia.
- **Fio** (linha): borda do botão claro, divisor entre linhas de ajuste, alça da folha, barra de rolagem.
- **Alerta** (alerta) sobre **Alerta Véu** (alerta-claro): fim de plano que não cabe, ação de perigo, campo inválido. **Ok** (ok): confirmação.

### Named Rules
**The Light Not Paint Rule.** Lírio, rosa, pervinca e manteiga aparecem em pílulas, pontos, medidores e na luz do palco (o maná é manteiga e branco quente). Nunca como fundo de seção ou de tela.

**The Section Color Rule.** Cada tipo de conteúdo tem uma cor fixa: Aula lírio, Papo de Mesa rosa, Sessão Principal o gradiente iridescente lírio-rosa-pervinca, Bíblia pervinca, Livro manteiga. Texto da etiqueta é sempre tinta escura, nos dois temas.

**The Two Themes Rule.** Toda cor vem de variável; o tema escuro redefine as mesmas variáveis (névoa #0F0E12, papel #1C1A21, palco #000000, tinta #F1EFF6) e inverte a pílula de seleção para clara com texto escuro.

## Typography

**Display Font:** Host Grotesk Variable (com ui-sans-serif, system-ui)
**Body Font:** Host Grotesk Variable
**Label/Mono Font:** a mesma família, com algarismos tabulares (`tnum`) e o conjunto estilístico `ss01` ligado em todo o app.

**Character:** Uma grotesca só, sem par de contraste: a hierarquia vem do tamanho, do peso fracionado (350 no número grande, 520 nos títulos) e do tracking negativo. Lê como letreiro de palco, não como editorial.

### Hierarchy
- **Display** (350, 84px no celular e 112px no computador, 0.85): o número da peça sobre a luz do palco ("23/64", "2 capítulos"). Só dentro do palco, sempre tabular.
- **Headline** (520, 34px a 46px nas aberturas de tela; 30px a 40px no título do palco; data de Hoje em clamp(22px, 7vw, 30px) até 40px; 1.04, -0.025em, `text-wrap: balance`): título da tela e título da peça no palco, limitado a ~17ch.
- **Title** (600, 19px a 23px, 1.15, -0.02em): cabeçalhos de seção ("A seguir", "Ordem de leitura") e títulos de card.
- **Body** (400, 16px, 1.5): texto base e campos. Texto corrido de card e de palco em 14.5px com entrelinha 1.625, até 48ch, `text-wrap: pretty`.
- **Label** (600, 12.5px a 14px, +0.005em): etiquetas, rótulos de campo (13.5px, tinta média), pílulas de navegação, metadados tabulares.

### Named Rules
**The Tabular Rule.** Todo número que conta (dia, página, capítulo, posição na sequência, duração) usa algarismos tabulares. O número é interface.

**The One Family Rule.** Nenhuma segunda família, nenhuma fonte de sistema como display. Contraste vem de tamanho e peso.

## Layout

Celular primeiro, uma coluna com 16px de margem lateral e espaço de 112px no fim da rolagem para a barra de abas flutuante. A partir de `md` (768px) aparece a navegação lateral preta (84px de largura, 220px em `lg`) e o conteúdo ganha um contêiner de até 1180px. Em `lg` (1024px) a tela Hoje divide em duas colunas: palco e "A seguir" à esquerda, semana e situação fixas à direita.

O ritmo é de 12px entre elementos de um grupo e 16px entre cards; seções maiores separam com 24px. Cards brancos usam 20px de respiro interno; o palco usa 24px no celular e 32px no computador. O palco tem altura mínima de 360px (440px no computador). No card estreito o vaso fica no alto, centralizado, e o texto começa 176px abaixo das etiquetas; a partir de 640px de largura do card o texto fica à esquerda e o vaso na coluna da direita (consulta de contêiner, não de tela).

**The Stage First Rule.** O palco é o primeiro bloco depois do cabeçalho e da faixa da semana; nada interativo vem antes dele além da navegação de dias.

## Elevation & Depth

Híbrido discreto: cards brancos flutuam com uma sombra difusa quase imperceptível; o palco não tem sombra, a profundidade dele vem do preto e da luz. Elementos que flutuam de verdade (barra de abas, folhas) usam uma sombra mais funda. No tema escuro, a borda vira um fio interno de luz branca (4% nos cards, 7% no palco, 8% na barra de abas).

### Shadow Vocabulary
- **Sombra de card** (`box-shadow: 0 1px 2px rgb(23 22 27 / 0.04), 0 8px 24px -12px rgb(23 22 27 / 0.12)`): todo card branco em repouso.
- **Sombra flutuante** (`box-shadow: 0 2px 6px rgb(23 22 27 / 0.10), 0 18px 40px -16px rgb(23 22 27 / 0.38)`): barra de abas e folhas.

### Named Rules
**The Light Is The Depth Rule.** Dentro do palco a profundidade é a luz do maná (céu lírio no alto, halo manteiga atrás do vaso) e um degradê leve que escurece atrás do texto. Nunca sombra dura, nunca borda.

**The Glass Once Rule.** O vidro (desfoque de 18px com saturação) existe só na barra de abas flutuante, e cai para palco sólido com `prefers-reduced-transparency`.

## Shapes

Tudo é redondo e macio. Cards e palco com 28px; folhas e navegação lateral com 30px (folha só no topo no celular); blocos de aviso e botões largos de ação com 22px; campos com 16px. Todo controle tocável é pílula completa, incluindo cada dia da faixa da semana (pílula vertical de 74px). Bordas quase não existem: o botão claro usa um fio interno de 1px, as linhas de ajuste se separam por um fio, e o resto é separado por cor de superfície.

## Components

### Buttons
Pílulas firmes, 48px de altura, que afundam a 97% ao toque em 60ms.
- **Shape:** pílula completa (999px).
- **Escuro (primário fora do palco):** palco com texto branco; hover em #2A2830. No tema escuro, tinta clara com texto escuro.
- **Lírio:** luz principal com texto escuro; usado para "Começar hoje" e para concluir dentro do palco.
- **Claro:** papel com fio interno de 1px; hover em lírio véu.
- **Fantasma:** transparente, tinta média, 44px; hover em névoa funda.
- **Perigo:** alerta sobre alerta véu.
- **Dentro do palco:** ações secundárias usam branco a 12% com texto branco; a ação de concluir é sempre lírio.
- **Foco:** anel de 2.5px em lírio profundo com 3px de afastamento.
- **Desabilitado:** névoa funda com tinta leve.

### Chips (etiquetas de seção)
- **Style:** pílula de 26px, 12.5px semibold, texto escuro sobre a cor da seção; ícone opcional de 14px.
- **Variants:** Aula, Papo de Mesa, Sessão Principal (gradiente), Bíblia, Livro; neutra (névoa funda e tinta média); escura (branco a 10% sobre o palco, para duração, contagem e tipo de dia); alerta.

### Cards / Containers
- **Corner Style:** 28px.
- **Background:** papel.
- **Shadow Strategy:** sombra de card (ver Elevation & Depth).
- **Border:** nenhuma no claro; fio interno de luz no escuro.
- **Internal Padding:** 20px; leitura em card com etiqueta e contagem tabular no topo, título, medidor de 10px de altura na cor da seção, e ações em pílula.

### Inputs / Fields
- **Style:** fundo névoa, sem borda visível (1.5px transparente), 52px de altura, 16px de raio, texto em 16px para não dar zoom no celular.
- **Focus:** a borda acende em lírio profundo e o fundo vira papel.
- **Error:** borda em alerta via `aria-invalid`.
- **Select:** seta desenhada com dois gradientes, sem ícone externo.

### Navigation
- **Celular:** barra de abas flutuante, pílula de vidro escuro a 14px da borda inferior; a aba ativa é uma pílula lírio com ícone e rótulo, as outras mostram só o ícone (rótulo para leitor de tela). A pílula desliza entre abas por `layoutId` com mola de quique 0.15.
- **Tablet e computador:** coluna preta de 30px de raio com o logotipo no topo, itens em pílula de 48px, ativo em pílula lírio; Ajustes e Sair no pé.
- **Seleção de dia, mês e segmentado:** pílula preta (palco) que desliza entre opções, mola sem quique de 0.35s a 0.4s.

### Palco (componente assinatura)
O card preto do dia. No topo, etiquetas (seção, duração, recuperação, tipo de dia). Entre as etiquetas e o texto, o vaso do maná. A posição da peça vai numa etiqueta ("Vídeo 12 de 176", "3 capítulos"), não em número solto. Embaixo, título da peça, texto corrido em tinta suave de palco e ações. No pé, depois de um fio branco a 10%, a ordem do dia como lista ordenada de pílulas (Aula, Bíblia, Livro): a peça no palco recebe uma pílula clara deslizante, feitas mostram um visto lírio, pendentes um anel. Concluir dispara a mola: a peça atual sai para cima com desfoque de 8px e a próxima sobe de 40px com desfoque de 6px (0.55s, sem quique). O mesmo palco, sem a lista, abre Leituras e Progresso, com o vaso menor no canto de cima.

### O vaso do maná
O símbolo do app (Êxodo 16), em `src/components/Mana.tsx`: flocos de luz caem devagar do alto e entram pela boca de um vaso de contorno manteiga brilhante. O vaso enche de baixo para cima conforme um nível de 0 a 1: o dia em Hoje (cada peça feita é um terço), o livro ou a Bíblia em Leituras, o ano em Progresso. Concluir uma peça dá um pulso: uma leva de flocos cai rápido na boca, a luz aumenta e o nível sobe. A posição do vaso vem de uma função `place(w, h)` por tela (centro, base e altura em px); onde o texto divide o card com ele, a tela reserva o canto com um espaço vazio. Com movimento reduzido, os flocos param e o vaso só muda de nível.

### Faixa da semana
Sete pílulas verticais (seg a dom) em papel, com o dia em 18px tabular, o nome do dia em 12px e até três pontos por aula: cheio feito, vazado a fazer, rosa recuperação, traço para folga. O dia escolhido é a pílula preta deslizante; hoje, quando não escolhido, ganha um ponto de tinta embaixo.

### Data que vira
O título do dia no Plano troca letra por letra como placa de partidas (cada letra gira 80° e entra com 35ms de atraso entre letras, mola de 0.32s).

### Folhas
Folha de baixo no celular (raio só no topo, alça de 44px por 6px), modal centralizado no computador com até 480px (620px na larga), papel com sombra flutuante, fechar em botão redondo de névoa.

## Do's and Don'ts

### Do:
- **Do** dar a cada tela um único palco preto como foco e deixar o resto em névoa e papel.
- **Do** usar pílula completa em todo controle tocável, com no mínimo 44px de alvo (48px nos botões).
- **Do** marcar o tipo de conteúdo pela etiqueta de seção na cor fixa dele.
- **Do** escrever números de contagem grandes e tabulares, com a unidade ao lado em tamanho de rótulo.
- **Do** animar seleção com a pílula deslizante (`layoutId`) e troca de peça com mola sem quique; respeitar `prefers-reduced-motion` com troca só por opacidade.
- **Do** tirar toda cor das variáveis para que o tema escuro funcione sem exceção.

### Don't:
- **Don't** usar chamas, anéis de progresso ou lista de checkbox cinza para mostrar o dia.
- **Don't** usar lírio, rosa, pervinca ou manteiga como fundo de seção ou de tela.
- **Don't** pôr sombra dura ou borda no palco; a profundidade dele é a luz.
- **Don't** trazer uma segunda família tipográfica ou fonte de sistema para títulos.
- **Don't** usar vidro fora da barra de abas.
