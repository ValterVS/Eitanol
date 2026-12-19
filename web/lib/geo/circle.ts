/**
 * Poligono (GeoJSON) que aproxima um circulo de raio radiusMeters em torno
 * de um ponto - usado so para DESENHAR o raio da busca no mapa. O filtro
 * real e feito pelo PostGIS no backend.
 */
export function circlePolygon(latitude: number, longitude: number, radiusMeters: number, steps = 64) {
  const earthRadius = 6371008.8;
  const angular = radiusMeters / earthRadius;
  const lat1 = (latitude * Math.PI) / 180;
  const lon1 = (longitude * Math.PI) / 180;
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const bearing = (2 * Math.PI * i) / steps;
    const lat2 = Math.asin(
      Math.sin(lat1) * Math.cos(angular) + Math.cos(lat1) * Math.sin(angular) * Math.cos(bearing),
    );
    const lon2 =
      lon1 +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angular) * Math.cos(lat1),
        Math.cos(angular) - Math.sin(lat1) * Math.sin(lat2),
      );
    ring.push([(lon2 * 180) / Math.PI, (lat2 * 180) / Math.PI]);
  }
  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "Polygon" as const, coordinates: [ring] },
  };
}
