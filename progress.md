# progress.md — Diário técnico do EiTanol

## Estado atual

**Etapa 01 — Retomada e núcleo funcional web**: implementada na branch `feat/web-relaunch` (18/12/2026), aprovada com ressalvas e publicada no PR #1 (rascunho). Ajustes da revisão visual aplicados. Identidade visual: das propostas da Etapa 01.2 saiu a direção consolidada **Smart Fuel Mobility** (Etapa 01.3, proposta D), prototipada e aguardando aprovação visual definitiva. Não iniciar a Etapa 02 antes disso.

O roadmap foi reorganizado em 5 etapas (ver [`docs/roadmap.md`](docs/roadmap.md)); as antigas etapas 0–7 foram consolidadas na Etapa 01.

## Etapa 01.3 — Smart Fuel Mobility (proposta D, aguardando aprovação)

Direção consolidada aprovada para prototipação: interface da B, marca automotiva da A refinada, linguagem analítica da C só como demonstração. Detalhes em [`docs/design/etapa-01-3-smart-fuel-mobility.md`](docs/design/etapa-01-3-smart-fuel-mobility.md).

- Proposta D em `/prototipos` (agora a aba inicial) e `/prototipos/ver?p=d`, com cenas lista, detalhes e sem resultados; logotipo e variações, favicon e ícone de app (`web/public/prototipos/`).
- Tema claro e escuro: segue o sistema operacional, alternância manual, escolha salva no navegador; mapa, marcadores e controles do mapa próprios para cada tema.
- Preços sempre com três casas, sem arredondar (o último dígito menor, como no totem).
- 20 capturas reais em [`docs/design/prototypes/d/`](docs/design/prototypes/d/) (360, 390, 430, 1280 e 1440 px).
- Testes: Playwright 47 passaram (8 novos da D), 3 pulados; Vitest 17; lint, typecheck e build. Backend não alterado.
- **Aguardando a aprovação visual definitiva.** A interface principal continua com o Road Utility.

## Etapa 01.2 — reformulação da identidade visual (concluída: direção consolidada na 01.3)

A direção "Road Utility" foi rejeitada pelo responsável (textual, sem personalidade, sem ligação com combustíveis). Três propostas foram prototipadas em um ambiente separado, sem alterar o app nem o backend:

- A — Automotive Utility, B — Smart Mobility, C — Fuel Intelligence; cada uma com logotipo, paleta clara e escura (inclusive do mapa), tipografia, iconografia, marcadores, lista e detalhes próprios, em mobile e desktop.
- Página comparativa em `/prototipos`; documento e recomendação (A) em [`docs/design/etapa-01-2-propostas.md`](docs/design/etapa-01-2-propostas.md); 24 capturas reais + comparativo + marcas em [`docs/design/prototypes/`](docs/design/prototypes/).
- Testes: Playwright 39 (8 novos para os protótipos), lint, typecheck, Vitest 17 e build. Backend não alterado.
- **Aguardando a escolha da direção visual.** Não aplicar nenhuma proposta ao app nem iniciar a Etapa 02 antes disso.

## Etapa 01 — o que foi entregue

**Auditoria inicial**
- Base anterior reaproveitada: estrutura do monorepo, Maven Wrapper, health check, domínio da antiga Etapa 1 (evoluído, não descartado), ADRs 001–004.
- Encontrado e corrigido: o contêiner `eitanol-db` estava em loop de reinício. Imagens PostgreSQL 18+ exigem o volume em `/var/lib/postgresql`; o Compose montava `/var/lib/postgresql/data`. Porta do host mudou para **5433** (havia um PostgreSQL nativo na 5432 nesta máquina) e passou a escutar só em `127.0.0.1`.

**Domínio e banco**
- `Station` ganhou endereço, município, UF validada, CNPJ opcional (14 dígitos) e localização opcional (`StationLocation` + `CoordinateQuality`: VERIFIED, REPORTED, ESTIMATED), além da marca `demo`.
- `PriceObservation` ganhou `unit` (`PriceUnit`: litro ou m³, coerente com o combustível) e rejeita mais de 3 casas decimais.
- Migration `V1`: PostGIS, `stations` com `geography(Point, 4326)` + índice GiST, `price_observations` com constraints (preço > 0, unidade × combustível, recebido ≥ observado, enums) e trigger que impede `UPDATE` (histórico nunca sobrescrito).
- Persistência com `JdbcClient` e SQL explícito em vez de JPA — [ADR-005](docs/decisions/ADR-005-persistence-jdbc-flyway.md).

**API** ([`docs/api.md`](docs/api.md), OpenAPI em `/v3/api-docs`)
- `GET /api/v1/stations/nearby` (raio, combustível, ordenação por distância ou menor preço, limite), `GET /api/v1/stations/{id}`, `GET /api/v1/stations/{id}/prices`.
- Distância sempre "em linha reta" (`distanceKind: STRAIGHT_LINE`). Preço desatualizado (`stale`) após 7 dias (configurável). Ordenação por preço: recentes → desatualizados → sem preço.
- Erros em Problem Details (RFC 9457) com `code` estável.
- Perfil `demo` carrega 14 postos **fictícios** (`DemoDataset`), sem CNPJ, `demo = true`. Sem o perfil, nenhum dado é carregado; com `prod`, o carregador recusa iniciar. Perfil `prod` desliga o Swagger.

