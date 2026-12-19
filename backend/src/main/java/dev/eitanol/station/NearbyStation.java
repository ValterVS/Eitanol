package dev.eitanol.station;

import dev.eitanol.price.PriceObservation;

/**
 * Resultado de leitura da busca por proximidade: o posto, a distancia em
 * linha reta ate o centro da busca e (opcionalmente) a observacao mais
 * recente do combustivel pedido.
 *
 * @param latestPrice null quando nenhum combustivel foi pedido ou quando o
 *                    posto nao tem preco conhecido para ele.
 */
public record NearbyStation(Station station, double straightLineDistanceMeters, PriceObservation latestPrice) {
}
