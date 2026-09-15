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
- **Repository** — acesso a dados (Spring Data JPA), sem lógica de negócio.
- **DTO** — objetos de transporte entre a API e o cliente. Entidades JPA nunca são retornadas diretamente pela API.

## Múltiplas fontes de preço (Price Providers)

Um princípio arquitetural importante: o EiTanol nunca deve depender fortemente de uma única fonte de preço. Cada preço registrado guarda sua origem (`PriceSource`), por exemplo `ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`.

A arquitetura prevê uma abstração `PriceProvider`, com implementações futuras como `AnpPriceProvider`, `PartnerPriceProvider`, `CommunityPriceProvider` e `SefazPriceProvider`. Nenhuma dessas implementações existe ainda — essa é apenas a decisão conceitual registrada em [ADR-004](decisions/ADR-004-multiple-price-providers.md), para que o modelo de dados (Etapa 1) já nasça compatível com múltiplas origens.

## Geolocalização

Buscas geográficas (postos em um raio, postos mais próximos, distância até o usuário) são resolvidas com PostgreSQL + PostGIS, evitando reimplementar cálculo geográfico manualmente em Java. Detalhes em [ADR-002](decisions/ADR-002-postgresql-postgis.md).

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

As tecnologias abaixo fazem parte da visão de longo prazo, mas só entram quando houver necessidade real, para não adicionar complexidade antecipada: Redis, OpenTelemetry, Micrometer, Grafana, React Native, Expo, Spring Security, Testcontainers, Flyway, PostGIS em uso ativo pela aplicação, OpenAPI/Swagger.
