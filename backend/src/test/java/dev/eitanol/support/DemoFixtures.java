package dev.eitanol.support;

import dev.eitanol.demo.DemoDataset;
import dev.eitanol.price.PriceObservationRepository;
import dev.eitanol.station.StationRepository;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Recria o banco de teste com o DemoDataset, relativo a FIXED_NOW. */
public final class DemoFixtures {

    private DemoFixtures() {
    }

    public static void reset(JdbcClient jdbc) {
        jdbc.sql("TRUNCATE price_observations, stations").update();
    }

    public static void load(JdbcClient jdbc, StationRepository stations, PriceObservationRepository prices) {
        reset(jdbc);
        for (DemoDataset.DemoStation demo : DemoDataset.stations()) {
            stations.insert(demo.station());
            DemoDataset.observations(demo, TestcontainersConfiguration.FIXED_NOW).forEach(prices::append);
        }
    }
}
