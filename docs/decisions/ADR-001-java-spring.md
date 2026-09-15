# ADR-001 — Java 25 + Spring Boot 4 como base do backend

## Status

Aceita.

## Contexto

Precisamos escolher a linguagem e o framework principal do backend do EiTanol. O projeto também tem um objetivo explícito de aprendizado: o desenvolvedor está estudando backend com Java e Spring Boot, então a escolha da stack não é puramente técnica — também precisa servir a esse objetivo.

## Decisão

Usaremos Java 25 (LTS) com Spring Boot 4.x como base do backend, com Spring Web para a camada HTTP e Bean Validation para validação de entrada. Outras dependências do ecossistema (Spring Data JPA, Flyway, Spring Security, OpenAPI) entram apenas nas etapas em que houver necessidade real, e não na fundação do projeto.

## Consequências

- Java 25 sendo LTS nos dá um horizonte longo de suporte, adequado para um projeto que pretende evoluir por várias etapas.
- Spring Boot é o framework Java mais maduro do ecossistema para aplicações web, com forte suporte a injeção de dependência, configuração por convenção e integração com o restante da stack planejada (JPA, PostGIS, etc.).
- Como é também um projeto de aprendizado, evitamos "mágica" excessiva: preferimos configuração explícita e código legível a abstrações que escondam o que o framework está fazendo.
- O time (uma pessoa, neste momento) precisa se manter atualizado com o ciclo de releases do Spring Boot 4.x, que é mais recente e ainda em evolução ativa.
