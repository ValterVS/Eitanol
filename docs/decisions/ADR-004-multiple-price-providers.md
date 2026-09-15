# ADR-004 — Suporte conceitual a múltiplas fontes de preço (Price Providers)

## Status

Aceita (decisão conceitual; sem implementação de código nesta etapa).

## Contexto

Preços de combustível podem vir de fontes muito diferentes: dados oficiais da ANP, postos parceiros, contribuições de usuários, APIs governamentais e, futuramente, SEFAZ/NFC-e quando houver acesso autorizado. Cada fonte tem uma confiabilidade e uma frequência de atualização diferentes. Se o EiTanol depender fortemente de uma única fonte, o produto fica frágil a mudanças ou indisponibilidade dela.

## Decisão

Cada preço registrado no sistema deve, conceitualmente, guardar sua origem (`PriceSource`), por exemplo `ANP`, `SEFAZ_NFCE`, `STATION_PARTNER`, `COMMUNITY`. A arquitetura prevê uma abstração `PriceProvider`, com implementações futuras (`AnpPriceProvider`, `PartnerPriceProvider`, `CommunityPriceProvider`, `SefazPriceProvider`) responsáveis por trazer observações de preço de cada fonte para um formato comum.

Nenhuma implementação de `PriceProvider` é criada nesta etapa — esta é apenas a decisão arquitetural registrada antecipadamente, para que o modelo de dados da Etapa 1 (`PriceObservation`, `PriceSource`) já nasça compatível com múltiplas origens, evitando um retrabalho estrutural mais à frente.

## Consequências

- O modelo de dados de preço (Etapa 1 em diante) precisa incluir desde o início campos como origem, momento observado, momento recebido pelo sistema e grau de confiabilidade — não apenas um valor "atual".
- Preços não são sobrescritos ingenuamente: o histórico de observações é preservado, permitindo múltiplas observações por posto/combustível ao longo do tempo.
- Cada nova fonte de dados (ex.: SEFAZ/NFC-e) se encaixa como uma nova implementação de `PriceProvider`, sem exigir mudanças estruturais no restante do sistema.
- Para dados governamentais, a integração real só é implementada depois de confirmarmos uma fonte legal e tecnicamente apropriada — nunca por scraping ou engenharia reversa como base do produto.
