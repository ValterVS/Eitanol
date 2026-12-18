package dev.eitanol.station.api;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

@Schema(description = "Dados de um posto e o ultimo preco conhecido de cada combustivel.")
public record StationDetailsResponse(
        UUID id,
        String name,
        @Schema(description = "CNPJ com 14 digitos, quando conhecido.", nullable = true) String cnpj,
        @Schema(nullable = true) String addressLine,
        String municipality,
        String state,
        @Schema(description = "null quando a localizacao do posto e desconhecida.", nullable = true) LocationDto location,
        boolean demo,
        Duration staleAfter,
        List<PriceDto> latestPrices
) {
}
