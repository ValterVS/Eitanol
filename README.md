# EiTanol

> EiTanol — descubra onde realmente compensa abastecer.

Plataforma brasileira de inteligência para abastecimento: ajuda o motorista a decidir onde abastecer considerando preço, distância e, nas próximas etapas, consumo do veículo e confiabilidade de cada informação.

![Desktop, tema claro](docs/design/screenshots/1366x768-light-details.jpg)

## Status atual

**Etapa 01 — Retomada e núcleo funcional web** (consolidada; aguardando aprovação para a Etapa 02). O que existe hoje:

- API (`/api/v1`) para buscar postos próximos (PostGIS), filtrar por combustível e raio, ordenar por distância ou menor preço, consultar detalhes e histórico de preços. Contrato em [`docs/api.md`](docs/api.md).
- Interface web mobile-first e desktop: mapa (MapLibre), lista e detalhes sincronizados, localização pelo navegador e seleção manual de área.
- Identidade visual oficial **Smart Fuel Mobility**, com temas claro e escuro (segue o sistema, alternância manual salva no navegador), favicon e ícones. A PWA ainda não está implementada (Etapa 05).
- **Somente dados de demonstração** (fictícios, identificados na API e na interface). A importação de dados reais (ANP) é a Etapa 02.

Detalhes e pendências em [`progress.md`](progress.md).

## Stack

- **Backend:** Java 25, Spring Boot 4.1, JdbcClient, Flyway, springdoc-openapi.
- **Banco:** PostgreSQL 18 + PostGIS 3.6.
- **Web:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, MapLibre GL JS 6.
- **Testes:** JUnit + Testcontainers (PostGIS real), Vitest, Playwright.
- **Infra:** Docker Compose (banco local), GitHub Actions.

Arquitetura em [`docs/architecture.md`](docs/architecture.md); decisões em [`docs/decisions/`](docs/decisions/).

## Como executar localmente

Pré-requisitos: Java 25, Node.js 22+, Docker. Maven não precisa estar instalado (Maven Wrapper).

```bash
# 1. Banco (porta 5433 em 127.0.0.1)
cd infra
cp .env.example .env
docker compose up -d

# 2. Backend com dados de DEMONSTRAÇÃO (http://localhost:8080)
cd ../backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo      # Linux/macOS/Git Bash
mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=demo    # Windows

# 3. Web (http://localhost:3000)
cd ../web
npm install
npm run dev
```

Sem o perfil `demo`, o backend sobe com o banco vazio (nenhum dado fictício é carregado).

- Health check: `GET http://localhost:8080/api/v1/health`
- OpenAPI: `http://localhost:8080/v3/api-docs` e `http://localhost:8080/swagger-ui.html`

### Variáveis de ambiente

| Variável | Onde | Padrão |
|---|---|---|
| `EITANOL_DB_URL`, `EITANOL_DB_USER`, `EITANOL_DB_PASSWORD` | backend | banco local do Compose |
| `EITANOL_API_URL` | web (build e start) | `http://localhost:8080` |
| `NEXT_PUBLIC_MAP_STYLE_URL` | web (build) | estilo público do OpenFreeMap |

## Testes e validações

```bash
cd backend && ./mvnw verify       # domínio + integração com PostGIS (requer Docker)

cd web
npm run lint
npm run typecheck
npm test                          # Vitest
npm run build
npx playwright install chromium   # primeira vez
npm run test:e2e                  # Playwright (desktop e mobile)
node scripts/screenshots.mjs      # capturas reais nos dois temas (app em :3000 + backend demo)
```

## Produção: requisitos já conhecidos

- **HTTPS é obrigatório**: navegadores só liberam a localização em contexto seguro.
- Perfil `prod` no backend (desliga Swagger/OpenAPI); o perfil `demo` é recusado junto com `prod`.
- Tiles do mapa: o OpenFreeMap é gratuito e sem chave, mas é infraestrutura comunitária. Antes do lançamento (Etapa 05), avaliar hospedagem própria ou plano adequado ao volume. As atribuições dos provedores devem permanecer visíveis.

## Roadmap

01 Retomada e núcleo funcional web · 02 Ingestão de dados reais e preços · 03 Inteligência para abastecimento · 04 Comunidade e área pessoal · 05 Lançamento web e PWA. Detalhes em [`docs/roadmap.md`](docs/roadmap.md).

## Documentação

- [`CLAUDE.md`](CLAUDE.md) — instruções para agentes de IA.
- [`progress.md`](progress.md) — diário técnico.
- [`docs/architecture.md`](docs/architecture.md), [`docs/domain.md`](docs/domain.md), [`docs/api.md`](docs/api.md).
- [`docs/design/smart-fuel-mobility.md`](docs/design/smart-fuel-mobility.md) — identidade visual oficial; capturas do app em [`docs/design/screenshots/`](docs/design/screenshots/); propostas avaliadas em [`docs/design/prototypes/`](docs/design/prototypes/).
- [`docs/decisions/`](docs/decisions/) — ADRs.
