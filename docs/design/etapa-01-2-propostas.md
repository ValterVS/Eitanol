# Etapa 01.2 — Propostas de identidade visual

A direção "Road Utility" foi rejeitada: funcional, mas textual, sem personalidade e sem ligação visível com combustíveis. Este documento apresenta três direções alternativas, prototipadas sobre os mesmos dados fictícios e os mesmos fluxos do app. **Nenhuma foi aplicada ao app**; a interface principal segue inalterada até a escolha do responsável.

## Como avaliar

Com o app rodando (`npm run build && npm start` em `web/`; o backend não é necessário):

> O ambiente de protótipos (`/prototipos`) foi removido do app na consolidação da Etapa 01. As capturas abaixo continuam como registro. A direção escolhida é a [Smart Fuel Mobility](smart-fuel-mobility.md).

- **Página comparativa (removida):** `http://localhost:3000/prototipos`. Abas "Lado a lado", uma por proposta, e "Marcas e cores"; controles de tema (claro/escuro), dispositivo (celular/computador) e cena (lista/detalhes).
- **Um protótipo em tela cheia:** `http://localhost:3000/prototipos/ver?p=a|b|c&t=light|dark&s=list|details`.
- **Capturas reais** (mapa e tiles reais): [`docs/design/prototypes/`](prototypes/), nomeadas `{proposta}-{mobile|desktop}-{light|dark}-{list|details}.jpg`, além de `comparativo-lado-a-lado.jpg` e `marcas-e-cores.jpg`. Para regenerar: `node scripts/prototype-screenshots.mjs`.

Os protótipos são navegáveis: trocar combustível, tocar num posto (lista ou mapa), voltar, e, na A, ordenar por distância ou preço. Busca de área, localização e favoritos aparecem como controles, sem função no protótipo.

## Princípios comuns às três

- Ligação direta com o universo do abastecimento: bomba, bico, gota, carro e marcador de combustível em uma iconografia própria ([`web/prototypes/icons.tsx`](../../web/prototypes/icons.tsx)), desenhada uma vez e renderizada em três linguagens de traço.
- Menos texto: ícones funcionais substituem rótulos repetidos; "em linha reta" aparece uma vez por tela, não em cada linha.
- Os quatro estados de preço continuam distinguíveis sem cor (forma, ícone, texto): recente, desatualizado, sem preço e selecionado. O menor preço recente ganha destaque próprio.
- Tema claro e escuro desenhados um a um, incluindo o mapa: o estilo gratuito do OpenFreeMap é recolorido em tempo de execução com a paleta de cada tema.
- Dados fictícios identificados em todas as telas.
- Evitados de propósito: fundo creme com serifa, preto com um único acento ácido, cards idênticos com a mesma sombra, rótulos em caixa-alta acima de tudo e metadados separados por "·".

## A — Automotive Utility

**Conceito.** Sinalização de serviço da estrada. O símbolo é uma placa verde com borda branca interna (como as placas reais), uma bomba em pictograma e uma gota amarela. A marca usa Barlow e Barlow Condensed, de raiz na tipografia viária.

**Interface.** Cabeçalho em placa verde; seletor de combustível como faixas de rodagem (separadores tracejados, faixa amarela no ativo). A distância aparece numa placa amarela, como as de saída. Os preços seguem o formato do totem (`6,19⁰`). Marcadores são placas presas a um poste. O detalhe do posto é um **totem de preços**: o elemento memorável da proposta.

**Temas.** Claro "concreto"; escuro "estrada à noite", com asfalto quase preto, vias principais em amarelo de faixa e placas no mesmo verde retrorrefletivo.

**Desktop.** Faixa de placa no topo com busca, combustíveis em faixa de asfalto, lista à esquerda, mapa ao centro e o totem numa terceira coluna quando um posto é aberto.

| Token | Claro | Escuro |
|---|---|---|
| Placa | `#00663A` | `#0A7A46` |
| Faixa | `#FFC20E` | `#FFC20E` |
| Asfalto / fundo | `#22292D` / `#E8EBE7` | `#070909` / `#0F1214` |
| Texto | `#15191C` | `#EEF1ED` |
| Desatualizado | `#8F5300` | `#F2B550` |

## B — Smart Mobility

**Conceito.** O mapa é a tela. O símbolo é um pino de localização com uma gota dentro, "combustível encontrado". A marca usa Urbanist, geométrica e arredondada.

**Interface.** Busca e combustíveis em pílulas flutuantes com ícone por combustível. O painel inferior é arredondado e abre com o **cartão do menor preço recente** em tangerina, a única cor quente da interface, para levar o olho à economia. Os marcadores são bolhas com a gota da marca. A navegação inferior reserva Favoritos, Meu carro e Conta como "em breve" (Etapa 04).

