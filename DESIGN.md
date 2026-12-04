---
name: Piuco Podas
description: Poda e remoção de árvores em Porto Alegre, contada como uma descida pela corda.
colors:
  ceu: "#f4f6f1"
  folha: "#e6ecdd"
  branco: "#ffffff"
  tinta: "#16301f"
  tinta-2: "#3d5345"
  tinta-3: "#5c6f61"
  linha: "#c6d0bd"
  corda: "#ff6a1a"
  corda-clara: "#ff8746"
  corda-texto: "#b03a00"
  tracador: "#2f6df6"
  lima: "#d9e86a"
  aluminio: "#8d97a1"
typography:
  display:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.8rem, 7.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 5vw, 4.2rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 3.6vw, 3rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "0.76rem"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  etiqueta: "6px"
  botao: "10px"
  cartao: "14px"
  modal: "18px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 2.5rem)"
  ritmo: "clamp(4.5rem, 9vw, 8rem)"
  largura: "70rem"
components:
  button-primary:
    backgroundColor: "{colors.corda}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.botao}"
    padding: "0.8rem 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.corda-clara}"
  button-urgent:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.branco}"
    rounded: "{rounded.botao}"
    padding: "0.8rem 1.4rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    rounded: "{rounded.botao}"
    padding: "0.8rem 1.4rem"
  tag:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.etiqueta}"
    padding: "0.32rem 0.7rem 0.32rem 1.55rem"
  input:
    backgroundColor: "{colors.ceu}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.botao}"
    padding: "0.75rem 1rem"
---

# Design System: Piuco Podas

## Overview

**Creative North Star: "Corda de Escalada"**

A página é uma descida pela corda. Uma única corda laranja trançada sai da barra do topo e desce até o rodapé, presa por um mosquetão em cada seção. Ela passa por dentro do botão de WhatsApp do topo, e o mosquetão de cada seção fecha a trava quando a seção aparece. O fundo é claro como céu aberto, a tinta é verde-floresta, e a única cor forte é a da corda e do que se aciona. O vocabulário de apoio vem de catálogo de equipamento de altura: plaquetas penduradas com furo, fichas técnicas, alumínio.

O cliente pediu explicitamente para fugir de "escuro e pesado" e de "pouco vídeo/real". Por isso as faixas escuras ficam só no topo e no rodapé (onde a logo branca precisa delas), e os vídeos reais do Instagram entram ao longo da página, não escondidos num canto.

**Key Characteristics:**
- Uma corda contínua, desenhada em SVG a partir da posição real das seções, revelada pela rolagem.
- Laranja corda só em ação: botões de WhatsApp, a própria corda, o cartão do Instagram.
- Plaquetas (`.etiqueta`) com furo como rótulo técnico, nunca como enfeite solto.
- Fotos reais do serviço em tamanho grande; reels do Instagram como prova em vídeo.
- Fundo claro em duas tonalidades alternadas (céu e folha) para marcar as seções sem linhas.

## Colors

Fundo claro e esverdeado, tinta de floresta, e um laranja de corda que só aparece onde se clica ou onde está a corda.

