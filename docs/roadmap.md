# Roadmap — EiTanol

Este roadmap é uma direção geral, não uma ordem absolutamente imutável. Cada etapa só começa depois que a anterior está concluída e validada.

| Etapa | Nome | Objetivo |
|---|---|---|
| 0 | Fundação | Repositório, documentação, backend/frontend mínimos, Docker Compose, health check. **(concluída)** |
| 1 | Modelagem do domínio | Conceitos iniciais: `Station`, `FuelType`, `PriceObservation`, `PriceSource`. |
| 2 | Banco | Migrations (Flyway), PostGIS, constraints, índices, relacionamentos. |
| 3 | Integração ANP | Consumir dados oficiais, importar postos, normalizar dados, evitar duplicidade. |
| 4 | Geolocalização | Busca de postos próximos usando PostGIS. |
| 5 | Preços | Importar e armazenar observações de preço. |
| 6 | API de busca | Endpoints de consulta, ex.: `GET /api/v1/stations/nearby`. |
| 7 | Frontend | Mapa e lista de postos. |
| 8 | Ranking | Menor preço, mais próximo, mais recente, melhor custo-benefício. |
| 9 | Usuários | Autenticação, favoritos, perfil. |
| 10 | Veículos | Cadastro de veículos, consumo médio, custo por km. |
| 11 | Preços colaborativos | Usuários confirmam/reportam preços. |
| 12 | Postos parceiros | Reivindicação de estabelecimento, conta empresarial. |
| 13 | Painel B2B | Gerenciamento e analytics para postos parceiros. |
| 14 | Notificações | Alertas relacionados a preço e localização. |
| 15 | Mobile | React Native + Expo. |
| 16 | Produção | Cloud, CI/CD, observabilidade, escalabilidade, segurança. |

O estado detalhado de cada etapa (o que já foi feito, o que está em andamento) fica em [`progress.md`](../progress.md), não aqui — este arquivo descreve o plano, não o andamento.
