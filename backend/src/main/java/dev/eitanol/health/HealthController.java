package dev.eitanol.health;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/**
 * Endpoint minimo de status da aplicacao.
 *
 * Este NAO e o mesmo conceito do Spring Boot Actuator (/actuator/health),
 * que traremos futuramente para checagens mais ricas (banco, disco, etc.).
 * Por enquanto e apenas uma confirmacao simples e propria do dominio
 * EiTanol de que a aplicacao subiu e esta respondendo.
 *
 * @RestController combina @Controller + @ResponseBody: cada metodo
 * anotado com um mapeamento HTTP (aqui, @GetMapping) tem seu retorno
 * serializado diretamente no corpo da resposta (o Spring usa Jackson,
 * ja presente via starter-web, para converter o Map em JSON).
 */
@RestController
public class HealthController {

    @GetMapping("/api/v1/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "application", "EiTanol",
                "timestamp", Instant.now().toString()
        );
    }
}
