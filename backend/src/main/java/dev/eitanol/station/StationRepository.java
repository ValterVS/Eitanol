package dev.eitanol.station;

import dev.eitanol.price.FuelType;
import dev.eitanol.price.PriceObservationRepository;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Acesso a tabela stations, incluindo a busca geografica (PostGIS).
 *
 * As coordenadas ficam em uma coluna geography(Point, 4326): ST_DWithin e
 * ST_Distance retornam metros medidos sobre o elipsoide - distancia em
 * LINHA RETA, nao distancia rodoviaria.
 */
@Repository
public class StationRepository {

    private static final String STATION_COLUMNS = """
            s.id, s.name, s.cnpj, s.address_line, s.municipality, s.state, s.demo,
            ST_Y(s.location::geometry) AS latitude,
            ST_X(s.location::geometry) AS longitude,
            s.location_quality
            """;

    private final JdbcClient jdbc;

    public StationRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void insert(Station station) {
        StationLocation location = station.getLocation();
        jdbc.sql("""
                        INSERT INTO stations
                            (id, name, cnpj, address_line, municipality, state, location, location_quality, demo)
                        VALUES (:id, :name, :cnpj, :addressLine, :municipality, :state,
                                CASE WHEN CAST(:lat AS DOUBLE PRECISION) IS NULL THEN NULL
                                     ELSE ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography END,
                                :quality, :demo)
                        """)
                .param("id", station.getId())
                .param("name", station.getName())
                .param("cnpj", station.getCnpj())
                .param("addressLine", station.getAddressLine())
                .param("municipality", station.getMunicipality())
                .param("state", station.getState())
                .param("lat", location == null ? null : location.getLatitude())
                .param("lon", location == null ? null : location.getLongitude())
                .param("quality", location == null ? null : location.getQuality().name())
                .param("demo", station.isDemo())
                .update();
    }

    public boolean exists(UUID id) {
        return jdbc.sql("SELECT EXISTS (SELECT 1 FROM stations WHERE id = :id)")
                .param("id", id)
                .query(Boolean.class)
                .single();
    }

    public Optional<Station> findById(UUID id) {
        return jdbc.sql("SELECT " + STATION_COLUMNS + " FROM stations s WHERE s.id = :id")
                .param("id", id)
                .query((rs, n) -> mapStation(rs))
                .optional();
    }

    /**
     * Postos com coordenada conhecida a ate radiusMeters do ponto (lat, lon).
     * Postos sem coordenada nunca aparecem aqui - nao estimamos posicao.
     *
     * @param fuelType    combustivel cujo ultimo preco sera trazido (pode ser null)
     * @param staleBefore precos observados antes disto contam como desatualizados
     *                    na ordenacao por preco
     */
    public List<NearbyStation> findNearby(double latitude, double longitude, int radiusMeters,
                                          FuelType fuelType, StationSort sort, Instant staleBefore, int limit) {
        String orderBy = switch (sort) {
            case DISTANCE -> "distance_m, s.id";
            case PRICE -> "(p.price IS NULL), (p.observed_at < :staleBefore), p.price, distance_m, s.id";
        };
        String sql = """
                SELECT %s,
                       ST_Distance(s.location, c.point) AS distance_m,
                       p.id AS p_id, p.station_id AS p_station_id, p.fuel_type AS p_fuel_type,
                       p.price AS p_price, p.unit AS p_unit, p.source AS p_source,
                       p.observed_at AS p_observed_at, p.received_at AS p_received_at,
                       p.confidence AS p_confidence
                FROM stations s
                CROSS JOIN (SELECT ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography AS point) c
                LEFT JOIN LATERAL (
                    SELECT po.*
                    FROM price_observations po
                    WHERE po.station_id = s.id
                      AND po.fuel_type = CAST(:fuelType AS VARCHAR)
                    ORDER BY po.observed_at DESC, po.received_at DESC, po.id
                    LIMIT 1
                ) p ON TRUE
                WHERE s.location IS NOT NULL
                  AND ST_DWithin(s.location, c.point, :radius)
                ORDER BY %s
                LIMIT :limit
                """.formatted(STATION_COLUMNS, orderBy);

        var spec = jdbc.sql(sql)
                .param("lat", latitude)
                .param("lon", longitude)
                .param("radius", radiusMeters)
                .param("fuelType", fuelType == null ? null : fuelType.name())
                .param("limit", limit);
        if (sort == StationSort.PRICE) {
            spec = spec.param("staleBefore", staleBefore.atOffset(ZoneOffset.UTC));
        }
        return spec.query((rs, n) -> new NearbyStation(
                        mapStation(rs),
                        rs.getDouble("distance_m"),
                        rs.getObject("p_id") == null ? null : PriceObservationRepository.map(rs, "p_")))
                .list();
    }

    private static Station mapStation(ResultSet rs) throws SQLException {
        String quality = rs.getString("location_quality");
        StationLocation location = quality == null ? null : new StationLocation(
                rs.getDouble("latitude"), rs.getDouble("longitude"), CoordinateQuality.valueOf(quality));
        return new Station(
                rs.getObject("id", UUID.class),
                rs.getString("name"),
                rs.getString("cnpj"),
                rs.getString("address_line"),
                rs.getString("municipality"),
                rs.getString("state"),
                location,
                rs.getBoolean("demo")
        );
    }
}
