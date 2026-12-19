package dev.eitanol.demo;

import dev.eitanol.support.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Import;

import static org.assertj.core.api.Assertions.assertThat;

/** Sem o perfil demo, o carregador de dados ficticios nem existe no contexto. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class DemoDataIsolationIntegrationTest {

    @Autowired
    private ApplicationContext context;

    @Test
    void seederNaoEAtivadoPorPadrao() {
        assertThat(context.getBeansOfType(DemoDataSeeder.class)).isEmpty();
    }
}
