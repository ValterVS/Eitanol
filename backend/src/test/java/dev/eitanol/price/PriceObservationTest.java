package dev.eitanol.price;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class PriceObservationTest {

    private final UUID stationId = UUID.randomUUID();
    private final Instant observedAt = Instant.parse("2026-09-18T14:00:00Z");
    private final Instant receivedAt = observedAt.plus(1, ChronoUnit.MINUTES);

    @Test
    void criaObservacaoValida() {
        PriceObservation observation = new PriceObservation(
                UUID.randomUUID(),
                stationId,
                FuelType.GASOLINE_REGULAR,
                new BigDecimal("5.89"),
                PriceUnit.LITER,
                PriceSource.ANP,
                observedAt,
                receivedAt,
                PriceConfidence.HIGH
        );

        assertEquals(stationId, observation.getStationId());
        assertEquals(FuelType.GASOLINE_REGULAR, observation.getFuelType());
        assertEquals(new BigDecimal("5.89"), observation.getPrice());
        assertEquals(PriceUnit.LITER, observation.getUnit());
        assertEquals(PriceSource.ANP, observation.getSource());
        assertEquals(observedAt, observation.getObservedAt());
        assertEquals(receivedAt, observation.getReceivedAt());
        assertEquals(PriceConfidence.HIGH, observation.getConfidence());
    }

    @Test
    void rejeitaPrecoZero() {
        assertThrows(IllegalArgumentException.class, () -> newObservation(BigDecimal.ZERO));
    }

    @Test
    void rejeitaPrecoNegativo() {
        assertThrows(IllegalArgumentException.class, () -> newObservation(new BigDecimal("-1.00")));
    }

    @Test
    void rejeitaFuelTypeNulo() {
        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), stationId, null, new BigDecimal("5.89"), PriceUnit.LITER,
                PriceSource.ANP, observedAt, receivedAt, PriceConfidence.HIGH));
    }

    @Test
    void rejeitaSourceNulo() {
        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), stationId, FuelType.GASOLINE_REGULAR, new BigDecimal("5.89"), PriceUnit.LITER,
                null, observedAt, receivedAt, PriceConfidence.HIGH));
    }

    @Test
    void rejeitaStationIdNulo() {
        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), null, FuelType.GASOLINE_REGULAR, new BigDecimal("5.89"),
                PriceUnit.LITER,
                PriceSource.ANP, observedAt, receivedAt, PriceConfidence.HIGH));
    }

    @Test
    void rejeitaConfidenceNulo() {
        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), stationId, FuelType.GASOLINE_REGULAR, new BigDecimal("5.89"),
                PriceUnit.LITER,
                PriceSource.ANP, observedAt, receivedAt, null));
    }

    @Test
    void rejeitaTimestampsInvalidos() {
        Instant recebidoAntesDeObservado = observedAt.minus(1, ChronoUnit.MINUTES);

        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), stationId, FuelType.GASOLINE_REGULAR, new BigDecimal("5.89"),
                PriceUnit.LITER,
                PriceSource.ANP, observedAt, recebidoAntesDeObservado, PriceConfidence.HIGH));
    }

    private void newObservation(BigDecimal price) {
        new PriceObservation(
                UUID.randomUUID(), stationId, FuelType.GASOLINE_REGULAR, price, PriceUnit.LITER,
                PriceSource.ANP, observedAt, receivedAt, PriceConfidence.HIGH);
    }

    @Test
    void rejeitaMaisDeTresCasasDecimais() {
        assertThrows(IllegalArgumentException.class, () -> newObservation(new BigDecimal("5.8999")));
    }

    @Test
    void aceitaTresCasasDecimais() {
        newObservation(new BigDecimal("5.899"));
    }

    @Test
    void rejeitaUnidadeIncompativelComCombustivel() {
        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), stationId, FuelType.CNG, new BigDecimal("4.99"), PriceUnit.LITER,
                PriceSource.ANP, observedAt, receivedAt, PriceConfidence.HIGH));
        assertThrows(IllegalArgumentException.class, () -> new PriceObservation(
                UUID.randomUUID(), stationId, FuelType.ETHANOL, new BigDecimal("3.99"), PriceUnit.CUBIC_METER,
                PriceSource.ANP, observedAt, receivedAt, PriceConfidence.HIGH));
    }
}
