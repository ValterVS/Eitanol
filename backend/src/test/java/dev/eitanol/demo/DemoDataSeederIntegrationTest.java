package dev.eitanol.demo;

import dev.eitanol.support.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("demo")
@Import(TestcontainersConfiguration.class)
class DemoDataSeederIntegrationTest {

    @Autowired
    private DemoDataSeeder seeder;
    @Autowired
    private JdbcClient jdbc;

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
}
