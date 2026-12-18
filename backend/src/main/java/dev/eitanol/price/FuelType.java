package dev.eitanol.price;

/**
 * Combustiveis suportados pelo dominio do EiTanol.
 *
 * Identificadores internos, nao rotulos de interface (ex.: CNG e exibido
 * como "GNV" pelo frontend).
 */
public enum FuelType {
    GASOLINE_REGULAR(PriceUnit.LITER),
    GASOLINE_ADDITIVATED(PriceUnit.LITER),
    ETHANOL(PriceUnit.LITER),
    DIESEL(PriceUnit.LITER),
    DIESEL_S10(PriceUnit.LITER),
    CNG(PriceUnit.CUBIC_METER);

    private final PriceUnit unit;

    FuelType(PriceUnit unit) {
        this.unit = unit;
    }

    /** Unidade em que este combustivel e vendido. */
    public PriceUnit unit() {
        return unit;
    }
}
