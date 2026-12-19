package dev.eitanol.station;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class StationLocationTest {

    @Test
    void criaLocalizacaoValida() {
        StationLocation location = new StationLocation(-23.5, -46.6, CoordinateQuality.ESTIMATED);

        assertEquals(-23.5, location.getLatitude());
        assertEquals(-46.6, location.getLongitude());
        assertEquals(CoordinateQuality.ESTIMATED, location.getQuality());
    }

    @Test
    void rejeitaCoordenadasForaDoIntervalo() {
        assertThrows(IllegalArgumentException.class,
                () -> new StationLocation(91, 0, CoordinateQuality.VERIFIED));
        assertThrows(IllegalArgumentException.class,
                () -> new StationLocation(0, -181, CoordinateQuality.VERIFIED));
        assertThrows(IllegalArgumentException.class,
                () -> new StationLocation(Double.NaN, 0, CoordinateQuality.VERIFIED));
    }

    @Test
    void rejeitaQualidadeNula() {
        assertThrows(IllegalArgumentException.class, () -> new StationLocation(0, 0, null));
    }
}
