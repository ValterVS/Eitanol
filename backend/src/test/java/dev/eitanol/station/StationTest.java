package dev.eitanol.station;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class StationTest {

    private static final String CNPJ_VALIDO = "12.345.678/0001-90";

    @Test
    void criaPostoValido() {
        UUID id = UUID.randomUUID();

        Station station = new Station(id, "Posto Avenida", CNPJ_VALIDO);

        assertEquals(id, station.getId());
        assertEquals("Posto Avenida", station.getName());
        assertEquals(CNPJ_VALIDO, station.getCnpj());
    }

    @Test
    void rejeitaNomeVazio() {
        assertThrows(IllegalArgumentException.class,
                () -> new Station(UUID.randomUUID(), "   ", CNPJ_VALIDO));
    }

    @Test
    void rejeitaNomeNulo() {
        assertThrows(IllegalArgumentException.class,
                () -> new Station(UUID.randomUUID(), null, CNPJ_VALIDO));
    }

    @Test
    void rejeitaIdNulo() {
        assertThrows(IllegalArgumentException.class,
                () -> new Station(null, "Posto Avenida", CNPJ_VALIDO));
    }

    @Test
    void rejeitaCnpjNuloOuVazio() {
        assertThrows(IllegalArgumentException.class,
                () -> new Station(UUID.randomUUID(), "Posto Avenida", null));
        assertThrows(IllegalArgumentException.class,
                () -> new Station(UUID.randomUUID(), "Posto Avenida", "   "));
    }
}
