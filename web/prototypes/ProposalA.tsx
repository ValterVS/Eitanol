"use client";

// Proposta A - Automotive Utility. Placa de servico, faixas de rodagem como
// seletor de combustivel, placa amarela de distancia e o totem de precos.
import { useCallback, useMemo, useState } from "react";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { BRANDS, Logo, themeStyle, type Theme } from "./brands";
import {
  age,
  areaStats,
  byDistance,
  byPrice,
  FUELS,
  fuelMeta,
  isStale,
  priceOf,
  pumpParts,
  QUALITY_LABEL,
  RADIUS_KM,
  SOURCE_LABEL,
  CENTER,
  type Fuel,
  type ProtoStation,
} from "./data";
import { Icon, iconSvg } from "./icons";
import { PrototypeMap, type MarkerContent } from "./PrototypeMap";
import { useProto, type Scene } from "./useProto";

const kmPlate = (m: number) => (m / 1000).toFixed(1).replace(".", ",");

function PumpPrice({ value, className = "" }: { value: number; className?: string }) {
  const { main, last } = pumpParts(value);
  return (
    <span className={`font-cond tnum font-bold ${className}`}>
      {main}
      <sup className="ml-px text-[0.45em]">{last}</sup>
    </span>
  );
}

function marker(station: ProtoStation, fuel: Fuel, selected: boolean, bestId?: string): MarkerContent {
  const price = priceOf(station, fuel);
  const stale = price ? isStale(price) : false;
  const best = !!price && !stale && station.id === bestId;
  let html: string;
  if (!price) html = `<span class="am-plate">—</span>`;
  else {
    const { main, last } = pumpParts(price.price);
    const icon = stale ? iconSvg("clock", "a", 13) : best ? iconSvg("arrowDown", "a", 13) : iconSvg("pump", "a", 13);
    html = `<span class="am-plate">${icon}${main}<sup>${last}</sup></span>`;
  }
  const cls = ["am", !price && "am--none", stale && "am--stale", best && "am--best", selected && "am--sel"].filter(Boolean).join(" ");
  return {
    html: `${html}<span class="am-pole"></span>`,
    className: cls,
    label: `${station.name}: ${price ? `R$ ${price.price.toFixed(3).replace(".", ",")}${stale ? ", desatualizado" : ""}${best ? ", menor preço" : ""}` : "sem preço"}`,
    zIndex: selected ? 5 : best ? 4 : price ? (stale ? 2 : 3) : 1,
  };
}

function FuelLanes({ fuel, onChange, compact }: { fuel: Fuel; onChange: (f: Fuel) => void; compact?: boolean }) {
  return (
    <div role="group" aria-label="Combustível" className="scrollbar-none flex overflow-x-auto">
      {FUELS.map((f, i) => {
        const active = f.id === fuel;
        return (
          <button
            key={f.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(f.id)}
            className={`relative flex h-12 shrink-0 items-center px-4 text-[16px] font-semibold ${compact ? "h-16" : ""} ${
              active ? "text-(--lane)" : "text-(--asphalt-ink) opacity-80 hover:opacity-100"
            }`}
          >
            {i > 0 && <span aria-hidden className="absolute top-3 bottom-3 left-0 border-l-2 border-dashed border-current opacity-35" />}
            {f.short}
            {active && <span aria-hidden className="absolute inset-x-3 bottom-0 h-1 bg-(--lane)" />}
          </button>
        );
      })}
    </div>
  );
}

