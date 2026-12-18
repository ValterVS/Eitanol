# ADR-005 — Persistência com JdbcClient + Flyway (sem JPA por enquanto)

## Status

Aceita (Etapa 01 — retomada e núcleo funcional web).

## Contexto

A Etapa 01 trouxe a primeira persistência real. As consultas centrais do produto são geográficas — postos num raio, distância até o usuário, ordenação por distância ou por último preço — e são naturalmente escritas em SQL com PostGIS (`ST_DWithin`, `ST_Distance`, `LATERAL` para "último preço por posto"). O `architecture.md` original previa Spring Data JPA nos repositórios.

Com JPA, a coluna `geography` exigiria `hibernate-spatial` + JTS, e mesmo assim as consultas principais continuariam como SQL nativo dentro de `@Query`. As observações de preço são somente inserção (nunca atualizadas), então o rastreamento de mudanças do JPA não traz benefício.

## Decisão

- **Flyway** gerencia o schema (`backend/src/main/resources/db/migration`). Nenhuma mudança de schema fora de migration.
- **JdbcClient** (Spring Framework 6.1+) nos repositórios, com SQL explícito e mapeamento manual para as classes de domínio (`Station`, `PriceObservation`). As classes de domínio continuam Java puro, sem anotações de persistência.
- Coluna `geography(Point, 4326)` com índice GiST; distâncias em metros sobre o elipsoide WGS 84.
- `price_observations` é append-only, garantido por trigger (`BEFORE UPDATE` → erro).
- **Testcontainers** com a imagem `postgis/postgis:18-3.6` nos testes de integração — nunca H2.
- **springdoc-openapi** publica o contrato em `/v3/api-docs`.

## Consequências

- SQL visível e didático, alinhado ao objetivo de aprendizado; nenhuma consulta "mágica" gerada.
- Menos dependências (sem `hibernate-spatial`/JTS).
- Mapeamento manual de linhas: mais código repetitivo. Se surgirem agregados com escrita complexa (ex.: usuários, veículos, postos parceiros), JPA pode ser adotado **para esses módulos**, com novo ADR.
- A convenção "nunca retornar entidades pela API" continua valendo: a API retorna DTOs (`station.api`).
