# CLAUDE.md — Memória operacional do projeto EiTanol

Este arquivo existe para que qualquer sessão futura de IA (Claude Code ou similar) entenda rapidamente o projeto sem depender do histórico de conversa. **Leia este arquivo e o `progress.md` antes de começar a trabalhar.**

## Objetivo do sistema

EiTanol é uma plataforma de comparação e inteligência de preços de combustíveis. Vai além de um catálogo de postos: a visão de longo prazo é ajudar o usuário a decidir onde realmente compensa abastecer, considerando preço, distância e consumo real do veículo.

Nome oficial exibido ao usuário: **EiTanol** (nunca "Eitanol", "EITANOL", "Ei Tanol"). Identificador técnico (repositório, pacotes, containers, banco): **eitanol**.

Frase de marca provisória: "EiTanol — descubra onde realmente compensa abastecer."

## Stack

- **Backend:** Java 25 LTS, Spring Boot 4.1.x, Spring Web, Bean Validation, JdbcClient + Flyway ([ADR-005](docs/decisions/ADR-005-persistence-jdbc-flyway.md)), springdoc-openapi. Testes com Testcontainers (PostGIS real).
- **Banco:** PostgreSQL 18 + PostGIS (`geography(Point, 4326)`, índice GiST).
- **Frontend web:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, MapLibre GL JS 6. Testes com Vitest e Playwright.
- **Infra:** Docker Compose (banco local, porta 5433), GitHub Actions (`.github/workflows/ci.yml`).

Não adicionar Redis, observabilidade, JPA, Spring Security, mobile etc. até haver necessidade real. Ver [`docs/architecture.md`](docs/architecture.md).

## Arquitetura

Monólito modular (não microsserviços). Módulos de domínio previstos: `station`, `fuel`, `price`, `location`, `user`, `vehicle`, `partner`, `contribution`, `integration`. Nem todos existem ainda — são criados conforme a etapa do roadmap que os introduz.

Cada preço tem origem rastreável (`PriceSource`: `ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`). O sistema nunca deve depender fortemente de uma única fonte de preço. Detalhes em [ADR-004](docs/decisions/ADR-004-multiple-price-providers.md).

Decisões arquiteturais completas em [`docs/decisions/`](docs/decisions/).

## Convenções de código

**Backend:**
- Pacote base: `dev.eitanol`.
- Classes de domínio em Java puro (sem anotações de persistência); a API retorna DTOs (`station.api`), nunca objetos de domínio ou linhas do banco.
- Sem lógica de negócio em controllers; controllers delegam para services.
- Usar `BigDecimal` para valores monetários.
- Toda mudança de schema é uma nova migration Flyway — nunca editar uma migration já aplicada.
- `price_observations` é append-only: nunca atualizar observações; preço novo = nova linha.
- Erros no formato Problem Details com `code` estável (`shared/web/ApiExceptionHandler`).
- Testes de integração usam PostGIS real (Testcontainers) — nunca H2.
- Distâncias são em linha reta e devem ser rotuladas assim.
- Nunca inventar coordenadas, CNPJs ou preços de postos reais. Dados fictícios só no `DemoDataset`, com `demo = true`.

**Frontend:**
- TypeScript estrito.
- Sem estado global sem necessidade real.
- Comunicação com a API isolada em `web/lib/api/` (não espalhada pelos componentes).
- Seguir a identidade visual em [`docs/design/smart-fuel-mobility.md`](docs/design/smart-fuel-mobility.md) (tokens por tema em `web/app/globals.css`; temas claro e escuro sempre com a mesma qualidade; preços com três casas, sem arredondar).
- Geolocalização só por ação do usuário; não repetir pedido após recusa; não armazenar posição.
- Mapa: não usar os tiles do openstreetmap.org nem APIs pagas; manter atribuições visíveis.

**Geral:**
- Commits pequenos e descritivos (`feat:`, `fix:`, `docs:`, `chore:`...). Nunca um commit gigante com metade do sistema.
- Nunca commitar secrets — usar variáveis de ambiente e `.env.example`.

## Estrutura do repositório

```
eitanol/
  backend/   # Spring Boot
  web/       # Next.js
  docs/      # documentação e ADRs
  infra/     # Docker Compose
  README.md
  CLAUDE.md
  progress.md
```

## Comandos principais

```bash
# Banco (a partir de infra/) - porta 5433
docker compose up -d

# Backend (a partir de backend/) - Maven Wrapper
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo   # com dados ficticios
./mvnw verify                                            # testes (requer Docker)
mvnw.cmd ...                                             # Windows

# Frontend (a partir de web/)
npm install
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e      # Playwright (npx playwright install chromium na 1a vez)
node scripts/screenshots.mjs   # capturas da revisao visual, 2 temas (app + backend demo rodando)
node scripts/generate-brand-assets.mjs   # regenera favicon, icones e logotipos (so se o simbolo mudar)
```

Health check do backend: `GET http://localhost:8080/api/v1/health`.

## Regras para futuras sessões

1. Ler `CLAUDE.md` e `progress.md` antes de trabalhar.
2. Não alterar decisões arquiteturais registradas em ADRs sem justificativa explícita — se algo parecer errado, explicar o problema, a alternativa e o porquê antes de mudar.
3. Não implementar múltiplas etapas grandes do roadmap em uma única tarefa. Seguir o roadmap em [`docs/roadmap.md`](docs/roadmap.md) uma etapa por vez.
   Trabalhar em branch própria; não fazer push nem merge na `main` sem autorização.
4. Este é um projeto de aprendizado: explicar o objetivo, os conceitos envolvidos e as decisões tomadas em cada mudança relevante — não apenas entregar código.
5. Executar testes após alterações relevantes (`./mvnw verify` no backend; lint, typecheck, `npm test`, build e `npm run test:e2e` no frontend). Mudanças visuais exigem nova revisão com screenshots reais.
6. Atualizar `progress.md` ao concluir uma etapa ou um passo relevante.
7. Não adicionar dependências novas sem necessidade real — evitar overengineering.
8. Nunca esconder erros ou ignorar warnings importantes.

## Estado geral do projeto

Roadmap atual: 01 núcleo web · 02 dados reais · 03 inteligência · 04 comunidade · 05 lançamento/PWA ([`docs/roadmap.md`](docs/roadmap.md)). Etapa 01 consolidada com a identidade visual oficial (Smart Fuel Mobility) — não iniciar a Etapa 02 sem aprovação. Estado detalhado em [`progress.md`](progress.md).
