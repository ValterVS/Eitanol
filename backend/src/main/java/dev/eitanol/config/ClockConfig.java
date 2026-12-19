package dev.eitanol.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/**
 * Relogio injetavel. Regras que dependem de "agora" (ex.: preco
 * desatualizado) usam este bean, e os testes o substituem por um relogio
 * fixo - assim os resultados sao deterministicos.
 */
@Configuration(proxyBeanMethods = false)
public class ClockConfig {

    @Bean
    public Clock clock() {
        return Clock.systemUTC();
    }
}
