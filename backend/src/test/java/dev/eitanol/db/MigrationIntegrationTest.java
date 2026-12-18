package dev.eitanol.db;

import dev.eitanol.support.TestcontainersConfiguration;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.flywaydb.core.api.MigrationState;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;

import java.util.Arrays;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Valida as migrations contra PostgreSQL + PostGIS reais: aplicacao do
 * schema, extensao, indice espacial e as constraints que protegem o dominio.
 */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class MigrationIntegrationTest {

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcClient jdbc;

    private final UUID stationId = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @BeforeEach
    void cleanDatabase() {
        jdbc.sql("TRUNCATE price_observations, stations").update();
    }

    @Test
    void todasAsMigrationsForamAplicadas() {
        MigrationInfo[] applied = flyway.info().applied();
        assertThat(applied).isNotEmpty();
        assertThat(Arrays.stream(applied).map(MigrationInfo::getState)).allMatch(MigrationState.SUCCESS::equals);
        assertThat(flyway.info().pending()).isEmpty();
    }

    @Test
    void postgisEIndiceEspacialExistem() {
        String version = jdbc.sql("SELECT extversion FROM pg_extension WHERE extname = 'postgis'")
                .query(String.class).single();
        assertThat(version).startsWith("3.");

        String indexDef = jdbc.sql("SELECT indexdef FROM pg_indexes WHERE indexname = 'stations_location_gix'")
                .query(String.class).single();
        assertThat(indexDef).containsIgnoringCase("USING gist");
    }

    @Test
    void stationsRejeitaDadosInvalidos() {
        assertRejected("INSERT INTO stations (id, name, municipality, state) VALUES (gen_random_uuid(), 'X', 'Y', 'XX')");
        assertRejected("INSERT INTO stations (id, name, municipality, state) VALUES (gen_random_uuid(), '  ', 'Y', 'SP')");
        assertRejected("INSERT INTO stations (id, name, cnpj, municipality, state) VALUES (gen_random_uuid(), 'X', '123', 'Y', 'SP')");
        // Coordenada sem qualidade (e vice-versa) nao e permitida.
        assertRejected("""
                INSERT INTO stations (id, name, municipality, state, location)
                VALUES (gen_random_uuid(), 'X', 'Y', 'SP', ST_SetSRID(ST_MakePoint(-46.6, -23.5), 4326)::geography)""");
        assertRejected("""
                INSERT INTO stations (id, name, municipality, state, location_quality)
                VALUES (gen_random_uuid(), 'X', 'Y', 'SP', 'VERIFIED')""");
    }

    @Test
    void cnpjEUnicoQuandoInformado() {
        jdbc.sql("INSERT INTO stations (id, name, cnpj, municipality, state) VALUES (gen_random_uuid(), 'A', '12345678000190', 'Y', 'SP')").update();
        assertRejected("INSERT INTO stations (id, name, cnpj, municipality, state) VALUES (gen_random_uuid(), 'B', '12345678000190', 'Y', 'SP')");
        // Varios postos sem CNPJ continuam permitidos.
        jdbc.sql("INSERT INTO stations (id, name, municipality, state) VALUES (gen_random_uuid(), 'C', 'Y', 'SP')").update();
        jdbc.sql("INSERT INTO stations (id, name, municipality, state) VALUES (gen_random_uuid(), 'D', 'Y', 'SP')").update();
    }

    @Test
    void priceObservationsRejeitaDadosInvalidos() {
        insertStation();
        assertRejected(observation("GASOLINE_REGULAR", "-1", "LITER", "now()", "now()"));
        assertRejected(observation("CNG", "4.5", "LITER", "now()", "now()"));
        assertRejected(observation("ETHANOL", "4.5", "CUBIC_METER", "now()", "now()"));
        assertRejected(observation("KEROSENE", "4.5", "LITER", "now()", "now()"));
        assertRejected(observation("ETHANOL", "4.5", "LITER", "now()", "now() - interval '1 hour'"));
    }

    @Test
    void observacoesSaoSomenteInsercao() {
        insertStation();
        jdbc.sql(observation("ETHANOL", "4.5", "LITER", "now() - interval '1 hour'", "now()")).update();
        jdbc.sql(observation("ETHANOL", "4.4", "LITER", "now()", "now()")).update();

        assertThatThrownBy(() -> jdbc.sql("UPDATE price_observations SET price = 1").update())
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("append-only");
        Integer count = jdbc.sql("SELECT count(*) FROM price_observations").query(Integer.class).single();
        assertThat(count).isEqualTo(2);
    }

    private void insertStation() {
        jdbc.sql("INSERT INTO stations (id, name, municipality, state) VALUES (:id, 'Teste', 'Y', 'SP')")
                .param("id", stationId).update();
    }

    private String observation(String fuel, String price, String unit, String observedAt, String receivedAt) {
        return """
                INSERT INTO price_observations
                  (id, station_id, fuel_type, price, unit, source, observed_at, received_at, confidence)
                VALUES (gen_random_uuid(), '%s', '%s', %s, '%s', 'ANP', %s, %s, 'HIGH')
                """.formatted(stationId, fuel, price, unit, observedAt, receivedAt);
    }

    private void assertRejected(String sql) {
        assertThatThrownBy(() -> jdbc.sql(sql).update()).isInstanceOf(DataAccessException.class);
    }
}
