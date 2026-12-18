"use client";

// Proposta B - Smart Mobility. Mapa em tela cheia, busca e combustiveis
// flutuantes, painel arredondado que segue o polegar, destaque do menor
// preco em tangerina e navegacao inferior com o que vem nas proximas etapas.
import { useCallback, useMemo } from "react";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { BRANDS, Logo, SymbolB, themeStyle, type Theme } from "./brands";
import {
  age,
  areaStats,
  byDistance,
  CENTER,
  CONFIDENCE_LABEL,
  FUELS,
  fuelMeta,
  isStale,
  km,
  money2,
  money3,
  priceOf,
  QUALITY_LABEL,
  RADIUS_KM,
  SOURCE_LABEL,
  type Fuel,
  type ProtoStation,
} from "./data";
import { FUEL_ICON, Icon, iconSvg, type IconName } from "./icons";
import { PrototypeMap, type MarkerContent } from "./PrototypeMap";
import { useProto, type Scene } from "./useProto";

function marker(station: ProtoStation, fuel: Fuel, selected: boolean, bestId?: string): MarkerContent {
  const price = priceOf(station, fuel);
  const stale = price ? isStale(price) : false;
  const best = !!price && !stale && station.id === bestId;
  const icon = !price ? "pump" : stale ? "clock" : FUEL_ICON[fuel];
  const html = `<span class="bm-pill"><span class="bm-dot">${iconSvg(icon, "b", selected ? 18 : 15)}</span>${
    price ? money2(price.price) : ""
  }</span><span class="bm-tail"></span>`;
  return {
    html,
    className: ["bm", !price && "bm--none", stale && "bm--stale", best && "bm--best", selected && "bm--sel"].filter(Boolean).join(" "),
    label: `${station.name}: ${price ? `R$ ${money3(price.price)}${stale ? ", desatualizado" : ""}${best ? ", menor preço" : ""}` : "sem preço"}`,
    zIndex: selected ? 5 : best ? 4 : price ? (stale ? 2 : 3) : 1,
  };
}

