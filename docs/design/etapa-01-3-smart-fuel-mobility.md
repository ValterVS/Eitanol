# Etapa 01.3: Smart Fuel Mobility (proposta D)

Direção visual consolidada a partir das propostas da [Etapa 01.2](etapa-01-2-propostas.md). **Aprovada** e aplicada ao app na consolidação da Etapa 01: a referência viva é [smart-fuel-mobility.md](smart-fuel-mobility.md). Este documento registra o protótipo, e o ambiente `/prototipos` foi removido.

Refinamentos feitos na aplicação definitiva:
- **Terceira casa decimal:** fica na linha de base, com 86% do tamanho; sobrescrita, parecia o símbolo de grau.
- **Marca no celular:** símbolo e nome dentro da barra de busca.
- **Combustíveis:** os seis ficam visíveis no desktop.
- **Navegação inferior:** só Mapa e Lista ("Meu carro" saiu).
- **Fonte e atualização dos preços:** aparecem na lista e no totem.
- **Leitura da área:** não foi para o app (Etapa 03).

| De onde veio | O que entrou na D |
|---|---|
| A (Automotive Utility) | Símbolo da bomba com visor e gota âmbar; iconografia automotiva; totem de preços nos detalhes; terceira casa decimal no estilo do totem |
| B (Smart Mobility) | Estrutura inteira: mapa em tela cheia, busca e combustíveis flutuantes, painel inferior, cartão de menor preço, painéis flutuantes no desktop, navegação inferior, Urbanist |
| C (Fuel Intelligence) | Bloco "Leitura da área" nos detalhes (diferença para a média, faixa de preços, etanol/gasolina), marcado como **Demonstração** |

O que ficou de fora da A: tipografia condensada, borda dupla de placa, cantos vivos e composição rígida. O que ficou de fora da B: o símbolo genérico de pino e a tangerina.

## Marca

