package dev.eitanol.station.api;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "Posto encontrado na busca por proximidade.")
public record NearbyStationDto(
        UUID id,
        String name,
        String addressLine,
        String municipality,
        String state,
        LocationDto location,
        @Schema(description = "Distancia em LINHA RETA ate o centro da busca, em metros. Nao e distancia rodoviaria.")
        int straightLineDistanceMeters,
        @Schema(description = "true para postos ficticios de demonstracao.")
        boolean demo,
        @Schema(description = "Ultimo preco do combustivel pedido; null se nenhum combustivel foi pedido ou se o preco e desconhecido.",
                nullable = true)
        PriceDto price
) {
}
