// Dados de PROTOTIPO: copia estatica do DemoDataset do backend
// (backend/src/main/java/dev/eitanol/demo/DemoDataset.java), postos 1 a 12
// (os que ficam no raio padrao de 5 km). Todos ficticios. A idade dos
// precos e relativa ("ha N horas"), como no conjunto original.

export type Fuel = "GASOLINE_REGULAR" | "GASOLINE_ADDITIVATED" | "ETHANOL" | "DIESEL" | "DIESEL_S10" | "CNG";
export type Source = "ANP" | "STATION_PARTNER" | "COMMUNITY";
export type Confidence = "HIGH" | "MEDIUM" | "LOW";
export type Quality = "VERIFIED" | "REPORTED" | "ESTIMATED";

export interface ProtoPrice {
  fuel: Fuel;
  price: number;
  hoursAgo: number;
  source: Source;
  confidence: Confidence;
}

export interface ProtoStation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lon: number;
  quality: Quality;
  /** Preco mais recente por combustivel. */
  prices: ProtoPrice[];
  /** Observacoes anteriores (historico). */
  history: ProtoPrice[];
  /** Distancia em linha reta ate o centro da busca, em metros. */
  distance: number;
}

export const CENTER = { lat: -23.5505, lon: -46.6333, label: "São Paulo, SP" };
export const RADIUS_KM = 5;
export const STALE_HOURS = 168;

export const FUELS: { id: Fuel; label: string; short: string; unit: "L" | "m³" }[] = [
  { id: "GASOLINE_REGULAR", label: "Gasolina", short: "Gasolina", unit: "L" },
  { id: "ETHANOL", label: "Etanol", short: "Etanol", unit: "L" },
  { id: "GASOLINE_ADDITIVATED", label: "Gasolina aditivada", short: "Aditivada", unit: "L" },
  { id: "DIESEL_S10", label: "Diesel S10", short: "S10", unit: "L" },
  { id: "DIESEL", label: "Diesel", short: "Diesel", unit: "L" },
  { id: "CNG", label: "GNV", short: "GNV", unit: "m³" },
];
export const fuelMeta = (fuel: Fuel) => FUELS.find((f) => f.id === fuel)!;

export const SOURCE_LABEL: Record<Source, string> = {
  ANP: "ANP",
  STATION_PARTNER: "Posto parceiro",
  COMMUNITY: "Comunidade",
};
export const CONFIDENCE_LABEL: Record<Confidence, string> = { HIGH: "alta", MEDIUM: "média", LOW: "baixa" };
export const QUALITY_LABEL: Record<Quality, string> = {
  VERIFIED: "Localização verificada",
  REPORTED: "Localização informada",
  ESTIMATED: "Localização aproximada",
};

const p = (fuel: Fuel, price: number, hoursAgo: number, source: Source, confidence: Confidence): ProtoPrice => ({
  fuel,
  price,
  hoursAgo,
  source,
  confidence,
});

function distanceMeters(lat: number, lon: number) {
  const rad = Math.PI / 180;
  const x = (lon - CENTER.lon) * rad * Math.cos(((lat + CENTER.lat) / 2) * rad);
  const y = (lat - CENTER.lat) * rad;
  return Math.round(Math.sqrt(x * x + y * y) * 6371008.8);
}

