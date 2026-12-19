package dev.eitanol.demo;

import dev.eitanol.price.PriceObservationRepository;
import dev.eitanol.station.StationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Clock;
import java.time.Instant;

/**
 * Carrega o {@link DemoDataset} no banco quando eitanol.demo-data.enabled=true
 * (ativado pelo perfil "demo"). Idempotente: se os postos de demonstracao ja
 * existem, nada e inserido.
 *
 * Recusa-se a rodar junto com o perfil "prod": dados ficticios nunca podem
 * chegar silenciosamente a producao.
 */
@Component
@ConditionalOnProperty(name = "eitanol.demo-data.enabled", havingValue = "true")
public class DemoDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final StationRepository stations;
    private final PriceObservationRepository prices;
    private final TransactionTemplate transaction;
    private final Clock clock;

    public DemoDataSeeder(StationRepository stations, PriceObservationRepository prices,
                          TransactionTemplate transaction, Clock clock, Environment environment) {
        if (environment.acceptsProfiles(Profiles.of("prod"))) {
            throw new IllegalStateException("Dados de demonstração não podem ser carregados no perfil prod.");
        }
        this.stations = stations;
        this.prices = prices;
        this.transaction = transaction;
        this.clock = clock;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (stations.exists(DemoDataset.id(1))) {
            log.info("Dados de demonstração já carregados; nada a fazer.");
            return;
        }
        Instant now = clock.instant();
        transaction.executeWithoutResult(status -> {
            for (DemoDataset.DemoStation demo : DemoDataset.stations()) {
                stations.insert(demo.station());
                DemoDataset.observations(demo, now).forEach(prices::append);
            }
        });
        log.warn("Dados de DEMONSTRAÇÃO carregados: {} postos fictícios (demo = true).", DemoDataset.stations().size());
    }
}
