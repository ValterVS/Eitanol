# ADR-003 — Monólito modular em vez de microsserviços

## Status

Aceita.

## Contexto

O EiTanol tem uma visão de produto ambiciosa (múltiplas fontes de preço, geolocalização, painel B2B, mobile, etc.), o que poderia sugerir uma arquitetura de microsserviços desde o início. Ao mesmo tempo, o projeto está em estágio inicial, com um único desenvolvedor, e também é um projeto de aprendizado.

## Decisão

O backend começa como um monólito modular: uma única aplicação Spring Boot, organizada internamente em módulos de domínio com fronteiras claras (station, fuel, price, location, user, vehicle, partner, contribution, integration). Não usaremos microsserviços, Kubernetes, Kafka/RabbitMQ, service mesh, múltiplos bancos, event sourcing ou CQRS complexo neste momento.

## Consequências

- Reduz drasticamente a complexidade operacional (um único deploy, um único banco, sem orquestração de containers distribuídos) em uma fase em que essa complexidade não traria benefício real.
- Módulos bem definidos dentro do monólito preservam a possibilidade de, no futuro, extrair algum módulo como serviço separado, caso uma necessidade real (escala, time dedicado, domínio muito isolado) apareça.
- Exige disciplina para não deixar os módulos se acoplarem de forma desorganizada só porque estão no mesmo processo — as fronteiras de módulo devem ser respeitadas mesmo sem a barreira física de um serviço separado.
- Esta decisão é revisitada apenas se surgir uma necessidade real (não hipotética) de escalar partes do sistema de forma independente.
