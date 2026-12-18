import type { NearbyQuery, NearbyStationsResponse, PriceHistory, StationDetails, FuelType } from "./types";

/**
 * Camada unica de comunicacao com a API do EiTanol. Componentes nunca
 * chamam fetch diretamente.
 *
 * As chamadas usam caminhos relativos (/api/v1/...). Em desenvolvimento e
 * producao o Next.js repassa essas rotas para o backend (ver next.config.ts),
 * o que evita CORS e mantem a URL do backend fora do codigo do navegador.
 */

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Fetch = typeof fetch;

export function buildNearbyPath(query: NearbyQuery): string {
  const params = new URLSearchParams({
    lat: query.latitude.toFixed(6),
    lon: query.longitude.toFixed(6),
    radiusMeters: String(query.radiusMeters),
    fuel: query.fuel,
    sort: query.sort,
  });
  return `/api/v1/stations/nearby?${params.toString()}`;
}

async function getJson<T>(path: string, signal?: AbortSignal, fetchImpl: Fetch = fetch): Promise<T> {
  let response: Response;
  try {
    response = await fetchImpl(path, { signal, headers: { Accept: "application/json" } });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(0, "NETWORK", "Sem conexão com o servidor.");
  }
  if (!response.ok) {
    throw await toApiError(response);
  }
  return (await response.json()) as T;
}

/** Converte uma resposta de erro (Problem Details, RFC 9457) em ApiError. */
export async function toApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as { code?: string; detail?: string };
    return new ApiError(response.status, body.code ?? "ERROR", body.detail ?? "Erro ao consultar a API.");
  } catch {
    return new ApiError(response.status, "ERROR", "Erro ao consultar a API.");
  }
}

export function fetchNearby(query: NearbyQuery, signal?: AbortSignal, fetchImpl?: Fetch) {
  return getJson<NearbyStationsResponse>(buildNearbyPath(query), signal, fetchImpl);
}

export function fetchStation(id: string, signal?: AbortSignal, fetchImpl?: Fetch) {
  return getJson<StationDetails>(`/api/v1/stations/${encodeURIComponent(id)}`, signal, fetchImpl);
}

export function fetchPriceHistory(id: string, fuel: FuelType, limit: number, signal?: AbortSignal, fetchImpl?: Fetch) {
  const params = new URLSearchParams({ fuel, limit: String(limit) });
  return getJson<PriceHistory>(
    `/api/v1/stations/${encodeURIComponent(id)}/prices?${params.toString()}`,
    signal,
    fetchImpl,
  );
}
