package dev.eitanol.price;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Representa um fato historico: um determinado preco de um determinado
 * combustivel, observado em um determinado posto, por uma determinada
 * fonte, em um determinado momento.
 *
 * Isso e deliberadamente diferente de simplesmente guardar
 * "gasolinePrice" dentro de Station. Um posto pode ter centenas ou
 * milhares de observacoes ao longo do tempo, vindas de fontes diferentes
 * (ANP, posto parceiro, comunidade) e nao concordando entre si - e
 * queremos preservar TODAS elas, nao so a "mais recente". Isso e o que
 * permite, no futuro, comparar fontes, detectar tendencias e calcular
 * qual posto realmente compensa. Ver docs/domain.md para mais contexto.
 *
 * PriceObservation e imutavel: uma vez criada, uma observacao nunca muda.
 * Se um preco novo for identificado, criamos uma NOVA PriceObservation -
 * nunca alteramos uma existente. Uma observacao e um fato do passado; nao
 * faz sentido "editar" um fato que ja aconteceu.
 *
 * stationId referencia o posto pelo seu id (UUID), em vez de conter a
 * instancia de {@link dev.eitanol.station.Station} diretamente. Isso evita
 * acoplar toda observacao de preco ao ciclo de vida completo de Station -
 * ao persistir, nao precisamos carregar o posto
 * inteiro so para registrar um preco.
 */
public final class PriceObservation {

    private final UUID id;
    private final UUID stationId;
    private final FuelType fuelType;
    private final BigDecimal price;
    private final PriceUnit unit;
    private final PriceSource source;
    private final Instant observedAt;
    private final Instant receivedAt;
    private final PriceConfidence confidence;

    public PriceObservation(
            UUID id,
            UUID stationId,
            FuelType fuelType,
            BigDecimal price,
            PriceUnit unit,
            PriceSource source,
            Instant observedAt,
            Instant receivedAt,
            PriceConfidence confidence
    ) {
        this.id = requireNonNull(id, "id não pode ser nulo");
        this.stationId = requireNonNull(stationId, "stationId não pode ser nulo");
        this.fuelType = requireNonNull(fuelType, "fuelType não pode ser nulo");
        this.price = requireValidPrice(price);
        this.unit = requireNonNull(unit, "unit não pode ser nulo");
        if (this.unit != this.fuelType.unit()) {
            throw new IllegalArgumentException(
                    "unit %s incompatível com %s (esperado %s)".formatted(unit, fuelType, fuelType.unit()));
        }
        this.source = requireNonNull(source, "source não pode ser nulo");
        this.observedAt = requireNonNull(observedAt, "observedAt não pode ser nulo");
        this.receivedAt = requireNonNull(receivedAt, "receivedAt não pode ser nulo");
        this.confidence = requireNonNull(confidence, "confidence não pode ser nulo");

        // O sistema nao pode "receber" uma informacao antes do momento em
        // que ela foi observada - isso violaria a relacao de causa e
        // efeito entre observedAt e receivedAt. E uma invariante real do
        // dominio (nao um limite de negocio arbitrario, como um preco
        // maximo), entao protegemos ela aqui.
        if (this.receivedAt.isBefore(this.observedAt)) {
            throw new IllegalArgumentException(
                    "receivedAt não pode ser anterior a observedAt " +
                            "(o sistema não pode receber uma informação antes do momento em que ela foi observada)"
            );
        }
    }

    // Helper local para manter a mesma excecao (IllegalArgumentException) em
    // todas as validacoes simples desta classe. Nao usamos
    // Objects.requireNonNull aqui de proposito: ele lanca
    // NullPointerException, e a decisao da Etapa 1 e que violacoes simples
    // de invariante do dominio (incluindo campos nulos) sejam sinalizadas
    // com IllegalArgumentException, de forma consistente e previsivel para
    // quem chama o construtor.
    private static <T> T requireNonNull(T value, String message) {
        if (value == null) {
            throw new IllegalArgumentException(message);
        }
        return value;
    }

    // Precos de bomba no Brasil usam ate 3 casas decimais (ex.: R$ 5,899).
    // Rejeitamos mais casas em vez de arredondar: arredondar silenciosamente
    // alteraria o fato observado.
    private static BigDecimal requireValidPrice(BigDecimal price) {
        requireNonNull(price, "price não pode ser nulo");
        if (price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("price deve ser maior que zero");
        }
        if (price.stripTrailingZeros().scale() > 3) {
            throw new IllegalArgumentException("price deve ter no máximo 3 casas decimais");
        }
        return price;
    }

    public UUID getId() {
        return id;
    }

    public UUID getStationId() {
        return stationId;
    }

    public FuelType getFuelType() {
        return fuelType;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public PriceUnit getUnit() {
        return unit;
    }

    public PriceSource getSource() {
        return source;
    }

    public Instant getObservedAt() {
        return observedAt;
    }

    public Instant getReceivedAt() {
        return receivedAt;
    }

    public PriceConfidence getConfidence() {
        return confidence;
    }

    @Override
    public String toString() {
        return "PriceObservation{id=%s, stationId=%s, fuelType=%s, price=%s, unit=%s, source=%s, observedAt=%s, receivedAt=%s, confidence=%s}"
                .formatted(id, stationId, fuelType, price, unit, source, observedAt, receivedAt, confidence);
    }
}
