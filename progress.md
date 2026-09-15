# progress.md — Diário técnico do EiTanol

## Estado atual

Etapa 0 (Fundação) concluída. O repositório existe como monorepo com `backend/`, `web/`, `docs/` e `infra/`. Backend Spring Boot mínimo com um health check; frontend Next.js mínimo com a página inicial da marca; PostgreSQL 18 + PostGIS configurado via Docker Compose (ainda não conectado à aplicação).

## Última etapa concluída

**Etapa 0 — Fundação** (15/09/2026)

- Estrutura do monorepo criada (`backend/`, `web/`, `docs/`, `infra/`).
- Backend: projeto Spring Boot (Java 25, Spring Boot 4.1.1) com `spring-boot-starter-web`, endpoint `GET /api/v1/health` e testes (`EitanolApplicationTests`, `HealthControllerTest`).
- Frontend: projeto Next.js (TypeScript + Tailwind CSS v4) com página inicial simples exibindo a marca EiTanol.
- Infra: `docker-compose.yml` com PostgreSQL 18 + PostGIS (`postgis/postgis:18-3.6`), sem tabelas de domínio — apenas validação de infraestrutura.
- Documentação inicial: `README.md`, `CLAUDE.md`, `docs/architecture.md`, `docs/roadmap.md` e os ADRs 001 a 004.

## Em andamento

Nada em andamento no momento — Etapa 0 finalizada, aguardando validação do desenvolvedor (build local, testes, `docker compose up`).

## Próxima etapa

**Etapa 1 — Modelagem do domínio**: introduzir os conceitos iniciais `Station`, `FuelType`, `PriceObservation` e `PriceSource` (sem persistência ainda — isso é Etapa 2).

## Decisões relevantes

- Java 25 + Spring Boot 4.1.x como base do backend ([ADR-001](docs/decisions/ADR-001-java-spring.md)).
- PostgreSQL 18 + PostGIS como banco ([ADR-002](docs/decisions/ADR-002-postgresql-postgis.md)).
- Monólito modular, sem microsserviços ([ADR-003](docs/decisions/ADR-003-modular-monolith.md)).
- Suporte conceitual a múltiplas fontes de preço desde já, para não exigir retrabalho no modelo de dados ([ADR-004](docs/decisions/ADR-004-multiple-price-providers.md)).
- Backend da fundação usa apenas `spring-boot-starter-web` — JPA, Flyway, driver do Postgres e Spring Security ficam para quando houver necessidade real (Etapa 2 em diante).
- Sem Maven Wrapper por enquanto (o desenvolvedor já tem Maven instalado localmente); pode ser adicionado depois se fizer sentido.

## Problemas conhecidos

- **Validação local pendente:** esta etapa foi implementada sem execução direta de `mvn test`, `npm run build` ou `docker compose up` na máquina do desenvolvedor, por uma limitação temporária de conectividade da sessão com o computador local (ver seção "Como continuar" abaixo). O código foi escrito e revisado manualmente, mas o desenvolvedor deve rodar a validação descrita no `README.md` e reportar qualquer erro.
- Nenhum problema de arquitetura conhecido até o momento.

## Como continuar em outro computador ou sessão

1. Clonar/abrir o repositório na pasta `eitanol/`.
2. Ler `CLAUDE.md` (convenções e regras) e este `progress.md` (estado atual).
3. Rodar a validação local descrita no `README.md`: subir o banco (`docker compose up -d` em `infra/`), rodar o backend (`mvn spring-boot:run` em `backend/`) e o frontend (`npm install && npm run dev` em `web/`).
4. Reportar qualquer erro de build/teste antes de avançar para a Etapa 1.
5. Se tudo estiver validado, a próxima etapa é a Etapa 1 (modelagem do domínio) — não avançar direto para integrações, preços ou mapa.
