package dev.eitanol.station.api;

import dev.eitanol.demo.DemoDataset;
import dev.eitanol.price.PriceObservationRepository;
import dev.eitanol.station.StationRepository;
import dev.eitanol.support.DemoFixtures;
import dev.eitanol.support.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Testes da API contra PostgreSQL + PostGIS reais, com o DemoDataset e
 * relogio fixo: cobrem consulta espacial, raio, filtros, ordenacoes,
 * precos desatualizados, postos sem preco e erros padronizados.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class StationApiIntegrationTest {

    private static final String CENTER = "lat=" + DemoDataset.CENTER_LAT + "&lon=" + DemoDataset.CENTER_LON;

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcClient jdbc;
    @Autowired
    private StationRepository stations;
    @Autowired
    private PriceObservationRepository prices;
    @Autowired
    private tools.jackson.databind.ObjectMapper json;

    @BeforeEach
    void loadFixtures() {
        DemoFixtures.load(jdbc, stations, prices);
    }

    @Test
    void buscaPorProximidadeOrdenaPorDistanciaERespeitaORaio() throws Exception {
        NearbyStationsResponse response = nearby(CENTER + "&radiusMeters=5000");

        List<Integer> distances = response.stations().stream().map(NearbyStationDto::straightLineDistanceMeters).toList();
        assertThat(distances).isSorted();
        assertThat(distances).allMatch(d -> d <= 5000);
        // 1..12 estao no raio; 13 fica a ~9 km; 14 nao tem coordenada.
        assertThat(response.stations()).extracting(NearbyStationDto::id)
                .containsExactlyInAnyOrderElementsOf(ids(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12));
        assertThat(response.distanceKind()).isEqualTo("STRAIGHT_LINE");
        assertThat(response.containsDemoData()).isTrue();
        // Sem o perfil demo, o servidor nao se declara ambiente de demonstracao.
        assertThat(response.demoEnvironment()).isFalse();
    }

    @Test
    void raioMaiorIncluiPostoDistante() throws Exception {
        NearbyStationsResponse response = nearby(CENTER + "&radiusMeters=10000");
        assertThat(response.stations()).extracting(NearbyStationDto::id).contains(DemoDataset.id(13));
        assertThat(response.stations()).extracting(NearbyStationDto::id).doesNotContain(DemoDataset.id(14));
    }

    @Test
    void distanciaEmLinhaRetaCalculadaPeloPostgis() throws Exception {
        NearbyStationsResponse response = nearby(CENTER);
        NearbyStationDto alfa = response.stations().stream()
                .filter(s -> s.id().equals(DemoDataset.id(1))).findFirst().orElseThrow();
        double expected = haversineMeters(DemoDataset.CENTER_LAT, DemoDataset.CENTER_LON, -23.5489, -46.6388);
        assertThat((double) alfa.straightLineDistanceMeters()).isCloseTo(expected, within(expected * 0.01));
    }

    @Test
    void ordenacaoPorPrecoColocaRecentesAntesDeDesatualizadosESemPrecoPorUltimo() throws Exception {
        NearbyStationsResponse response = nearby(CENTER + "&fuel=ETHANOL&sort=PRICE");

        assertThat(response.stations()).extracting(NearbyStationDto::id)
                .containsExactlyElementsOf(ids(10, 2, 12, 3, 11, 1, 5, 9, /* desatualizado */ 4,
                        /* sem etanol, por distancia */ 7, 6, 8));

        NearbyStationDto stale = response.stations().get(8);
        assertThat(stale.price().stale()).isTrue();
        assertThat(stale.price().price()).isEqualByComparingTo("3.890");
        assertThat(response.stations().get(0).price().stale()).isFalse();
        assertThat(response.stations().get(11).price()).isNull();
    }

    @Test
    void filtroDeCombustivelTrazUltimoPrecoEUnidadeCorreta() throws Exception {
        NearbyStationsResponse gasoline = nearby(CENTER + "&fuel=GASOLINE_REGULAR");
        NearbyStationDto alfa = gasoline.stations().stream()
                .filter(s -> s.id().equals(DemoDataset.id(1))).findFirst().orElseThrow();
        // Existem duas observacoes; vale a mais recente (6.190, nao 6.290).
        assertThat(alfa.price().price()).isEqualByComparingTo("6.190");
        assertThat(alfa.price().currency()).isEqualTo("BRL");

        NearbyStationsResponse cng = nearby(CENTER + "&fuel=CNG&sort=PRICE");
        assertThat(cng.stations().get(0).id()).isEqualTo(DemoDataset.id(10));
        assertThat(cng.stations().get(0).price().unit().name()).isEqualTo("CUBIC_METER");
    }

    @Test
    void semCombustivelNaoRetornaPreco() throws Exception {
        NearbyStationsResponse response = nearby(CENTER);
        assertThat(response.stations()).allMatch(s -> s.price() == null);
    }

    @Test
    void limitRestringeQuantidade() throws Exception {
        assertThat(nearby(CENTER + "&limit=3").stations()).hasSize(3);
    }

    @Test
    void detalhesTrazemUltimoPrecoDeCadaCombustivel() throws Exception {
        mvc.perform(get("/api/v1/stations/{id}", DemoDataset.id(1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Demo Posto Alfa"))
                .andExpect(jsonPath("$.demo").value(true))
                .andExpect(jsonPath("$.cnpj").value(nullValue()))
                .andExpect(jsonPath("$.location.quality").value("VERIFIED"))
                .andExpect(jsonPath("$.latestPrices[*].fuelType")
                        .value(contains("GASOLINE_REGULAR", "ETHANOL", "DIESEL_S10")))
                .andExpect(jsonPath("$.latestPrices[0].price").value(6.19))
                .andExpect(jsonPath("$.latestPrices[0].stale").value(false));

        mvc.perform(get("/api/v1/stations/{id}", DemoDataset.id(4)))
                .andExpect(jsonPath("$.latestPrices[*].stale").value(contains(true, true)));

        mvc.perform(get("/api/v1/stations/{id}", DemoDataset.id(14)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.location").value(nullValue()));
    }

    @Test
    void historicoPreservaTodasAsObservacoes() throws Exception {
        mvc.perform(get("/api/v1/stations/{id}/prices?fuel=GASOLINE_REGULAR", DemoDataset.id(1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.observations[*].price").value(contains(6.19, 6.29)))
                .andExpect(jsonPath("$.observations[1].stale").value(true));

        mvc.perform(get("/api/v1/stations/{id}/prices", DemoDataset.id(1)))
                .andExpect(jsonPath("$.observations.length()").value(4));
    }

    @Test
    void postoInexistenteRetorna404Padronizado() throws Exception {
        mvc.perform(get("/api/v1/stations/{id}", UUID.randomUUID()))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
                .andExpect(jsonPath("$.code").value("STATION_NOT_FOUND"))
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void ordenarPorPrecoSemCombustivelRetorna400() throws Exception {
        mvc.perform(get("/api/v1/stations/nearby?" + CENTER + "&sort=PRICE"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_SEARCH"));
    }

    @Test
    void parametrosInvalidosRetornam400ComDetalhes() throws Exception {
        mvc.perform(get("/api/v1/stations/nearby?lat=95&lon=-46.6&radiusMeters=99999"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_PARAMETER"))
                .andExpect(jsonPath("$.errors[*].parameter").value(containsInAnyOrder("lat", "radiusMeters")));

        mvc.perform(get("/api/v1/stations/nearby?" + CENTER + "&fuel=KEROSENE"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_PARAMETER"));

        mvc.perform(get("/api/v1/stations/nearby?lon=-46.6"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));

        mvc.perform(get("/api/v1/stations/not-a-uuid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_PARAMETER"));
    }

    @Test
    void contratoOpenApiPublicado() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/v1/stations/nearby']").exists())
                .andExpect(jsonPath("$.paths[*]").value(not(hasItem(nullValue()))));
    }

    private NearbyStationsResponse nearby(String query) throws Exception {
        ResultActions result = mvc.perform(get("/api/v1/stations/nearby?" + query)).andExpect(status().isOk());
        return json.readValue(result.andReturn().getResponse().getContentAsString(), NearbyStationsResponse.class);
    }

    private static List<UUID> ids(int... numbers) {
        return java.util.Arrays.stream(numbers).mapToObj(DemoDataset::id).toList();
    }

    private static double haversineMeters(double lat1, double lon1, double lat2, double lon2) {
        double r = 6_371_008.8;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.pow(Math.sin(dLon / 2), 2);
        return 2 * r * Math.asin(Math.sqrt(a));
    }
}
