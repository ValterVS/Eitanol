package dev.eitanol.station.api;

import dev.eitanol.price.FuelType;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.UUID;

@Schema(description = "Historico de observacoes de preco de um posto, da mais recente para a mais antiga.")
public record PriceHistoryResponse(
        UUID stationId,
        @Schema(nullable = true) FuelType fuelType,
        boolean demo,
        List<PriceDto> observations
) {
}
