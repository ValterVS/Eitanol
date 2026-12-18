# Domínio — EiTanol

Conceitos centrais do domínio, em Java puro (sem anotações de persistência). Código em `backend/src/main/java/dev/eitanol/`. A persistência é feita pelos repositórios com SQL explícito ([ADR-005](decisions/ADR-005-persistence-jdbc-flyway.md)); o schema está em `backend/src/main/resources/db/migration`.

## Station (`dev.eitanol.station`)

Um posto de combustível. Campos: `id` (UUID estável), `name`, `cnpj` (opcional, normalizado para 14 dígitos), `addressLine` (opcional), `municipality`, `state` (UF validada), `location` (opcional) e `demo`.

**Station não guarda preço** — ver "Por que Station não contém o preço atual".

## StationLocation e CoordinateQuality (`dev.eitanol.station`)

Coordenada WGS 84 (`latitude`, `longitude`) com qualidade obrigatória:

- `VERIFIED` — conferida por fonte confiável.
- `REPORTED` — informada por fonte externa ou comunidade, sem conferência.
- `ESTIMATED` — aproximada; nunca apresentada como posição exata.

Sem fonte de coordenada, o posto fica sem localização (e fora das buscas por proximidade). Coordenadas nunca são inventadas para postos reais.

## FuelType e PriceUnit (`dev.eitanol.price`)

`GASOLINE_REGULAR`, `GASOLINE_ADDITIVATED`, `ETHANOL`, `DIESEL`, `DIESEL_S10` (por `LITER`) e `CNG` (por `CUBIC_METER`). Identificadores internos; a interface traduz (ex.: `CNG` → "GNV").

## PriceSource e PriceConfidence (`dev.eitanol.price`)

Origem (`ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`) e confiança (`LOW` a `VERY_HIGH`) de cada observação. `SEFAZ_NFCE` só será usada mediante integração autorizada ([ADR-004](decisions/ADR-004-multiple-price-providers.md)).

## PriceObservation (`dev.eitanol.price`)

Um fato histórico: preço de um combustível, num posto, por uma fonte, num momento. Campos: `id`, `stationId`, `fuelType`, `price` (`BigDecimal`, até 3 casas), `unit`, `source`, `observedAt`, `receivedAt`, `confidence`.

Invariantes: nenhum campo nulo; `price > 0` e no máximo 3 casas decimais (rejeitamos em vez de arredondar); `unit` compatível com o combustível; `receivedAt >= observedAt`. O banco repete essas regras como constraints.

## Preço desatualizado (`PriceFreshnessPolicy`)

Uma observação mais antiga que `eitanol.prices.stale-after` (padrão 7 dias, acompanhando o levantamento semanal da ANP) é marcada `stale`. Ela continua visível, com aviso, mas nunca "vence" um preço recente na ordenação por menor preço.

## Por que Station não contém o preço atual

Preços mudam ao longo do tempo e fontes discordam entre si. Se `Station` guardasse `gasolinePrice`, cada atualização apagaria a anterior e não haveria como comparar fontes, detectar tendências ou calcular onde realmente compensa abastecer.

## Por que preservamos observações históricas

Cada `PriceObservation` é imutável. Um preço novo é sempre uma **nova** observação; a tabela `price_observations` rejeita `UPDATE` por trigger. "Preço atual" é uma consulta (a observação mais recente), não um campo.
