# API — contrato v1

Contrato completo e sempre atualizado em OpenAPI 3: `GET /v3/api-docs` (JSON) e `/swagger-ui.html` com o backend rodando. Este resumo descreve o comportamento que os clientes (web, Android, iOS) precisam conhecer.

Base: `/api/v1`. Respostas em JSON. Valores monetários em BRL, com até 3 casas decimais. Datas em ISO-8601 (UTC).

## `GET /stations/nearby`

Postos **com coordenada conhecida** num raio. Postos sem coordenada nunca aparecem — não estimamos posição.

| Parâmetro | Obrigatório | Padrão | Regra |
|---|---|---|---|
| `lat`, `lon` | sim | — | WGS 84 |
| `radiusMeters` | não | `5000` | 100 a 50000 |
| `fuel` | não | — | `GASOLINE_REGULAR`, `GASOLINE_ADDITIVATED`, `ETHANOL`, `DIESEL`, `DIESEL_S10`, `CNG` |
| `sort` | não | `DISTANCE` | `DISTANCE` ou `PRICE` (exige `fuel`) |
| `limit` | não | `100` | 1 a 200 |

- `straightLineDistanceMeters` é distância **em linha reta** (PostGIS, elipsoide), nunca distância rodoviária. `distanceKind` é sempre `STRAIGHT_LINE`.
- `price` traz a observação mais recente do combustível pedido (maior `observedAt`; empate por `receivedAt`), ou `null` se o posto não tem preço conhecido para ele.
- `stale: true` quando a observação é mais antiga que `staleAfter` (padrão `P7D`, configurável em `eitanol.prices.stale-after`).
- `sort=PRICE`: preços recentes do menor para o maior → preços desatualizados → postos sem preço; empates por distância.
- `demo: true` marca postos fictícios; `containsDemoData` indica se algum resultado é fictício; `demoEnvironment` indica que o servidor roda no perfil `demo` (verdadeiro mesmo sem resultados). Clientes devem exibir o aviso de demonstração quando qualquer um dos dois for verdadeiro.

## `GET /stations/{id}`

Dados do posto (`cnpj` e `location` podem ser `null`), `location.quality` (`VERIFIED`, `REPORTED`, `ESTIMATED`) e `latestPrices`: a observação mais recente de cada combustível, com `stale`.

## `GET /stations/{id}/prices?fuel=&limit=`

Histórico de observações (mais recente primeiro), `limit` 1 a 500 (padrão 50). Nenhuma observação é sobrescrita: preços antigos permanecem no histórico.

## Erros

Formato Problem Details (RFC 9457), `Content-Type: application/problem+json`:

```json
{ "type": "about:blank", "title": "Bad Request", "status": 400,
  "detail": "Parâmetros inválidos.", "instance": "/api/v1/stations/nearby",
  "code": "INVALID_PARAMETER",
  "errors": [{ "parameter": "lat", "message": "lat deve ser <= 90" }] }
```

| `code` | Status | Quando |
|---|---|---|
| `INVALID_PARAMETER` | 400 | Valor fora da faixa ou de tipo inválido |
| `INVALID_SEARCH` | 400 | Combinação inválida (ex.: `sort=PRICE` sem `fuel`) |
| `BAD_REQUEST` | 400 | Parâmetro obrigatório ausente |
| `STATION_NOT_FOUND` | 404 | Posto inexistente |
| `NOT_FOUND` | 404 | Rota inexistente |
| `INTERNAL_ERROR` | 500 | Erro inesperado (detalhes só no log) |

Clientes devem reagir a `code`, não ao texto de `detail`.
