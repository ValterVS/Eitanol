package dev.eitanol.station;

/**
 * Coordenada geografica (WGS 84) de um posto, junto com a qualidade dela.
 *
 * Value object imutavel. Latitude/longitude usam double: aqui nao ha
 * aritmetica monetaria, e a precisao de double (~1e-15 graus) e muito
 * superior a de qualquer GPS.
 */
public final class StationLocation {

    private final double latitude;
    private final double longitude;
    private final CoordinateQuality quality;

    public StationLocation(double latitude, double longitude, CoordinateQuality quality) {
        if (Double.isNaN(latitude) || latitude < -90 || latitude > 90) {
            throw new IllegalArgumentException("latitude deve estar entre -90 e 90");
        }
        if (Double.isNaN(longitude) || longitude < -180 || longitude > 180) {
            throw new IllegalArgumentException("longitude deve estar entre -180 e 180");
        }
        if (quality == null) {
            throw new IllegalArgumentException("quality não pode ser nulo");
        }
        this.latitude = latitude;
        this.longitude = longitude;
        this.quality = quality;
    }

    public double getLatitude() {
        return latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public CoordinateQuality getQuality() {
        return quality;
    }

    @Override
    public String toString() {
        return "StationLocation{lat=%s, lon=%s, quality=%s}".formatted(latitude, longitude, quality);
    }
}
