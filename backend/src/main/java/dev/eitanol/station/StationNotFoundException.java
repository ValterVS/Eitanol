package dev.eitanol.station;

import java.util.UUID;

public class StationNotFoundException extends RuntimeException {

    public StationNotFoundException(UUID id) {
        super("Posto %s não encontrado.".formatted(id));
    }
}
