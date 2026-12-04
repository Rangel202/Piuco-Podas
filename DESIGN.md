---
name: Piuco Podas
description: Poda e remoção de árvores em Porto Alegre, contada pela face cortada do tronco, com os vídeos reais da equipe.
colors:
  casca: "#1d1813"
  casca-2: "#2b231c"
  alburno: "#e8d2a6"
  alburno-2: "#dcc08b"
  cerne: "#74391a"
  anel: "#b98a52"
  anel-claro: "#a57843"
  tinta: "#22170e"
  tinta-2: "#57402b"
  papel: "#f3e7cf"
  papel-2: "#cdb894"
  lima: "#b6e12f"
  lima-escuro: "#9cc61c"
  brasa: "#b3301a"
  brasa-escura: "#8f2412"
typography:
  display:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 11vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 5.2vw, 4.4rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.35rem, 2.4vw, 1.9rem)"
    fontWeight: 750
    lineHeight: 1.1
  body:
    fontFamily: "Bricolage, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  foco: "4px"
  pular: "6px"
  campo: "10px"
  cartao: "14px"
  cartao-grande: "16px"
  foto: "18px"
  pilula: "999px"
spacing:
  gutter: "clamp(1rem, 4vw, 2.5rem)"
  ritmo: "clamp(4.5rem, 9vw, 8rem)"
  largura: "75rem"
components:
  button-primary:
    backgroundColor: "{colors.lima}"
    textColor: "{colors.casca}"
    rounded: "{rounded.pilula}"
  button-urgent:
    backgroundColor: "{colors.brasa}"
    textColor: "#ffffff"
    rounded: "{rounded.pilula}"
  button-light:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.casca}"
    rounded: "{rounded.pilula}"
  reel:
    backgroundColor: "{colors.casca-2}"
    textColor: "{colors.papel}"
    rounded: "{rounded.cartao}"
---

# Design System: Piuco Podas

## Overview

**Creative North Star: "Anel de Crescimento"**, agora com a equipe em vídeo.

A face cortada do tronco é a linguagem do site: os anéis medem, a motosserra revela. A primeira versão (escura, com a motosserra cortando as rodelas) voltou como base, somada ao que veio da segunda: os vídeos reais do Instagram ao longo da página e os reels em movimento. A paleta da corda (céu claro e laranja) foi descartada a pedido do cliente.

## Colors
- **Casca** (#1d1813): topo, palco dos serviços, diferenciais, depoimentos, rodapé, janela de vídeo.
- **Alburno** (#e8d2a6 / #dcc08b): seções claras (serviços, trabalhos, orçamento, dúvidas).
- **Cerne** (#74391a): seções de destaque (normas e o mural do Instagram).
- **Anel** (#b98a52): linhas, anéis, divisórias, rótulos pequenos sobre casca. Sobre cerne, rótulos usam #efd9bd.
- **Lima** (#b6e12f): ação principal (WhatsApp) e o play dos reels. Texto sobre lima é sempre casca.
- **Brasa** (#b3301a): urgência (ligar).
- **Papel** (#f3e7cf): texto sobre escuro, moldura dos reels, botão claro.

## Typography
Bricolage Grotesque variável (400–800, largura 75–100%), em `site/fonts/`. Títulos condensados (78–90%), peso 700–800.

## Layout
Coluna de 75rem. Ordem: topo, serviços (palco), faixa, diferenciais, normas, trabalhos, Instagram, depoimentos, orçamento, dúvidas. Menu com sete links (novo: "Vídeos"); entre 1100 e 1279px o WhatsApp do topo vira só o ícone.

## Components
- **Reel (`a.reel[data-reel]`):** quadro 9:16, moldura papel, capa real, barra de story, play lima, legenda curta. Abre o visor (Ctrl/Cmd-clique abre o Instagram). No topo fica preso na foto; nos serviços gruda no canto da foto quando as metades da rodela abrem (ligado a `--abre`); sem movimento vira um selo de play na foto redonda.
- **Linha de vídeo (`.reel-linha`):** play lima + rótulo + legenda, nos diferenciais e nas normas.
- **Mural (`#instagram`):** cinco embeds oficiais carregados a 700px da tela e um cartão do perfil. Computador em grade; celular em fileira de deslizar com o próximo vídeo aparecendo na borda.
- **Visor (`dialog.visor`):** caixa casca com o embed; Esc ou clique fora fecha e o foco volta ao reel.

## Motion
- Topo: anéis crescem, a motosserra corta a segunda linha, o reel chega e flutua.
- Palco do corte: a serra atravessa cada rodela com serragem e fumaça; metades abrem e revelam foto, texto e reel. Som só por botão.
- Reels: flutuam, a capa aproxima, a barra corre, o play pulsa; pausados fora da tela. Embeds esperando mostram brilho; o visor abre subindo.
- Curva `cubic-bezier(.16, 1, .3, 1)`. Tudo sob `.js` + `prefers-reduced-motion: no-preference`.

## Do's and Don'ts
- **Do** usar só fotos e reels reais do @piucopodas.
- **Do** testar o formulário e o modal sem enviar: cada envio vira um lead real na planilha do cliente.
- **Don't** usar a marca STIHL nem nenhuma marca de equipamento.
- **Don't** usar lima fora de ação/play, nem brasa fora de urgência.
- **Don't** usar marquee, easing com repique ou faixa grossa colorida em cartão arredondado.
