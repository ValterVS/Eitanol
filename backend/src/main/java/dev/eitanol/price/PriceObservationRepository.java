package dev.eitanol.price;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

/**
 * Acesso a tabela price_observations. Somente insercao e leitura: nao
 * existe (e nao deve existir) operacao de update - ver o trigger
 * price_observations_append_only na migration V1.
 */
@Repository
public class PriceObservationRepository {

    private final JdbcClient jdbc;

    public PriceObservationRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void append(PriceObservation observation) {
        jdbc.sql("""
                        INSERT INTO price_observations
                            (id, station_id, fuel_type, price, unit, source, observed_at, received_at, confidence)
                        VALUES (:id, :stationId, :fuelType, :price, :unit, :source, :observedAt, :receivedAt, :confidence)
                        """)
                .param("id", observation.getId())
                .param("stationId", observation.getStationId())
                .param("fuelType", observation.getFuelType().name())
                .param("price", observation.getPrice())
                .param("unit", observation.getUnit().name())
                .param("source", observation.getSource().name())
                .param("observedAt", observation.getObservedAt().atOffset(ZoneOffset.UTC))
                .param("receivedAt", observation.getReceivedAt().atOffset(ZoneOffset.UTC))
                .param("confidence", observation.getConfidence().name())
                .update();
    }

    /** Observacao mais recente de cada combustivel do posto. */
    public List<PriceObservation> findLatestPerFuel(UUID stationId) {
        return jdbc.sql("""
                        SELECT DISTINCT ON (fuel_type) *
                        FROM price_observations
                        WHERE station_id = :stationId
                        ORDER BY fuel_type, observed_at DESC, received_at DESC, id
                        """)
                .param("stationId", stationId)
                .query((rs, n) -> map(rs, ""))
                .list();
    }

    /** Historico do posto, da observacao mais recente para a mais antiga. */
    public List<PriceObservation> findHistory(UUID stationId, FuelType fuelType, int limit) {
        return jdbc.sql("""
                        SELECT *
                        FROM price_observations
                        WHERE station_id = :stationId
                          AND (CAST(:fuelType AS VARCHAR) IS NULL OR fuel_type = :fuelType)
                        ORDER BY observed_at DESC, received_at DESC, id
                        LIMIT :limit
                        """)
                .param("stationId", stationId)
                .param("fuelType", fuelType == null ? null : fuelType.name())
                .param("limit", limit)
                .query((rs, n) -> map(rs, ""))
                .list();
    }

    /**
     * Converte uma linha em PriceObservation. prefix permite reutilizar o
     * mapeamento em consultas que trazem a observacao com colunas prefixadas.
     */
    public static PriceObservation map(ResultSet rs, String prefix) throws SQLException {
        return new PriceObservation(
                rs.getObject(prefix + "id", UUID.class),
                rs.getObject(prefix + "station_id", UUID.class),
                FuelType.valueOf(rs.getString(prefix + "fuel_type")),
                rs.getBigDecimal(prefix + "price"),
                PriceUnit.valueOf(rs.getString(prefix + "unit")),
                PriceSource.valueOf(rs.getString(prefix + "source")),
                rs.getObject(prefix + "observed_at", OffsetDateTime.class).toInstant(),
                rs.getObject(prefix + "received_at", OffsetDateTime.class).toInstant(),
                PriceConfidence.valueOf(rs.getString(prefix + "confidence"))
        );
    }
}
