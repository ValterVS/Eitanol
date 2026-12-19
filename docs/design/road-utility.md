# Direção visual — Road Utility

> **Documento histórico.** Direção rejeitada na Etapa 01.2 e substituída pela identidade oficial [Smart Fuel Mobility](smart-fuel-mobility.md), aplicada ao app na consolidação da Etapa 01. Nada abaixo vale mais para a interface.

Referência curta para qualquer tela do EiTanol. Inspiração: sinalização viária e painéis de preço de posto — alto contraste, informação plana, números grandes. A interface é uma ferramenta, não uma vitrine.

> A skill `frontend-design` não estava disponível no ambiente da Etapa 01; estes princípios foram aplicados diretamente.

## Tokens

| Token | Valor | Uso |
|---|---|---|
| `paper` | `#F5F2E9` | Fundo da aplicação |
| `surface` | `#FBFAF5` | Painéis sobre o mapa, linhas da lista |
| `ink` | `#181A17` | Texto principal, ações primárias, pinos de preço |
| `ink-2` | `#4A4C46` | Texto secundário (≈ 7,8:1 sobre `paper`) |
| `ink-3` | `#6B6D66` | Metadados pequenos (≈ 4,8:1 sobre `paper`) |
| `line` | `#D8D3C4` | Divisórias de 1 px |
| `signal` | `#F2C94C` | Seleção, foco, destaque do posto escolhido. Sempre com texto `ink` por cima (≈ 12:1); nunca como cor de texto sobre `paper` |
| `stale` | `#8A5A00` | Texto "desatualizado" |
| `danger` | `#A3261B` | Erros |

Sem modo escuro nesta etapa: a identidade foi definida em tons claros.

## Tipografia

- **DM Sans** (via `next/font`, servida pelo próprio app), pesos 400, 500 e 700.
- Preços sempre com `tabular-nums`, peso 700. O preço é o maior texto de cada linha.
- Escala: 12 (metadados) · 14 (corpo da lista) · 16 (corpo) · 20 (preço na lista) · 28 (preço no detalhe).
- Rótulos de seção: 12 px, caixa alta, `letter-spacing: 0.06em`, cor `ink-2`.

## Espaçamento e forma

- Base de 4 px: 4 · 8 · 12 · 16 · 24 · 32.
- Raio máximo de 4 px. Nada de "pílulas" ou cards muito arredondados.
- Divisórias de 1 px (`line`) em vez de sombras. A única sombra é a de elementos flutuantes sobre o mapa (legibilidade).
- Alvos de toque com no mínimo 44 × 44 px.

## Componentes

- **Seletor de combustível**: botões segmentados em linha (rolagem horizontal no mobile), `aria-pressed`. Selecionado = fundo `ink`, texto `paper`.
- **Linha de posto**: nome + endereço à esquerda, preço à direita; abaixo, distância ("em linha reta"), idade do preço e fonte. Selecionada = barra lateral `signal` de 4 px + fundo `surface` + moldura `ink` de 1,5 px.
- **Pino de preço no mapa**: retângulo `ink` com o preço em `paper`; selecionado = `signal` com texto `ink`, maior e com anel duplo (`paper` + `ink`). Sem preço = pino menor e claro com "—", sempre por baixo dos pinos com preço. Preço desatualizado = contorno tracejado + ícone de relógio.
- **Estados de preço sem depender de cor**: cada estado tem uma pista de forma ou texto além da cor — recente (bloco cheio), desatualizado (tracejado, relógio, texto "Desatualizado · há N dias"), sem preço ("—" e "Sem preço de …"), selecionado (tamanho, anel/moldura e `aria-pressed`).
- **Painel inferior (mobile)**: resumo com 248 px — combustível, status e o primeiro posto inteiro; raio e ordenação aparecem ao abrir o painel. Aberto, o painel para abaixo do cabeçalho e dos avisos, sem encobri-los. Com detalhes abertos, os filtros saem de cena; "Voltar à lista" os traz de volta.
- **Aviso de demonstração**: visível sempre que o servidor está no perfil `demo` (`demoEnvironment`), inclusive sem postos no resultado.
- **Detalhe do posto**: tabela de preços por combustível (preço, unidade, idade, fonte, confiabilidade) e histórico recente.
- **Avisos**: faixa `ink` com texto `paper` para dados de demonstração; texto `stale` para preços antigos; `danger` para erros. Rótulos são funcionais, nunca decorativos.
- **Ícones**: SVG em linha, traço de 2 px. Nunca emoji.

## Princípios de composição

1. **Abre funcionando**: mapa e lista na primeira tela, sem login e sem página de apresentação.
2. **Preço, distância e ação primeiro**: qualquer outro elemento precisa justificar o espaço.
3. **Honestidade**: distância sempre "em linha reta"; preço sempre com idade e fonte; dados de demonstração sempre identificados; nunca métricas inventadas.
4. **Mobile**: mapa em tela cheia, painel inferior com três alturas (resumo, metade, quase cheia). No resumo, o seletor de combustível e o total de postos continuam visíveis; o mapa permanece navegável acima do painel.
5. **Desktop**: cabeçalho funcional, coluna lateral de 400 px com filtros e resultados, mapa no restante — composição própria, não o mobile ampliado.
6. **Sem**: gradientes decorativos, glassmorphism, badges ornamentais, emojis, textos de marketing, animações gratuitas. Com `prefers-reduced-motion`, nada anima.
