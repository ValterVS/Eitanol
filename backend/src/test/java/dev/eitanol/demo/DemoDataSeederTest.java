package dev.eitanol.demo;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import java.time.Clock;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DemoDataSeederTest {

    @Test
    void recusaPerfilDeProducao() {
        MockEnvironment environment = new MockEnvironment();
        environment.setActiveProfiles("demo", "prod");

        assertThatThrownBy(() -> new DemoDataSeeder(null, null, null, Clock.systemUTC(), environment))
                .isInstanceOf(IllegalStateException.class);
    }
}