function station(
  n: number,
  name: string,
  address: string,
  lat: number,
  lon: number,
  quality: Quality,
  all: ProtoPrice[] = [],
): ProtoStation {
  const latest = new Map<Fuel, ProtoPrice>();
  const history: ProtoPrice[] = [];
  for (const price of [...all].sort((a, b) => a.hoursAgo - b.hoursAgo)) {
    if (latest.has(price.fuel)) history.push(price);
    else latest.set(price.fuel, price);
  }
  return {
    id: `d3e00000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    name,
    address,
    lat,
    lon,
    quality,
    prices: [...latest.values()],
    history,
    distance: distanceMeters(lat, lon),
  };
}

export const STATIONS: ProtoStation[] = [
  station(1, "Demo Posto Alfa", "Endereço fictício, 101", -23.5489, -46.6388, "VERIFIED", [
    p("GASOLINE_REGULAR", 6.19, 5, "ANP", "HIGH"),
    p("GASOLINE_REGULAR", 6.29, 175, "ANP", "HIGH"),
    p("ETHANOL", 4.29, 5, "ANP", "HIGH"),
    p("DIESEL_S10", 6.09, 5, "ANP", "HIGH"),
  ]),
  station(2, "Demo Posto Bela Vista", "Endereço fictício, 202", -23.558, -46.645, "VERIFIED", [
    p("GASOLINE_REGULAR", 5.99, 26, "STATION_PARTNER", "HIGH"),
    p("GASOLINE_ADDITIVATED", 6.39, 26, "STATION_PARTNER", "HIGH"),
    p("ETHANOL", 3.99, 26, "STATION_PARTNER", "HIGH"),
  ]),
  station(3, "Demo Auto Posto Central", "Endereço fictício, 303", -23.544, -46.629, "REPORTED", [
    p("GASOLINE_REGULAR", 6.09, 50, "COMMUNITY", "MEDIUM"),
    p("ETHANOL", 4.19, 50, "COMMUNITY", "MEDIUM"),
  ]),
  station(4, "Demo Posto Liberdade", "Endereço fictício, 404", -23.56, -46.634, "VERIFIED", [
    p("GASOLINE_REGULAR", 5.79, 240, "ANP", "HIGH"),
    p("ETHANOL", 3.89, 240, "ANP", "HIGH"),
  ]),
  station(5, "Demo Posto Consolação", "Endereço fictício, 505", -23.553, -46.656, "VERIFIED", [
    p("GASOLINE_REGULAR", 6.249, 3, "ANP", "HIGH"),
    p("GASOLINE_ADDITIVATED", 6.549, 3, "ANP", "HIGH"),
    p("ETHANOL", 4.349, 3, "ANP", "HIGH"),
    p("DIESEL", 5.99, 3, "ANP", "HIGH"),
    p("DIESEL_S10", 6.12, 3, "ANP", "HIGH"),
  ]),
  station(6, "Demo Posto Brás", "Endereço fictício, 606", -23.542, -46.617, "ESTIMATED", [
    p("GASOLINE_REGULAR", 6.05, 70, "COMMUNITY", "LOW"),
    p("CNG", 4.799, 70, "COMMUNITY", "LOW"),
  ]),
  station(7, "Demo Posto Sem Preço", "Endereço fictício, 707", -23.547, -46.642, "VERIFIED"),
  station(8, "Demo Posto Cambuci", "Endereço fictício, 808", -23.565, -46.62, "VERIFIED", [
    p("GASOLINE_REGULAR", 5.89, 12, "ANP", "HIGH"),
    p("DIESEL_S10", 5.99, 12, "ANP", "HIGH"),
  ]),
  station(9, "Demo Posto Higienópolis", "Endereço fictício, 909", -23.544, -46.656, "VERIFIED", [
    p("GASOLINE_REGULAR", 6.39, 30, "STATION_PARTNER", "HIGH"),
    p("GASOLINE_ADDITIVATED", 6.69, 30, "STATION_PARTNER", "HIGH"),
    p("ETHANOL", 4.49, 30, "STATION_PARTNER", "HIGH"),
  ]),
  station(10, "Demo Posto Mooca", "Endereço fictício, 1010", -23.556, -46.601, "REPORTED", [
    p("GASOLINE_REGULAR", 5.94, 96, "COMMUNITY", "MEDIUM"),
    p("ETHANOL", 3.94, 96, "COMMUNITY", "MEDIUM"),
    p("CNG", 4.69, 96, "COMMUNITY", "MEDIUM"),
  ]),
  station(11, "Demo Posto Bom Retiro", "Endereço fictício, 1111", -23.529, -46.638, "VERIFIED", [
    p("GASOLINE_REGULAR", 6.15, 8, "ANP", "HIGH"),
    p("ETHANOL", 4.25, 8, "ANP", "HIGH"),
    p("DIESEL", 5.89, 8, "ANP", "HIGH"),
  ]),
  station(12, "Demo Posto Paraíso", "Endereço fictício, 1212", -23.575, -46.642, "VERIFIED", [
    p("GASOLINE_REGULAR", 6.02, 20, "ANP", "HIGH"),
    p("ETHANOL", 4.05, 20, "ANP", "HIGH"),
  ]),
];

/** Posto usado na cena "detalhes" (tem historico de precos). */
export const DETAILS_STATION_ID = STATIONS[0].id;

export const priceOf = (s: ProtoStation, fuel: Fuel) => s.prices.find((x) => x.fuel === fuel);
export const isStale = (price: ProtoPrice) => price.hoursAgo > STALE_HOURS;

export function byDistance(stations = STATIONS) {
  return [...stations].sort((a, b) => a.distance - b.distance);
}

/** Recentes primeiro (por preco), depois desatualizados, por fim sem preco. */
export function byPrice(fuel: Fuel, stations = STATIONS) {
  const rank = (s: ProtoStation) => {
    const price = priceOf(s, fuel);
    return price ? (isStale(price) ? 1 : 0) : 2;
  };
  return [...stations].sort(
    (a, b) => rank(a) - rank(b) || (priceOf(a, fuel)?.price ?? 0) - (priceOf(b, fuel)?.price ?? 0) || a.distance - b.distance,
  );
}

/** Estatisticas da area, so com precos recentes. */
export function areaStats(fuel: Fuel) {
  const prices = STATIONS.map((s) => priceOf(s, fuel)).filter((x): x is ProtoPrice => !!x && !isStale(x));
  if (prices.length === 0) return null;
  const values = prices.map((x) => x.price);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const best = STATIONS.find((s) => {
    const price = priceOf(s, fuel);
    return price && !isStale(price) && price.price === min;
  })!;
  return { min, max, avg, count: values.length, best };
}

/** Razao etanol/gasolina; abaixo de 0,70 o etanol costuma compensar. */
export function ethanolRatio(ethanol?: number, gasoline?: number) {
  if (!ethanol || !gasoline) return null;
  return ethanol / gasoline;
}

// ---- Formatacao ----

export const money3 = (value: number) => value.toFixed(3).replace(".", ",");
export const money2 = (value: number) => value.toFixed(2).replace(".", ",");
/** "6,19" + "0": o terceiro decimal separado, como nos totens dos postos. */
export const pumpParts = (value: number) => {
  const s = money3(value);
  return { main: s.slice(0, -1), last: s.slice(-1) };
};
export const signedDelta = (value: number) =>
  `${value > 0 ? "+" : value < 0 ? "−" : "±"}${Math.abs(value).toFixed(2).replace(".", ",")}`;

export function km(meters: number) {
  return meters < 1000 ? `${meters} m` : `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
}

export function age(hours: number) {
  if (hours < 1) return "agora";
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "há 1 dia" : `há ${days} dias`;
}
