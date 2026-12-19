package dev.eitanol.price;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

/**
 * Decide quando uma observacao de preco deixa de ser recente.
 *
 * Um preco desatualizado continua sendo exibido (com aviso), mas nunca
 * "vence" um preco recente na ordenacao por menor preco.
 */
@Component
public class PriceFreshnessPolicy {

    private final Duration staleAfter;
    private final Clock clock;

    public PriceFreshnessPolicy(@Value("${eitanol.prices.stale-after:P7D}") Duration staleAfter, Clock clock) {
        if (staleAfter.isNegative() || staleAfter.isZero()) {
            throw new IllegalArgumentException("eitanol.prices.stale-after deve ser positivo");
        }
        this.staleAfter = staleAfter;
        this.clock = clock;
    }

    /** Observacoes feitas antes deste instante sao consideradas desatualizadas. */
    public Instant staleBefore() {
        return clock.instant().minus(staleAfter);
    }

    public boolean isStale(Instant observedAt) {
        return observedAt.isBefore(staleBefore());
    }

    public Duration staleAfter() {
        return staleAfter;
    }
}