function FuelChips({ fuel, onChange }: { fuel: Fuel; onChange: (f: Fuel) => void }) {
  return (
    <div role="group" aria-label="Combustível" className="scrollbar-none flex gap-2 overflow-x-auto px-3 py-1">
      {FUELS.map((f) => {
        const active = f.id === fuel;
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(f.id)}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full pr-4 pl-2 text-[15px] font-semibold shadow-(--shadow) ${
              active ? "bg-(--primary) text-(--primary-ink)" : "bg-(--surface) text-(--ink)"
            }`}
          >
            <span className={`grid h-7 w-7 place-items-center rounded-full ${active ? "bg-white/20" : "bg-(--surface-2)"}`}>
              <Icon name={FUEL_ICON[f.id]} variant="b" size={16} />
            </span>
            {f.short}
          </button>
        );
      })}
    </div>
  );
}

function SearchPill({ theme }: { theme: Theme }) {
  return (
    <div className="flex h-14 items-center gap-2 rounded-full bg-(--surface) pr-1.5 pl-2 shadow-(--shadow)">
      <SymbolB size={34} color={theme === "dark" ? "#3CD59A" : "#0C9A63"} title="EiTanol" />
      <button type="button" className="flex min-w-0 flex-1 flex-col items-start text-left">
        <span className="text-[12px] leading-4 text-(--muted)">Postos perto de</span>
        <span className="flex w-full items-center gap-1 truncate text-[16px] leading-5 font-bold">
          {CENTER.label}
          <Icon name="chevron" variant="b" size={15} className="rotate-90 text-(--muted)" />
        </span>
      </button>
      <button
        type="button"
        aria-label="Usar minha localização"
        className="grid h-11 w-11 place-items-center rounded-full bg-(--primary-soft) text-(--primary)"
      >
        <Icon name="locate" variant="b" />
      </button>
    </div>
  );
}

function BestCard({ station, fuel, onSelect }: { station: ProtoStation; fuel: Fuel; onSelect: (id: string) => void }) {
  const price = priceOf(station, fuel)!;
  return (
    <button
      type="button"
      onClick={() => onSelect(station.id)}
      className="mx-4 mb-2 flex w-[calc(100%-2rem)] items-center gap-3 rounded-[20px] bg-(--warm-soft) p-3 text-left"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-(--warm) text-(--warm-ink)">
        <Icon name="savings" variant="b" size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-(--warm)">Menor preço recente</span>
        <span className="block truncate text-[16px] font-bold">{station.name.replace("Demo ", "")}</span>
        <span className="flex items-center gap-1 text-[13px] text-(--muted)">
          <Icon name="straight" variant="b" size={13} /> {km(station.distance)}
        </span>
      </span>
      <span className="text-right">
        <span className="block text-[12px] text-(--muted)">R$</span>
        <span className="tnum text-[26px] leading-none font-extrabold">{money2(price.price)}</span>
      </span>
    </button>
  );
}

function StationList({
  stations,
  fuel,
  bestId,
  onSelect,
}: {
  stations: ProtoStation[];
  fuel: Fuel;
  bestId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ul aria-label="Postos encontrados" className="px-2">
      {stations
        .filter((s) => s.id !== bestId)
        .map((s) => {
          const price = priceOf(s, fuel);
          const stale = price ? isStale(price) : false;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left hover:bg-(--surface-2)"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-(--surface-2) text-(--primary)">
                  <Icon name="pump" variant="b" size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-semibold">{s.name.replace("Demo ", "")}</span>
                  <span className="flex items-center gap-2 text-[13px] text-(--muted)">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="straight" variant="b" size={13} /> {km(s.distance)}
                    </span>
                    {price && (
                      <span className={`inline-flex items-center gap-1 ${stale ? "font-semibold text-(--stale)" : ""}`}>
                        <Icon name="clock" variant="b" size={13} /> {stale ? `desatualizado, ${age(price.hoursAgo)}` : age(price.hoursAgo)}
                      </span>
                    )}
                  </span>
                </span>
                {price ? (
                  <span
                    className={`tnum rounded-full px-3 py-1.5 text-[17px] font-bold ${
                      stale ? "border-[1.5px] border-dashed border-(--stale) text-(--stale)" : "bg-(--primary-soft) text-(--ink)"
                    }`}
                  >
                    {money2(price.price)}
                  </span>
                ) : (
                  <span className="text-[13px] text-(--muted)">sem preço</span>
                )}
              </button>
            </li>
          );
        })}
    </ul>
  );
}

function Details({ station, fuel, onBack }: { station: ProtoStation; fuel: Fuel; onBack: () => void }) {
  const current = priceOf(station, fuel);
  const previous = station.history.find((h) => h.fuel === fuel);
  const others = station.prices.filter((p) => p.fuel !== fuel);
  return (
    <article aria-labelledby="b-station-name" className="px-4 pb-6">
      <div className="flex items-center justify-between py-1">
        <button type="button" onClick={onBack} aria-label="Voltar à lista" className="grid h-11 w-11 place-items-center rounded-full bg-(--surface-2)">
          <Icon name="back" variant="b" />
        </button>
        <button
          type="button"
          aria-disabled="true"
          aria-label="Salvar nos favoritos (em breve)"
          className="grid h-11 w-11 place-items-center rounded-full bg-(--surface-2) text-(--muted)"
        >
          <Icon name="star" variant="b" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-(--primary) text-(--primary-ink)">
          <Icon name="pump" variant="b" size={28} />
        </span>
        <div className="min-w-0">
          <h2 id="b-station-name" className="truncate text-[24px] leading-tight font-extrabold">
            {station.name.replace("Demo ", "")}
          </h2>
          <p className="text-[14px] text-(--muted)">{station.address}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px] font-semibold">
        <span className="inline-flex items-center gap-1 rounded-full bg-(--surface-2) px-3 py-1.5">
          <Icon name="straight" variant="b" size={14} /> {km(station.distance)} em linha reta
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-(--surface-2) px-3 py-1.5">
          <Icon name="shield" variant="b" size={14} /> {QUALITY_LABEL[station.quality]}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-(--warm-soft) px-3 py-1.5 text-(--warm)">Posto fictício</span>
      </div>

      {current ? (
        <div className="mt-4 rounded-3xl bg-(--primary) p-4 text-(--primary-ink)">
          <div className="flex items-center gap-2 text-[15px] font-semibold">
            <Icon name={FUEL_ICON[fuel]} variant="b" size={18} /> {fuelMeta(fuel).label}
          </div>
          <div className="mt-1 flex items-end justify-between">
            <span className="tnum text-[44px] leading-none font-extrabold">
              <span className="mr-1 text-[20px] font-bold">R$</span>
              {money3(current.price)}
            </span>
            <span className="text-right text-[13px] opacity-90">
              {age(current.hoursAgo)}
              <br />
              {SOURCE_LABEL[current.source]}, confiança {CONFIDENCE_LABEL[current.confidence]}
            </span>
          </div>
          {previous && (
            <p className="mt-3 flex items-center gap-1.5 border-t border-current/20 pt-2 text-[13px]">
              <Icon name={previous.price > current.price ? "arrowDown" : "arrowUp"} variant="b" size={14} />
              {previous.price > current.price ? "Caiu" : "Subiu"} R$ {money2(Math.abs(previous.price - current.price))} (antes {money3(previous.price)},{" "}
              {age(previous.hoursAgo)})
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 rounded-3xl bg-(--surface-2) p-4 text-(--muted)">Sem preço de {fuelMeta(fuel).label} neste posto.</p>
      )}

      {others.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {others.map((p) => (
            <div key={p.fuel} className="rounded-[20px] bg-(--surface-2) p-3">
              <span className="flex items-center gap-1.5 text-[14px] font-semibold text-(--muted)">
                <Icon name={FUEL_ICON[p.fuel]} variant="b" size={16} /> {fuelMeta(p.fuel).short}
              </span>
              <span className={`tnum mt-1 block text-[22px] font-bold ${isStale(p) ? "text-(--stale)" : ""}`}>{money3(p.price)}</span>
              <span className="text-[12px] text-(--muted)">{age(p.hoursAgo)}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

const TABS: { label: string; icon: IconName; soon: boolean }[] = [
  { label: "Explorar", icon: "map", soon: false },
  { label: "Favoritos", icon: "star", soon: true },
  { label: "Meu carro", icon: "car", soon: true },
  { label: "Conta", icon: "user", soon: true },
];

function TabBar({ vertical = false }: { vertical?: boolean }) {
  return (
    <nav aria-label="Seções" className={vertical ? "flex gap-1" : "grid grid-cols-4"}>
      {TABS.map((t) => (
        <button
          key={t.label}
          type="button"
          aria-current={!t.soon ? "page" : undefined}
          aria-disabled={t.soon || undefined}
          className={`flex flex-col items-center justify-center gap-0.5 text-[12px] font-semibold ${
            vertical ? "h-12 rounded-2xl px-4" : "h-16"
          } ${t.soon ? "text-(--muted)" : "text-(--primary)"} ${vertical && !t.soon ? "bg-(--primary-soft)" : ""}`}
        >
          <Icon name={t.icon} variant="b" size={22} />
          <span>
            {t.label}
            {t.soon && <span className="sr-only"> (em breve)</span>}
          </span>
          {t.soon && !vertical && <span aria-hidden className="-mt-0.5 text-[10px] leading-3 font-medium">em breve</span>}
        </button>
      ))}
    </nav>
  );
}

export function ProposalB({ theme, scene }: { theme: Theme; scene: Scene }) {
  const { fuel, setFuel, selectedId, select, back } = useProto(scene);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const stats = useMemo(() => areaStats(fuel), [fuel]);
  const stations = useMemo(() => byDistance(), []);
  const selected = stations.find((s) => s.id === selectedId) ?? null;
  const bestId = stats?.best.id;
  const markerFn = useCallback((s: ProtoStation, sel: boolean) => marker(s, fuel, sel, bestId), [fuel, bestId]);
  const palette = BRANDS.b.themes[theme].map;
  const rootStyle = { ...themeStyle("b", theme), ["--focus" as string]: "var(--primary)" };

  const listBody = (
    <>
      <div className="flex items-baseline justify-between px-4 pt-1 pb-3">
        <h2 className="text-[20px] font-extrabold">{stations.length} postos por perto</h2>
        <span className="flex items-center gap-1 text-[12px] text-(--muted)">
          <Icon name="straight" variant="b" size={13} /> distâncias em linha reta
        </span>
      </div>
      {stats && <BestCard station={stats.best} fuel={fuel} onSelect={select} />}
      <StationList stations={stations} fuel={fuel} bestId={bestId} onSelect={select} />
      <p className="px-4 pt-2 pb-4 text-[12px] text-(--muted)">Protótipo com postos e preços fictícios.</p>
    </>
  );

  if (isDesktop) {
    return (
      <div className="proto-root relative h-dvh overflow-hidden bg-(--bg) text-(--ink)" style={rootStyle}>
        <PrototypeMap
          stations={stations}
          selectedId={selectedId}
          palette={palette}
          padding={{ top: 110, bottom: 60, left: 480, right: selected ? 470 : 80 }}
          marker={markerFn}
          onSelect={select}
          controlsOffset={{ right: selected ? 440 : 0 }}
        />
        <aside
          aria-label="Resultados"
          className="absolute top-4 bottom-4 left-4 z-20 flex w-[420px] flex-col overflow-hidden rounded-[28px] bg-(--surface) shadow-(--shadow)"
        >
          <div className="space-y-3 p-3">
            <SearchPill theme={theme} />
          </div>
          <FuelChips fuel={fuel} onChange={setFuel} />
          <div className="mt-2 min-h-0 flex-1 overflow-y-auto">{listBody}</div>
        </aside>
        <div className="absolute top-4 right-4 z-20 flex items-center gap-3 rounded-[22px] bg-(--surface) p-1.5 shadow-(--shadow)">
          <Logo id="b" theme={theme} size={30} />
          <TabBar vertical />
        </div>
        {selected && (
          <aside
            aria-label="Detalhes do posto"
            className="absolute top-24 right-4 bottom-4 z-20 w-[420px] overflow-y-auto rounded-[28px] bg-(--surface) pt-3 shadow-(--shadow)"
          >
            <Details station={selected} fuel={fuel} onBack={back} />
          </aside>
        )}
      </div>
    );
  }

  return (
    <div className="proto-root relative h-dvh overflow-hidden bg-(--bg) text-(--ink)" style={rootStyle}>
      <PrototypeMap
        stations={stations}
        selectedId={selectedId}
        palette={palette}
        padding={{ top: 150, bottom: selected ? 560 : 440, left: 40, right: 40 }}
        marker={markerFn}
        onSelect={select}
        controlsOffset={{ bottom: selected ? 540 : 420 }}
      />
      <header className="absolute inset-x-0 top-0 z-20 space-y-2 pt-3">
        <div className="px-3">
          <SearchPill theme={theme} />
        </div>
        <FuelChips fuel={fuel} onChange={setFuel} />
      </header>
      <section
        aria-label={selected ? "Detalhes do posto" : "Resultados"}
        className={`absolute inset-x-0 bottom-16 z-30 flex flex-col rounded-t-[28px] bg-(--surface) shadow-(--shadow) transition-[height] duration-200 ${
          selected ? "h-[calc(66%-4rem)]" : "h-[calc(52%-4rem)]"
        }`}
      >
        <div aria-hidden className="mx-auto mt-2.5 mb-1.5 h-1.5 w-10 shrink-0 rounded-full bg-(--line)" />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {selected ? <Details station={selected} fuel={fuel} onBack={back} /> : listBody}
        </div>
      </section>
      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-(--line) bg-(--surface)">
        <TabBar />
      </div>
      <span className="sr-only">Raio de {RADIUS_KM} km</span>
    </div>
  );
}
