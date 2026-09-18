package dev.eitanol.station;

import java.util.UUID;

/**
 * Representa um posto de combustivel.
 *
 * Nesta etapa (Etapa 1 - Modelagem do dominio), Station guarda apenas os
 * dados essenciais para identificar um posto: id, nome e CNPJ. Endereco
 * completo, latitude/longitude e bandeira ficam para etapas futuras,
 * quando a geolocalizacao (PostGIS) e a integracao com a ANP entrarem em
 * cena - adicionar esses campos agora seria antecipar estrutura que ainda
 * nao usamos.
 *
 * Importante: Station NAO guarda preco. Precos sao representados
 * separadamente por observacoes historicas - ver
 * {@link dev.eitanol.price.PriceObservation} e docs/domain.md para o
 * raciocinio completo por tras dessa separacao.
 *
 * Station e imutavel: nao ha setters, e todos os campos sao preenchidos e
 * validados uma unica vez, no construtor. Nesta fase conceitual (sem
 * banco de dados), nao existe ainda um caso de uso real para "editar" um
 * posto - quando esse caso de uso aparecer (Etapa 2 em diante), ele sera
 * modelado explicitamente (por exemplo, via persistencia JPA), em vez de
 * abrirmos mutabilidade "por via das duvidas".
 */
public final class Station {

    private final UUID id;
    private final String name;
    private final String cnpj;

    public Station(UUID id, String name, String cnpj) {
        if (id == null) {
            throw new IllegalArgumentException("id não pode ser nulo");
        }
        this.id = id;
        this.name = requireNonBlank(name, "name não pode ser nulo ou vazio");
        // Validacao de CNPJ propositalmente simples nesta etapa: apenas
        // garante que o valor existe e nao e so espaco em branco. Regras
        // mais rigorosas (14 digitos, digito verificador, com ou sem
        // mascara) ficam para quando houver um caso de uso real que
        // precise delas (por exemplo, cadastro de posto parceiro) - criar
        // esse Value Object agora seria resolver um problema que ainda
        // nao temos.
        this.cnpj = requireNonBlank(cnpj, "cnpj não pode ser nulo ou vazio");
    }

    private static String requireNonBlank(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(message);
        }
        return value;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getCnpj() {
        return cnpj;
    }

    @Override
    public String toString() {
        return "Station{id=%s, name='%s', cnpj='%s'}".formatted(id, name, cnpj);
    }
}
