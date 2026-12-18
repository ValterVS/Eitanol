package dev.eitanol.station;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class StationTest {

    private static final String CNPJ_COM_MASCARA = "12.345.678/0001-90";
    private static final StationLocation LOCAL =
            new StationLocation(-23.5614, -46.6559, CoordinateQuality.VERIFIED);

    private Station station(String name, String cnpj, String municipality, String state) {
        return new Station(UUID.randomUUID(), name, cnpj, "Rua Exemplo, 100", municipality, state, LOCAL, false);
    }

    @Test
    void criaPostoValidoENormalizaCnpjEUf() {
        UUID id = UUID.randomUUID();

        Station station = new Station(id, " Posto Avenida ", CNPJ_COM_MASCARA, "Av. Exemplo, 1",
                "São Paulo", "sp", LOCAL, false);

        assertEquals(id, station.getId());
        assertEquals("Posto Avenida", station.getName());
        assertEquals("12345678000190", station.getCnpj());
        assertEquals("SP", station.getState());
        assertEquals(LOCAL, station.getLocation());
        assertFalse(station.isDemo());
    }

    @Test
    void aceitaCnpjELocalizacaoAusentes() {
        Station station = new Station(UUID.randomUUID(), "Posto Sem Dados", null, null,
                "Campinas", "SP", null, false);

        assertNull(station.getCnpj());
        assertNull(station.getAddressLine());
        assertNull(station.getLocation());
    }

    @Test
    void rejeitaCnpjMalformado() {
        assertThrows(IllegalArgumentException.class, () -> station("Posto", "123", "Campinas", "SP"));
    }

    @Test
    void rejeitaNomeVazioOuNulo() {
        assertThrows(IllegalArgumentException.class, () -> station("   ", null, "Campinas", "SP"));
        assertThrows(IllegalArgumentException.class, () -> station(null, null, "Campinas", "SP"));
    }

    @Test
    void rejeitaIdNulo() {
        assertThrows(IllegalArgumentException.class,
                () -> new Station(null, "Posto", null, null, "Campinas", "SP", null, false));
    }

    @Test
    void rejeitaMunicipioAusente() {
        assertThrows(IllegalArgumentException.class, () -> station("Posto", null, " ", "SP"));
    }

    @Test
    void rejeitaUfInvalida() {
        assertThrows(IllegalArgumentException.class, () -> station("Posto", null, "Campinas", "XX"));
        assertThrows(IllegalArgumentException.class, () -> station("Posto", null, "Campinas", null));
    }
}
