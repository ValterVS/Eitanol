package dev.eitanol.station;

/** Combinacao de parametros de busca que nao faz sentido (ex.: ordenar por preco sem combustivel). */
public class InvalidSearchException extends RuntimeException {

    public InvalidSearchException(String message) {
        super(message);
    }
}
