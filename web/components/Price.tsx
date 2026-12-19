import { priceParts } from "@/lib/format";

/**
 * Preco com as tres casas da fonte. O ultimo digito e um pouco menor, como no
 * totem do posto, mas fica na mesma linha de base e com o mesmo peso: le-se
 * como digito (nunca como "grau"). O texto continua "6,190" para leitores de
 * tela e para quem copia o valor.
 */
export function Price({ value, className = "" }: { value: number; className?: string }) {
  const { main, last } = priceParts(value);
  return (
    <span className={`tnum whitespace-nowrap ${className}`}>
      {main}
      <span className="price-last">{last}</span>
    </span>
  );
}

/** Mesma marcacao em texto, para os marcadores HTML do mapa. */
export function priceHtml(value: number) {
  const { main, last } = priceParts(value);
  return `${main}<span class="price-last">${last}</span>`;
}
