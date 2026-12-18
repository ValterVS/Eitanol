package dev.eitanol.station.api;

import dev.eitanol.price.FuelType;
import dev.eitanol.station.StationSort;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Duration;
import java.util.List;

@Schema(description = "Resultado da busca de postos por proximidade.")
public record NearbyStationsResponse(
        double latitude,
        double longitude,
        int radiusMeters,
        @Schema(nullable = true) FuelType fuelType,
        StationSort sort,
        @Schema(description = "Tipo de distancia retornada. Sempre STRAIGHT_LINE nesta versao.", example = "STRAIGHT_LINE")
        String distanceKind,
        @Schema(description = "Idade a partir da qual um preco e considerado desatualizado (ISO-8601).", example = "PT168H")
        Duration staleAfter,
        @Schema(description = "true se algum posto do resultado e ficticio (demonstracao).")
        boolean containsDemoData,
        List<NearbyStationDto> stations
) {
}
