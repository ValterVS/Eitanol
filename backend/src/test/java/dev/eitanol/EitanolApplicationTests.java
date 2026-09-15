package dev.eitanol;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Teste de "context load": sobe todo o contexto do Spring (todos os beans)
 * e falha se algo nao puder ser configurado corretamente. E um teste
 * simples, mas pega rapidamente erros de configuracao/injecao de dependencia.
 */
@SpringBootTest
class EitanolApplicationTests {

    @Test
    void contextLoads() {
        // Sem asserts: o teste passa se o contexto Spring subir sem excecoes.
    }
}
