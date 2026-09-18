package dev.eitanol.price;

/**
 * Combustiveis suportados pelo dominio do EiTanol.
 *
 * Estes sao identificadores internos do dominio, nao rotulos de interface.
 * Por exemplo, CNG e o nome tecnico usado aqui, mas a interface podera
 * futuramente exibi-lo como "GNV" para o usuario final - essa traducao
 * (idioma, formatacao) e responsabilidade da camada de apresentacao, nao
 * deste enum.
 */
public enum FuelType {
    GASOLINE_REGULAR,
    GASOLINE_ADDITIVATED,
    ETHANOL,
    DIESEL,
    DIESEL_S10,
    CNG
}
