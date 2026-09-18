# progress.md — Diário técnico do EiTanol

## Estado atual

Etapa 0 (Fundação) em fechamento. Frontend totalmente validado (build, dev server e lint). Backend e banco ainda aguardam validação manual do desenvolvedor com as ferramentas corretas instaladas (Java 25 e Docker Desktop em execução).

## Última etapa concluída

**Etapa 0 — Fundação** (15/09/2026, com ajustes em 18/09/2026 após validação manual)

- Estrutura do monorepo criada (`backend/`, `web/`, `docs/`, `infra/`).
- Backend: projeto Spring Boot (Java 25, Spring Boot 4.1.1) com `spring-boot-starter-web`, endpoint `GET /api/v1/health` e testes (`EitanolApplicationTests`, `HealthControllerTest`).
- Frontend: projeto Next.js (TypeScript + Tailwind CSS v4) com página inicial simples exibindo a marca EiTanol.
- Infra: `docker-compose.yml` com PostgreSQL 18 + PostGIS (`postgis/postgis:18-3.6`), sem tabelas de domínio — apenas validação de infraestrutura.
- Documentação inicial: `README.md`, `CLAUDE.md`, `docs/architecture.md`, `docs/roadmap.md` e os ADRs 001 a 004.
- Git inicializado pelo desenvolvedor, branch `main`, repositório remoto configurado no GitHub, primeiro commit enviado.
- **Validação manual (18/09/2026):**
  - `npm install`, `npm run build`, `npm run dev` (GET / → 200): **OK**.
  - `npm run lint`: falhou com `TypeError: Converting circular structure to JSON`; causa e correção descritas abaixo — **corrigido e revalidado, `npm run lint` OK**.
  - Backend: ainda não validado localmente (máquina do desenvolvedor tem Java 21; o projeto exige Java 25 — ver "Problemas conhecidos").
  - Banco: tentativa de `docker compose up` falhou porque o Docker Desktop não estava em execução; `docker-compose.yml` não foi alterado por causa disso.
- Adicionado Maven Wrapper ao backend (`mvnw`, `mvnw.cmd`, `.mvn/wrapper/maven-wrapper.properties`), permitindo rodar o backend sem Maven instalado globalmente.
- Corrigido `web/eslint.config.mjs` (ver detalhes abaixo) e removida a dependência `@eslint/eslintrc`, que não é mais necessária.
- `.gitignore` raiz reforçado: adicionado bloqueio genérico de `*.env` (mantendo `*.env.example` versionado) e de arquivos de log.

## Em andamento

Aguardando o desenvolvedor validar, com as ferramentas corretas:
- Backend com Java 25 instalado (`./mvnw test` / `./mvnw spring-boot:run`).
- Banco com Docker Desktop em execução (`docker compose up -d` em `infra/`).

## Próxima etapa

**Etapa 1 — Modelagem do domínio**: introduzir os conceitos iniciais `Station`, `FuelType`, `PriceObservation` e `PriceSource` (sem persistência ainda — isso é Etapa 2). Só começa depois que backend e banco forem validados.

## Decisões relevantes

- Java 25 + Spring Boot 4.1.x como base do backend ([ADR-001](docs/decisions/ADR-001-java-spring.md)).
- PostgreSQL 18 + PostGIS como banco ([ADR-002](docs/decisions/ADR-002-postgresql-postgis.md)).
- Monólito modular, sem microsserviços ([ADR-003](docs/decisions/ADR-003-modular-monolith.md)).
- Suporte conceitual a múltiplas fontes de preço desde já, para não exigir retrabalho no modelo de dados ([ADR-004](docs/decisions/ADR-004-multiple-price-providers.md)).
- Backend da fundação usa apenas `spring-boot-starter-web` — JPA, Flyway, driver do Postgres e Spring Security ficam para quando houver necessidade real (Etapa 2 em diante).
- Maven Wrapper adicionado ao backend (decisão revista: inicialmente adiado, mas a validação manual mostrou que Maven não está disponível globalmente na máquina de desenvolvimento — o wrapper resolve isso sem exigir instalação manual do Maven).

## Problemas conhecidos

- **Backend ainda não validado localmente com Java 25.** A máquina do desenvolvedor tem Java 21.0.10 instalado; o projeto está e continua configurado para Java 25 (não foi rebaixado). O desenvolvedor precisa instalar o JDK 25 e validar `JAVA_HOME` antes de rodar `./mvnw test` (checklist no README).
- **Banco ainda não validado.** `docker compose up` falhou por o Docker Desktop não estar em execução (erro `dockerDesktopLinuxEngine`). Não é um problema do `docker-compose.yml` — basta iniciar o Docker Desktop e tentar novamente.
- **ESLint — corrigido.** `npm run lint` falhava com `TypeError: Converting circular structure to JSON`. Causa: `web/eslint.config.mjs` usava `FlatCompat().extends("next/core-web-vitals", "next/typescript")` para adaptar configurações no formato antigo (`.eslintrc`) ao Flat Config do ESLint 9. Só que `eslint-config-next` 16.x já não usa mais esse formato antigo — ele exporta Flat Config nativo diretamente. Ao tentar validar esse array já-flat como se fosse uma config legada, o `@eslint/eslintrc` falhava a validação e, ao montar a mensagem de erro, tentava serializar em JSON um objeto de plugin do `eslint-plugin-react` que contém uma referência circular (usada internamente pelo próprio suporte a Flat Config dele) — daí o `TypeError` mascarando o problema real. Correção aplicada: `eslint.config.mjs` passou a importar `eslint-config-next/core-web-vitals` diretamente (Flat Config nativo, sem `FlatCompat`), removendo a necessidade da dependência `@eslint/eslintrc`. Validado com `npm run lint` (saída limpa, exit code 0).

## Como continuar em outro computador ou sessão

1. Clonar/abrir o repositório na pasta `eitanol/`.
2. Ler `CLAUDE.md` (convenções e regras) e este `progress.md` (estado atual).
3. Rodar a validação local descrita no `README.md`:
   - Banco: `docker compose up -d` em `infra/` (com Docker Desktop em execução).
   - Backend: `./mvnw test` e `./mvnw spring-boot:run` em `backend/` (Linux/macOS/Git Bash) ou `mvnw.cmd test` / `mvnw.cmd spring-boot:run` (Windows) — não precisa de Maven instalado globalmente.
   - Frontend: `npm install && npm run dev` em `web/` (já validado).
4. Reportar qualquer erro de build/teste antes de avançar para a Etapa 1.
5. Se tudo estiver validado, a próxima etapa é a Etapa 1 (modelagem do domínio) — não avançar direto para integrações, preços ou mapa.
