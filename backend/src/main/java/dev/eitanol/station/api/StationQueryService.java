package dev.eitanol.station.api;

import dev.eitanol.price.FuelType;
import dev.eitanol.price.PriceFreshnessPolicy;
import dev.eitanol.price.PriceObservation;
import dev.eitanol.price.PriceObservationRepository;
import dev.eitanol.station.InvalidSearchException;
import dev.eitanol.station.NearbyStation;
import dev.eitanol.station.Station;
import dev.eitanol.station.StationNotFoundException;
import dev.eitanol.station.StationRepository;
import dev.eitanol.station.StationSort;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/**
 * Casos de uso de leitura da API de postos. Monta DTOs a partir do dominio
 * e aplica as regras de consulta (ordenacao por preco exige combustivel,
 * marcacao de precos desatualizados).
 */
@Service
@Transactional(readOnly = true)
public class StationQueryService {

    private final StationRepository stations;
    private final PriceObservationRepository prices;
    private final PriceFreshnessPolicy freshness;
    private final boolean demoEnvironment;

    public StationQueryService(StationRepository stations, PriceObservationRepository prices,
                               PriceFreshnessPolicy freshness,
                               @Value("${eitanol.demo-data.enabled:false}") boolean demoEnvironment) {
        this.stations = stations;
        this.prices = prices;
        this.freshness = freshness;
        this.demoEnvironment = demoEnvironment;
    }

    public NearbyStationsResponse findNearby(double latitude, double longitude, int radiusMeters,
                                             FuelType fuelType, StationSort sort, int limit) {
        if (sort == StationSort.PRICE && fuelType == null) {
            throw new InvalidSearchException("Ordenar por preço exige o parâmetro fuel.");
        }
        List<NearbyStation> found = stations.findNearby(
                latitude, longitude, radiusMeters, fuelType, sort, freshness.staleBefore(), limit);

        List<NearbyStationDto> dtos = found.stream().map(this::toDto).toList();
        boolean containsDemo = dtos.stream().anyMatch(NearbyStationDto::demo);
        return new NearbyStationsResponse(latitude, longitude, radiusMeters, fuelType, sort,
                "STRAIGHT_LINE", freshness.staleAfter(), containsDemo, demoEnvironment, dtos);
    }

    public StationDetailsResponse findDetails(UUID id) {
        Station station = stations.findById(id).orElseThrow(() -> new StationNotFoundException(id));
        List<PriceDto> latest = prices.findLatestPerFuel(id).stream()
                .sorted(Comparator.comparing(PriceObservation::getFuelType))
                .map(this::toDto)
                .toList();
        return new StationDetailsResponse(
                station.getId(), station.getName(), station.getCnpj(), station.getAddressLine(),
                station.getMunicipality(), station.getState(), LocationDto.from(station.getLocation()),
                station.isDemo(), freshness.staleAfter(), latest);
    }

    public PriceHistoryResponse findPriceHistory(UUID id, FuelType fuelType, int limit) {
        Station station = stations.findById(id).orElseThrow(() -> new StationNotFoundException(id));
        List<PriceDto> history = prices.findHistory(id, fuelType, limit).stream().map(this::toDto).toList();
        return new PriceHistoryResponse(id, fuelType, station.isDemo(), history);
    }

    private NearbyStationDto toDto(NearbyStation nearby) {
        Station s = nearby.station();
        return new NearbyStationDto(
                s.getId(), s.getName(), s.getAddressLine(), s.getMunicipality(), s.getState(),
                LocationDto.from(s.getLocation()),
                (int) Math.round(nearby.straightLineDistanceMeters()),
                s.isDemo(),
                toDto(nearby.latestPrice()));
    }

    private PriceDto toDto(PriceObservation observation) {
        return observation == null ? null : PriceDto.from(observation, freshness.isStale(observation.getObservedAt()));
    }
}
