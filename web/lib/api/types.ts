// Espelho dos DTOs da API (backend/src/main/java/dev/eitanol/station/api).
// Contrato completo: GET /v3/api-docs no backend; resumo em docs/api.md.

export const FUEL_TYPES = [
  "GASOLINE_REGULAR",
  "ETHANOL",
  "GASOLINE_ADDITIVATED",
  "DIESEL_S10",
  "DIESEL",
  "CNG",
] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

export type StationSort = "DISTANCE" | "PRICE";
export type PriceUnit = "LITER" | "CUBIC_METER";
export type PriceSource = "ANP" | "SEFAZ_NFCE" | "STATION_PARTNER" | "COMMUNITY";
export type PriceConfidence = "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH";
export type CoordinateQuality = "VERIFIED" | "REPORTED" | "ESTIMATED";

export interface StationLocation {
  latitude: number;
  longitude: number;
  quality: CoordinateQuality;
}

export interface Price {
  observationId: string;
  fuelType: FuelType;
  price: number;
  currency: "BRL";
  unit: PriceUnit;
  source: PriceSource;
  confidence: PriceConfidence;
  observedAt: string;
  receivedAt: string;
  stale: boolean;
}

export interface NearbyStation {
  id: string;
  name: string;
  addressLine: string | null;
  municipality: string;
  state: string;
  location: StationLocation;
  straightLineDistanceMeters: number;
  demo: boolean;
  price: Price | null;
}

export interface NearbyStationsResponse {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  fuelType: FuelType | null;
  sort: StationSort;
  distanceKind: "STRAIGHT_LINE";
  staleAfter: string;
  containsDemoData: boolean;
  demoEnvironment: boolean;
  stations: NearbyStation[];
}

export interface StationDetails {
  id: string;
  name: string;
  cnpj: string | null;
  addressLine: string | null;
  municipality: string;
  state: string;
  location: StationLocation | null;
  demo: boolean;
  staleAfter: string;
  latestPrices: Price[];
}

export interface PriceHistory {
  stationId: string;
  fuelType: FuelType | null;
  demo: boolean;
  observations: Price[];
}

export interface NearbyQuery {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  fuel: FuelType;
  sort: StationSort;
}
