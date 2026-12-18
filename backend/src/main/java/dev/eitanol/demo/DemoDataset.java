package dev.eitanol.demo;

import dev.eitanol.price.FuelType;
import dev.eitanol.price.PriceConfidence;
import dev.eitanol.price.PriceObservation;
import dev.eitanol.price.PriceSource;
import dev.eitanol.station.CoordinateQuality;
import dev.eitanol.station.Station;
import dev.eitanol.station.StationLocation;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static dev.eitanol.price.FuelType.CNG;
import static dev.eitanol.price.FuelType.DIESEL;
import static dev.eitanol.price.FuelType.DIESEL_S10;
import static dev.eitanol.price.FuelType.ETHANOL;
import static dev.eitanol.price.FuelType.GASOLINE_ADDITIVATED;
import static dev.eitanol.price.FuelType.GASOLINE_REGULAR;
import static dev.eitanol.price.PriceConfidence.HIGH;
import static dev.eitanol.price.PriceConfidence.LOW;
import static dev.eitanol.price.PriceConfidence.MEDIUM;
import static dev.eitanol.price.PriceSource.ANP;
import static dev.eitanol.price.PriceSource.COMMUNITY;
import static dev.eitanol.price.PriceSource.STATION_PARTNER;

/**
 * Conjunto FICTICIO e deterministico de postos e precos, usado no perfil
 * "demo" e nos testes de integracao.
 *
 * - Nenhum posto aqui existe: nomes comecam com "Demo", enderecos sao
 *   "Endereco ficticio", CNPJ e sempre null e demo = true.
 * - As coordenadas ficam em torno do centro de Sao Paulo apenas para que o
 *   mapa tenha o que mostrar; nao correspondem a estabelecimentos reais.
 * - Precos sao relativos a um instante "now" recebido como parametro, para
 *   que testes com relogio fixo tenham resultados identicos a cada execucao.
 *
 * Cobre os casos que a interface precisa tratar: preco recente, preco
 * desatualizado, posto sem preco, combustivel ausente, GNV (m3), qualidades
 * de coordenada diferentes, posto sem coordenada e historico com mais de
 * uma observacao.
 */
public final class DemoDataset {

    /** Centro de referencia (Praca da Se, Sao Paulo). */
    public static final double CENTER_LAT = -23.5505;
    public static final double CENTER_LON = -46.6333;

    public record DemoPrice(FuelType fuelType, String price, long hoursAgo, PriceSource source,
                            PriceConfidence confidence) {
    }

    public record DemoStation(Station station, List<DemoPrice> prices) {
    }

    private DemoDataset() {
    }

    public static UUID id(int n) {
        return UUID.fromString("d3e00000-0000-4000-8000-%012d".formatted(n));
    }

