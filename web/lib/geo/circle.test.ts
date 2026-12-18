import { describe, expect, it } from "vitest";
import { circlePolygon } from "./circle";

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = 6371008.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(a));
}

describe("circlePolygon", () => {
  it("gera um anel fechado a distancia do raio", () => {
    const polygon = circlePolygon(-23.55, -46.63, 5000, 32);
    const ring = polygon.geometry.coordinates[0];
    expect(ring).toHaveLength(33);
    expect(ring[0]).toEqual(ring[32]);
    for (const [lon, lat] of ring) {
      expect(haversine(-23.55, -46.63, lat, lon)).toBeCloseTo(5000, 0);
    }
  });
});
