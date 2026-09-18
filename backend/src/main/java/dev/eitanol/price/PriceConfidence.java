package dev.eitanol.price;

/**
 * Grau de confianca atribuido a uma {@link PriceObservation}.
 *
 * Nesta etapa isso e apenas um dado informativo, escolhido por quem cria a
 * observacao. Nenhum algoritmo de calculo de confianca existe ainda - no
 * futuro, fontes diferentes (ANP, posto parceiro, comunidade) poderao
 * gerar niveis diferentes de confianca automaticamente, mas essa logica
 * ainda nao pertence a esta etapa (que e so sobre representar a
 * informacao corretamente).
 */
public enum PriceConfidence {
    LOW,
    MEDIUM,
    HIGH,
    VERY_HIGH
}
