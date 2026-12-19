# Identidade visual oficial: Smart Fuel Mobility

Direção aprovada na Etapa 01.3 (proposta D) e aplicada ao app na consolidação da Etapa 01. Substitui o [Road Utility](road-utility.md). A origem e a comparação com as outras propostas estão em [etapa-01-2-propostas.md](etapa-01-2-propostas.md) e [etapa-01-3-smart-fuel-mobility.md](etapa-01-3-smart-fuel-mobility.md).

**Em uma frase:** app de mapa fluido, com cara de posto de combustível: bomba no símbolo, totem de preços nos detalhes, um verde de marca e um âmbar só para o que importa.

## Onde está no código

| O quê | Arquivo |
|---|---|
| Tokens por tema (variáveis CSS) e estilos dos marcadores | `web/app/globals.css` |
| Tema: script anti-flash, constantes | `web/lib/theme-config.ts` |
| Tema: leitura no React, escolha manual | `web/lib/theme.ts` e `web/components/ThemeToggle.tsx` |
| Cores do mapa por tema | `web/lib/map/palette.ts` |
| Traçados do símbolo (fonte única) | `web/lib/brand/symbol.ts` |
| Símbolo e logotipo em React | `web/components/Brand.tsx` |
| Ícones | `web/components/Icons.tsx` |
| Preço com três casas | `web/components/Price.tsx`, `priceParts` em `web/lib/format.ts` |
| Gerador de favicon, ícones e logotipos | `web/scripts/generate-brand-assets.mjs` |

## Cores

As classes Tailwind (`bg-surface`, `text-muted`, `bg-primary`…) apontam para variáveis que mudam com `<html data-theme>`.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `bg` | `#F3F5F4` | `#0D1316` | Fundo |
| `surface` / `surface-2` | `#FFFFFF` / `#EEF1EF` | `#151D21` / `#1D272C` | Painéis; controles e chips inativos |
| `ink` / `muted` | `#121A17` / `#56635E` | `#ECF1EF` / `#97A5A0` | Texto; texto secundário |
| `line` / `edge` | `#DDE3E0` / 10% de tinta | `#27333A` / `#34434B` | Divisórias; contorno de elementos flutuantes |
| `primary` | `#0A7F4F` | `#34C784` | Marca, seleção, ações |
| `accent` | `#FFC233` | `#FFC233` | Só o menor preço recente e os dígitos do totem |
| `accent-text` | `#865800` | `#FFCB52` | Texto âmbar sobre fundo claro ou escuro |
| `stale` | `#66706B` | `#A3AEA9` | Preço desatualizado (neutro, nunca âmbar) |
| `down` / `up` | `#0A7F4F` / `#C2372B` | `#34C784` / `#FF8A7A` | Preço caiu / subiu |
| `danger` | `#B3261E` | `#FF8A80` | Erros |
| `totem` | `#131B1E` | `#090D0F` (com contorno) | Totem de preços, escuro nos dois temas |

Regras:

- **Uma cor de destaque por vez.** O âmbar marca apenas o menor preço recente, no marcador e na linha da lista, e os dígitos do totem.
- **Semântica de preço.** Verde e vermelho só indicam variação de preço.
- **Contraste.** Textos com pelo menos 4,5:1 nos dois temas.
- **Tema escuro.** É grafite, não uma inversão do claro. Elementos flutuantes ganham contorno (`edge`), porque a sombra some no fundo escuro.

## Tipografia

- **Fonte:** Urbanist, servida pelo próprio app (`next/font`), nos pesos 400 a 800.
- **Algarismos:** de largura fixa (`.tnum`) em preços e distâncias.
- **Hierarquia:** título do posto com 24 px/800; status da busca com 19 px/800; preço na lista com 21 px/700; preço no totem com 52 px/700.
- **Rótulos:** sem caixa alta.

### Preços

- Sempre com as **três casas da fonte**, sem arredondar.
- O último dígito usa 86% do tamanho, na mesma linha de base e com o mesmo peso: `6,19`+`0`. Ele lembra o totem do posto sem ser confundido com o símbolo de grau, que era o problema da versão sobrescrita dos protótipos.
- O texto continua "6,190" para leitores de tela e para quem copia o valor.

## Marca

- **Símbolo:** bomba com visor vazado, mangueira e gota âmbar, num ladrilho verde de cantos suaves (raio 15 em 64).
- **Versão compacta:** a mangueira mais grossa e a gota maior servem ao favicon de 16 px.
- **No celular:** símbolo e nome ficam dentro da barra de busca, então a marca aparece sem custar altura.
- **No desktop:** o logotipo horizontal abre o painel.

Arquivos gerados (versionados):

