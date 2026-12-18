import { describe, expect, it, vi } from "vitest";
import { ApiError, buildNearbyPath, fetchNearby, fetchStation } from "./client";

const query = { latitude: -23.5505, longitude: -46.6333, radiusMeters: 5000, fuel: "ETHANOL" as const, sort: "PRICE" as const };

describe("buildNearbyPath", () => {
  it("monta a query string da busca", () => {
    expect(buildNearbyPath(query)).toBe(
      "/api/v1/stations/nearby?lat=-23.550500&lon=-46.633300&radiusMeters=5000&fuel=ETHANOL&sort=PRICE",
    );
  });
});

describe("fetchNearby", () => {
  it("retorna o corpo em caso de sucesso", async () => {
    const body = { stations: [] };
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify(body), { status: 200 }));
    await expect(fetchNearby(query, undefined, fetchImpl)).resolves.toEqual(body);
    expect(fetchImpl).toHaveBeenCalledWith(buildNearbyPath(query), expect.anything());
  });

  it("converte Problem Details em ApiError", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(JSON.stringify({ status: 400, code: "INVALID_SEARCH", detail: "Ordenar por preço exige fuel." }), {
          status: 400,
          headers: { "Content-Type": "application/problem+json" },
        }),
    );
    const error = await fetchNearby(query, undefined, fetchImpl).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, code: "INVALID_SEARCH", message: "Ordenar por preço exige fuel." });
  });

  it("erro sem corpo JSON ainda vira ApiError", async () => {
    const fetchImpl = vi.fn(async () => new Response("<html>bad gateway</html>", { status: 502 }));
    await expect(fetchStation("x", undefined, fetchImpl)).rejects.toMatchObject({ status: 502, code: "ERROR" });
  });

  it("falha de rede vira codigo NETWORK", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(fetchNearby(query, undefined, fetchImpl)).rejects.toMatchObject({ code: "NETWORK" });
  });

  it("cancelamento e repassado sem virar erro de API", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new DOMException("aborted", "AbortError");
    });
    await expect(fetchNearby(query, undefined, fetchImpl)).rejects.toMatchObject({ name: "AbortError" });
  });
});
