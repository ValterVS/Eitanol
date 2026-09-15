# ADR-002 — PostgreSQL 18 + PostGIS como banco de dados

## Status

Aceita.

## Contexto

O EiTanol é, em sua essência, uma aplicação com forte componente geográfico: localizar postos próximos, calcular distâncias e permitir buscas por raio. Precisamos de um banco que resolva bem esse problema sem exigirmos reimplementar cálculo geoespacial manualmente na aplicação.

## Decisão

Usaremos PostgreSQL 18 como banco relacional principal, com a extensão PostGIS para dados e consultas geoespaciais (postos em um raio, distância até o usuário, ordenação por proximidade).

## Consequências

- PostGIS resolve consultas geoespaciais de forma otimizada (índices espaciais), evitando lógica geográfica manual e propensa a erro em Java.
- PostgreSQL é um banco relacional maduro, com bom suporte a JSON, constraints e transações — adequado para o restante do domínio (postos, preços, usuários, veículos) além da parte geográfica.
- Adicionamos uma dependência de infraestrutura mais específica (a extensão PostGIS) em vez de um PostgreSQL genérico; isso é aceitável porque a geolocalização é central ao produto, não incidental.
- Nesta etapa (Etapa 0), o banco sobe via Docker Compose apenas para validar a infraestrutura — a aplicação ainda não se conecta a ele. A integração real (DataSource, migrations, entidades) começa na Etapa 2.
