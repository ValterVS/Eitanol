"use client";

// Mapa dos prototipos: mesmo MapLibre e mesmo estilo gratuito (OpenFreeMap
// positron) do app, recolorido em tempo de execucao com a paleta de cada
// proposta e tema. Marcadores sao HTML fornecidos pela proposta.
import { useEffect, useRef } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import type { MapPalette } from "./brands";
import { CENTER, type ProtoStation } from "./data";

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

export interface MarkerContent {
  html: string;
  label: string;
  className: string;
  zIndex: number;
}

function applyPalette(map: MapLibreMap, p: MapPalette) {
  const set = (id: string, prop: string, value: string) => {
    try {
      map.setPaintProperty(
        id,
        prop as Parameters<MapLibreMap["setPaintProperty"]>[1],
        value,
      );
    } catch {
      // camada sem essa propriedade: ignorar
    }
  };
  for (const layer of map.getStyle().layers ?? []) {
    const id = layer.id;
    if (layer.type === "background") set(id, "background-color", p.land);
    else if (layer.type === "fill") {
      if (/water/.test(id)) set(id, "fill-color", p.water);
      else if (/park|wood|grass|forest|landcover|cemetery/.test(id))
        set(id, "fill-color", p.park);
      else if (/building/.test(id)) {
        set(id, "fill-color", p.building);
        set(id, "fill-outline-color", p.building);
      } else set(id, "fill-color", p.land);
    } else if (layer.type === "line") {
      if (/water|river|stream|canal/.test(id)) set(id, "line-color", p.water);
      else if (/casing/.test(id)) set(id, "line-color", p.casing);
      else if (/motorway|trunk/.test(id)) set(id, "line-color", p.motorway);
      else if (/major|primary|secondary/.test(id))
        set(id, "line-color", p.roadMajor);
      else if (
        /highway|road|street|minor|service|path|track|bridge|tunnel|rail|aeroway|runway|taxiway/.test(
          id,
        )
      )
        set(id, "line-color", p.roadMinor);
      else if (/boundary|admin/.test(id)) set(id, "line-color", p.casing);
    } else if (layer.type === "symbol") {
      set(id, "text-color", p.label);
      set(id, "text-halo-color", p.halo);
    }
  }
}

export function PrototypeMap(props: {
  stations: ProtoStation[];
  selectedId: string | null;
  palette: MapPalette;
  /** Espaco ocupado por paineis sobre o mapa, para enquadrar os postos. */
  padding: { top: number; bottom: number; left: number; right: number };
  /** null esconde o posto (ex.: fora do raio escolhido). */
  marker: (station: ProtoStation, selected: boolean) => MarkerContent | null;
  onSelect: (id: string) => void;
  /** Chamado quando a pessoa arrasta ou aproxima o mapa. */
  onUserMove?: () => void;
  /** Ajusta a posicao dos controles de zoom/atribuicao. */
  controlsOffset?: { bottom?: number; right?: number };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef(
    new Map<string, { marker: Marker; el: HTMLButtonElement; base: string }>(),
  );
  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  });

  // Inicializacao (uma vez).
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    const markers = markersRef.current;
    void import("maplibre-gl").then((lib) => {
      if (disposed) return;
      lib.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      const map = new lib.Map({
        container,
        style: STYLE_URL,
        center: [CENTER.lon, CENTER.lat],
        zoom: 12.4,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(
        new lib.NavigationControl({ showCompass: false }),
        "bottom-right",
      );
      mapRef.current = map;
      map.on("style.load", () => applyPalette(map, propsRef.current.palette));
      // So movimentos da pessoa (originalEvent); easeTo/fitBounds nao contam.
      map.on("moveend", (event) => {
        if ((event as { originalEvent?: unknown }).originalEvent) propsRef.current.onUserMove?.();
      });
      map.on("load", () => {
        const { stations, padding } = propsRef.current;
        const bounds = new lib.LngLatBounds();
        for (const s of stations) bounds.extend([s.lon, s.lat]);
        if (!bounds.isEmpty())
          map.fitBounds(bounds, { padding, duration: 0, maxZoom: 14.5 });
      });
      for (const station of propsRef.current.stations) {
        const el = document.createElement("button");
        el.type = "button";
        el.addEventListener("click", (event) => {
          event.stopPropagation();
          propsRef.current.onSelect(station.id);
        });
        const marker = new lib.Marker({ element: el, anchor: "bottom" })
          .setLngLat([station.lon, station.lat])
          .addTo(map);
        // Classes do MapLibre (posicionamento absoluto do marcador): preservadas.
        markers.set(station.id, { marker, el, base: el.className });
      }
      renderMarkers();
    });
    return () => {
      disposed = true;
      for (const { marker } of markers.values()) marker.remove();
      markers.clear();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  function renderMarkers() {
    const { stations, selectedId, marker } = propsRef.current;
    for (const station of stations) {
      const entry = markersRef.current.get(station.id);
      if (!entry) continue;
      const content = marker(station, station.id === selectedId);
      entry.el.hidden = !content;
      if (!content) continue;
      entry.el.className = `${entry.base} ${content.className}`;
      entry.el.innerHTML = content.html;
      entry.el.setAttribute("aria-label", content.label);
      entry.el.setAttribute("aria-pressed", String(station.id === selectedId));
      entry.el.style.zIndex = String(content.zIndex);
    }
  }

  // Atualiza marcadores e centraliza o posto selecionado.
  useEffect(() => {
    renderMarkers();
    const map = mapRef.current;
    const selected = props.stations.find((s) => s.id === props.selectedId);
    if (map && selected) {
      map.easeTo({
        center: [selected.lon, selected.lat],
        padding: props.padding,
        duration: 450,
      });
    }
    // renderMarkers le as props pelo ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.selectedId, props.marker, props.stations]);

  useEffect(() => {
    const map = mapRef.current;
    if (map?.isStyleLoaded()) applyPalette(map, props.palette);
  }, [props.palette]);

  // O MapLibre aplica position:relative ao container; por isso o
  // posicionamento absoluto fica num elemento externo.
  return (
    <div className="absolute inset-0">
      <div
        ref={containerRef}
        className="proto-map h-full w-full"
        style={
          {
            "--ctrl-bottom": `${props.controlsOffset?.bottom ?? 0}px`,
            "--ctrl-right": `${props.controlsOffset?.right ?? 0}px`,
          } as React.CSSProperties
        }
        role="region"
        aria-label="Mapa de postos (protótipo)"
      />
    </div>
  );
}
