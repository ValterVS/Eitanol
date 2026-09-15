package dev.eitanol;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Ponto de entrada da aplicacao EiTanol.
 *
 * A anotacao {@link SpringBootApplication} concentra tres coisas:
 *  - {@code @Configuration}: esta classe pode declarar beans;
 *  - {@code @EnableAutoConfiguration}: o Spring Boot configura automaticamente
 *    o que for possivel a partir das dependencias presentes no classpath
 *    (por exemplo, um servidor web embutido, ja que temos o starter-web);
 *  - {@code @ComponentScan}: o Spring varre o pacote {@code dev.eitanol} e
 *    seus subpacotes procurando classes anotadas (como o HealthController)
 *    para registrar como beans gerenciados pelo container.
 */
@SpringBootApplication
public class EitanolApplication {

    public static void main(String[] args) {
        SpringApplication.run(EitanolApplication.class, args);
    }
}
