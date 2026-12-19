package dev.eitanol;

import org.junit.jupiter.api.Test;
import dev.eitanol.support.TestcontainersConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

/**
 * Teste de "context load": sobe todo o contexto do Spring (todos os beans)
 * e falha se algo nao puder ser configurado corretamente. E um teste
 * simples, mas pega rapidamente erros de configuracao/injecao de dependencia.
 */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class EitanolApplicationTests {

    @Test
    void contextLoads() {
        // Sem asserts: o teste passa se o contexto Spring subir sem excecoes.
    }
}
