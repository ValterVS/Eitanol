"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, fetchNearby } from "@/lib/api/client";
import type { FuelType, NearbyQuery, StationSort } from "@/lib/api/types";
import { DEFAULT_AREA, type SearchArea } from "@/lib/geo/areas";
import { describeGeoState, type GeoResult } from "@/lib/geo/geolocation";
import { FUEL_LABELS } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { useAsync } from "@/lib/hooks/useAsync";
import { useGeolocation } from "@/lib/hooks/useGeolocation";
import { DESKTOP_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { AreaDialog } from "./AreaDialog";
import { BrandSymbol, Logo } from "./Brand";
import { DemoBadge } from "./DemoBadge";
import { FuelPicker } from "./FuelPicker";
import { Icon } from "./Icons";
import { RADIUS_OPTIONS, SearchFilters } from "./SearchFilters";
import { StationDetails } from "./StationDetails";
import { StationList } from "./StationList";
import { type MapPadding, StationMap } from "./StationMap";
import { ThemeToggle } from "./ThemeToggle";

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

// Painel recolhido (celular): status e o primeiro posto inteiro, com o
// inicio do segundo indicando que a lista continua. Os combustiveis ficam no
// cabecalho flutuante. Manter em sincronia com --sheet-peek em globals.css.
const PEEK_PX = 200;
// Navegacao inferior (celular), sem a area segura; manter com --nav-h.
const NAV_PX = 60;
// Painel flutuante do desktop: largura + margens.
const DESKTOP_PANEL_PX = 416 + 16 + 16;
const DESKTOP_DETAILS_PX = 408 + 16 + 16;
const DEMO_DETAIL = "postos e preços de demonstração, não correspondem a estabelecimentos reais.";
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
  const theme = useTheme() ?? "light";
  const navRef = useRef<HTMLElement>(null);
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
  const isDemoEnvironment = !!(response?.containsDemoData || response?.demoEnvironment);
  // Menor preco recente dos resultados (precos desatualizados nao contam).
  // Destacado so quando ha ao menos dois precos recentes para comparar.
  const bestId = useMemo(() => {
    const fresh = stations.filter((s) => s.price && !s.price.stale);
    if (fresh.length < 2) return null;
    return fresh.reduce((a, b) => (b.price!.price < a.price!.price ? b : a)).id;
  }, [stations]);
  const detailsOpen = view === "details" && selectedId !== null;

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
  // O painel fica acima da navegacao inferior: as alturas nao a incluem.
  const navPx = useCallback(() => navRef.current?.offsetHeight ?? NAV_PX, []);
  const sheetPx = useCallback(
    (state: Sheet) => {
      const h = window.innerHeight;
      if (state === "peek") return PEEK_PX;
      if (state === "half") return h * 0.5 - navPx();
      return h - headerBottom - FULL_GAP_PX - navPx();
    },
    [headerBottom, navPx],
  );

  // Mesmas alturas em CSS (renderizavel no servidor, sem window).
  const sheetCss: Record<Sheet, string> = {
    peek: "var(--sheet-peek)",
    half: "calc(50dvh - var(--nav-h))",
    full: `calc(100dvh - ${headerBottom + FULL_GAP_PX}px - var(--nav-h))`,
  };

  const getPadding = useCallback(
    (mode: "browse" | "current"): MapPadding => {
      // Desktop: mapa em tela cheia sob os paineis flutuantes.
      if (isDesktop) return { top: 32, bottom: 32, left: DESKTOP_PANEL_PX + 16, right: (detailsOpen ? DESKTOP_DETAILS_PX : 0) + 32 };
      const header = headerRef.current?.getBoundingClientRect();
      return {
        top: (header?.bottom ?? 0) + 16,
        bottom: (mode === "browse" ? sheetPx("peek") : (dragHeight ?? sheetPx(sheet))) + navPx() + 16,
        left: 24,
        right: 24,
      };
    },
    [isDesktop, sheet, dragHeight, sheetPx, navPx, detailsOpen],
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

  const km = radiusMeters / 1000;
  let statusTitle: string;
  if (loading) statusTitle = "Buscando postos…";
  else if (error) statusTitle = "Falha ao buscar postos";
  else if (stations.length === 0) statusTitle = `Nenhum posto em ${km} km`;
  else statusTitle = `${stations.length} ${stations.length === 1 ? "posto" : "postos"} em ${km} km`;
  // "Em linha reta" aparece em cada distancia da lista.
  const statusDetail = sort === "PRICE" ? `Menor preço de ${FUEL_LABELS[fuel]} primeiro` : "Mais perto primeiro";

  const locateLabel =
    geo.state.status === "denied"
      ? "Localização bloqueada no navegador"
      : geo.state.status === "requesting"
        ? "Localizando…"
        : userLocation
          ? "Atualizar minha localização"
          : "Usar minha localização";
  const showFilters = isDesktop || sheet !== "peek" || dragHeight !== null;

  const mobileDetails = !isDesktop && detailsOpen;
  const details = selectedId && (
    <StationDetails stationId={selectedId} summary={selectedSummary} fuel={fuel} onFuelChange={setFuel} onBack={backToList} />
  );

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg">
      {/* ---------- Mapa: tela cheia, sob os paineis ---------- */}
      <main className="absolute inset-0" aria-label="Mapa">
        {mapUnavailable ? (
          <div className="flex h-full items-start justify-center p-6 pt-44 lg:items-center lg:pt-6 lg:pl-[464px]">
            <p role="status" className="flex max-w-sm items-start gap-2 rounded-2xl border border-line bg-surface p-4 text-[15px] text-muted shadow-float">
              <Icon name="map" className="mt-0.5 shrink-0" />
              <span>
                Mapa indisponível neste dispositivo ou conexão. Os postos continuam na lista{isDesktop ? " ao lado" : ""}.
              </span>
            </p>
          </div>
        ) : (
          <StationMap
            stations={stations}
            selectedId={selectedId}
            highlightedId={highlightedId}
            bestId={bestId}
            theme={theme}
            center={area}
            radiusMeters={radiusMeters}
            userLocation={userLocation}
            fitSeq={fitSeq}
            revealKey={isDesktop ? `${selectedId ?? ""}:${view}` : `${selectedId}:${sheet}`}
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
            style={isDesktop ? { paddingLeft: DESKTOP_PANEL_PX, paddingRight: detailsOpen ? DESKTOP_DETAILS_PX : 0 } : { top: headerBottom + 12 }}
            className="pointer-events-none absolute inset-x-0 z-10 flex justify-center lg:top-4"
          >
            <button
              type="button"
              onClick={() =>
                changeArea({ latitude: mapCenter.latitude, longitude: mapCenter.longitude, label: "Área do mapa", kind: "map" })
              }
              className="pointer-events-auto inline-flex h-11 items-center gap-2 rounded-xl border border-edge bg-surface px-4 text-[15px] font-semibold shadow-float"
            >
              <Icon name="search" size={18} className="text-primary" /> Buscar nesta área
            </button>
          </div>
        )}
        {/* Celular: tema como controle flutuante do mapa (no desktop fica no painel). */}
        {sheet !== "full" && !mapUnavailable && (
          <div style={{ top: headerBottom + 12 }} className="absolute right-3 z-10 lg:hidden">
            <ThemeToggle className="h-11 w-11 rounded-xl border border-edge bg-surface shadow-float" />
          </div>
        )}
      </main>

      {/* ---------- Painel: cabecalho flutuante + painel inferior no celular;
          um unico painel flutuante a esquerda no desktop ---------- */}
      <div className="contents lg:absolute lg:top-4 lg:bottom-4 lg:left-4 lg:z-30 lg:flex lg:w-[416px] lg:flex-col lg:overflow-hidden lg:rounded-[20px] lg:border lg:border-edge lg:bg-surface lg:shadow-float">
        <header
          ref={headerRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 space-y-2 px-3 pt-[calc(env(safe-area-inset-top)+12px)] lg:pointer-events-auto lg:static lg:z-auto lg:space-y-3 lg:pt-3.5 lg:pb-3"
        >
          <div className="hidden items-center justify-between pl-1 lg:flex">
            <h1>
              <Logo size={30} />
            </h1>
            <ThemeToggle className="h-10 w-10 rounded-xl hover:bg-surface-2" />
          </div>

          <div className="pointer-events-auto flex h-14 items-center gap-2 rounded-2xl border border-edge bg-surface pr-1.5 pl-2.5 shadow-float lg:h-[52px] lg:border-transparent lg:bg-surface-2 lg:pl-2 lg:shadow-none">
            {/* Celular: a marca fica dentro da barra de busca, sem custar altura. */}
            <h1 className="flex shrink-0 items-center gap-1.5 lg:hidden">
              <BrandSymbol size={30} />
              <span className="text-[17px] font-extrabold tracking-[-0.025em]">EiTanol</span>
            </h1>
            <span aria-hidden="true" className="h-7 w-px shrink-0 bg-line lg:hidden" />
            <Icon name="search" className="ml-1 hidden shrink-0 text-muted lg:block" />
            <button
              type="button"
              onClick={() => setAreaDialogOpen(true)}
              className="flex min-w-0 flex-1 flex-col items-start rounded-lg px-1 text-left"
            >
              <span className="text-[12px] leading-4 text-muted">{AREA_CAPTION[area.kind]}</span>
              <span className="flex w-full min-w-0 items-center gap-1 text-[16px] leading-5 font-bold">
                <span className="truncate" data-testid="area-label">
                  {area.label}
                </span>
                <Icon name="chevronDown" size={15} className="shrink-0 text-muted" />
              </span>
            </button>
            <button
              type="button"
              onClick={geo.locate}
              disabled={geo.state.status === "requesting"}
              aria-disabled={geo.state.status === "denied"}
              aria-label={locateLabel}
              title={locateLabel}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary disabled:opacity-60 aria-disabled:bg-surface aria-disabled:text-muted lg:aria-disabled:bg-surface-2"
            >
              <Icon name="locate" />
            </button>
          </div>

          {/* Nos detalhes do celular o combustivel muda pelo totem: o mapa ganha espaco. */}
          {!mobileDetails && (
            <div className="pointer-events-auto">
              <FuelPicker value={fuel} onChange={setFuel} />
            </div>
          )}

          {geoMessage && (
            <p
              role="status"
              data-testid="geo-message"
              className="pointer-events-auto flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-[14px] leading-5 shadow-float lg:shadow-none"
            >
              <Icon name="info" size={18} className="mt-px shrink-0 text-primary" />
              <span>
                {geoMessage}{" "}
                {(geo.state.status === "timeout" || (geo.state.status === "unavailable" && geo.state.reason === "position")) && (
                  <button type="button" className="font-semibold text-primary underline" onClick={geo.locate}>
                    Tentar de novo
                  </button>
                )}
              </span>
            </p>
          )}
        </header>

        <aside
          ref={panelRef}
          aria-label="Resultados"
          data-sheet={isDesktop ? undefined : sheet}
          data-dragging={dragHeight !== null}
          style={isDesktop ? undefined : { height: dragHeight ?? sheetCss[sheet] }}
          className="sheet absolute inset-x-0 bottom-(--nav-h) z-30 flex flex-col rounded-t-[20px] border-t border-edge bg-surface shadow-[0_-4px_20px_rgb(0_0_0/0.12)] lg:static lg:z-auto lg:h-auto! lg:min-h-0 lg:flex-1 lg:rounded-none lg:border-line lg:shadow-none"
        >
          <button
            type="button"
            className="flex h-6 w-full shrink-0 touch-none items-center justify-center lg:hidden"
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
            <span className="h-1 w-9 rounded-full bg-line" />
          </button>

          {mobileDetails ? (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{details}</div>
          ) : (
            <>
              <div className="shrink-0 space-y-3 px-4 pb-3 lg:pt-3">
                <div className="flex items-start justify-between gap-3">
                  <p aria-live="polite" data-testid="status" className="min-w-0">
                    <strong className="block text-[19px] leading-6 font-extrabold">{statusTitle}</strong>
                    <span className="block text-[13px] leading-[18px] text-muted">{statusDetail}</span>
                  </p>
                  {isDemoEnvironment && <DemoBadge detail={DEMO_DETAIL} testId="demo-notice" />}
                </div>
                {showFilters && (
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
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3">
                {error !== null && (
                  <div role="alert" className="mx-4 mb-3 rounded-xl border border-danger/40 p-3 text-[14px]">
                    <p className="flex items-center gap-1.5 font-semibold text-danger">
                      <Icon name="alert" size={17} />
                      {error instanceof ApiError && error.code === "NETWORK"
                        ? "Sem conexão com o servidor do EiTanol."
                        : "Não foi possível carregar os postos."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setRetry((n) => n + 1)}
                      className="mt-2 h-10 rounded-xl bg-surface-2 px-4 font-semibold hover:bg-line"
                    >
                      Tentar novamente
                    </button>
                  </div>
                )}
                {!loading && !error && stations.length === 0 && (
                  <div className="mx-4 flex flex-col items-center rounded-2xl bg-surface-2 p-5 text-center text-[14px]">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface text-muted">
                      <Icon name="pin" size={22} />
                    </span>
                    <p className="mt-2 text-[15px] font-bold">Nenhum posto com localização conhecida nesta área.</p>
                    <p className="mt-1 text-muted">
                      Ainda não há dados de postos para {area.label}. Amplie o raio ou escolha outra área.
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {nextRadius && (
                        <button
                          type="button"
                          onClick={() => {
                            setRadiusMeters(nextRadius);
                            setFitSeq((n) => n + 1);
                          }}
                          className="h-10 rounded-xl bg-primary px-4 font-semibold text-primary-ink"
                        >
                          Ampliar para {nextRadius / 1000} km
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setAreaDialogOpen(true)}
                        className="h-10 rounded-xl bg-surface px-4 font-semibold hover:bg-line"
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
                      bestId={bestId}
                      focusSelected={returnFocus}
                      onSelect={(id) => {
                        setReturnFocus(false);
                        select(id);
                      }}
                      onHighlight={setHighlightedId}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {/* ---------- Desktop: detalhes em painel proprio, a lista continua visivel ---------- */}
      {isDesktop && detailsOpen && (
        <section
          aria-label="Detalhes do posto"
          className="absolute top-4 right-4 bottom-4 z-30 w-[408px] overflow-y-auto overscroll-contain rounded-[20px] border border-edge bg-surface px-4 pt-3 shadow-float"
        >
          {details}
        </section>
      )}

      {/* ---------- Celular: navegacao principal (so o que existe) ---------- */}
      <nav
        ref={navRef}
        aria-label="Navegação principal"
        className="absolute inset-x-0 bottom-0 z-40 grid h-(--nav-h) grid-cols-2 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {(
          [
            ["map", "Mapa", "map", sheet !== "full"],
            ["list", "Lista", "list", sheet === "full"],
          ] as const
        ).map(([id, label, icon, active]) => (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            disabled={id === "map" && mapUnavailable}
            onClick={() => {
              setDragHeight(null);
              if (id === "map") setSheet("peek");
              else {
                setSheet("full");
                if (detailsOpen) setView("list");
              }
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[12px] font-semibold disabled:opacity-50 ${
              active ? "text-primary" : "text-muted"
            }`}
          >
            <Icon name={icon} size={22} />
            {label}
          </button>
        ))}
      </nav>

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
