"use client";

import { useEffect, useRef } from "react";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import type { NearbyStation } from "@/lib/api/types";
import { formatPrice, FUEL_LABELS } from "@/lib/format";
import { circlePolygon } from "@/lib/geo/circle";
import { applyMapPalette, MAP_PALETTES } from "@/lib/map/palette";
import type { Theme } from "@/lib/theme-config";
import { iconSvg } from "./Icons";
import { priceHtml } from "./Price";

/**
 * Mapa (MapLibre GL JS) com os postos encontrados.
 *
 * Tiles: por padrao, o estilo publico e gratuito do OpenFreeMap (dados do
 * OpenStreetMap), sem chave. Configuravel em NEXT_PUBLIC_MAP_STYLE_URL.
 * A atribuicao exigida pelos provedores e exibida pelo AttributionControl.
 * Nao usamos os servidores de tiles do openstreetmap.org (politica de uso)
 * nem geocodificacao externa.
 */
export const MAP_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/positron";

export interface MapPadding {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface StationMapProps {
  stations: NearbyStation[];
  selectedId: string | null;
  highlightedId: string | null;
  /** Menor preco recente dos resultados (marcador em ambar). */
  bestId: string | null;
  /** Tema da interface: o mapa e recolorido para acompanhar. */
  theme: Theme;
  center: { latitude: number; longitude: number };
  radiusMeters: number;
  userLocation: { latitude: number; longitude: number } | null;
  /** Incrementado quando a camera deve enquadrar a area de busca. */
  fitSeq: number;
  /** true quando stations corresponde a busca atual (nao a anterior, ainda em exibicao). */
  resultsFresh: boolean;
  /** Muda quando o posto selecionado deve ser trazido para a area visivel. */
  revealKey: string;
  reducedMotion: boolean;
  /**
   * Area util do mapa. "browse": estado de navegacao (painel recolhido),
   * usado para enquadrar a busca. "current": painel como esta agora, usado
   * para revelar o posto selecionado.
   */
  getPadding: (mode: "browse" | "current") => MapPadding;
  onSelect: (id: string) => void;
  onUserMoved: (center: { latitude: number; longitude: number }) => void;
  onUnavailable: (reason: string) => void;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function radiusZoom(radiusMeters: number, latitude: number, viewportPx: number): number {
  // Zoom em que o diametro do raio ocupa ~85% da menor dimensao visivel.
  // MapLibre usa tiles de 512 px: no zoom 0 sao ~78 km por pixel no equador.
  const metersPerPixelAtZ0 = 78271.51696 * Math.cos((latitude * Math.PI) / 180);
  const target = (2 * radiusMeters) / (Math.max(viewportPx, 200) * 0.85);
  return Math.min(16, Math.max(3, Math.log2(metersPerPixelAtZ0 / target)));
}

export function StationMap(props: StationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef(new Map<string, { marker: Marker; el: HTMLButtonElement }>());
  const userMarkerRef = useRef<Marker | null>(null);
  const libRef = useRef<typeof import("maplibre-gl") | null>(null);
  const readyRef = useRef(false);
  const fitPendingRef = useRef(true);
  // true depois que o usuario move o mapa; volta a false a cada nova busca.
  const userMovedRef = useRef(false);
  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  });

