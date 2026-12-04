# Piuco Podas — sistema visual

Direção: **Anel de Crescimento**. A face cortada do tronco é a linguagem do site: anéis medem, a motosserra revela.

## Cores
| Token | Hex | Uso |
|---|---|---|
| `--casca` | #1d1813 | fundos escuros, texto sobre claro |
| `--alburno` | #e8d2a6 | fundo claro principal |
| `--cerne` | #74391a | seções de destaque |
| `--anel` | #b98a52 | linhas, anéis, divisórias |
| `--lima` | #b6e12f | ação principal (WhatsApp) |
| `--brasa` | #b3301a | urgência (ligar) |

## Tipografia
Bricolage Grotesque variável (400–800, largura 75–100%), hospedada em `site/fonts/`. Títulos com largura condensada (`font-stretch` 78–90%) e peso 700–800.

## Movimento
- **Palco escuro (Serviços):** o palco é uma oficina em `--casca`, com luz de cerne no chão. O nome do serviço entra junto com a rodela e fica visível durante o corte; a descrição e o link chegam quando as metades abrem. No computador, o texto fica à esquerda e a rodela à direita, com o corpo da serra saindo pela borda da tela. Embaixo, uma régua com os cinco serviços: cada trecho enche de lima conforme o corte avança. No celular a régua vira pontos. A primeira rodela já entra antes do palco fixar, então não há tela vazia.
- **Cabeçalhos:** a partir de 1100px, título e apresentação dividem a linha (Serviços, Normas, Trabalhos).
- **Momento principal — o palco do corte (Serviços):** a seção fica fixa na tela e a rolagem comanda a cena. Para cada serviço: a rodela entra, a motosserra atravessa no ritmo da rolagem (com tremor, fumaça no escapamento e serragem com gravidade que forma um monte no chão), as metades se abrem e revelam a foto e o texto. Marcadores embaixo levam direto a cada serviço. Som do motor sintetizado (Web Audio), desligado por padrão, liga só por botão e pausa fora da tela.
- **Topo:** os anéis crescem e a motosserra corta a segunda linha do título.
- **Diferenciais (anuário):** um corte de tronco fixo ao lado da lista; cada motivo lido acende o anel correspondente, do centro para fora.
- **Apoio:** títulos entram pela linha de corte, fotos dos casos abrem na horizontal, números da amostra contam.
- **Jornada (descida da copa ao chão):** uma linha lima no rodapé do topo mostra o progresso da página; em telas a partir de 1180px, uma corda com mosquetão na margem esquerda desce junto com a rolagem e marca a altura (18 m no topo, 0 m no rodapé), com um tique em cada seção.
- **Topo com profundidade:** ao rolar, a foto aproxima e desce, os anéis giram e o texto sobe e some.
- **Trabalhos (galeria horizontal):** a partir de 900px a seção fica fixa e a rolagem empurra os casos de lado, com uma pausa em cada um; a foto do caso em foco endireita e o texto acende. No celular e com movimento reduzido, os casos ficam em lista vertical.
- **Normas:** os itens do checklist entram e marcam um a um quando o cartão aparece.
- Com `prefers-reduced-motion: reduce` ou sem JavaScript: serviços viram lista com foto redonda, sem palco, serra ou som.
- Teclado: focar um link de serviço leva o palco até ele, já aberto.

## Motosserra e rodela
Fotos geradas pelo cliente no Google Flow (Nano Banana 2.1), sem marca, recortadas do fundo branco e salvas em `site/img/serra/` (`motosserra.webp`, `rodela-1..3.webp`, WebP com transparência). A lâmina é nivelada no CSS (`rotate(-1.6deg)`) e duas faixas finas por cima dos dentes simulam a corrente girando. As três rodelas se alternam entre os cinco serviços, cada uma girada num ângulo diferente.
