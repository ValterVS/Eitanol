"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, fetchNearby } from "@/lib/api/client";
import type { FuelType, NearbyQuery, StationSort } from "@/lib/api/types";
import { DEFAULT_AREA, type SearchArea } from "@/lib/geo/areas";
import { describeGeoState, type GeoResult } from "@/lib/geo/geolocation";
import { FUEL_LABELS } from "@/lib/format";
import { useAsync } from "@/lib/hooks/useAsync";
import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { DESKTOP_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { AreaDialog } from "./AreaDialog";
import { FuelPicker } from "./FuelPicker";
import { ListIcon, LocateIcon, MapIcon, SearchAreaIcon } from "./Icons";
import { RADIUS_OPTIONS, SearchFilters } from "./SearchFilters";
import { StationDetails } from "./StationDetails";
import { StationList } from "./StationList";
import { type MapPadding, StationMap } from "./StationMap";

type AreaKind = "initial" | "city" | "map" | "user";
interface Area {
  latitude: number;
  longitude: number;
  label: string;
  kind: AreaKind;
}
type Sheet = "peek" | "half" | "full";

const AREA_CAPTION: Record<AreaKind, string> = {
  initial: "Área inicial",
  city: "Cidade",
  map: "Área do mapa",
  user: "Perto de você",
};

// Resumo: seletor de combustivel, status e o primeiro posto inteiro (com o
// inicio do segundo, indicando que a lista continua). Manter em sincronia
// com --sheet-peek em globals.css.
const PEEK_PX = 248;
// Espaco livre entre o cabecalho (com avisos) e o painel totalmente aberto.
const FULL_GAP_PX = 8;

function distanceMeters(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const rad = Math.PI / 180;
  const x = (b.longitude - a.longitude) * rad * Math.cos(((a.latitude + b.latitude) / 2) * rad);
  const y = (b.latitude - a.latitude) * rad;
  return Math.sqrt(x * x + y * y) * 6371008.8;
}

export function FuelFinder() {
  const [area, setArea] = useState<Area>({
    latitude: DEFAULT_AREA.latitude,
    longitude: DEFAULT_AREA.longitude,
    label: DEFAULT_AREA.label,
    kind: "initial",
  });
  const [fuel, setFuel] = useState<FuelType>("GASOLINE_REGULAR");
  const [radiusMeters, setRadiusMeters] = useState(5000);
  const [sort, setSort] = useState<StationSort>("DISTANCE");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "details">("list");
  const [returnFocus, setReturnFocus] = useState(false);
  const [sheet, setSheet] = useState<Sheet>("peek");
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ latitude: number; longitude: number } | null>(null);
  const [fitSeq, setFitSeq] = useState(0);
  const [retry, setRetry] = useState(0);
  const [areaDialogOpen, setAreaDialogOpen] = useState(false);

  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  // Altura do cabecalho flutuante no mobile (cresce com os avisos de
  // demonstracao e de localizacao). O painel aberto para abaixo dele, para
  // nunca encobrir esses avisos.
  const [headerBottom, setHeaderBottom] = useState(76);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const update = () => setHeaderBottom(Math.ceil(el.getBoundingClientRect().bottom));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const changeArea = useCallback((next: Area) => {
    setArea(next);
    setSelectedId(null);
    setView("list");
    setMapCenter(null);
    setFitSeq((n) => n + 1);
  }, []);

  const onGeoResult = useCallback(
    (result: GeoResult) => {
      if (result.status !== "granted") return;
      changeArea({
        latitude: result.coords.latitude,
        longitude: result.coords.longitude,
        label: "Sua localização",
        kind: "user",
      });
    },
    [changeArea],
  );
  const geo = useGeolocation(onGeoResult);
  const geoMessage = describeGeoState(geo.state);
  const userLocation = geo.state.status === "granted" ? geo.state.coords : null;

  const query: NearbyQuery = {
    latitude: area.latitude,
    longitude: area.longitude,
    radiusMeters,
    fuel,
    sort,
  };
  const nearbyKey = `${JSON.stringify(query)}#${retry}`;
  const nearby = useAsync(nearbyKey, (signal) => fetchNearby(query, signal));
  const response =
    nearby.status === "success" ? nearby.data : nearby.status === "loading" || nearby.status === "error" ? nearby.previous : null;
  const stations = useMemo(() => response?.stations ?? [], [response]);
  const selectedSummary = stations.find((s) => s.id === selectedId);

  const select = useCallback(
    (id: string) => {
      setSelectedId(id);
      setView("details");
      // No mobile, metade da tela: detalhes no painel e o posto visivel no mapa.
      if (!isDesktop) setSheet("half");
    },
    [isDesktop],
  );

  const backToList = useCallback(() => {
    setView("list");
    setReturnFocus(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && view === "details" && !areaDialogOpen) backToList();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, areaDialogOpen, backToList]);

  // Altura-alvo do painel, em px. Nao medimos o DOM: durante a transicao de
  // altura (220 ms) a medida ainda seria a do estado anterior.
  const sheetPx = useCallback((state: Sheet) => {
    const h = window.innerHeight;
    if (state === "peek") return PEEK_PX;
    if (state === "half") return h * 0.52;
    return h - headerBottom - FULL_GAP_PX;
  }, [headerBottom]);

  // Mesmas alturas em CSS (renderizavel no servidor, sem window).
  const sheetCss: Record<Sheet, string> = {
    peek: "var(--sheet-peek)",
    half: "52dvh",
    full: `calc(100dvh - ${headerBottom + FULL_GAP_PX}px)`,
  };

  const getPadding = useCallback(
    (mode: "browse" | "current"): MapPadding => {
    if (isDesktop) return { top: 48, bottom: 48, left: 48, right: 48 };
    const header = headerRef.current?.getBoundingClientRect();
    return {
      top: (header?.bottom ?? 0) + 16,
      bottom: (mode === "browse" ? sheetPx("peek") : dragHeight ?? sheetPx(sheet)) + 16,
      left: 24,
      right: 24,
    };
    },
    [isDesktop, sheet, dragHeight, sheetPx],
  );

  const onMapUnavailable = useCallback(() => {
    setMapUnavailable(true);
    setSheet("full");
  }, []);

  const showSearchHere =
    !mapUnavailable && mapCenter !== null && distanceMeters(mapCenter, area) > Math.max(radiusMeters * 0.2, 300);

  // ---- Painel inferior (mobile): toque alterna, arraste ajusta. ----
  const drag = useRef<{ startY: number; startHeight: number; moved: boolean } | null>(null);
  const sheetOrder: Sheet[] = ["peek", "half", "full"];
  const onHandleDown = (event: React.PointerEvent) => {
    if (isDesktop || !panelRef.current) return;
    drag.current = { startY: event.clientY, startHeight: panelRef.current.offsetHeight, moved: false };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };
  const onHandleMove = (event: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = d.startY - event.clientY;
    if (Math.abs(dy) > 6) d.moved = true;
    if (d.moved) setDragHeight(Math.max(120, Math.min(sheetPx("full"), d.startHeight + dy)));
  };
  const onHandleUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      setSheet((s) => sheetOrder[(sheetOrder.indexOf(s) + 1) % sheetOrder.length]);
      return;
    }
    const h = dragHeight ?? d.startHeight;
    const targets: [Sheet, number][] = (["peek", "half", "full"] as Sheet[]).map((s) => [s, sheetPx(s)]);
    targets.sort((a, b) => Math.abs(a[1] - h) - Math.abs(b[1] - h));
    setSheet(targets[0][0]);
    setDragHeight(null);
  };

  const error = nearby.status === "error" ? nearby.error : null;
  const loading = nearby.status === "loading";
  const nextRadius = RADIUS_OPTIONS.find((r) => r > radiusMeters);

  let status: string;
  if (loading) status = "Buscando postos…";
  else if (error) status = "Falha ao buscar postos.";
  else if (stations.length === 0) status = `Nenhum posto em ${radiusMeters / 1000} km.`;
  else
    status = `${stations.length} ${stations.length === 1 ? "posto" : "postos"} em ${radiusMeters / 1000} km · ${
      sort === "PRICE" ? `menor preço de ${FUEL_LABELS[fuel]}` : "mais perto primeiro"
    }`;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-paper lg:grid lg:grid-cols-[400px_1fr] lg:grid-rows-[auto_1fr]">
      {/* ---------- Cabeçalho ---------- */}
      <header
        ref={headerRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 px-3 pt-[calc(env(safe-area-inset-top)+8px)] lg:pointer-events-auto lg:static lg:col-span-2 lg:border-b lg:border-ink lg:bg-paper lg:p-0"
      >
        <div className="pointer-events-auto flex items-stretch gap-2 lg:h-16 lg:items-center lg:gap-4 lg:px-5">
          <h1 className="flex items-center border border-ink bg-ink px-3 text-[17px] font-bold tracking-tight text-paper lg:h-10 lg:text-[20px]">
            EiTanol
          </h1>
          <p className="hidden text-[14px] text-ink-2 xl:block">Descubra onde realmente compensa abastecer.</p>
          <button
            type="button"
            onClick={() => setAreaDialogOpen(true)}
            className="flex h-11 min-w-0 flex-1 items-center gap-2 border border-line bg-surface px-3 text-left shadow-[0_1px_3px_rgb(24_26_23/0.18)] hover:border-ink lg:ml-auto lg:max-w-sm lg:flex-none lg:shadow-none"
          >
            <span className="min-w-0">
              <span className="block text-[11px] leading-3 font-medium tracking-[0.06em] text-ink-3 uppercase">
                {AREA_CAPTION[area.kind]}
              </span>
              <span className="block truncate text-[15px] font-medium" data-testid="area-label">
                {area.label}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={geo.locate}
            disabled={geo.state.status === "requesting"}
            aria-disabled={geo.state.status === "denied"}
            aria-label={
              geo.state.status === "denied"
                ? "Localização bloqueada no navegador"
                : userLocation
                  ? "Atualizar minha localização"
                  : "Usar minha localização"
            }
            className="flex h-11 w-11 shrink-0 items-center justify-center gap-2 border border-ink bg-ink text-paper shadow-[0_1px_3px_rgb(24_26_23/0.25)] hover:bg-ink-2 disabled:opacity-60 aria-disabled:border-line aria-disabled:bg-surface aria-disabled:text-ink-3 lg:w-auto lg:px-4 lg:shadow-none"
          >
            <LocateIcon />
            <span className="hidden text-[15px] font-medium lg:inline">
              {geo.state.status === "requesting"
                ? "Localizando…"
                : geo.state.status === "denied"
                  ? "Localização bloqueada"
                  : userLocation
                    ? "Atualizar localização"
                    : "Usar minha localização"}
            </span>
          </button>
          {!isDesktop && !mapUnavailable && (
            <button
              type="button"
              onClick={() => setSheet((s) => (s === "peek" ? "full" : "peek"))}
              aria-label={sheet === "peek" ? "Mostrar lista" : "Mostrar mapa"}
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-surface shadow-[0_1px_3px_rgb(24_26_23/0.18)] hover:border-ink"
            >
              {sheet === "peek" ? <ListIcon /> : <MapIcon />}
            </button>
          )}
        </div>
        <div className="pointer-events-auto mt-2 space-y-1 lg:mt-0 lg:space-y-0">
          {(response?.containsDemoData || response?.demoEnvironment) && (
            <p
              role="note"
              className="bg-ink px-3 py-1.5 text-[13px] leading-4 text-paper lg:px-5"
              data-testid="demo-notice"
            >
              <strong className="font-bold tracking-[0.06em] text-signal">DEMONSTRAÇÃO</strong> · Postos e preços
              fictícios. Não correspondem a estabelecimentos reais.
            </p>
          )}
          {geoMessage && (
            <p
              role="status"
              data-testid="geo-message"
              className="border border-line bg-surface px-3 py-2 text-[13px] leading-4 text-ink-2 shadow-[0_1px_3px_rgb(24_26_23/0.18)] lg:border-x-0 lg:border-t-0 lg:px-5 lg:shadow-none"
            >
              {geoMessage}{" "}
              {(geo.state.status === "timeout" || (geo.state.status === "unavailable" && geo.state.reason === "position")) && (
                <button type="button" className="font-medium text-ink underline" onClick={geo.locate}>
                  Tentar de novo
                </button>
              )}
            </p>
          )}
        </div>
      </header>

      {/* ---------- Mapa ---------- */}
      <main className="absolute inset-0 lg:relative lg:col-start-2 lg:row-start-2" aria-label="Mapa">
        {mapUnavailable ? (
          <div className="flex h-full items-start justify-center p-6 pt-40 lg:items-center lg:pt-6">
            <p role="status" className="max-w-sm border border-line bg-surface p-4 text-[15px] text-ink-2">
              Mapa indisponível neste dispositivo ou conexão. Os postos continuam na lista
              {isDesktop ? " ao lado" : ""}.
            </p>
          </div>
        ) : (
          <StationMap
            stations={stations}
            selectedId={selectedId}
            highlightedId={highlightedId}
            center={area}
            radiusMeters={radiusMeters}
            userLocation={userLocation}
            fitSeq={fitSeq}
            revealKey={isDesktop ? selectedId ?? "" : `${selectedId}:${sheet}`}
            resultsFresh={nearby.status === "success"}
            reducedMotion={reducedMotion}
            getPadding={getPadding}
            onSelect={select}
            onUserMoved={setMapCenter}
            onUnavailable={onMapUnavailable}
          />
        )}
        {showSearchHere && mapCenter && (
          <div
            style={isDesktop ? undefined : { top: headerBottom + 12 }}
            className="pointer-events-none absolute inset-x-0 z-10 flex justify-center lg:top-4"
          >
            <button
              type="button"
              onClick={() =>
                changeArea({ latitude: mapCenter.latitude, longitude: mapCenter.longitude, label: "Área do mapa", kind: "map" })
              }
              className="pointer-events-auto inline-flex h-11 items-center gap-2 border border-ink bg-signal px-4 text-[15px] font-bold text-ink shadow-[0_1px_4px_rgb(24_26_23/0.3)]"
            >
              <SearchAreaIcon /> Buscar nesta área
            </button>
          </div>
        )}
      </main>

      {/* ---------- Painel de resultados (bottom sheet no mobile, coluna no desktop) ---------- */}
      <aside
        ref={panelRef}
        aria-label="Resultados"
        data-sheet={isDesktop ? undefined : sheet}
        data-dragging={dragHeight !== null}
        style={isDesktop ? undefined : { height: dragHeight ?? sheetCss[sheet] }}
        className="sheet absolute inset-x-0 bottom-0 z-30 flex flex-col border-t border-ink bg-paper shadow-[0_-2px_8px_rgb(24_26_23/0.12)] lg:static lg:col-start-1 lg:row-start-2 lg:h-auto lg:min-h-0 lg:border-t-0 lg:border-r lg:shadow-none"
      >
        <button
          type="button"
          className="flex h-7 w-full shrink-0 touch-none items-center justify-center lg:hidden"
          aria-label={sheet === "full" ? "Recolher painel" : "Expandir painel"}
          aria-expanded={sheet !== "peek"}
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setSheet((s) => sheetOrder[(sheetOrder.indexOf(s) + 1) % sheetOrder.length]);
            }
          }}
        >
          <span className="h-1 w-10 bg-ink-3" />
        </button>

        {/* Filtros: ocultos nos detalhes (o posto tem prioridade) e, no resumo
            do mobile, so o combustivel aparece - raio e ordem ficam a um toque. */}
        {view === "list" || !selectedId ? (
          <div className="shrink-0 space-y-2 px-4 pb-2 lg:space-y-3 lg:pt-4">
            <FuelPicker value={fuel} onChange={setFuel} />
            {(isDesktop || sheet !== "peek" || dragHeight !== null) && (
              <SearchFilters
                radiusMeters={radiusMeters}
                sort={sort}
                onRadiusChange={(r) => {
                  setRadiusMeters(r);
                  setFitSeq((n) => n + 1);
                }}
                onSortChange={setSort}
              />
            )}
            <p aria-live="polite" className="min-h-6 truncate text-[13px] leading-6 text-ink-2" data-testid="status">
              {status}
            </p>
          </div>
        ) : (
          <div className="lg:h-4" />
        )}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-0 pb-[env(safe-area-inset-bottom)] lg:pb-4">
          {view === "details" && selectedId ? (
            <div className="px-4">
              <StationDetails stationId={selectedId} summary={selectedSummary} fuel={fuel} onBack={backToList} />
            </div>
          ) : (
            <>
              {error !== null && (
                <div role="alert" className="mx-4 mb-3 border border-danger p-3 text-[14px]">
                  <p className="font-medium text-danger">
                    {error instanceof ApiError && error.code === "NETWORK"
                      ? "Sem conexão com o servidor do EiTanol."
                      : "Não foi possível carregar os postos."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetry((n) => n + 1)}
                    className="mt-2 h-11 border border-ink px-4 font-medium hover:bg-ink hover:text-paper"
                  >
                    Tentar novamente
                  </button>
                </div>
              )}
              {!loading && !error && stations.length === 0 && (
                <div className="mx-4 border border-line bg-surface p-4 text-[14px]">
                  <p className="font-medium">Nenhum posto com localização conhecida nesta área.</p>
                  <p className="mt-1 text-ink-2">
                    Ainda não há dados de postos para {area.label}. Amplie o raio ou escolha outra área.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {nextRadius && (
                      <button
                        type="button"
                        onClick={() => {
                          setRadiusMeters(nextRadius);
                          setFitSeq((n) => n + 1);
                        }}
                        className="h-11 bg-ink px-4 font-medium text-paper hover:bg-ink-2"
                      >
                        Ampliar para {nextRadius / 1000} km
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setAreaDialogOpen(true)}
                      className="h-11 border border-ink px-4 font-medium hover:bg-ink hover:text-paper"
                    >
                      Escolher área
                    </button>
                  </div>
                </div>
              )}
              {stations.length > 0 && (
                <div className={loading ? "opacity-50" : undefined} aria-busy={loading}>
                  <StationList
                    stations={stations}
                    fuel={fuel}
                    selectedId={selectedId}
                    focusSelected={returnFocus}
                    onSelect={(id) => {
                      setReturnFocus(false);
                      select(id);
                    }}
                    onHighlight={setHighlightedId}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </aside>

      <AreaDialog
        open={areaDialogOpen}
        onClose={() => setAreaDialogOpen(false)}
        onChoose={(choice: SearchArea) => {
          setAreaDialogOpen(false);
          changeArea({ latitude: choice.latitude, longitude: choice.longitude, label: choice.label, kind: "city" });
        }}
      />
    </div>
  );
}
