"use client";

// Proposta D - Smart Fuel Mobility (consolidada). Estrutura da B (mapa em
// tela cheia, busca e combustiveis flutuantes, painel inferior, navegacao),
// marca e totem de precos da A refinados, e a leitura analitica da C so
// como demonstracao identificada (a logica real e da Etapa 03).
import { useCallback, useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { BRANDS, D_GREEN, Logo, SymbolD, themeStyle, type Theme } from "./brands";
import {
  age,
  areaStats,
  CENTER,
  CONFIDENCE_LABEL,
  DETAILS_STATION_ID,
  ethanolRatio,
  FUELS,
  fuelMeta,
  isStale,
  km,
  money3,
  priceOf,
  pumpParts,
  QUALITY_LABEL,
  SOURCE_LABEL,
  STATIONS,
  type Fuel,
  type ProtoStation,
} from "./data";
import { FUEL_ICON, Icon, iconSvg, type IconName } from "./icons";
import { PrototypeMap, type MarkerContent } from "./PrototypeMap";
import { useThemePreference } from "./useThemePreference";

export type SceneD = "list" | "details" | "empty";
type Sort = "distance" | "price";
type View = "map" | "list";
const RADII = [1, 2, 5] as const;
type Radius = (typeof RADII)[number];

const shortName = (s: ProtoStation) => s.name.replace("Demo ", "");

/** Altura da janela: enquadra o mapa acima do painel inferior. */
function useViewportHeight() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("resize", onChange);
      return () => window.removeEventListener("resize", onChange);
    },
    () => window.innerHeight,
    () => 844,
  );
}

/** Fracao da tela a partir da qual comeca o painel inferior (celular). */
const SHEET_TOP = { list: 0.48, details: 0.4 };

/** Preco com tres casas, o ultimo digito menor (como no totem). Nunca arredonda. */
function Price({ value, className = "" }: { value: number; className?: string }) {
  const { main, last } = pumpParts(value);
  return (
    <span className={`tnum ${className}`}>
      <span aria-hidden="true">
        {main}
        <span className="d-last">{last}</span>
      </span>
      <span className="sr-only">{money3(value)}</span>
    </span>
  );
}

function marker(station: ProtoStation, fuel: Fuel, selected: boolean, visible: boolean, bestId?: string): MarkerContent | null {
  if (!visible) return null;
  const price = priceOf(station, fuel);
  const stale = price ? isStale(price) : false;
  const best = !!price && !stale && station.id === bestId;
  const icon: IconName = !price ? "pump" : stale ? "clock" : best ? "savings" : "pump";
  let value = "";
  if (price) {
    const { main, last } = pumpParts(price.price);
    value = `<span class="dm-val">${main}<span class="d-last">${last}</span></span>`;
  }
  return {
    html: `<span class="dm-pill"><span class="dm-ico">${iconSvg(icon, "d", selected ? 18 : 15)}</span>${value}</span><span class="dm-tail"></span>`,
    className: ["dm", !price && "dm--none", stale && "dm--stale", best && "dm--best", selected && "dm--sel"].filter(Boolean).join(" "),
    label: `${station.name}: ${price ? `R$ ${money3(price.price)}${stale ? ", desatualizado" : ""}${best ? ", menor preço recente" : ""}` : "sem preço"}`,
    zIndex: selected ? 5 : best ? 4 : price ? (stale ? 2 : 3) : 1,
  };
}

// ---------------------------------------------------------------------------
// Cabecalho: busca, tema, combustiveis
// ---------------------------------------------------------------------------

function SearchBar({ theme, floating, onLocate }: { theme: Theme; floating: boolean; onLocate: () => void }) {
  return (
    <div
      className={`flex h-[52px] items-center gap-2.5 rounded-2xl pr-1.5 pl-2.5 ${
        floating ? "border border-(--marker-line) bg-(--surface) shadow-(--shadow)" : "bg-(--surface-2)"
      }`}
    >
      {floating && <SymbolD size={32} title="EiTanol" color={theme === "dark" ? "#0E8F5A" : D_GREEN} />}
      {!floating && <Icon name="search" variant="d" size={20} className="ml-1 text-(--muted)" />}
      <button type="button" className="flex min-w-0 flex-1 flex-col items-start text-left" aria-label={`Trocar a área de busca, atual: ${CENTER.label}`}>
        <span className="text-[12px] leading-4 text-(--muted)">Postos perto de</span>
        <span className="flex w-full items-center gap-1 truncate text-[16px] leading-5 font-bold">
          {CENTER.label}
          <Icon name="chevron" variant="d" size={15} className="rotate-90 text-(--muted)" />
        </span>
      </button>
      <button
        type="button"
        onClick={onLocate}
        aria-label="Usar minha localização"
        className="grid h-10 w-10 place-items-center rounded-xl bg-(--primary-soft) text-(--primary)"
      >
        <Icon name="locate" variant="d" />
      </button>
    </div>
  );
}

