# Roadmap — EiTanol

Uma etapa por vez; a seguinte só começa após validação do responsável pelo projeto. O andamento detalhado fica em [`progress.md`](../progress.md).

Este roadmap substitui o plano original de 17 etapas (fundação → produção). As etapas antigas 0–7 (fundação, domínio, banco, geolocalização, API de busca, frontend) foram consolidadas na Etapa 01.

| Etapa | Nome | Objetivo |
|---|---|---|
| 01 | Retomada e núcleo funcional web | Domínio persistido (Flyway + PostGIS), API de busca por proximidade com filtros e ordenação, interface web mobile-first e desktop com mapa, lista e detalhes, geolocalização do navegador, dados de demonstração identificados, testes e CI. **(implementada, aguardando validação)** |
| 02 | Ingestão de dados reais e preços | Importar postos e preços de fontes legais e documentadas (ANP primeiro): normalização, deduplicação por CNPJ, coordenadas com qualidade explícita, rotina de importação idempotente, `PriceProvider` por fonte. |
| 03 | Inteligência para abastecimento | Custo-benefício considerando distância e consumo, comparação etanol × gasolina, conciliação entre fontes, distância rodoviária (se houver provedor adequado). |
| 04 | Comunidade e área pessoal | Autenticação, favoritos, veículos, confirmação/reporte colaborativo de preços com moderação. |
| 05 | Lançamento web e PWA | Implantação em produção com HTTPS, PWA instalável, observabilidade, política de privacidade, limites de uso dos provedores de mapa. |

## Requisitos obrigatórios já definidos

**Etapa 02 — agrupamento de marcadores no mapa.** Com dados reais, a densidade de postos em áreas urbanas torna a sobreposição de pinos inevitável. Na Etapa 01 ela foi apenas mitigada: o selecionado e o destacado ficam por cima, e postos sem preço ficam por baixo dos que têm preço. A Etapa 02 deve:

- Agrupar pinos próximos em zoom baixo, exibindo a quantidade e o menor preço do grupo; tocar/clicar no grupo aproxima o mapa até separá-los.
- Preservar a sincronização lista ↔ mapa ↔ detalhes (um posto selecionado dentro de um grupo deve ficar visível).
- Manter a lista como caminho acessível completo (o mapa não é a única forma de chegar a um posto).
- Escolher entre o agrupamento nativo do MapLibre (fonte GeoJSON com `cluster: true`, renderizada em camadas) e o agrupamento dos marcadores HTML atuais, justificando a decisão em ADR.
- Cobrir com testes e-2-e e revisão visual com dados reais.

Depois da Etapa 05 (sem ordem definida): postos parceiros e painel B2B, notificações, apps Android/iOS (consumindo a mesma API), integração SEFAZ/NFC-e somente mediante autorização.