  // Cria o mapa uma unica vez.
  useEffect(() => {
    let disposed = false;
    const container = containerRef.current;
    if (!container) return;
    if (!hasWebGL()) {
      propsRef.current.onUnavailable("webgl");
      return;
    }
    const markers = markersRef.current;
    void import("maplibre-gl").then((lib) => {
      if (disposed) return;
      libRef.current = lib;
      lib.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      const { center, radiusMeters } = propsRef.current;
      let map: MapLibreMap;
      try {
        map = new lib.Map({
          container,
          style: MAP_STYLE_URL,
          center: [center.longitude, center.latitude],
          zoom: radiusZoom(radiusMeters, center.latitude, Math.min(container.clientWidth, container.clientHeight)),
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
      } catch {
        propsRef.current.onUnavailable("init");
        return;
      }
      map.touchZoomRotate.disableRotation();
      map.keyboard.enable();
      map.addControl(new lib.NavigationControl({ showCompass: false }), "bottom-right");
      mapRef.current = map;

      let loaded = false;
      map.on("error", (event) => {
        // Antes do primeiro "load", um erro significa estilo inacessivel:
        // caimos para o modo lista. Depois disso, erros de tiles isolados
        // nao derrubam o mapa.
        if (!loaded) {
          console.warn("Mapa indisponível:", event.error?.message);
          propsRef.current.onUnavailable("style");
        }
      });
      // Recolore assim que o estilo chega, antes dos tiles: sem flash de mapa claro no tema escuro.
      map.on("style.load", () => applyMapPalette(map, MAP_PALETTES[propsRef.current.theme]));
      map.on("load", () => {
        loaded = true;
        readyRef.current = true;
        map.addSource("search-radius", { type: "geojson", data: circlePolygon(center.latitude, center.longitude, radiusMeters) });
        map.addLayer({
          id: "search-radius-fill",
          type: "fill",
          source: "search-radius",
          paint: { "fill-color": MAP_PALETTES.light.radius, "fill-opacity": MAP_PALETTES.light.radiusOpacity },
        });
        map.addLayer({
          id: "search-radius-line",
          type: "line",
          source: "search-radius",
          paint: { "line-color": MAP_PALETTES.light.radius, "line-width": 1.5, "line-dasharray": [3, 2], "line-opacity": 0.7 },
        });
        applyMapPalette(map, MAP_PALETTES[propsRef.current.theme]);
        syncRadius();
        syncMarkers();
        syncUser();
        fitArea(false);
        fitResults();
      });
      // Se o tamanho do mapa muda (layout inicial ainda se acomodando, rotacao
      // do celular, janela redimensionada) e o usuario ainda nao mexeu no mapa,
      // reenquadramos a busca atual.
      map.on("resize", () => {
        if (userMovedRef.current || !readyRef.current) return;
        fitPendingRef.current = true;
        fitArea(false);
        fitResults();
      });
      map.on("moveend", (event) => {
        if (!("originalEvent" in event) || !event.originalEvent) return;
        userMovedRef.current = true;
        const c = map.getCenter();
        propsRef.current.onUserMoved({ latitude: c.lat, longitude: c.lng });
      });
    });
    return () => {
      disposed = true;
      readyRef.current = false;
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  function syncRadius() {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const { center, radiusMeters } = propsRef.current;
    (map.getSource("search-radius") as GeoJSONSource | undefined)?.setData(
      circlePolygon(center.latitude, center.longitude, radiusMeters),
    );
  }

  function syncMarkers() {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib || !readyRef.current) return;
    const { stations, selectedId, highlightedId, bestId } = propsRef.current;
    const markers = markersRef.current;
    const ids = new Set(stations.map((s) => s.id));
    for (const [id, entry] of markers) {
      if (!ids.has(id)) {
        entry.marker.remove();
        markers.delete(id);
      }
    }
    for (const station of stations) {
      let entry = markers.get(station.id);
      if (!entry) {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "price-pin";
        el.dataset.stationId = station.id;
        el.addEventListener("click", (event) => {
          event.stopPropagation();
          propsRef.current.onSelect(station.id);
        });
        const marker = new lib.Marker({ element: el, anchor: "bottom" })
          .setLngLat([station.location.longitude, station.location.latitude])
          .addTo(map);
        entry = { marker, el };
        markers.set(station.id, entry);
      }
      const { el, marker } = entry;
      marker.setLngLat([station.location.longitude, station.location.latitude]);
      const price = station.price;
      const selected = station.id === selectedId;
      const best = !!price && !price.stale && station.id === bestId;
      // Bomba = posto com preco; ambar + seta = menor preco recente; relogio = desatualizado.
      const icon = !price ? "pump" : price.stale ? "clock" : best ? "savings" : "pump";
      el.innerHTML =
        `<span class="pin-body"><span class="pin-ico">${iconSvg(icon, selected ? 18 : price ? 15 : 13)}</span>` +
        `<span class="pin-val">${price ? priceHtml(price.price) : "—"}</span></span><span class="pin-tail"></span>`;
      el.dataset.price = price ? "known" : "none";
      el.dataset.stale = String(!!price?.stale);
      el.dataset.best = String(best);
      el.dataset.selected = String(station.id === selectedId);
      el.dataset.highlight = String(station.id === highlightedId);
      // Ordem de empilhamento: selecionado > destacado > com preco > sem preco,
      // para que um pino sem preco nunca encubra um preco.
      el.style.zIndex = selected ? "5" : station.id === highlightedId ? "4" : best ? "3" : price ? "2" : "1";
      el.setAttribute(
        "aria-label",
        `${station.name}: ${
          price
            ? `${FUEL_LABELS[price.fuelType]} R$ ${formatPrice(price.price)}${price.stale ? ", desatualizado" : ""}${best ? ", menor preço recente" : ""}`
            : "sem preço conhecido"
        }`,
      );
      el.setAttribute("aria-pressed", String(station.id === selectedId));
    }
  }

  function syncUser() {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib || !readyRef.current) return;
    const { userLocation } = propsRef.current;
    if (!userLocation) {
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      return;
    }
    if (!userMarkerRef.current) {
      const el = document.createElement("div");
      el.className = "user-dot";
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", "Sua localização");
      userMarkerRef.current = new lib.Marker({ element: el });
    }
    userMarkerRef.current.setLngLat([userLocation.longitude, userLocation.latitude]).addTo(map);
  }

  function fitArea(animate: boolean) {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const { center, radiusMeters, getPadding, reducedMotion } = propsRef.current;
    const padding = getPadding("browse");
    const canvas = map.getCanvas();
    const visible = Math.min(
      canvas.clientWidth - padding.left - padding.right,
      canvas.clientHeight - padding.top - padding.bottom,
    );
    const options = {
      center: [center.longitude, center.latitude] as [number, number],
      zoom: radiusZoom(radiusMeters, center.latitude, visible),
      padding,
    };
    if (animate && !reducedMotion) map.easeTo({ ...options, duration: 450 });
    else map.jumpTo(options);
  }

  /**
   * Depois de uma nova busca, enquadra os postos encontrados (melhor uso da
   * tela do que o circulo inteiro). Sem resultados, mantem o circulo do raio.
   */
  function fitResults() {
    const map = mapRef.current;
    const lib = libRef.current;
    const { stations, resultsFresh, getPadding, reducedMotion } = propsRef.current;
    if (!map || !lib || !readyRef.current || !fitPendingRef.current || !resultsFresh) return;
    if (stations.length === 0) {
      fitPendingRef.current = false;
      return;
    }
    const bounds = new lib.LngLatBounds();
    stations.forEach((s) => bounds.extend([s.location.longitude, s.location.latitude]));
    const base = getPadding("browse");
    // Espaco extra no topo para a altura dos pinos.
    const padding = { ...base, top: base.top + 40, left: base.left + 24, right: base.right + 24 };
    // jumpTo/easeTo com padding deixam esse padding gravado no mapa, e o
    // fitBounds o SOMA ao seu proprio. Zeramos antes para nao contar duas vezes.
    map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
    // Se ainda nao cabe (mapa sem tamanho final), fica pendente: o evento
    // "resize" tenta de novo.
    if (!map.cameraForBounds(bounds, { padding, maxZoom: 15 })) return;
    fitPendingRef.current = false;
    map.fitBounds(bounds, { padding, maxZoom: 15, duration: reducedMotion ? 0 : 450 });
  }

  const { stations, selectedId, highlightedId, userLocation, fitSeq, center, radiusMeters, resultsFresh } = props;

  useEffect(syncMarkers, [stations, selectedId, highlightedId, props.bestId]);
  useEffect(() => {
    const map = mapRef.current;
    if (map && readyRef.current) applyMapPalette(map, MAP_PALETTES[props.theme]);
  }, [props.theme]);
  useEffect(syncUser, [userLocation]);
  useEffect(syncRadius, [center.latitude, center.longitude, radiusMeters]);
  useEffect(() => {
    fitPendingRef.current = true;
    userMovedRef.current = false;
    fitArea(true);
  }, [fitSeq]);
  useEffect(fitResults, [stations, resultsFresh, fitSeq]);

  // Leva o posto selecionado para a area visivel (acima do painel no mobile).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !selectedId) return;
    const station = propsRef.current.stations.find((s) => s.id === selectedId);
    if (!station) return;
    const { getPadding, reducedMotion } = propsRef.current;
    const padding = getPadding("current");
    const point = map.project([station.location.longitude, station.location.latitude]);
    const canvas = map.getCanvas();
    const inside =
      point.x > padding.left + 30 &&
      point.x < canvas.clientWidth - padding.right - 30 &&
      point.y > padding.top + 50 &&
      point.y < canvas.clientHeight - padding.bottom - 20;
    if (inside) return;
    const options = { center: [station.location.longitude, station.location.latitude] as [number, number], padding };
    if (reducedMotion) map.jumpTo(options);
    else map.easeTo({ ...options, duration: 350 });
  }, [props.revealKey, selectedId]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-bg"
      role="region"
      aria-label="Mapa de postos. Use as setas para mover e + ou − para aproximar."
    />
  );
}
