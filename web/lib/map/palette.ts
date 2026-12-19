/**
 * Cores do mapa em cada tema. O estilo base e o positron do OpenFreeMap
 * (gratuito, sem chave); recolorimos as camadas em tempo de execucao para
 * que o mapa acompanhe a identidade e o tema escuro (nao e uma inversao).
 */
import type { Map as MapLibreMap } from "maplibre-gl";
import type { Theme } from "@/lib/theme-config";

export interface MapPalette {
  land: string;
  water: string;
  park: string;
  building: string;
  roadMinor: string;
  roadMajor: string;
  motorway: string;
  casing: string;
  label: string;
  halo: string;
  /** Circulo do raio de busca. */
  radius: string;
  radiusOpacity: number;
}

export const MAP_PALETTES: Record<Theme, MapPalette> = {
  light: {
    land: "#EEF1EF",
    water: "#B9D3DF",
    park: "#D5E6D8",
    building: "#E2E6E3",
    roadMinor: "#FFFFFF",
    roadMajor: "#FFFFFF",
    motorway: "#F7E2A6",
    casing: "#D6DCD8",
    label: "#56635E",
    halo: "#FFFFFF",
    radius: "#0A7F4F",
    radiusOpacity: 0.05,
  },
  dark: {
    land: "#12191C",
    water: "#0B2230",
    park: "#13231B",
    building: "#1A2327",
    roadMinor: "#222D32",
    roadMajor: "#2F3D44",
    motorway: "#56471F",
    casing: "#12191C",
    label: "#8A9893",
    halo: "#0D1316",
    radius: "#34C784",
    radiusOpacity: 0.06,
  },
};

/** Recolore as camadas do estilo pelo tipo e pelo nome da camada. */
export function applyMapPalette(map: MapLibreMap, p: MapPalette) {
  const set = (id: string, prop: string, value: string) => {
    try {
      map.setPaintProperty(id, prop as Parameters<MapLibreMap["setPaintProperty"]>[1], value);
    } catch {
      // camada sem essa propriedade: ignorar
    }
  };
  for (const layer of map.getStyle().layers ?? []) {
    const id = layer.id;
    if (id.startsWith("search-radius")) continue;
    if (layer.type === "background") set(id, "background-color", p.land);
    else if (layer.type === "fill") {
      if (/water/.test(id)) set(id, "fill-color", p.water);
      else if (/park|wood|grass|forest|landcover|cemetery/.test(id)) set(id, "fill-color", p.park);
      else if (/building/.test(id)) {
        set(id, "fill-color", p.building);
        set(id, "fill-outline-color", p.building);
      } else set(id, "fill-color", p.land);
    } else if (layer.type === "line") {
      if (/water|river|stream|canal/.test(id)) set(id, "line-color", p.water);
      else if (/casing/.test(id)) set(id, "line-color", p.casing);
      else if (/motorway|trunk/.test(id)) set(id, "line-color", p.motorway);
      else if (/major|primary|secondary/.test(id)) set(id, "line-color", p.roadMajor);
      else if (/highway|road|street|minor|service|path|track|bridge|tunnel|rail|aeroway|runway|taxiway/.test(id))
        set(id, "line-color", p.roadMinor);
      else if (/boundary|admin/.test(id)) set(id, "line-color", p.casing);
    } else if (layer.type === "symbol") {
      set(id, "text-color", p.label);
      set(id, "text-halo-color", p.halo);
    }
  }
  if (map.getLayer("search-radius-fill")) {
    map.setPaintProperty("search-radius-fill", "fill-color", p.radius);
    map.setPaintProperty("search-radius-fill", "fill-opacity", p.radiusOpacity);
  }
  if (map.getLayer("search-radius-line")) map.setPaintProperty("search-radius-line", "line-color", p.radius);
}