### Primary
- **Laranja Corda** (#ff6a1a): a corda, os botões de ação (WhatsApp, orçamento) e o cartão "Abrir o Instagram". O texto sobre ela é sempre tinta (#16301f), nunca branco.
- **Laranja Corda Clara** (#ff8746): hover do laranja.
- **Laranja Texto** (#b03a00): laranja para texto e números sobre fundo claro (fichas técnicas, hover de link). Passa 4.5:1 sobre céu e folha.

### Secondary
- **Traçador Azul** (#2f6df6): fios da trama da corda e o anel de foco do teclado. Nunca em superfície.
- **Traçador Lima** (#d9e86a): segundo fio da trama. Só dentro da corda.
- **Alumínio** (#8d97a1): corpo dos mosquetões.

### Neutral
- **Céu** (#f4f6f1): fundo principal.
- **Folha** (#e6ecdd): faixas alternadas (Diferenciais, Trabalhos, Depoimentos, Dúvidas).
- **Branco** (#ffffff): cartões, plaquetas, embeds.
- **Tinta** (#16301f): texto, faixa do topo e do rodapé, botão de urgência.
- **Tinta 2** (#3d5345) e **Tinta 3** (#5c6f61): texto secundário e placeholder.
- **Linha** (#c6d0bd): bordas finas e divisórias tracejadas.

### Named Rules
**A Regra da Corda.** O laranja é da corda. Se não é corda nem algo que se aciona, não é laranja.
**A Regra do Céu Aberto.** Nada de seções escuras no meio da página. Tinta como fundo só no topo, no rodapé, no cartão de emergência e no botão de urgência.

## Typography

**Display Font:** Bricolage Grotesque variável (400–800, largura 75–100%), hospedada em `site/fonts/bricolage-latin.woff2`
**Body Font:** a mesma
**Label Font:** a mesma, condensada a 85%, caixa alta

**Character:** Uma grotesca robusta e um pouco irregular, que aguenta títulos enormes sem parecer corporativa e funciona condensada nas plaquetas.

### Hierarchy
- **Display** (800, clamp(2.8rem, 7.6vw, 6rem), 0.94): título do topo, em duas linhas, a segunda em laranja texto.
- **Headline** (800, clamp(2.2rem, 5vw, 4.2rem), 0.98): título de cada seção.
- **Title** (800, clamp(1.9rem, 3.6vw, 3rem), 1): nome de cada serviço e de cada caso.
- **Body** (400, 1.0625rem, 1.6): texto corrido, até ~36rem de largura.
- **Label** (700, 0.76rem, 0.06em, caixa alta, 85% de largura): plaquetas e legendas técnicas.

## Layout

Coluna central de 70rem com respiro lateral `clamp(1.25rem, 4vw, 2.5rem)` e ritmo vertical `clamp(4.5rem, 9vw, 8rem)` entre seções. A corda corre numa pista à esquerda da coluna (14px da borda no computador, 9px no celular), por baixo do conteúdo (z-index 1 contra 2).

- Topo: grade 1.2fr / 0.8fr a partir de 900px, texto à esquerda e foto com plaqueta à direita. No celular, a foto vem depois das provas.
- Serviços: foto e texto em duas colunas alternadas a partir de 760px. O reel do Instagram fica colado no canto inferior direito da foto, num quadro de celular 9:16.
- Normas: duas plaquetas grandes e um reel, grade `1fr 1fr 22rem` a partir de 1100px.
- Vídeos (Instagram): grade `auto-fill minmax(min(100%, 20.5rem), 1fr)`, cinco reels e um cartão laranja para o perfil completando a última linha.
- Pontos de quebra usados: 560, 760, 860, 900, 960, 1000 e 1100px.

## Elevation & Depth

Quase plano. A profundidade vem da alternância céu e folha e de bordas de tinta. Sombras só onde algo flutua sobre o conteúdo.

### Shadow Vocabulary
- **Embed** (`0 18px 40px -26px rgba(22, 48, 31, .5)`): reels do Instagram, para destacar o quadro branco do fundo claro.
- **Modal** (`0 40px 80px -30px rgba(0, 0, 0, .55)`): caixa "Antes de abrir o WhatsApp" e o visor de vídeo.
- **Corda** (traço de 9px em `rgba(22, 48, 31, .16)`): sombra da própria corda.

## Shapes

Cantos médios e consistentes: 6px nas plaquetas, 10px em botões e campos, 14px em cartões e fotos, 18px no modal. Plaquetas e cartões de norma têm um furo circular de 0.5rem à esquerda ou em cima, como etiqueta de equipamento. Divisórias internas são tracejadas (1.5px, cor linha), lembrando costura.

## Components

### Buttons
- **Shape:** 10px, altura mínima 3.25rem (2.75rem no pequeno, 3.75rem no grande), borda de 2px.
- **Ação:** fundo laranja corda, texto tinta, peso 700. Hover em laranja claro.
- **Urgência:** fundo tinta, texto branco, ícone laranja. Hover #22452e.
- **Contorno:** transparente com borda de tinta, enche de tinta no hover.
- **Foco:** anel azul traçador de 3px com 3px de afastamento.

### Plaqueta (`.etiqueta`)
Fundo branco, borda de 1.5px em tinta, furo circular à esquerda, texto label. Usada na legenda da foto do topo, nos atributos de cada serviço, no tipo de cada caso e no cartão do Instagram.

### Ficha técnica (`.amostra`)
Três números de um caso numa só tira: borda de 2px em tinta, cantos de 12px, divisórias tracejadas, número em laranja texto e rótulo em tinta 2.

### Inputs
Fundo céu, borda de 1.5px #9eac98, 10px. Hover escurece a borda; foco troca a borda para tinta com anel azul translúcido. Erro em #c0341d.

### Navigation
Barra fixa em tinta, com logo, seis links (Serviços, Trabalhos, Segurança, Vídeos, Orçamento, Dúvidas), ícone do Instagram e os botões WhatsApp e Urgência. No celular a barra fica com logo, Instagram e Urgência, e uma barra inferior fixa traz WhatsApp e Urgência.

### Corda e mosquetões (signature)
Um `<svg class="corda">` cobre a `.descida`. O JS (`ativaCorda`) lê a posição de cada `[data-no]` e traça um caminho: reto pela pista, com uma leve barriga entre pontos distantes, e passando por trás do botão marcado `data-no="passa"`. A corda tem base laranja de 7px e dois fios tracejados (azul e lima) por cima. Um retângulo de recorte acompanha a rolagem e revela a corda; cada mosquetão alcançado recebe `.fechado` e a trava gira até fechar. É redesenhada no resize, no load e por ResizeObserver. Com movimento reduzido, a corda aparece inteira.

### Reels do Instagram
- **Embed oficial** (`blockquote.instagram-media` + `embed.js`), carregado só quando chega a 700px da tela. Antes disso, um link para o reel ocupa o lugar.
- **Reel colado:** miniatura com a foto do serviço e um botão de play que abre o `<dialog class="visor">` com o embed. Esc ou clique fora fecha, e o foco volta para a miniatura.

## Do's and Don'ts

### Do:
- **Do** manter o laranja (#ff6a1a) só na corda e nos elementos de ação, com texto em tinta por cima.
- **Do** usar laranja texto (#b03a00) quando o laranja precisa ser lido sobre fundo claro.
- **Do** marcar cada seção nova com `data-no` para ela ganhar um mosquetão.
- **Do** usar vídeos reais do perfil @piucopodas e fotos reais de serviço.
- **Do** testar o formulário e o modal sem enviar: cada envio vira um lead real na planilha do cliente.

### Don't:
- **Don't** colocar seções escuras no meio da página (o cliente pediu para evitar "escuro e pesado").
- **Don't** usar a marca STIHL nem nenhuma marca de equipamento.
- **Don't** prender a rolagem ou sequestrar o scroll; a corda acompanha, não comanda.
- **Don't** usar faixa grossa colorida em cartão arredondado; a ênfase vem da borda de tinta ou da cor do número.
- **Don't** usar easing com repique (overshoot); a curva padrão é `cubic-bezier(.16, 1, .3, 1)`.
