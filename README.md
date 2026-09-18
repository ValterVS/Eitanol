# EiTanol

> EiTanol — descubra onde realmente compensa abastecer.

## O que é o EiTanol

EiTanol é uma plataforma de comparação e inteligência de preços de combustíveis. A ideia central não é apenas listar postos, mas ajudar o motorista a responder a pergunta "onde realmente compensa abastecer?", levando em conta preço, distância e, no futuro, o consumo real do veículo.

## Problema

Hoje é comum um mesmo motorista abastecer sempre no mesmo posto por hábito, sem saber se um posto um pouco mais distante compensaria pelo preço menor. As informações de preço de combustível estão espalhadas, desatualizadas ou dependem de uma única fonte. O EiTanol nasce para agregar múltiplas fontes de preço e transformar isso em decisões simples para quem dirige.

## Visão de produto

No curto prazo, o EiTanol permite localizar postos, consultar preços por tipo de combustível e comparar essas opções. A visão de longo prazo é ser uma plataforma de inteligência para abastecimento: cálculo de custo-benefício considerando distância, comparação entre etanol e gasolina com base no consumo real do veículo, preços colaborativos confirmados pela comunidade, painel para postos parceiros e histórico/estatísticas de preço.

Este é um projeto em construção incremental — cada etapa do roadmap adiciona uma capacidade nova sobre uma base sólida, sem pular etapas.

## Stack

**Backend:** Java 25 LTS, Spring Boot 4.x, Spring Web, Spring Data JPA (futuramente), Flyway (futuramente), PostgreSQL 18 + PostGIS.

**Frontend web:** Next.js, React, TypeScript, Tailwind CSS.

**Infraestrutura:** Docker e Docker Compose para o ambiente local; Git/GitHub para versionamento.

A stack completa, incluindo itens que só entram quando houver necessidade real (Redis, observabilidade, mobile, etc.), está descrita em [`docs/architecture.md`](docs/architecture.md).

## Arquitetura geral

O EiTanol começa como um **monólito modular**: um único backend Spring Boot, organizado internamente em módulos de domínio bem definidos (station, fuel, price, location, user, vehicle, partner, contribution, integration), sem a complexidade operacional de microsserviços. Os detalhes e as decisões por trás dessa escolha estão documentados em [`docs/architecture.md`](docs/architecture.md) e nos [ADRs](docs/decisions/).

## Status atual

🚧 **Etapa 0 — Fundação.** O repositório está estruturado como monorepo (`backend/`, `web/`, `docs/`, `infra/`), com uma aplicação Spring Boot mínima expondo um health check e uma página inicial em Next.js. Ainda não há modelagem de domínio, integração com a ANP, autenticação ou mapa — isso vem nas próximas etapas. Veja o estado detalhado em [`progress.md`](progress.md).

## Como executar (fundação atual)

Pré-requisitos: Java 25, Node.js 20+, Docker e Docker Compose. Maven **não** precisa estar instalado globalmente — o backend usa o Maven Wrapper (`mvnw` / `mvnw.cmd`).

### 1. Subir o banco de dados

```bash
cd infra
cp .env.example .env
docker compose up -d
```

### 2. Executar o backend

```bash
cd backend
./mvnw spring-boot:run   # Linux/macOS/Git Bash
mvnw.cmd spring-boot:run # Windows (cmd/PowerShell)
```

Teste o health check:

```bash
curl http://localhost:8080/api/v1/health
```

### 3. Executar o frontend

```bash
cd web
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Roadmap resumido

0. Fundação (atual) · 1. Modelagem do domínio · 2. Banco/migrations · 3. Integração ANP · 4. Geolocalização · 5. Preços · 6. API de busca · 7. Frontend (mapa/lista) · 8. Ranking · 9. Usuários · 10. Veículos · 11. Preços colaborativos · 12. Postos parceiros · 13. Painel B2B · 14. Notificações · 15. Mobile · 16. Produção.

Roadmap completo em [`docs/roadmap.md`](docs/roadmap.md).

## Documentação

- [`CLAUDE.md`](CLAUDE.md) — memória operacional do projeto para sessões de IA.
- [`progress.md`](progress.md) — diário técnico de progresso.
- [`docs/architecture.md`](docs/architecture.md) — arquitetura em detalhe.
- [`docs/roadmap.md`](docs/roadmap.md) — roadmap completo.
- [`docs/decisions/`](docs/decisions/) — Architecture Decision Records (ADRs).
