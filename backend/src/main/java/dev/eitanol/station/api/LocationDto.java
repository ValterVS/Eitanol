package dev.eitanol.station.api;

import dev.eitanol.station.CoordinateQuality;
import dev.eitanol.station.StationLocation;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Coordenada WGS 84 do posto e a qualidade dela.")
public record LocationDto(double latitude, double longitude, CoordinateQuality quality) {

    static LocationDto from(StationLocation location) {
        return location == null ? null
                : new LocationDto(location.getLatitude(), location.getLongitude(), location.getQuality());
    }
}
