package dev.eitanol.station;

/**
 * Qualidade de uma coordenada de posto.
 *
 * VERIFIED  - conferida por uma fonte confiavel (ex.: posto parceiro, revisao manual).
 * REPORTED  - informada por uma fonte externa ou pela comunidade, sem conferencia.
 * ESTIMATED - aproximada (ex.: centro do logradouro/CEP). Nunca deve ser exibida
 *             como localizacao exata.
 *
 * Coordenadas nunca sao inventadas para postos reais: sem fonte, o posto fica
 * sem localizacao (e nao aparece em buscas por proximidade).
 */
public enum CoordinateQuality {
    VERIFIED,
    REPORTED,
    ESTIMATED
}
