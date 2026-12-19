package dev.eitanol.demo;

import dev.eitanol.support.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("demo")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class DemoDataSeederIntegrationTest {

    @Autowired
    private DemoDataSeeder seeder;
    @Autowired
    private JdbcClient jdbc;
    @Autowired
    private MockMvc mvc;

    @Test
    void perfilDemoCarregaSomentePostosMarcadosComoDemoEEIdempotente() {
        seeder.run(new DefaultApplicationArguments());

        Integer total = jdbc.sql("SELECT count(*) FROM stations").query(Integer.class).single();
        Integer nonDemo = jdbc.sql("SELECT count(*) FROM stations WHERE NOT demo").query(Integer.class).single();
        Integer withCnpj = jdbc.sql("SELECT count(*) FROM stations WHERE cnpj IS NOT NULL").query(Integer.class).single();
        assertThat(total).isEqualTo(DemoDataset.stations().size());
        assertThat(nonDemo).isZero();
        assertThat(withCnpj).isZero();
    }

    @Test
    void perfilDemoIdentificaOAmbienteMesmoSemPostosNoResultado() throws Exception {
        // Rio de Janeiro: nenhum posto demo no raio.
        mvc.perform(get("/api/v1/stations/nearby?lat=-22.9068&lon=-43.1729&radiusMeters=5000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stations").isEmpty())
                .andExpect(jsonPath("$.containsDemoData").value(false))
                .andExpect(jsonPath("$.demoEnvironment").value(true));
    }
}
