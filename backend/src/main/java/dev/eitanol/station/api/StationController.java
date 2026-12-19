package dev.eitanol.station.api;

import dev.eitanol.price.FuelType;
import dev.eitanol.station.StationSort;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Endpoints publicos de consulta de postos e precos (somente leitura).
 * Sem regra de negocio aqui: validacao de entrada e delegacao ao servico.
 */
@RestController
@RequestMapping("/api/v1/stations")
@Tag(name = "Postos", description = "Busca de postos e consulta de precos")
public class StationController {

    private final StationQueryService service;

    public StationController(StationQueryService service) {
        this.service = service;
    }

    @Operation(summary = "Postos próximos",
            description = "Postos com coordenada conhecida dentro do raio. Distâncias são em linha reta.")
    @GetMapping("/nearby")
    public NearbyStationsResponse nearby(
            @Parameter(description = "Latitude do centro da busca (WGS 84).", example = "-23.5505")
            @RequestParam @DecimalMin(value = "-90", message = "lat deve ser >= -90")
            @DecimalMax(value = "90", message = "lat deve ser <= 90") double lat,
            @Parameter(description = "Longitude do centro da busca (WGS 84).", example = "-46.6333")
            @RequestParam @DecimalMin(value = "-180", message = "lon deve ser >= -180")
            @DecimalMax(value = "180", message = "lon deve ser <= 180") double lon,
            @Parameter(description = "Raio em metros (100 a 50000).")
            @RequestParam(defaultValue = "5000") @Min(value = 100, message = "radiusMeters deve ser >= 100")
            @Max(value = 50000, message = "radiusMeters deve ser <= 50000") int radiusMeters,
            @Parameter(description = "Combustível cujo último preço será retornado. Obrigatório para sort=PRICE.")
            @RequestParam(required = false) FuelType fuel,
            @RequestParam(defaultValue = "DISTANCE") StationSort sort,
            @RequestParam(defaultValue = "100") @Min(value = 1, message = "limit deve ser >= 1")
            @Max(value = 200, message = "limit deve ser <= 200") int limit
    ) {
        return service.findNearby(lat, lon, radiusMeters, fuel, sort, limit);
    }

    @Operation(summary = "Detalhes de um posto", description = "Inclui o último preço de cada combustível.")
    @GetMapping("/{id}")
    public StationDetailsResponse details(@PathVariable UUID id) {
        return service.findDetails(id);
    }

    @Operation(summary = "Histórico de preços de um posto")
    @GetMapping("/{id}/prices")
    public PriceHistoryResponse prices(
            @PathVariable UUID id,
            @RequestParam(required = false) FuelType fuel,
            @RequestParam(defaultValue = "50") @Min(value = 1, message = "limit deve ser >= 1")
            @Max(value = 500, message = "limit deve ser <= 500") int limit
    ) {
        return service.findPriceHistory(id, fuel, limit);
    }
}
