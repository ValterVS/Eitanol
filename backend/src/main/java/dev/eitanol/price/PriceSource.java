package dev.eitanol.price;

/**
 * Origem de uma {@link PriceObservation}.
 *
 * O EiTanol nunca deve depender fortemente de uma unica fonte de preco
 * (ver ADR-004: docs/decisions/ADR-004-multiple-price-providers.md). Este
 * enum representa apenas de ONDE veio uma observacao - a logica de como
 * cada fonte e efetivamente consultada (um futuro PriceProvider por
 * fonte) e assunto de uma etapa futura, ainda nao implementada.
 */
public enum PriceSource {
    ANP,
    SEFAZ_NFCE,
    STATION_PARTNER,
    COMMUNITY
}
