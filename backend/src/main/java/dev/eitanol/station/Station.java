package dev.eitanol.station;

import java.util.Set;
import java.util.UUID;

/**
 * Representa um posto de combustivel.
 *
 * Station NAO guarda preco: precos sao observacoes historicas separadas
 * ({@link dev.eitanol.price.PriceObservation}). Ver docs/domain.md.
 *
 * Campos:
 * - id: identificador estavel (UUID), nunca reaproveitado.
 * - cnpj: opcional - nem toda fonte informa. Quando presente, e normalizado
 *   para 14 digitos (sem mascara). O digito verificador nao e validado nesta
 *   etapa; a importacao de dados reais (Etapa 02) decide essa regra.
 * - location: opcional. Sem fonte confiavel de coordenadas, o posto fica sem
 *   localizacao em vez de recebermos uma coordenada inventada.
 * - demo: marca dados ficticios de demonstracao. Nunca e true para postos reais.
 *
 * Imutavel: nenhuma operacao de edicao existe ainda.
 */
public final class Station {

    private static final Set<String> BRAZILIAN_STATES = Set.of(
            "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
            "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"
    );

    private final UUID id;
    private final String name;
    private final String cnpj;
    private final String addressLine;
    private final String municipality;
    private final String state;
    private final StationLocation location;
    private final boolean demo;

    public Station(
            UUID id,
            String name,
            String cnpj,
            String addressLine,
            String municipality,
            String state,
            StationLocation location,
            boolean demo
    ) {
        if (id == null) {
            throw new IllegalArgumentException("id não pode ser nulo");
        }
        this.id = id;
        this.name = requireNonBlank(name, "name não pode ser nulo ou vazio").strip();
        this.cnpj = normalizeCnpj(cnpj);
        this.addressLine = addressLine == null || addressLine.isBlank() ? null : addressLine.strip();
        this.municipality = requireNonBlank(municipality, "municipality não pode ser nulo ou vazio").strip();
        this.state = normalizeState(state);
        this.location = location;
        this.demo = demo;
    }

    private static String requireNonBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(message);
        }
        return value;
    }

    private static String normalizeCnpj(String cnpj) {
        if (cnpj == null || cnpj.isBlank()) {
            return null;
        }
        String digits = cnpj.replaceAll("[.\\-/\\s]", "");
        if (!digits.matches("\\d{14}")) {
            throw new IllegalArgumentException("cnpj deve conter 14 dígitos");
        }
        return digits;
    }

    private static String normalizeState(String state) {
        String uf = requireNonBlank(state, "state não pode ser nulo ou vazio").strip().toUpperCase();
        if (!BRAZILIAN_STATES.contains(uf)) {
            throw new IllegalArgumentException("state deve ser uma UF brasileira válida");
        }
        return uf;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    /** CNPJ com 14 dígitos, ou null quando desconhecido. */
    public String getCnpj() {
        return cnpj;
    }

    public String getAddressLine() {
        return addressLine;
    }

    public String getMunicipality() {
        return municipality;
    }

    public String getState() {
        return state;
    }

    /** Localização, ou null quando não há coordenada conhecida. */
    public StationLocation getLocation() {
        return location;
    }

    public boolean isDemo() {
        return demo;
    }

    @Override
    public String toString() {
        return "Station{id=%s, name='%s', municipality='%s', state=%s, demo=%s}"
                .formatted(id, name, municipality, state, demo);
    }
}