**Web**
- Direção visual registrada antes da implementação: [`docs/design/road-utility.md`](docs/design/road-utility.md).
- Tela única funcional, sem login. Mobile: mapa em tela cheia + painel inferior (resumo/metade/quase cheio, arrastável). Desktop (≥ 1024 px): cabeçalho, coluna lateral de 400 px e mapa.
- MapLibre GL JS 6 com estilo gratuito do OpenFreeMap; pinos com preço (desatualizado = tracejado, sem preço = "—"); círculo do raio; "Buscar nesta área" após mover o mapa; enquadramento automático dos resultados.
- Seleção sincronizada lista ↔ marcador ↔ detalhes (detalhes com preços por combustível, fonte, idade, confiança e histórico).
- Geolocalização: pedido contextual, concedida/recusada/indisponível/timeout/imprecisa/HTTP tratados; sem novo pedido após recusa; posição só em memória. Seleção manual de área (capitais).
- Mapa indisponível (sem WebGL ou estilo inacessível) → lista continua funcionando.
- Acessibilidade: foco visível, rótulos, navegação por teclado (Esc fecha detalhes), alvos ≥ 44 px, `prefers-reduced-motion`.

**Testes e CI**
- Backend: 45 testes (domínio puro + integração com PostgreSQL 18/PostGIS reais via Testcontainers: migrations, constraints, append-only, consultas espaciais, raio, filtros, ordenações, preços desatualizados, erros, OpenAPI, isolamento dos dados demo).
- Web: 17 testes Vitest; 26 cenários Playwright (desktop 1366×768 e mobile 390×844), estáveis em 5 repetições paralelas.
- GitHub Actions em `.github/workflows/ci.yml` (backend `./mvnw verify`; web lint, typecheck, Vitest, build, Playwright).

**Revisão visual**: capturas reais (backend demo + PostGIS + tiles reais) em 360×800, 390×844, 430×932, 768×1024, 1366×768 e 1920×1080 em [`docs/design/screenshots/`](docs/design/screenshots/). Problemas encontrados e corrigidos na revisão: posição dos pinos (CSS sobrescrevia o `position` do MapLibre), zoom inicial (tiles de 512 px), enquadramento em celulares (padding duplicado do MapLibre; altura do painel medida durante a transição), atribuição do mapa escondida pelo painel, rótulo de área truncado, linha de status quebrando.

**Ajustes após a revisão visual externa** (identidade, paleta e composição desktop aprovadas; sem redesign)
- Mobile: resumo do painel com 248 px (combustível, status e o primeiro posto inteiro); raio e ordenação aparecem ao abrir o painel.
- Detalhes abertos (mobile e desktop) escondem os filtros; "Voltar à lista" os restaura.
- O painel aberto para abaixo do cabeçalho medido (com os avisos), em vez de uma altura fixa: o aviso de localização não é mais encoberto. O botão "Buscar nesta área" segue a mesma medida.
- Aviso DEMONSTRAÇÃO também sem resultados: a API ganhou `demoEnvironment` (perfil `demo` ativo).
- Estados de preço distinguíveis sem cor: desatualizado com tracejado + ícone de relógio (pino e lista); sem preço com pino menor e "—"; selecionado maior, com anel duplo no pino e moldura na lista.
- Testes: backend 46; Playwright 31 (3 novos cenários), estável em 3 repetições. CI do PR #1 aprovado no GitHub Actions.

## Decisões relevantes

- Java 25 + Spring Boot 4.1 ([ADR-001](docs/decisions/ADR-001-java-spring.md)); PostgreSQL 18 + PostGIS ([ADR-002](docs/decisions/ADR-002-postgresql-postgis.md)); monólito modular ([ADR-003](docs/decisions/ADR-003-modular-monolith.md)); múltiplas fontes de preço ([ADR-004](docs/decisions/ADR-004-multiple-price-providers.md)); JdbcClient + Flyway em vez de JPA ([ADR-005](docs/decisions/ADR-005-persistence-jdbc-flyway.md)).
- Domínio continua em classes tradicionais (não records); DTOs da API são records.
- O Next.js repassa `/api/v1/*` ao backend (`EITANOL_API_URL`): sem CORS, e futuros apps móveis usam a mesma API diretamente.
- Fonte DM Sans servida pelo próprio app (`next/font`), sem requisições do navegador ao Google.
- Worker do MapLibre 6 copiado para `public/vendor/` no `predev`/`prebuild` (o pacote é só ESM e o bundler não leva o worker junto).

## Limitações e pendências conhecidas

- **Sem dados reais**: só o conjunto de demonstração. Etapa 02.
- Playwright usa API e tiles interceptados (dados de teste); a integração real backend + PostGIS é coberta pelos testes do backend e pela revisão visual manual com o app real, não por um e2e automatizado de pilha completa.
- Testado apenas em Chromium (Playwright). Safari/iOS e Firefox não foram verificados — atenção a `dvh`, safe areas e geolocalização no iOS.
- Pinos de postos muito próximos podem se sobrepor em zoom baixo. Mitigado (selecionado e destacado por cima; sem preço por baixo); **agrupamento é requisito obrigatório da Etapa 02** ([`docs/roadmap.md`](docs/roadmap.md)).
- OpenFreeMap é infraestrutura comunitária gratuita; avaliar alternativa/hospedagem própria antes do lançamento (Etapa 05).
- O volume antigo `infra_eitanol_db_data` (montagem incorreta, dados de teste da Etapa 0) foi preservado e não é mais usado; pode ser removido com `docker volume rm infra_eitanol_db_data` se não houver nada a recuperar.
- No terminal Windows, acentos nos logs do backend aparecem com codificação errada (apenas exibição do console).

## Como continuar em outro computador ou sessão

1. Ler `CLAUDE.md`, este arquivo e `docs/roadmap.md`.
2. `cd infra && docker compose up -d`; `cd backend && ./mvnw verify` (requer Docker).
3. `cd web && npm ci && npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`.
4. Rodar o app com o perfil `demo` (ver README) e conferir a interface.
5. Próximo passo, após aprovação: **Etapa 02 — ingestão de dados reais (ANP)**.
