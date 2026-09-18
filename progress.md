# progress.md — Diário técnico do EiTanol

## Estado atual

Etapa 0 (Fundação) concluída e validada pelo desenvolvedor. Etapa 1 (Modelagem do domínio) implementada: `Station`, `FuelType`, `PriceSource`, `PriceConfidence` e `PriceObservation` como Java puro, sem persistência.

## Última etapa concluída

**Etapa 1 — Modelagem do domínio** (18/09/2026)

- `dev.eitanol.station.Station`: classe imutável (`id` UUID, `name`, `cnpj`), validação no construtor, sem Lombok, sem setters.
- `dev.eitanol.price.FuelType`, `PriceSource`, `PriceConfidence`: enums simples.
- `dev.eitanol.price.PriceObservation`: classe imutável central da etapa — representa uma observação histórica de preço (posto + combustível + preço + fonte + momento observado + momento recebido + confiança). Preserva histórico: nenhuma observação é sobrescrita.
- Testes unitários JUnit puros (sem subir Spring): `StationTest` (5 testes) e `PriceObservationTest` (8 testes), cobrindo criação válida e cada invariante rejeitada.
- `docs/domain.md` criado, explicando os conceitos e por que `Station` não guarda preço diretamente.
- Nenhuma alteração em frontend, Docker Compose, infraestrutura, configuração do PostgreSQL, health endpoint, arquitetura geral ou ADRs.
- Nenhuma dependência nova adicionada (o código de domínio usa só `java.util`, `java.math`, `java.time`; os testes usam o JUnit já presente via `spring-boot-starter-test`).

**Etapa 0 — Fundação** (15/09 a 18/09/2026) — concluída e validada:
- Estrutura do monorepo, backend Spring Boot (Java 25, Spring Boot 4.1.1) com health check, frontend Next.js, Docker Compose (PostgreSQL 18 + PostGIS), documentação inicial e ADRs 001–004.
- Maven Wrapper adicionado; corrigidos o import de `AutoConfigureMockMvc` (movido para `org.springframework.boot.webmvc.test.autoconfigure` no Boot 4) e a dependência faltante `spring-boot-webmvc-test`; corrigido `eslint.config.mjs` (Flat Config nativo do `eslint-config-next`, sem `FlatCompat`).
- Validado pelo desenvolvedor: Java 25, Maven Wrapper, backend, testes, frontend, ESLint, Docker, PostgreSQL + PostGIS, Git/GitHub (branch `main`) — tudo funcionando.

## Em andamento

Nada em andamento — aguardando o desenvolvedor rodar `./mvnw test` para confirmar os testes da Etapa 1 e revisar a modelagem antes de decidirmos avançar para a Etapa 2.

## Próxima etapa

**Etapa 2 — Banco**: migrations (Flyway), PostGIS, constraints, índices e o relacionamento entre as entidades — é quando `Station` e `PriceObservation` ganham persistência real (provável introdução de `@Entity` e `@Table`, ainda não implementado). Não iniciada.

## Decisões relevantes

- Java 25 + Spring Boot 4.1.x como base do backend ([ADR-001](docs/decisions/ADR-001-java-spring.md)).
- PostgreSQL 18 + PostGIS como banco ([ADR-002](docs/decisions/ADR-002-postgresql-postgis.md)).
- Monólito modular, sem microsserviços ([ADR-003](docs/decisions/ADR-003-modular-monolith.md)).
- Suporte a múltiplas fontes de preço desde já — `PriceSource` e `PriceObservation` já existem em Java puro ([ADR-004](docs/decisions/ADR-004-multiple-price-providers.md)).
- Domínio modelado com classes tradicionais (não records): o objetivo desta fase é aprendizado, com construtor, getters e regras totalmente visíveis — sem a sintaxe compacta de records nem Lombok. Ver `docs/domain.md` e a explicação didática na resposta da Etapa 1.
- `FuelType`, `PriceSource`, `PriceConfidence` e `PriceObservation` ficaram todos em `dev.eitanol.price` (sem um pacote `fuel` separado) — simplificação deliberada desta etapa; um pacote dedicado pode surgir depois se `fuel` ganhar responsabilidade própria.
- Maven Wrapper adicionado ao backend, permitindo rodar sem Maven instalado globalmente.

## Problemas conhecidos

Nenhum no momento. A Etapa 0 foi totalmente validada pelo desenvolvedor. A Etapa 1 foi implementada e revisada (compilação das classes de domínio verificada), mas a execução de `./mvnw test` para os novos testes ainda precisa ser confirmada pelo desenvolvedor (o ambiente de execução usado para editar os arquivos não tem acesso de rede ao Maven Central, então não foi possível rodar o build completo de ponta a ponta).

## Como continuar em outro computador ou sessão

1. Clonar/abrir o repositório na pasta `eitanol/`.
2. Ler `CLAUDE.md`, este `progress.md` e `docs/domain.md`.
3. Rodar `./mvnw test` (ou `mvnw.cmd test`) em `backend/` e confirmar `BUILD SUCCESS` com os testes da Etapa 0 e da Etapa 1 passando.
4. Se tudo estiver validado, a próxima etapa é a Etapa 2 (banco: migrations, PostGIS, constraints) — não avançar direto para ANP, preços, mapa ou autenticação.
