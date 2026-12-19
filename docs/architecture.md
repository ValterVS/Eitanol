# Arquitetura — EiTanol

## Visão geral

O EiTanol começa como um **monólito modular**: uma única aplicação Spring Boot implantável, organizada internamente em módulos de domínio com fronteiras claras. Não usamos microsserviços, Kubernetes, Kafka/RabbitMQ, service mesh, múltiplos bancos, event sourcing ou CQRS complexo neste momento — essas ferramentas resolvem problemas de escala e times distribuídos que o EiTanol ainda não tem. Adicioná-las agora seria complexidade sem benefício real (ver [ADR-003](decisions/ADR-003-modular-monolith.md)).

## Módulos de domínio (conceituais)

O backend é organizado, ao longo das próximas etapas, em torno destes módulos. Nem todos existem ainda — eles são criados conforme a etapa do roadmap que os introduz:

- **station** — postos de combustível (dados cadastrais, localização).
- **fuel** — tipos de combustível (gasolina comum, aditivada, etanol, diesel, diesel S10, GNV).
- **price** — observações de preço, suas origens e confiabilidade.
- **location** — geolocalização e buscas por proximidade (PostGIS).
- **user** — contas de usuário, autenticação, favoritos.
- **vehicle** — veículos cadastrados e consumo médio.
- **partner** — postos parceiros e contas empresariais.
- **contribution** — confirmação/reporte colaborativo de preços pelos usuários.
- **integration** — integrações externas (ANP, futuramente SEFAZ/NFC-e).

## Camadas dentro de cada módulo

Cada módulo segue a separação de responsabilidades padrão do ecossistema Spring:

- **Controller** — recebe requisições HTTP, valida entrada (Bean Validation), delega para o service. Não contém regra de negócio.
- **Service** — contém a regra de negócio do módulo.
- **Repository** — acesso a dados com `JdbcClient` e SQL explícito (PostGIS), sem lógica de negócio. Ver [ADR-005](decisions/ADR-005-persistence-jdbc-flyway.md).
- **DTO** — objetos de transporte entre a API e o cliente. Entidades JPA nunca são retornadas diretamente pela API.

## Múltiplas fontes de preço (Price Providers)

Um princípio arquitetural importante: o EiTanol nunca deve depender fortemente de uma única fonte de preço. Cada preço registrado guarda sua origem (`PriceSource`), por exemplo `ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`.

A arquitetura prevê uma abstração `PriceProvider`, com implementações futuras como `AnpPriceProvider`, `PartnerPriceProvider`, `CommunityPriceProvider` e `SefazPriceProvider`. Nenhuma dessas implementações existe ainda (a ingestão de dados reais é a Etapa 02) — a decisão está em [ADR-004](decisions/ADR-004-multiple-price-providers.md), e o modelo de dados já guarda fonte, datas de observação/recebimento e confiabilidade de cada preço.

## Geolocalização

Buscas geográficas são resolvidas no PostgreSQL + PostGIS ([ADR-002](decisions/ADR-002-postgresql-postgis.md)): coluna `stations.location` do tipo `geography(Point, 4326)` com índice GiST, filtro por raio com `ST_DWithin` e distância com `ST_Distance`. A distância retornada é **em linha reta** e é sempre rotulada assim — distância rodoviária exigiria um provedor de rotas (fora do escopo atual).

Postos sem coordenada conhecida não aparecem em buscas por proximidade. Coordenadas têm qualidade explícita (`VERIFIED`, `REPORTED`, `ESTIMATED`) e nunca são inventadas para postos reais.

## API

Contrato v1 em [`api.md`](api.md) e em OpenAPI (`/v3/api-docs`). Erros no formato Problem Details (RFC 9457) com `code` estável. A API é independente do cliente web: futuros apps Android/iOS usarão os mesmos endpoints.

## Frontend web

Next.js (App Router) + React + TypeScript + Tailwind CSS, direção visual em [`design/road-utility.md`](design/road-utility.md).

- Uma única tela funcional, sem login: mapa (MapLibre GL JS), lista e detalhes sincronizados. Mobile: mapa em tela cheia com painel inferior; desktop (≥ 1024 px): cabeçalho, coluna lateral e mapa.
- Comunicação com a API isolada em `web/lib/api/`. O Next.js repassa `/api/v1/*` para o backend (`EITANOL_API_URL`), evitando CORS.
- Mapa: estilo vetorial gratuito do OpenFreeMap (dados OpenStreetMap), configurável em `NEXT_PUBLIC_MAP_STYLE_URL`. Atribuições sempre visíveis. Não usamos os servidores de tiles do openstreetmap.org nem geocodificação externa; a seleção manual de área usa uma lista de capitais com coordenadas fixas.
- Geolocalização: pedido apenas por ação do usuário (ou automático se a permissão já foi concedida antes); recusa não é repetida; a posição fica só em memória e não é armazenada. **A Geolocation API exige contexto seguro: em produção o app precisa ser servido via HTTPS** (localhost é aceito em desenvolvimento).

## Dados de demonstração

O perfil Spring `demo` carrega um conjunto fictício (`DemoDataset`) com `demo = true`, sem CNPJ e com endereços "fictícios". A API marca esses postos e a interface exibe um aviso permanente. O carregador se recusa a rodar junto com o perfil `prod`, e sem o perfil `demo` ele nem é criado.

## Testes

- Backend: testes de domínio (JUnit puro) e de integração com PostgreSQL 18 + PostGIS reais via Testcontainers (migrations, constraints, consultas espaciais, API).
- Web: Vitest (lógica pura: API client, geolocalização, formatação) e Playwright (fluxos essenciais em desktop e mobile, com API e tiles interceptados).
- CI: `.github/workflows/ci.yml`.

## Estrutura do repositório

```
eitanol/
  backend/   # Spring Boot (Java 25)
  web/       # Next.js (TypeScript)
  docs/      # documentação e ADRs
  infra/     # Docker Compose e configuração de infraestrutura local
  README.md
  CLAUDE.md
  progress.md
```

## Tecnologias adiadas de propósito

Só entram quando houver necessidade real: Redis, OpenTelemetry, Micrometer, Grafana, React Native, Expo, Spring Security, Spring Data JPA (ver ADR-005), clustering de marcadores no mapa.

Adotadas na Etapa 01: Flyway, PostGIS em uso ativo, Testcontainers, springdoc-openapi, MapLibre GL JS, Vitest, Playwright, GitHub Actions.
