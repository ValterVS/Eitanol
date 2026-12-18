package dev.eitanol.station.api;

import dev.eitanol.price.FuelType;
import dev.eitanol.price.PriceConfidence;
import dev.eitanol.price.PriceObservation;
import dev.eitanol.price.PriceSource;
import dev.eitanol.price.PriceUnit;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Schema(description = "Uma observacao de preco, com origem, datas e confiabilidade.")
public record PriceDto(
        UUID observationId,
        FuelType fuelType,
        @Schema(description = "Valor em BRL por unidade, ate 3 casas decimais.", example = "5.899")
        BigDecimal price,
        @Schema(example = "BRL") String currency,
        PriceUnit unit,
        PriceSource source,
        PriceConfidence confidence,
        @Schema(description = "Quando o preco foi observado na fonte.") Instant observedAt,
        @Schema(description = "Quando o EiTanol recebeu a observacao.") Instant receivedAt,
        @Schema(description = "true quando a observacao e mais antiga que o limite de atualidade (staleAfter).")
        boolean stale
) {

    static PriceDto from(PriceObservation observation, boolean stale) {
        return observation == null ? null : new PriceDto(
                observation.getId(),
                observation.getFuelType(),
                observation.getPrice(),
                "BRL",
                observation.getUnit(),
                observation.getSource(),
                observation.getConfidence(),
                observation.getObservedAt(),
                observation.getReceivedAt(),
                stale
        );
    }
}