**Temas.** Claro "névoa"; escuro "noite azul-marinho", com o verde-cana mais luminoso.

**Desktop.** Mapa em tela cheia com dois painéis flutuantes (resultados à esquerda, posto à direita) e a navegação no canto superior.

| Token | Claro | Escuro |
|---|---|---|
| Cana (marca) | `#0C9A63` | `#3CD59A` |
| Tangerina (menor preço) | `#F26A0F` | `#FF9A4D` |
| Fundo / superfície | `#F2F5F8` / `#FFFFFF` | `#0A1322` / `#121D30` |
| Texto | `#0E1A2B` | `#EDF2F9` |
| Desatualizado | `#9A5A06` | `#F2B65A` |

## C — Fuel Intelligence

**Conceito.** Painel de instrumentos aplicado a preços. O símbolo é um marcador de combustível: arco âmbar, faixa final turquesa (economia) e o eixo do ponteiro em forma de gota. A marca usa Archivo, com largura expandida para marca e números de destaque.

**Interface.** O topo traz o panorama da área: menor preço, média e o mostrador etanol/gasolina (regra dos 70%). O ranking mostra o desvio para a média (seta e cor) e a posição de cada posto na faixa de preços da área. O mapa é uma faixa, não o fundo. O detalhe do posto é uma leitura completa: preço contra a média, faixa mínima/máxima, mostrador do etanol e tabela de todos os combustíveis.

**Temas.** Escuro é o principal (painel à noite); o claro "porcelana fria" escurece o âmbar dos textos para manter o contraste.

**Desktop.** Três colunas: ranking, análise do posto e mapa.

| Token | Claro | Escuro |
|---|---|---|
| Âmbar (destaque) | `#FFB547` (texto `#A15F00`) | `#FFB547` |
| Abaixo da média | `#08796D` | `#3CC7B8` |
| Acima da média | `#BC3B2A` | `#FF7F70` |
| Fundo / superfície | `#E7EAEE` / `#FFFFFF` | `#14181D` / `#1C2127` |
| Desatualizado | `#8A5600` | `#D9A660` |

Observação: o panorama, o desvio da média e o mostrador do etanol são cálculos simples sobre os preços exibidos, mas, como funcionalidade de produto, pertencem à Etapa 03 (inteligência). Aqui servem para avaliar a linguagem visual.

## Logotipos

| | Símbolo | Por que funciona como favicon/app/avatar |
|---|---|---|
| A | Placa verde + bomba + gota amarela | Silhueta de bomba reconhecível mesmo em 16 px; o quadrado da placa já é o formato de ícone de app |
| B | Pino com gota | A forma mais simples das três; funciona em círculo (avatar) e em fundo escuro |
| C | Marcador de combustível com ponteiro em gota | Mais sofisticado; em 16 px reduz-se a arco + ponteiro, perdendo a gota |

O símbolo e o nome aparecem juntos em [`web/prototypes/brands.tsx`](../../web/prototypes/brands.tsx); a aba "Marcas e cores" mostra todos em 16 px, 32 px, ícone de app e avatar, nos dois temas.

## Recomendação

**Proposta A — Automotive Utility.** A crítica central foi a falta de associação com combustíveis, e a A é a única em que essa associação é imediata em todos os pontos de contato: símbolo, cabeçalho, seletor, marcadores e o totem de preços, que é exatamente como o brasileiro lê preço de combustível na rua. O símbolo é o mais legível em tamanho pequeno, e o contraste alto (placa, faixa, asfalto) funciona bem sob sol e à noite, o que importa para quem consulta o app perto do carro. A arquitetura atual (lista + mapa + detalhes) cabe nela sem rupturas.

Ressalvas e possíveis ajustes, se escolhida: reduzir o peso do verde no cabeçalho do mobile para dar mais área ao mapa; avaliar se o totem deve ocupar menos altura em celulares pequenos.

**Alternativas.** B entrega a experiência mobile mais fluida, mas sua identidade (pino + verde) é a mais próxima de apps de mobilidade genéricos. C é a mais distinta para a visão de longo prazo ("onde realmente compensa"); sua leitura contra a média e o mostrador do etanol podem ser incorporados à A na Etapa 03, independentemente da direção escolhida.

## Limitações dos protótipos

- Marcadores próximos se sobrepõem em zoom baixo, principalmente nos detalhes do celular, onde o mapa fica menor. O agrupamento já é requisito da Etapa 02.
- Busca de área, localização, favoritos e navegação inferior são apenas visuais.
- Capturas apenas em Chromium.
- O ambiente `/prototipos` é temporário e deve ser removido depois que a direção escolhida for aplicada ao app.