- **Símbolo**: bomba branca em ladrilho verde de cantos suaves (raio 15 em 64), visor recortado, mangueira com bico e gota âmbar. A versão compacta (favicon) engrossa a mangueira e aumenta a gota para continuar legível em 16 px.
- **Variações**:
  - horizontal no tema claro e no escuro;
  - monocromática (só a bomba, na cor do texto) sobre branco e sobre o verde;
  - favicon e ícone de app: hoje gerados a partir de `web/lib/brand/symbol.ts` (ver [smart-fuel-mobility.md](smart-fuel-mobility.md#marca));
  - avatar.
- **Nome**: "EiTanol" em Urbanist 800, com espaçamento levemente fechado.

## Cores

| Papel | Claro | Escuro |
|---|---|---|
| Fundo | `#F3F5F4` | `#0D1316` (grafite) |
| Superfície | `#FFFFFF` | `#151D21` |
| Texto | `#121A17` | `#ECF1EF` |
| Texto secundário | `#56635E` | `#97A5A0` |
| Verde da marca | `#0A7F4F` | `#34C784` |
| Âmbar de destaque | `#FFC233` (texto: `#865800`) | `#FFC233` (texto: `#FFCB52`) |
| Desatualizado | `#66706B` | `#A3AEA9` |
| Caiu / subiu | `#0A7F4F` / `#C2372B` | `#34C784` / `#FF8A7A` |
| Totem | `#131B1E`, dígitos `#FFC233` | `#090D0F` com contorno, dígitos `#FFC233` |

Regras:

- **Uma cor de destaque.** O âmbar aparece só no menor preço recente (cartão e marcador) e nos dígitos do totem.
- **Desatualizado não usa âmbar.** É cinza, tracejado e com relógio, para não ser confundido com o destaque.
- **Cores semânticas.** Verde e vermelho só indicam se o preço caiu ou subiu, ou se está abaixo ou acima da média.
- **Contraste.** Os textos atingem pelo menos 4,5:1 nos dois temas, por exemplo o verde `#0A7F4F` sobre branco (5,0:1).
- **Tema escuro.** Não é uma inversão do claro: tem fundo grafite e mapa próprio. Marcadores, cartões e controles do mapa ganham contorno, porque a sombra some no escuro, e o totem fica mais escuro que a superfície.

## Preços

- Sempre com três casas, sem arredondar, com o último dígito menor como no totem: `6,19⁰`, `6,24⁹`.
- Leitores de tela recebem o valor completo, por exemplo "6,249".
- Os algarismos têm largura fixa, para que os preços fiquem alinhados na lista.
- A média da área é um valor calculado e aparece com três casas. As comparações usam os valores sem arredondamento.

## Tema

- **Primeiro acesso.** O protótipo segue `prefers-color-scheme`.
- **Escolha manual.** O botão de sol ou lua troca o tema, e a escolha fica salva em `localStorage` (`eitanol-proto-theme`). Se o armazenamento estiver bloqueado, a escolha vale só naquela aba.
- **Tema fixado na URL.** `?t=light|dark` fixa o tema; a página comparativa e as capturas usam isso. Uma escolha manual na própria página ainda vale sobre ele.
- **Testes.** O e2e cobre a preferência do sistema e a persistência depois de recarregar a página.

## Comportamentos preservados no protótipo

| Comportamento | Como aparece no protótipo |
|---|---|
| Geolocalização | O botão existe, mas no protótipo não pede a localização; um aviso explica |
| Área manual | Arrastar o mapa mostra "Buscar nesta área". A cena "sem resultados" simula uma área sem postos |
| Filtros | Seis combustíveis e raio de 1, 2 ou 5 km, que filtra lista e mapa |
| Ordenação | Mais perto e Mais barato funcionam |
| Detalhes | Totem com todos os combustíveis; tocar em um troca o combustível. Também mostra o histórico (caiu ou subiu), a fonte, a confiança e a qualidade da localização |
| Estados de preço | Recente, desatualizado (tracejado e relógio), sem preço (menor e esmaecido) e selecionado (verde, maior, com anel). Todos se distinguem sem depender de cor |
| Dados fictícios | O selo "Dados fictícios" fica no cabeçalho dos resultados, inclusive sem resultados; nos detalhes aparece "Posto fictício" |
| Alternativa ao mapa | Aba Lista no celular; no desktop, a lista fica sempre visível |
| Teclado | Todos os controles e marcadores são botões, com foco visível |

Funcionalidades futuras não aparecem como prontas:

- "Meu carro" aparece desativado, com o rótulo "(em breve)".
- "Leitura da área" leva o selo "Demonstração" e uma nota que a remete à Etapa 03.

## Capturas

Todas estão em [`prototypes/d/`](prototypes/d/), com mapa e tiles reais:

| Arquivos | Tela | Cenas |
|---|---|---|
| `d-mobile-{light,dark}-{list,details,empty}.jpg` | 390×844 | lista, detalhes, sem resultados |
| `d-desktop-{light,dark}-{list,details,empty}.jpg` | 1440×900 | lista, detalhes, sem resultados |
| `d-small-360-*-details.jpg` | 360×740 | detalhes |
| `d-large-430-*-list.jpg` | 430×932 | lista |
| `d-laptop-1280-*-details.jpg` | 1280×720 | detalhes |
| `d-comparador-marca.jpg`, `d-comparativo-lado-a-lado.jpg` | página comparativa | marca e propostas lado a lado |

Para gerar de novo: `node scripts/prototype-d-screenshots.mjs`, a partir de `web/` e com o app rodando.

## Limitações

- **Sobreposição de marcadores.** Marcadores próximos se sobrepõem, principalmente nos detalhes no celular. O agrupamento é requisito da Etapa 02.
- **Controles só visuais.** Busca de área, localização e "Meu carro" não estão ligados a nada.
- **Leitura da área.** Usa uma conta simples sobre os 12 postos fictícios. A lógica real, com o consumo do veículo, fica para a Etapa 03.
- **Ícone de app.** Está em SVG; os PNGs (180, 192 e 512 px) e o manifesto ficam para a aplicação definitiva.
- **Navegador.** Testado só no Chromium.
- **Recoloração do mapa.** A pista do Campo de Marte, que aparecia branca no tema escuro, agora é recolorida. A correção vale também para A, B e C, mas as capturas antigas delas não foram refeitas.
