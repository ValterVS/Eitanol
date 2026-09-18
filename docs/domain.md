# Domínio — EiTanol

Este documento descreve os conceitos centrais do domínio, modelados na **Etapa 1** como Java puro (sem `@Entity`, sem banco — isso entra na Etapa 2). Código em `backend/src/main/java/dev/eitanol/`.

## Station (`dev.eitanol.station`)

Representa um posto de combustível. Nesta etapa guarda só `id` (UUID), `name` e `cnpj` — endereço, coordenadas e bandeira ficam para quando a geolocalização (PostGIS) e a integração com a ANP entrarem em cena.

**Station não guarda preço.** Essa é a decisão mais importante desta etapa — ver seção "Por que Station não contém o preço atual" abaixo.

## FuelType (`dev.eitanol.price`)

Enum com os combustíveis suportados: `GASOLINE_REGULAR`, `GASOLINE_ADDITIVATED`, `ETHANOL`, `DIESEL`, `DIESEL_S10`, `CNG`. São identificadores internos do domínio — `CNG` poderá ser exibido como "GNV" na interface futuramente, mas essa tradução é responsabilidade da camada de apresentação, não do enum.

## PriceSource (`dev.eitanol.price`)

Enum com a origem de uma observação de preço: `ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`. Existe para que o sistema nunca dependa fortemente de uma única fonte (ver [ADR-004](decisions/ADR-004-multiple-price-providers.md)). Representa só a origem — a lógica de como cada fonte é consultada (um `PriceProvider` por fonte) ainda não existe.

## PriceConfidence (`dev.eitanol.price`)

Enum com o grau de confiança de uma observação: `LOW`, `MEDIUM`, `HIGH`, `VERY_HIGH`. Nesta etapa é só um dado informativo atribuído por quem cria a observação — nenhum algoritmo de cálculo de confiança existe ainda.

## PriceObservation (`dev.eitanol.price`)

A classe central desta etapa. Representa um fato histórico: um preço de um combustível, observado em um posto, por uma fonte, em um momento. Campos: `id`, `stationId`, `fuelType`, `price` (`BigDecimal`), `source`, `observedAt` (`Instant`), `receivedAt` (`Instant`), `confidence`.

`stationId` referencia o posto pelo `UUID`, não pela instância de `Station` — evita acoplar toda observação ao ciclo de vida completo do posto.

Invariantes protegidas no construtor: nenhum campo pode ser nulo; `price` deve ser maior que zero; e `receivedAt` não pode ser anterior a `observedAt` (o sistema não pode receber uma informação antes do momento em que ela foi observada — é uma relação de causa e efeito, não um limite de negócio arbitrário).

## Por que Station não contém o preço atual

Um posto real tem preços que mudam ao longo do dia e que variam conforme a fonte (ANP, o próprio posto, a comunidade) — essas fontes frequentemente discordam entre si. Se `Station` guardasse campos como `gasolinePrice`, cada atualização apagaria a informação anterior e não haveria como comparar fontes, detectar tendências ou calcular qual posto realmente compensa — que é o propósito central do EiTanol.

## Por que preservamos observações históricas

Cada `PriceObservation` é um fato imutável: uma vez criada, nunca é alterada. Se um novo preço aparece, criamos uma **nova** observação — a antiga continua existindo. Um mesmo posto pode acumular centenas ou milhares de observações ao longo do tempo. Essa é a base que vai permitir, em etapas futuras, funcionalidades como histórico de preços, ranking por custo-benefício e confirmação colaborativa entre fontes.