| Arquivo | Uso |
|---|---|
| `web/app/icon.svg`, `web/app/favicon.ico` (16, 32 e 48 px) | Favicon |
| `web/app/apple-icon.png` (180 px, sangrado) | Ícone na tela inicial do iOS |
| `web/app/opengraph-image.png` (1200×630) | Card de compartilhamento |
| `web/public/icons/icon-192.png`, `icon-512.png` | PWA (propósito "any"), uso futuro |
| `web/public/icons/icon-maskable-512.png` | PWA (maskable, área segura de 70%), uso futuro |
| `web/public/icons/icon-1024.png` | Lojas de apps (Etapa 05), uso futuro |
| `web/public/brand/eitanol-symbol*.svg` | Símbolo: padrão, sobre escuro, monocromático em tinta e em branco |
| `web/public/brand/eitanol-app-icon.svg` | Ícone de app em vetor |
| `web/public/brand/eitanol-logo-{light,dark}@{2,4}x.png` | Logotipo horizontal |

A PWA **não** está implementada: não há manifesto publicado nem service worker; isso fica para a Etapa 05. Quando for implementada, o manifesto deve usar `/icons/icon-192.png`, `/icons/icon-512.png`, `/icons/icon-maskable-512.png` (`"purpose": "maskable"`), `theme_color` `#0A7F4F` e `background_color` `#F3F5F4`.

## Tema

- **Primeiro acesso:** segue `prefers-color-scheme` e acompanha a mudança do sistema enquanto não houver escolha manual.
- **Escolha manual:** fica salva em `localStorage` (`eitanol-theme`). O botão fica no painel no desktop e como controle flutuante do mapa no celular.
- **Sem flash:**
  - um script inline no `<head>` define `data-theme` antes da primeira pintura;
  - `suppressHydrationWarning` vale só no `<html>`;
  - `useTheme()` devolve `null` na hidratação e o ícone do botão vem do CSS, então o HTML do servidor e o do cliente não divergem;
  - o e2e confirma o tema certo mesmo com o JavaScript da página bloqueado.
- **Mapa:** o estilo positron é recolorido no `style.load`, antes dos tiles, com a paleta do tema. Isso também vale para o círculo do raio, os controles e a atribuição.
- **Barra do navegador:** `theme-color` acompanha o tema escolhido.

## Composição

### Celular
- **Mapa:** ocupa a tela inteira.
- **Cabeçalho flutuante:**
  - barra de busca com a marca, a área (abre a seleção manual) e a localização;
  - chips de combustível que rolam na horizontal, com a borda direita esmaecida para indicar que há mais;
  - os avisos.
- **Painel inferior:** recolhido, metade ou inteiro, arrastável. Os detalhes do posto ocupam o painel e os chips saem, porque o combustível passa a mudar pelo totem.
- **Navegação inferior:** tem só o que existe, Mapa e Lista. O painel termina acima dela, então nada fica escondido (há teste e2e para isso).

### Desktop
- **Mapa:** em tela cheia.
- **Painel flutuante à esquerda:** logotipo e tema, busca, os seis combustíveis visíveis, status, ordenação e raio, e a lista.
- **Painel à direita:** os detalhes. A lista continua visível e sincronizada com o mapa.

### Marcadores
Os estados se distinguem sem depender de cor:

| Estado | Aparência |
|---|---|
| Preço recente | Etiqueta com bomba |
| Menor preço recente | Âmbar, com seta |
| Desatualizado | Tracejado, com relógio |
| Sem preço | Menor e esmaecido, com "—" |
| Selecionado | Verde e maior, com anel |

### Detalhes
- **Totem:** o combustível escolhido em destaque, com fonte, confiança e atualização; os demais aparecem abaixo, e tocar em um deles troca o combustível.
- **Histórico:** lista com data e fonte de cada observação, mais a variação em relação à observação anterior.
- **Rota:** link externo para postos reais (não aparece para postos fictícios).

## Componentes reservados para a Etapa 03 (não implementados)

A proposta D prototipou componentes de inteligência que **não estão no app**, porque precisam de dados reais e do consumo do veículo:

- **Leitura da área:** diferença para a média regional, faixa de preços e comparação etanol/gasolina com a regra dos 70%.
- **Indicadores de economia** e **ranking de custo-benefício.**

A referência visual fica nas capturas dos protótipos, em [`prototypes/d/`](prototypes/d/) (por exemplo `d-desktop-light-details.jpg`) e em [`prototypes/`](prototypes/) para a linguagem da proposta C. As regras visuais:
- o bloco é um cartão com contorno (`line`), título com o ícone de medidor e a régua da faixa de preços em `surface-2`, com o marcador em `primary`;
- as setas de variação usam `down` e `up`;
- enquanto houver qualquer valor estimado, o bloco mostra o selo "Demonstração" ou "Estimativa".

## Evitar

- Caixa alta em rótulos.
- Metadados separados por "·" na interface.
- Gradientes decorativos.
- Mais de uma cor de destaque.
- Cards e badges sem função.
- Arredondamentos acima de 20 px.
- Sombras pesadas.
- Mostrar funcionalidades futuras como se existissem.
- Copiar identidades de redes de postos ou de outros apps.
