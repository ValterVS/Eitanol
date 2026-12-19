import { describe, expect, it, vi } from "vitest";
import { describeGeoState, IMPRECISE_ACCURACY_METERS, requestPosition } from "./geolocation";

function fakeGeolocation(
  behavior: { coords: { latitude: number; longitude: number; accuracy: number } } | { code: number },
) {
  const getCurrentPosition = vi.fn((success: PositionCallback, error?: PositionErrorCallback | null) => {
    if ("coords" in behavior) success(behavior as unknown as GeolocationPosition);
    else error?.(behavior as GeolocationPositionError);
  });
  return { geolocation: { getCurrentPosition } as unknown as Geolocation, getCurrentPosition };
}

describe("requestPosition", () => {
  it("localizacao concedida e precisa", async () => {
    const { geolocation } = fakeGeolocation({ coords: { latitude: -23.5, longitude: -46.6, accuracy: 25 } });
    const result = await requestPosition({ geolocation, isSecureContext: true });
    expect(result).toEqual({
      status: "granted",
      coords: { latitude: -23.5, longitude: -46.6, accuracy: 25 },
      imprecise: false,
    });
    expect(describeGeoState(result)).toBeNull();
  });

  it("precisao insuficiente e sinalizada", async () => {
    const { geolocation } = fakeGeolocation({
      coords: { latitude: -23.5, longitude: -46.6, accuracy: IMPRECISE_ACCURACY_METERS + 1 },
    });
    const result = await requestPosition({ geolocation, isSecureContext: true });
    expect(result).toMatchObject({ status: "granted", imprecise: true });
    expect(describeGeoState(result)).toMatch(/aproximada/);
  });

  it("recusa vira estado denied", async () => {
    const { geolocation } = fakeGeolocation({ code: 1 });
    const result = await requestPosition({ geolocation, isSecureContext: true });
    expect(result).toEqual({ status: "denied" });
    expect(describeGeoState(result)).toMatch(/bloqueada/);
  });

  it("posicao indisponivel", async () => {
    const { geolocation } = fakeGeolocation({ code: 2 });
    expect(await requestPosition({ geolocation, isSecureContext: true })).toEqual({
      status: "unavailable",
      reason: "position",
    });
  });

  it("timeout", async () => {
    const { geolocation } = fakeGeolocation({ code: 3 });
    const result = await requestPosition({ geolocation, isSecureContext: true });
    expect(result).toEqual({ status: "timeout" });
    expect(describeGeoState(result)).toMatch(/demorou/);
  });

  it("sem API de geolocalizacao", async () => {
    const result = await requestPosition({ geolocation: undefined, isSecureContext: true });
    expect(result).toEqual({ status: "unavailable", reason: "unsupported" });
  });

  it("contexto inseguro (HTTP) nao chama o navegador", async () => {
    const { geolocation, getCurrentPosition } = fakeGeolocation({ code: 1 });
    const result = await requestPosition({ geolocation, isSecureContext: false });
    expect(result).toEqual({ status: "unavailable", reason: "insecure" });
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(describeGeoState(result)).toMatch(/HTTPS/);
  });
});
