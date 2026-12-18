// Dados de TESTE para os testes Playwright. Nao sao usados pela aplicacao.
import type { Page, Route } from "@playwright/test";

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600_000).toISOString();

type Fuel = "GASOLINE_REGULAR" | "ETHANOL";

interface FixtureStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distance: number;
  prices: Partial<Record<Fuel, { price: number; hoursAgo: number; stale?: boolean }>>;
}

export const STATIONS: FixtureStation[] = [
  {
    id: "00000000-0000-4000-8000-00000000000a",
    name: "Teste Posto Norte",
    lat: -23.545,
    lon: -46.634,
    distance: 620,
    prices: { GASOLINE_REGULAR: { price: 6.19, hoursAgo: 4 }, ETHANOL: { price: 4.29, hoursAgo: 4 } },
  },
  {
    id: "00000000-0000-4000-8000-00000000000b",
    name: "Teste Posto Sul",
    lat: -23.558,
    lon: -46.636,
    distance: 900,
    prices: { GASOLINE_REGULAR: { price: 5.99, hoursAgo: 30 } },
  },
  {
    id: "00000000-0000-4000-8000-00000000000c",
    name: "Teste Posto Antigo",
    lat: -23.552,
    lon: -46.62,
    distance: 1400,
    prices: { GASOLINE_REGULAR: { price: 5.79, hoursAgo: 240, stale: true } },
  },
  {
    id: "00000000-0000-4000-8000-00000000000d",
    name: "Teste Posto Sem Preço",
    lat: -23.548,
    lon: -46.645,
    distance: 1500,
    prices: {},
  },
];

function priceDto(station: FixtureStation, fuel: Fuel) {
  const p = station.prices[fuel];
  if (!p) return null;
  return {
    observationId: `${station.id}-${fuel}`,
    fuelType: fuel,
    price: p.price,
    currency: "BRL",
    unit: "LITER",
    source: "ANP",
    confidence: "HIGH",
    observedAt: hoursAgo(p.hoursAgo),
    receivedAt: hoursAgo(p.hoursAgo),
    stale: !!p.stale,
  };
}

export interface ApiLog {
  nearby: URL[];
}

export interface MockOptions {
  nearby?: "ok" | "empty" | "error";
  mapStyle?: "ok" | "fail";
  /** Simula o backend rodando no perfil demo. */
  demoEnvironment?: boolean;
}

const BLANK_STYLE = {
  version: 8,
  sources: {},
  layers: [{ id: "background", type: "background", paint: { "background-color": "#efebe0" } }],
};

/** Intercepta API e tiles. Retorna o registro das buscas feitas. */
export async function mockBackend(page: Page, options: MockOptions = {}): Promise<ApiLog> {
  const log: ApiLog = { nearby: [] };
  const state = { nearby: options.nearby ?? "ok" };

  await page.route("https://tiles.openfreemap.org/**", (route: Route) =>
    options.mapStyle === "fail"
      ? route.abort()
      : route.fulfill({ contentType: "application/json", body: JSON.stringify(BLANK_STYLE) }),
  );

  await page.route("**/api/v1/stations/nearby?**", (route: Route) => {
    const url = new URL(route.request().url());
    log.nearby.push(url);
    if (state.nearby === "error") {
      state.nearby = "ok"; // a nova tentativa funciona
      return route.fulfill({
        status: 500,
        contentType: "application/problem+json",
        body: JSON.stringify({ status: 500, code: "INTERNAL_ERROR", detail: "Erro interno." }),
      });
    }
    const fuel = (url.searchParams.get("fuel") ?? "GASOLINE_REGULAR") as Fuel;
    const sort = url.searchParams.get("sort");
    let stations = state.nearby === "empty" ? [] : STATIONS;
    if (sort === "PRICE") {
      stations = [...stations].sort((a, b) => (a.prices[fuel]?.price ?? 99) - (b.prices[fuel]?.price ?? 99));
    }
    return route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        latitude: Number(url.searchParams.get("lat")),
        longitude: Number(url.searchParams.get("lon")),
        radiusMeters: Number(url.searchParams.get("radiusMeters")),
        fuelType: fuel,
        sort,
        distanceKind: "STRAIGHT_LINE",
        staleAfter: "PT168H",
        containsDemoData: false,
        demoEnvironment: options.demoEnvironment ?? false,
        stations: stations.map((s) => ({
          id: s.id,
          name: s.name,
          addressLine: "Rua de Teste, 1",
          municipality: "São Paulo",
          state: "SP",
          location: { latitude: s.lat, longitude: s.lon, quality: "VERIFIED" },
          straightLineDistanceMeters: s.distance,
          demo: false,
          price: priceDto(s, fuel),
        })),
      }),
    });
  });

  await page.route(/\/api\/v1\/stations\/[^/?]+\/prices/, (route: Route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ stationId: "x", fuelType: "GASOLINE_REGULAR", demo: false, observations: [] }),
    }),
  );

  await page.route(/\/api\/v1\/stations\/[0-9a-f-]{36}$/, (route: Route) => {
    const id = new URL(route.request().url()).pathname.split("/").pop();
    const s = STATIONS.find((x) => x.id === id)!;
    return route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        id: s.id,
        name: s.name,
        cnpj: null,
        addressLine: "Rua de Teste, 1",
        municipality: "São Paulo",
        state: "SP",
        location: { latitude: s.lat, longitude: s.lon, quality: "VERIFIED" },
        demo: false,
        staleAfter: "PT168H",
        latestPrices: (Object.keys(s.prices) as Fuel[]).map((f) => priceDto(s, f)),
      }),
    });
  });

  return log;
}

/**
 * Substitui navigator.geolocation/permissions antes de a pagina carregar.
 * mode: "denied" | "unavailable" (sem API) | "timeout" | "position-error".
 */
export async function stubGeolocation(page: Page, mode: "denied" | "unavailable" | "timeout" | "position-error") {
  await page.addInitScript((m) => {
    const w = window as unknown as { __geoCalls: number };
    w.__geoCalls = 0;
    Object.defineProperty(navigator, "permissions", {
      configurable: true,
      value: { query: async () => ({ state: "prompt", addEventListener() {}, removeEventListener() {} }) },
    });
    if (m === "unavailable") {
      Object.defineProperty(navigator, "geolocation", { configurable: true, value: undefined });
      return;
    }
    const code = m === "denied" ? 1 : m === "timeout" ? 3 : 2;
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition(_ok: unknown, error: (e: { code: number; message: string }) => void) {
          w.__geoCalls++;
          setTimeout(() => error({ code, message: "stub" }), 10);
        },
      },
    });
  }, mode);
}
