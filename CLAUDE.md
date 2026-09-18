# CLAUDE.md — Memória operacional do projeto EiTanol

Este arquivo existe para que qualquer sessão futura de IA (Claude Code ou similar) entenda rapidamente o projeto sem depender do histórico de conversa. **Leia este arquivo e o `progress.md` antes de começar a trabalhar.**

## Objetivo do sistema

EiTanol é uma plataforma de comparação e inteligência de preços de combustíveis. Vai além de um catálogo de postos: a visão de longo prazo é ajudar o usuário a decidir onde realmente compensa abastecer, considerando preço, distância e consumo real do veículo.

Nome oficial exibido ao usuário: **EiTanol** (nunca "Eitanol", "EITANOL", "Ei Tanol"). Identificador técnico (repositório, pacotes, containers, banco): **eitanol**.

Frase de marca provisória: "EiTanol — descubra onde realmente compensa abastecer."

## Stack

- **Backend:** Java 25 LTS, Spring Boot 4.1.x, Spring Web (JPA/Flyway/Security entram quando necessário).
- **Banco:** PostgreSQL 18 + PostGIS.
- **Frontend web:** Next.js, React, TypeScript, Tailwind CSS.
- **Infra:** Docker, Docker Compose.

Não adicionar Redis, observabilidade, mobile, etc. até haver necessidade real. Ver [`docs/architecture.md`](docs/architecture.md).

## Arquitetura

Monólito modular (não microsserviços). Módulos de domínio previstos: `station`, `fuel`, `price`, `location`, `user`, `vehicle`, `partner`, `contribution`, `integration`. Nem todos existem ainda — são criados conforme a etapa do roadmap que os introduz.

Cada preço tem origem rastreável (`PriceSource`: `ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`). O sistema nunca deve depender fortemente de uma única fonte de preço. Detalhes em [ADR-004](docs/decisions/ADR-004-multiple-price-providers.md).

Decisões arquiteturais completas em [`docs/decisions/`](docs/decisions/).

## Convenções de código

**Backend:**
- Pacote base: `dev.eitanol`.
- Nunca retornar entidades JPA diretamente pela API — usar DTOs.
- Sem lógica de negócio em controllers; controllers delegam para services.
- Usar `BigDecimal` para valores monetários.
- Usar migrations (Flyway) para qualquer mudança de schema, a partir da Etapa 2.

**Frontend:**
- TypeScript estrito.
- Sem estado global sem necessidade real.
- Comunicação com a API isolada em uma camada própria (não espalhada pelos componentes).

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
# Banco (a partir de infra/)
docker compose up -d

# Backend (a partir de backend/) - usa Maven Wrapper, nao precisa de Maven instalado
./mvnw spring-boot:run   # Linux/macOS/Git Bash
./mvnw test
mvnw.cmd spring-boot:run # Windows
mvnw.cmd test

# Frontend (a partir de web/)
npm install
npm run dev
npm run build
npm run lint
```

Health check do backend: `GET http://localhost:8080/api/v1/health`.

## Regras para futuras sessões

1. Ler `CLAUDE.md` e `progress.md` antes de trabalhar.
2. Não alterar decisões arquiteturais registradas em ADRs sem justificativa explícita — se algo parecer errado, explicar o problema, a alternativa e o porquê antes de mudar.
3. Não implementar múltiplas etapas grandes do roadmap em uma única tarefa. Seguir o roadmap em [`docs/roadmap.md`](docs/roadmap.md) uma etapa por vez.
4. Este é um projeto de aprendizado: explicar o objetivo, os conceitos envolvidos e as decisões tomadas em cada mudança relevante — não apenas entregar código.
5. Executar testes após alterações relevantes (`./mvnw test` ou `mvnw.cmd test` no backend; `npm run lint` / `npm run build` no frontend).
6. Atualizar `progress.md` ao concluir uma etapa ou um passo relevante.
7. Não adicionar dependências novas sem necessidade real — evitar overengineering.
8. Nunca esconder erros ou ignorar warnings importantes.

## Estado geral do projeto

Etapa 0 (Fundação) concluída. Veja o estado detalhado, decisões recentes e próximos passos em [`progress.md`](progress.md).
