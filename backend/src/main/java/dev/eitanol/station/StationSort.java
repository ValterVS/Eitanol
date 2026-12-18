package dev.eitanol.station;

/** Ordenacoes disponiveis na busca por proximidade. */
public enum StationSort {
    /** Mais proximo primeiro (distancia em linha reta). */
    DISTANCE,
    /**
     * Menor preco do combustivel selecionado primeiro. Precos recentes vem
     * antes de precos desatualizados; postos sem preco conhecido vem por
     * ultimo. Empates sao resolvidos pela distancia.
     */
    PRICE
}