function StationRows({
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
    <ul aria-label="Postos encontrados">
      {stations.map((s) => {
        const price = priceOf(s, fuel);
        const stale = price ? isStale(price) : false;
        const best = !!price && !stale && s.id === bestId;
        return (
          <li key={s.id} className="border-b-2 border-dashed border-(--line)">
            <button
              type="button"
              onClick={() => onSelect(s.id)}
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 text-left hover:bg-(--bg)"
            >
              <span className="flex h-12 w-14 flex-col items-center justify-center rounded-[4px] bg-(--lane) text-(--lane-ink)">
                <span className="font-cond text-[20px] leading-none font-bold">{kmPlate(s.distance)}</span>
                <span className="text-[11px] leading-none font-semibold">km</span>
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[16px] font-semibold">{s.name.replace("Demo ", "")}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-(--muted)">
                  {best ? (
                    <span className="inline-flex items-center gap-1 rounded-[3px] bg-(--lane) px-1.5 py-0.5 font-semibold text-(--lane-ink)">
                      <Icon name="arrowDown" variant="a" size={14} /> Menor preço
                    </span>
                  ) : price ? (
                    <span className={`inline-flex items-center gap-1 ${stale ? "font-semibold text-(--stale)" : ""}`}>
                      <Icon name={stale ? "clock" : "refresh"} variant="a" size={14} />
                      {stale ? `Desatualizado, ${age(price.hoursAgo)}` : age(price.hoursAgo)}
                    </span>
                  ) : (
                    <span>Sem preço informado</span>
                  )}
                </span>
              </span>
              <span className="text-right">
                {price ? (
                  <PumpPrice value={price.price} className={`text-[30px] leading-none ${stale ? "text-(--stale)" : ""}`} />
                ) : (
                  <span className="font-cond text-[28px] leading-none text-(--muted)">—</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Totem({ station, fuel }: { station: ProtoStation; fuel: Fuel }) {
  return (
    <section aria-label="Preços por combustível" className="rounded-[6px] bg-(--totem) p-1.5 text-white shadow-[0_2px_8px_rgb(0_0_0/0.3)]">
      <div className="rounded-[3px] border-2 border-white/85 px-3 pt-2 pb-1">
        <div className="flex items-center justify-between pb-1.5">
          <Logo id="a" theme="dark" size={22} />
          <span className="text-[12px] text-white/70">R$ por litro</span>
        </div>
        <ul>
          {FUELS.filter((f) => priceOf(station, f.id)).map((f) => {
            const price = priceOf(station, f.id)!;
            const stale = isStale(price);
            return (
              <li
                key={f.id}
                className={`flex items-center justify-between border-t border-white/15 py-1.5 ${f.id === fuel ? "-mx-3 bg-white/8 px-3" : ""}`}
              >
                <span>
                  <span className="block text-[17px] font-semibold">{f.label}</span>
                  <span className={`flex items-center gap-1 text-[12px] ${stale ? "text-(--lane)" : "text-white/60"}`}>
                    {stale && <Icon name="clock" variant="a" size={12} />}
                    {stale ? "Desatualizado, " : ""}
                    {age(price.hoursAgo)}, {SOURCE_LABEL[price.source]}
                  </span>
                </span>
                <PumpPrice
                  value={price.price}
                  className={`text-[40px] leading-none ${stale ? "text-white/55" : "text-(--totem-digit)"}`}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Details({ station, fuel, onBack }: { station: ProtoStation; fuel: Fuel; onBack: () => void }) {
  const previous = station.history.find((h) => h.fuel === fuel);
  return (
    <article className="space-y-3 p-4" aria-labelledby="a-station-name">
      <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-2 pr-3 text-[15px] font-semibold">
        <Icon name="back" variant="a" /> Voltar à lista
      </button>
      <div className="rounded-[6px] bg-(--sign) p-1.5 text-(--sign-ink)">
        <div className="rounded-[3px] border-2 border-white px-3 py-2.5">
          <h2 id="a-station-name" className="font-cond text-[28px] leading-tight font-bold">
            {station.name.replace("Demo ", "")}
          </h2>
          <p className="text-[14px] opacity-90">{station.address}, São Paulo</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="rounded-[3px] bg-(--lane) px-1.5 py-0.5 font-cond text-[16px] font-bold text-(--lane-ink)">
                {kmPlate(station.distance)} km
              </span>
              em linha reta
            </span>
            <span className="inline-flex items-center gap-1">
              <Icon name="shield" variant="a" size={15} /> {QUALITY_LABEL[station.quality]}
            </span>
          </div>
        </div>
      </div>
      {station.prices.length > 0 ? (
        <Totem station={station} fuel={fuel} />
      ) : (
        <p className="rounded-[6px] border-2 border-dashed border-(--line) p-4 text-(--muted)">Nenhum preço informado para este posto.</p>
      )}
      {previous && (
        <p className="flex items-center gap-2 text-[14px] text-(--muted)">
          <Icon name="refresh" variant="a" size={16} />
          {fuelMeta(fuel).label} antes: <PumpPrice value={previous.price} className="text-[18px] text-(--ink)" /> {age(previous.hoursAgo)}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          aria-disabled="true"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[4px] border-2 border-(--line) text-[15px] font-semibold text-(--muted)"
        >
          <Icon name="star" variant="a" size={18} /> Favoritar (em breve)
        </button>
      </div>
      <p className="text-[12px] text-(--muted)">Posto fictício de demonstração. Confira o preço na bomba.</p>
    </article>
  );
}

function DemoPlate() {
  return (
    <span className="rounded-[3px] bg-(--lane) px-2 py-1 text-[12px] leading-none font-bold text-(--lane-ink)" role="note">
      Dados fictícios
    </span>
  );
}

function SortToggle({ sort, onChange }: { sort: "distance" | "price"; onChange: (s: "distance" | "price") => void }) {
  return (
    <div role="group" aria-label="Ordenar" className="flex rounded-[4px] border-2 border-(--ink) text-[14px] font-semibold">
      {(
        [
          ["distance", "Mais perto"],
          ["price", "Mais barato"],
        ] as const
      ).map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={sort === value}
          onClick={() => onChange(value)}
          className={`h-9 px-3 ${sort === value ? "bg-(--ink) text-(--bg)" : ""}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function ProposalA({ theme, scene }: { theme: Theme; scene: Scene }) {
  const { fuel, setFuel, selectedId, select, back } = useProto(scene);
  const [sort, setSort] = useState<"distance" | "price">("distance");
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const stats = useMemo(() => areaStats(fuel), [fuel]);
  const stations = useMemo(() => (sort === "price" ? byPrice(fuel) : byDistance()), [sort, fuel]);
  const selected = stations.find((s) => s.id === selectedId) ?? null;
  const bestId = stats?.best.id;
  const markerFn = useCallback((s: ProtoStation, sel: boolean) => marker(s, fuel, sel, bestId), [fuel, bestId]);
  const palette = BRANDS.a.themes[theme].map;

  const listHeader = (
    <div className="flex items-center justify-between gap-2 px-4 py-3">
      <div>
        <p className="font-cond text-[22px] leading-none font-bold">{stations.length} postos</p>
        <p className="mt-1 flex items-center gap-1 text-[12px] text-(--muted)">
          <Icon name="straight" variant="a" size={13} /> até {RADIUS_KM} km em linha reta
        </p>
      </div>
      <SortToggle sort={sort} onChange={setSort} />
    </div>
  );

  const locationPlate = (
    <button
      type="button"
      className="flex h-11 min-w-0 items-center gap-2 rounded-[4px] bg-(--surface) pr-1 pl-3 text-left text-(--ink) shadow-[0_1px_4px_rgb(0_0_0/0.25)]"
    >
      <Icon name="pin" variant="a" size={18} />
      <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{CENTER.label}</span>
      <span className="rounded-[3px] bg-(--sign) px-2 py-1 font-cond text-[15px] font-bold text-(--sign-ink)">{RADIUS_KM} km</span>
    </button>
  );

  const locateButton = (
    <button
      type="button"
      aria-label="Usar minha localização"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] bg-(--lane) text-(--lane-ink)"
    >
      <Icon name="locate" variant="a" />
    </button>
  );

  if (isDesktop) {
    return (
      <div
        className={`proto-root grid h-dvh grid-rows-[auto_auto_1fr] bg-(--bg) text-(--ink) ${
          selected ? "grid-cols-[400px_1fr_420px]" : "grid-cols-[400px_1fr]"
        }`}
        style={{ ...themeStyle("a", theme), ["--focus" as string]: "var(--lane)" }}
      >
        <header className="col-span-full flex h-16 items-center gap-4 bg-(--sign) px-5 text-(--sign-ink)">
          <Logo id="a" theme={theme} size={40} />
          <div className="ml-6 w-80">{locationPlate}</div>
          <span className="flex-1" />
          <DemoPlate />
          {locateButton}
        </header>
        <div className="col-span-full bg-(--asphalt) px-3">
          <FuelLanes fuel={fuel} onChange={setFuel} />
        </div>
        <aside aria-label="Resultados" className="min-h-0 overflow-y-auto border-r-2 border-(--line) bg-(--surface)">
          {listHeader}
          <StationRows stations={stations} fuel={fuel} bestId={bestId} onSelect={select} />
        </aside>
        <main className="relative">
          <PrototypeMap
            stations={stations}
            selectedId={selectedId}
            palette={palette}
            padding={{ top: 60, bottom: 60, left: 60, right: 60 }}
            marker={markerFn}
            onSelect={select}
          />
        </main>
        {selected && (
          <aside aria-label="Detalhes do posto" className="min-h-0 overflow-y-auto border-l-2 border-(--line) bg-(--surface)">
            <Details station={selected} fuel={fuel} onBack={back} />
          </aside>
        )}
      </div>
    );
  }

  return (
    <div
      className={`proto-root relative h-dvh overflow-hidden bg-(--bg) text-(--ink)`}
      style={{ ...themeStyle("a", theme), ["--focus" as string]: "var(--lane)" }}
    >
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="flex h-14 items-center gap-2 bg-(--sign) px-3 text-(--sign-ink)">
          <Logo id="a" theme={theme} size={34} />
          <span className="flex-1" />
          <DemoPlate />
          {locateButton}
        </div>
        <div className="bg-(--asphalt)">
          <FuelLanes fuel={fuel} onChange={setFuel} />
        </div>
        <div className="flex px-3 pt-2">{locationPlate}</div>
      </header>
      <main className="absolute inset-0">
        <PrototypeMap
          stations={stations}
          selectedId={selectedId}
          palette={palette}
          padding={{ top: 170, bottom: selected ? 520 : 390, left: 40, right: 40 }}
          marker={markerFn}
          onSelect={select}
          controlsOffset={{ bottom: selected ? 500 : 370 }}
        />
      </main>
      <section
        aria-label={selected ? "Detalhes do posto" : "Resultados"}
        className={`absolute inset-x-0 bottom-0 z-30 flex flex-col border-t-4 border-(--asphalt) bg-(--surface) shadow-[0_-4px_14px_rgb(0_0_0/0.2)] transition-[height] duration-200 ${
          selected ? "h-[64%]" : "h-[46%]"
        }`}
      >
        <div aria-hidden className="mx-auto mt-2 h-1 w-12 shrink-0 rounded-full bg-(--line)" />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {selected ? (
            <Details station={selected} fuel={fuel} onBack={back} />
          ) : (
            <>
              {listHeader}
              <StationRows stations={stations} fuel={fuel} bestId={bestId} onSelect={select} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