function ThemeToggle({ theme, onToggle, floating }: { theme: Theme; onToggle: () => void; floating: boolean }) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}
      title={dark ? "Tema claro" : "Tema escuro"}
      className={`grid shrink-0 place-items-center rounded-2xl text-(--ink) ${
        floating ? "h-[52px] w-[52px] border border-(--marker-line) bg-(--surface) shadow-(--shadow)" : "h-10 w-10 hover:bg-(--surface-2)"
      }`}
    >
      <Icon name={dark ? "sun" : "moon"} variant="d" size={20} />
    </button>
  );
}

function FuelChips({ fuel, onChange, floating }: { fuel: Fuel; onChange: (f: Fuel) => void; floating: boolean }) {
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
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[15px] font-semibold ${
              active
                ? "bg-(--primary) text-(--primary-ink)"
                : floating
                  ? "border border-(--marker-line) bg-(--surface) text-(--ink) shadow-(--shadow)"
                  : "bg-(--surface-2) text-(--ink)"
            } ${active && floating ? "shadow-(--shadow)" : ""}`}
          >
            <Icon name={FUEL_ICON[f.id]} variant="d" size={17} />
            {f.short}
          </button>
        );
      })}
    </div>
  );
}

function Notice({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div role="status" className="mx-3 flex items-start gap-2 rounded-xl border border-(--line) bg-(--surface) p-3 text-[14px] shadow-(--shadow)">
      <Icon name="info" variant="d" size={18} className="mt-px shrink-0 text-(--primary)" />
      <p className="flex-1">{text}</p>
      <button type="button" onClick={onClose} className="-my-1 rounded-lg px-2 py-1 text-[14px] font-semibold text-(--primary)">
        Fechar
      </button>
    </div>
  );
}

function DemoBadge({ text = "Dados fictícios" }: { text?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-(--surface-2) px-2 py-1 text-[12.5px] font-semibold text-(--muted)">
      <Icon name="info" variant="d" size={14} />
      {text}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Lista
// ---------------------------------------------------------------------------

function Controls({ sort, onSort, radius, onRadius }: { sort: Sort; onSort: (s: Sort) => void; radius: Radius; onRadius: (r: Radius) => void }) {
  return (
    <div className="flex items-center gap-2 px-4 pb-3">
      <div role="group" aria-label="Ordenar" className="flex rounded-xl bg-(--surface-2) p-0.5">
        {(
          [
            ["distance", "Mais perto"],
            ["price", "Mais barato"],
          ] as [Sort, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={sort === value}
            onClick={() => onSort(value)}
            className={`h-9 rounded-[10px] px-3 text-[14px] font-semibold ${
              sort === value ? "bg-(--surface) text-(--ink) shadow-[0_1px_2px_rgb(0_0_0/0.12)]" : "text-(--muted)"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="ml-auto flex items-center gap-2 text-[14px] text-(--muted)">
        Raio
        <select
          value={radius}
          onChange={(e) => onRadius(Number(e.target.value) as Radius)}
          className="h-9 rounded-xl border border-(--line) bg-(--surface) px-2.5 text-[14px] font-semibold text-(--ink)"
        >
          {RADII.map((r) => (
            <option key={r} value={r}>
              {r} km
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function BestCard({ station, fuel, onSelect }: { station: ProtoStation; fuel: Fuel; onSelect: (id: string) => void }) {
  const price = priceOf(station, fuel)!;
  return (
    <button
      type="button"
      onClick={() => onSelect(station.id)}
      className="mx-3 mb-1 flex w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl bg-(--accent-soft) p-3 text-left"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-(--accent) text-(--accent-ink)">
        <Icon name="savings" variant="d" size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-(--accent-text)">Menor preço recente</span>
        <span className="block truncate text-[16px] font-bold">{shortName(station)}</span>
        <span className="flex items-center gap-3 text-[13px] text-(--muted)">
          <span className="inline-flex items-center gap-1">
            <Icon name="straight" variant="d" size={13} /> {km(station.distance)}
          </span>
          <span>{age(price.hoursAgo)}</span>
        </span>
      </span>
      <span className="text-right">
        <span className="block text-[12px] text-(--muted)">R$/{fuelMeta(fuel).unit}</span>
        <Price value={price.price} className="text-[26px] leading-none font-extrabold" />
      </span>
    </button>
  );
}

function StationRows({ stations, fuel, skipId, onSelect }: { stations: ProtoStation[]; fuel: Fuel; skipId?: string; onSelect: (id: string) => void }) {
  return (
    <ul aria-label="Postos encontrados" className="px-1.5">
      {stations
        .filter((s) => s.id !== skipId)
        .map((s) => {
          const price = priceOf(s, fuel);
          const stale = price ? isStale(price) : false;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-(--surface-2)"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-semibold">{shortName(s)}</span>
                  <span className="flex flex-wrap items-center gap-x-3 text-[13px] text-(--muted)">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="straight" variant="d" size={13} /> {km(s.distance)}
                    </span>
                    {price &&
                      (stale ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-(--stale)">
                          <Icon name="clock" variant="d" size={13} /> Desatualizado, {age(price.hoursAgo)}
                        </span>
                      ) : (
                        <span>{age(price.hoursAgo)}</span>
                      ))}
                  </span>
                </span>
                {price ? (
                  <Price
                    value={price.price}
                    className={`text-[21px] leading-none font-bold ${
                      stale ? "rounded-lg border-[1.5px] border-dashed border-(--stale) px-1.5 py-1 text-(--stale)" : ""
                    }`}
                  />
                ) : (
                  <span className="text-[14px] text-(--muted)">Sem preço</span>
                )}
              </button>
            </li>
          );
        })}
    </ul>
  );
}

function EmptyArea({ onReset }: { onReset: () => void }) {
  return (
    <div className="mx-4 my-6 flex flex-col items-center text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-(--surface-2) text-(--muted)">
        <Icon name="pin" variant="d" size={24} />
      </span>
      <p className="mt-3 max-w-[280px] text-[15px] text-(--muted)">Arraste o mapa até outra região ou volte para a área anterior.</p>
      <button type="button" onClick={onReset} className="mt-3 h-10 rounded-xl bg-(--primary-soft) px-4 text-[15px] font-semibold text-(--primary)">
        Voltar para {CENTER.label}
      </button>
    </div>
  );
}

function EmptyState({ fuel, radius, onWiden }: { fuel: Fuel; radius: Radius; onWiden: () => void }) {
  return (
    <div className="mx-4 my-6 flex flex-col items-center text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-(--surface-2) text-(--muted)">
        <Icon name="pump" variant="d" size={24} />
      </span>
      <p className="mt-3 text-[16px] font-bold">
        Nenhum posto com {fuelMeta(fuel).label} em {radius} km
      </p>
      <p className="mt-1 text-[14px] text-(--muted)">Tente outro combustível ou um raio maior.</p>
      {radius < 5 && (
        <button type="button" onClick={onWiden} className="mt-3 h-10 rounded-xl bg-(--primary-soft) px-4 text-[15px] font-semibold text-(--primary)">
          Ampliar para 5 km
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detalhes
// ---------------------------------------------------------------------------

function Totem({ station, fuel, onFuel }: { station: ProtoStation; fuel: Fuel; onFuel: (f: Fuel) => void }) {
  const current = priceOf(station, fuel);
  const meta = fuelMeta(fuel);
  const others = FUELS.map((f) => priceOf(station, f.id)).filter((p) => p && p.fuel !== fuel) as NonNullable<ReturnType<typeof priceOf>>[];
  const stale = current ? isStale(current) : false;
  return (
    <section
      aria-label="Preços do posto"
      className="mt-4 rounded-2xl border border-(--totem-line) bg-(--totem) p-1.5 text-(--totem-ink)"
      style={{ "--focus": "var(--totem-sel)" } as CSSProperties}
    >
      {current ? (
        <div className="px-3 pt-2.5 pb-3">
          <div className="flex items-center justify-between text-[14px]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Icon name={FUEL_ICON[fuel]} variant="d" size={17} className="text-(--totem-sel)" />
              {meta.label}
            </span>
            <span className="text-(--totem-muted)">R$ por {meta.unit === "L" ? "litro" : "m³"}</span>
          </div>
          <Price
            value={current.price}
            className={`mt-1.5 block text-[54px] leading-none font-bold ${stale ? "text-(--totem-muted)" : "text-(--totem-digit)"}`}
          />
          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-[13px] text-(--totem-muted)">
            {stale && <Icon name="clock" variant="d" size={14} />}
            {stale ? "Desatualizado, " : "Atualizado "}
            {age(current.hoursAgo)}. {SOURCE_LABEL[current.source]}, confiança {CONFIDENCE_LABEL[current.confidence]}.
          </p>
        </div>
      ) : (
        <p className="px-3 py-4 text-[15px] text-(--totem-muted)">Sem preço de {meta.label} neste posto.</p>
      )}
      {others.length > 0 && (
        <ul className="rounded-xl bg-white/[0.06]">
          {others.map((p) => {
            const old = isStale(p);
            return (
              <li key={p.fuel} className="border-t border-white/10 first:border-0">
                <button
                  type="button"
                  onClick={() => onFuel(p.fuel)}
                  aria-label={`Ver ${fuelMeta(p.fuel).label}: R$ ${money3(p.price)}${old ? ", desatualizado" : ""}`}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left"
                >
                  <span className="inline-flex items-center gap-2 text-[14px] text-(--totem-muted)">
                    <Icon name={FUEL_ICON[p.fuel]} variant="d" size={16} />
                    {fuelMeta(p.fuel).short}
                    {old && <Icon name="clock" variant="d" size={14} />}
                  </span>
                  <Price value={p.price} className={`text-[22px] font-bold ${old ? "text-(--totem-muted)" : "text-(--totem-ink)"}`} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function AreaReading({ station, fuel }: { station: ProtoStation; fuel: Fuel }) {
  const current = priceOf(station, fuel);
  const stats = areaStats(fuel);
  if (!current || isStale(current) || !stats || stats.count < 2) return null;
  const diff = current.price - stats.avg;
  const below = diff < 0;
  const span = stats.max - stats.min || 1;
  const pos = ((current.price - stats.min) / span) * 100;
  const gas = priceOf(station, "GASOLINE_REGULAR");
  const eth = priceOf(station, "ETHANOL");
  const ratio = gas && eth && !isStale(gas) && !isStale(eth) ? ethanolRatio(eth.price, gas.price) : null;
  return (
    <section aria-labelledby="d-reading" className="mt-4 rounded-2xl border border-(--line) p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 id="d-reading" className="inline-flex items-center gap-2 text-[16px] font-bold">
          <Icon name="gauge" variant="d" size={18} className="text-(--primary)" />
          Leitura da área
        </h3>
        <span className="rounded-md bg-(--surface-2) px-2 py-0.5 text-[12px] font-semibold text-(--muted)">Demonstração</span>
      </div>
      <p className="mt-2 text-[15px]">
        <span className={`inline-flex items-center gap-1 font-bold ${below ? "text-(--down)" : "text-(--up)"}`}>
          <Icon name={below ? "arrowDown" : "arrowUp"} variant="d" size={15} />
          R$ {money3(Math.abs(diff))} {below ? "abaixo" : "acima"}
        </span>{" "}
        da média recente da área
      </p>
      <div className="mt-3" aria-hidden="true">
        <div className="relative h-2 rounded-full bg-(--surface-2)">
          <span
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-(--surface) bg-(--primary) shadow-[0_0_0_1px_var(--line)]"
            style={{ left: `${pos}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[12.5px] text-(--muted)">
          <span>Menor {money3(stats.min)}</span>
          <span>Média {money3(stats.avg)}</span>
          <span>Maior {money3(stats.max)}</span>
        </div>
      </div>
      {ratio && (
        <div className="mt-4 border-t border-(--line) pt-3">
          <p className="text-[15px]">
            Etanol custa <strong className="tnum">{(ratio * 100).toFixed(1).replace(".", ",")}%</strong> da gasolina aqui
          </p>
          <div className="relative mt-2 h-2 rounded-full bg-(--surface-2)" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 rounded-full bg-(--primary)" style={{ width: `${Math.min(ratio, 1) * 100}%` }} />
            <span className="absolute -top-1 -bottom-1 w-0.5 bg-(--ink)" style={{ left: "70%" }} />
          </div>
          <p className="mt-1.5 text-[13px] text-(--muted)">
            {ratio < 0.7 ? "Abaixo de 70%: o etanol tende a compensar." : "Acima de 70%: a gasolina tende a compensar."}
          </p>
        </div>
      )}
      <p className="mt-3 text-[12.5px] text-(--muted)">Cálculo simples sobre os preços fictícios. A análise com o consumo do seu carro chega na Etapa 03.</p>
    </section>
  );
}

function Details({ station, fuel, onFuel, onBack }: { station: ProtoStation; fuel: Fuel; onFuel: (f: Fuel) => void; onBack: () => void }) {
  const current = priceOf(station, fuel);
  const previous = station.history.find((h) => h.fuel === fuel);
  return (
    <article aria-labelledby="d-station-name" className="px-4 pb-6">
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar à lista"
          className="-ml-2 inline-flex h-10 items-center gap-1.5 rounded-xl pr-3 pl-2 text-[15px] font-semibold hover:bg-(--surface-2)"
        >
          <Icon name="back" variant="d" size={20} /> Voltar
        </button>
        <DemoBadge text="Posto fictício" />
      </div>
      <h2 id="d-station-name" className="mt-2 text-[24px] leading-tight font-extrabold">
        {shortName(station)}
      </h2>
      <p className="text-[14px] text-(--muted)">{station.address}</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-(--muted)">
        <span className="inline-flex items-center gap-1">
          <Icon name="straight" variant="d" size={14} /> {km(station.distance)} em linha reta
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="shield" variant="d" size={14} /> {QUALITY_LABEL[station.quality]}
        </span>
      </p>
      <Totem station={station} fuel={fuel} onFuel={onFuel} />
      {current && previous && (
        <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-[14px]">
          <span className={`inline-flex items-center gap-1 font-semibold ${previous.price > current.price ? "text-(--down)" : "text-(--up)"}`}>
            <Icon name={previous.price > current.price ? "arrowDown" : "arrowUp"} variant="d" size={15} />
            {previous.price > current.price ? "Caiu" : "Subiu"} R$ {money3(Math.abs(previous.price - current.price))}
          </span>
          <span className="text-(--muted)">
            desde {money3(previous.price)}, {age(previous.hoursAgo)}
          </span>
        </p>
      )}
      <AreaReading station={station} fuel={fuel} />
    </article>
  );
}

// ---------------------------------------------------------------------------
// Navegacao
// ---------------------------------------------------------------------------

function TabBar({ view, onView }: { view: View; onView: (v: View) => void }) {
  const tabs: { id: View | "car"; label: string; icon: IconName }[] = [
    { id: "map", label: "Mapa", icon: "map" },
    { id: "list", label: "Lista", icon: "list" },
    { id: "car", label: "Meu carro", icon: "car" },
  ];
  return (
    <nav aria-label="Seções" className="grid h-[60px] grid-cols-3 border-t border-(--line) bg-(--surface)">
      {tabs.map((t) => {
        const soon = t.id === "car";
        const active = t.id === view;
        return (
          <button
            key={t.id}
            type="button"
            aria-current={active ? "page" : undefined}
            aria-disabled={soon || undefined}
            onClick={soon ? undefined : () => onView(t.id as View)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[12px] font-semibold ${
              active ? "text-(--primary)" : "text-(--muted)"
            } ${soon ? "cursor-default" : ""}`}
          >
            <Icon name={t.icon} variant="d" size={22} />
            <span>
              {t.label}
              {soon && <span className="font-medium"> (em breve)</span>}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

// ---------------------------------------------------------------------------
// Tela
// ---------------------------------------------------------------------------

export function ProposalD({ theme: forcedTheme, scene }: { theme: Theme | null; scene: SceneD }) {
  const { theme, toggle } = useThemePreference(forcedTheme);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const vh = useViewportHeight();
  const [fuel, setFuel] = useState<Fuel>("GASOLINE_REGULAR");
  const [radius, setRadius] = useState<Radius>(5);
  // Cena "empty": busca numa area sem postos (ex.: depois de "Buscar nesta area").
  const [emptyArea, setEmptyArea] = useState(scene === "empty");
  const [sort, setSort] = useState<Sort>("distance");
  const [view, setView] = useState<View>("map");
  const [selectedId, setSelectedId] = useState<string | null>(scene === "details" ? DETAILS_STATION_ID : null);
  const [moved, setMoved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const visible = useMemo(() => {
    if (emptyArea) return [];
    const inRadius = STATIONS.filter((s) => s.distance <= radius * 1000);
    if (sort === "distance") return inRadius.sort((a, b) => a.distance - b.distance);
    const rank = (s: ProtoStation) => {
      const p = priceOf(s, fuel);
      return p ? (isStale(p) ? 1 : 0) : 2;
    };
    return inRadius.sort(
      (a, b) => rank(a) - rank(b) || (priceOf(a, fuel)?.price ?? 0) - (priceOf(b, fuel)?.price ?? 0) || a.distance - b.distance,
    );
  }, [radius, sort, fuel, emptyArea]);
  const best = useMemo(() => {
    const fresh = visible.filter((s) => {
      const p = priceOf(s, fuel);
      return p && !isStale(p);
    });
    return fresh.sort((a, b) => priceOf(a, fuel)!.price - priceOf(b, fuel)!.price)[0];
  }, [visible, fuel]);
  const visibleIds = useMemo(() => new Set(visible.map((s) => s.id)), [visible]);
  const selected = STATIONS.find((s) => s.id === selectedId) ?? null;

  const select = useCallback((id: string) => setSelectedId(id), []);
  const back = useCallback(() => setSelectedId(null), []);
  const markerFn = useCallback(
    (s: ProtoStation, sel: boolean) => marker(s, fuel, sel, visibleIds.has(s.id), best?.id),
    [fuel, visibleIds, best],
  );
  const onUserMove = useCallback(() => setMoved(true), []);
  const locate = () => setNotice(`No protótipo a localização não é pedida. A área de demonstração é ${CENTER.label}.`);
  const searchArea = () => {
    setMoved(false);
    setNotice("No protótipo a busca mostra sempre os mesmos postos fictícios.");
  };

  const palette = BRANDS.d.themes[theme].map;
  const rootStyle = {
    ...themeStyle("d", theme),
    colorScheme: theme,
    "--focus": "var(--primary)",
    "--d-hole": "var(--surface)",
  } as CSSProperties;

  const listBody = (
    <>
      <div className="flex items-start justify-between gap-3 px-4 pt-1 pb-3">
        <div>
          <h2 className="text-[19px] leading-tight font-extrabold">{visible.length === 0 ? "Nenhum posto" : `${visible.length} postos`}</h2>
          <p className="text-[13px] text-(--muted)">
            {emptyArea ? "na área visível do mapa" : `em até ${radius} km, distância em linha reta`}
          </p>
        </div>
        <DemoBadge />
      </div>
      <Controls sort={sort} onSort={setSort} radius={radius} onRadius={setRadius} />
      {emptyArea ? (
        <EmptyArea onReset={() => setEmptyArea(false)} />
      ) : visible.length === 0 ? (
        <EmptyState fuel={fuel} radius={radius} onWiden={() => setRadius(5)} />
      ) : (
        <>
          {best && <BestCard station={best} fuel={fuel} onSelect={select} />}
          <StationRows stations={visible} fuel={fuel} skipId={best?.id} onSelect={select} />
        </>
      )}
    </>
  );

  const areaButton = (className: string) =>
    moved && (
      <button
        type="button"
        onClick={searchArea}
        className={`absolute z-20 inline-flex h-10 items-center gap-1.5 rounded-xl border border-(--marker-line) bg-(--surface) px-4 text-[15px] font-semibold shadow-(--shadow) ${className}`}
      >
        <Icon name="search" variant="d" size={17} className="text-(--primary)" /> Buscar nesta área
      </button>
    );

  if (isDesktop) {
    return (
      <div className="proto-root relative h-dvh overflow-hidden bg-(--bg) text-(--ink)" style={rootStyle} data-theme={theme}>
        <PrototypeMap
          stations={STATIONS}
          selectedId={selectedId}
          palette={palette}
          padding={{ top: 80, bottom: 60, left: 470, right: selected ? 470 : 80 }}
          marker={markerFn}
          onSelect={select}
          onUserMove={onUserMove}
          controlsOffset={{ right: selected ? 432 : 0 }}
        />
        <aside
          aria-label="Resultados"
          className="absolute top-4 bottom-4 left-4 z-20 flex w-[416px] flex-col overflow-hidden rounded-[20px] border border-(--marker-line) bg-(--surface) shadow-(--shadow)"
        >
          <div className="flex items-center justify-between px-4 pt-3.5">
            <Logo id="d" theme={theme} size={30} />
            <ThemeToggle theme={theme} onToggle={toggle} floating={false} />
          </div>
          <div className="px-3 pt-3">
            <SearchBar theme={theme} floating={false} onLocate={locate} />
          </div>
          <div className="pt-2">
            <FuelChips fuel={fuel} onChange={setFuel} floating={false} />
          </div>
          {notice && (
            <div className="pt-2">
              <Notice text={notice} onClose={() => setNotice(null)} />
            </div>
          )}
          <div className="mt-2 min-h-0 flex-1 overflow-y-auto border-t border-(--line) pt-3">{listBody}</div>
        </aside>
        {areaButton("top-4 left-[calc(50%+216px)] -translate-x-1/2")}
        {selected && (
          <aside
            aria-label="Detalhes do posto"
            className="absolute top-4 right-4 bottom-4 z-20 w-[408px] overflow-y-auto rounded-[20px] border border-(--marker-line) bg-(--surface) pt-3 shadow-(--shadow)"
          >
            <Details station={selected} fuel={fuel} onFuel={setFuel} onBack={back} />
          </aside>
        )}
      </div>
    );
  }

  const listView = view === "list" && !selected;
  const sheetTop = selected ? SHEET_TOP.details : SHEET_TOP.list;
  const sheetHeight = Math.round(vh * (1 - sheetTop));
  return (
    <div className="proto-root relative h-dvh overflow-hidden bg-(--bg) text-(--ink)" style={rootStyle} data-theme={theme}>
      <PrototypeMap
        stations={STATIONS}
        selectedId={selectedId}
        palette={palette}
        padding={{ top: selected ? 84 : 140, bottom: sheetHeight + 24, left: 40, right: 40 }}
        marker={markerFn}
        onSelect={select}
        onUserMove={onUserMove}
        controlsOffset={{ bottom: sheetHeight + 4 }}
      />
      <header className="absolute inset-x-0 top-0 z-30 space-y-2 pt-3">
        <div className="flex gap-2 px-3">
          <div className="min-w-0 flex-1">
            <SearchBar theme={theme} floating onLocate={locate} />
          </div>
          <ThemeToggle theme={theme} onToggle={toggle} floating />
        </div>
        {/* Nos detalhes o combustivel muda pelo totem: o mapa ganha espaco. */}
        {!selected && <FuelChips fuel={fuel} onChange={setFuel} floating />}
        {notice && <Notice text={notice} onClose={() => setNotice(null)} />}
      </header>
      {!selected && !listView && areaButton("top-[136px] left-1/2 -translate-x-1/2")}
      <section
        aria-label={selected ? "Detalhes do posto" : "Resultados"}
        className={`absolute inset-x-0 bottom-[60px] z-20 flex flex-col rounded-t-[20px] border-t border-(--marker-line) bg-(--surface) shadow-(--shadow) transition-[top] duration-200 ${
          listView ? "top-[124px]" : selected ? "top-[40%]" : "top-[48%]"
        }`}
      >
        <div aria-hidden className="mx-auto mt-2 mb-1.5 h-1 w-9 shrink-0 rounded-full bg-(--line)" />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {selected ? <Details station={selected} fuel={fuel} onFuel={setFuel} onBack={back} /> : listBody}
        </div>
      </section>
      <div className="absolute inset-x-0 bottom-0 z-30">
        <TabBar
          view={view}
          onView={(v) => {
            setView(v);
            setSelectedId(null);
          }}
        />
      </div>
    </div>
  );
}
