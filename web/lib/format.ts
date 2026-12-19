import type { CoordinateQuality, FuelType, PriceConfidence, PriceSource, PriceUnit } from "./api/types";

export const FUEL_LABELS: Record<FuelType, string> = {
  GASOLINE_REGULAR: "Gasolina",
  GASOLINE_ADDITIVATED: "Gasolina aditivada",
  ETHANOL: "Etanol",
  DIESEL: "Diesel",
  DIESEL_S10: "Diesel S10",
  CNG: "GNV",
};

/** Rotulos curtos para os seletores de combustivel (o nome completo vai no aria-label). */
export const FUEL_SHORT_LABELS: Record<FuelType, string> = {
  GASOLINE_REGULAR: "Gasolina",
  GASOLINE_ADDITIVATED: "Aditivada",
  ETHANOL: "Etanol",
  DIESEL: "Diesel",
  DIESEL_S10: "S10",
  CNG: "GNV",
};

export const SOURCE_LABELS: Record<PriceSource, string> = {
  ANP: "ANP",
  SEFAZ_NFCE: "NFC-e",
  STATION_PARTNER: "Posto parceiro",
  COMMUNITY: "Comunidade",
};

export const CONFIDENCE_LABELS: Record<PriceConfidence, string> = {
  LOW: "baixa",
  MEDIUM: "média",
  HIGH: "alta",
  VERY_HIGH: "muito alta",
};

export const COORDINATE_QUALITY_LABELS: Record<CoordinateQuality, string> = {
  VERIFIED: "Localização verificada",
  REPORTED: "Localização informada, não verificada",
  ESTIMATED: "Localização aproximada",
};

export const UNIT_LABELS: Record<PriceUnit, string> = {
  LITER: "/L",
  CUBIC_METER: "/m³",
};

/** Preco de bomba com 3 casas, no formato brasileiro: 5.899 -> "5,899". */
export function formatPrice(value: number): string {
  return value.toFixed(3).replace(".", ",");
}

/**
 * Preco dividido para exibicao no estilo do totem: "6,19" + "0". O ultimo
 * digito so muda de tamanho; nada e arredondado nem omitido.
 */
export function priceParts(value: number): { main: string; last: string } {
  const text = formatPrice(value);
  return { main: text.slice(0, -1), last: text.slice(-1) };
}

/** Distancia em linha reta: "850 m", "1,4 km", "12 km". */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  const km = meters / 1000;
  return km < 10 ? `${km.toFixed(1).replace(".", ",")} km` : `${Math.round(km)} km`;
}

/** Idade relativa de uma observacao: "agora", "há 25 min", "há 3 h", "há 2 dias". */
export function formatAge(isoDate: string, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(isoDate).getTime()) / 60000));
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "há 1 dia" : `há ${days} dias`;
}

export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDate));
}