    public static List<DemoStation> stations() {
        List<DemoStation> list = new ArrayList<>();
        list.add(station(1, "Demo Posto Alfa", "Endereço fictício, 101", -23.5489, -46.6388, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "6.190", 5, ANP, HIGH), p(GASOLINE_REGULAR, "6.290", 175, ANP, HIGH),
                p(ETHANOL, "4.290", 5, ANP, HIGH), p(DIESEL_S10, "6.090", 5, ANP, HIGH)));
        list.add(station(2, "Demo Posto Bela Vista", "Endereço fictício, 202", -23.5580, -46.6450, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "5.990", 26, STATION_PARTNER, HIGH), p(GASOLINE_ADDITIVATED, "6.390", 26, STATION_PARTNER, HIGH),
                p(ETHANOL, "3.990", 26, STATION_PARTNER, HIGH)));
        list.add(station(3, "Demo Auto Posto Central", "Endereço fictício, 303", -23.5440, -46.6290, CoordinateQuality.REPORTED,
                p(GASOLINE_REGULAR, "6.090", 50, COMMUNITY, MEDIUM), p(ETHANOL, "4.190", 50, COMMUNITY, MEDIUM)));
        list.add(station(4, "Demo Posto Liberdade", "Endereço fictício, 404", -23.5600, -46.6340, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "5.790", 240, ANP, HIGH), p(ETHANOL, "3.890", 240, ANP, HIGH)));
        list.add(station(5, "Demo Posto Consolação", "Endereço fictício, 505", -23.5530, -46.6560, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "6.249", 3, ANP, HIGH), p(GASOLINE_ADDITIVATED, "6.549", 3, ANP, HIGH),
                p(ETHANOL, "4.349", 3, ANP, HIGH), p(DIESEL, "5.990", 3, ANP, HIGH), p(DIESEL_S10, "6.120", 3, ANP, HIGH)));
        list.add(station(6, "Demo Posto Brás", "Endereço fictício, 606", -23.5420, -46.6170, CoordinateQuality.ESTIMATED,
                p(GASOLINE_REGULAR, "6.050", 70, COMMUNITY, LOW), p(CNG, "4.799", 70, COMMUNITY, LOW)));
        list.add(station(7, "Demo Posto Sem Preço", "Endereço fictício, 707", -23.5470, -46.6420, CoordinateQuality.VERIFIED));
        list.add(station(8, "Demo Posto Cambuci", "Endereço fictício, 808", -23.5650, -46.6200, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "5.890", 12, ANP, HIGH), p(DIESEL_S10, "5.990", 12, ANP, HIGH)));
        list.add(station(9, "Demo Posto Higienópolis", "Endereço fictício, 909", -23.5440, -46.6560, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "6.390", 30, STATION_PARTNER, HIGH), p(GASOLINE_ADDITIVATED, "6.690", 30, STATION_PARTNER, HIGH),
                p(ETHANOL, "4.490", 30, STATION_PARTNER, HIGH)));
        list.add(station(10, "Demo Posto Mooca", "Endereço fictício, 1010", -23.5560, -46.6010, CoordinateQuality.REPORTED,
                p(GASOLINE_REGULAR, "5.940", 96, COMMUNITY, MEDIUM), p(ETHANOL, "3.940", 96, COMMUNITY, MEDIUM),
                p(CNG, "4.690", 96, COMMUNITY, MEDIUM)));
        list.add(station(11, "Demo Posto Bom Retiro", "Endereço fictício, 1111", -23.5290, -46.6380, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "6.150", 8, ANP, HIGH), p(ETHANOL, "4.250", 8, ANP, HIGH), p(DIESEL, "5.890", 8, ANP, HIGH)));
        list.add(station(12, "Demo Posto Paraíso", "Endereço fictício, 1212", -23.5750, -46.6420, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "6.020", 20, ANP, HIGH), p(ETHANOL, "4.050", 20, ANP, HIGH)));
        // Fora do raio padrao de 5 km (cerca de 9 km do centro).
        list.add(station(13, "Demo Posto Distante", "Endereço fictício, 1313", -23.6300, -46.6400, CoordinateQuality.VERIFIED,
                p(GASOLINE_REGULAR, "5.590", 10, ANP, HIGH), p(ETHANOL, "3.590", 10, ANP, HIGH)));
        // Sem coordenada conhecida: nunca aparece na busca por proximidade.
        list.add(new DemoStation(new Station(id(14), "Demo Posto Sem Localização", null, "Endereço fictício, 1414",
                "São Paulo", "SP", null, true), List.of(p(GASOLINE_REGULAR, "5.990", 10, ANP, HIGH))));
        return List.copyOf(list);
    }

    /** Observacoes de preco do conjunto, com datas relativas a now. */
    public static List<PriceObservation> observations(DemoStation demo, Instant now) {
        List<PriceObservation> result = new ArrayList<>();
        for (DemoPrice p : demo.prices()) {
            Instant observedAt = now.minus(Duration.ofHours(p.hoursAgo()));
            UUID observationId = UUID.nameUUIDFromBytes(
                    (demo.station().getId() + ":" + p.fuelType() + ":" + p.hoursAgo()).getBytes(StandardCharsets.UTF_8));
            result.add(new PriceObservation(observationId, demo.station().getId(), p.fuelType(),
                    new BigDecimal(p.price()), p.fuelType().unit(), p.source(),
                    observedAt, observedAt.plus(Duration.ofMinutes(15)), p.confidence()));
        }
        return result;
    }

    private static DemoStation station(int n, String name, String address, double lat, double lon,
                                       CoordinateQuality quality, DemoPrice... prices) {
        Station station = new Station(id(n), name, null, address, "São Paulo", "SP",
                new StationLocation(lat, lon, quality), true);
        return new DemoStation(station, List.of(prices));
    }

    private static DemoPrice p(FuelType fuel, String price, long hoursAgo, PriceSource source, PriceConfidence confidence) {
        return new DemoPrice(fuel, price, hoursAgo, source, confidence);
    }
}
