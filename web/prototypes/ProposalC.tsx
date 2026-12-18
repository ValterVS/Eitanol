"use client";

// Proposta C - Fuel Intelligence. Painel de instrumentos: panorama da area,
// ranking por preco com desvio da media e posicao na faixa, mostrador da
// relacao etanol/gasolina. O mapa e um instrumento entre outros, nao o fundo.
import { useCallback, useMemo } from "react";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { BRANDS, Logo, themeStyle, type Theme } from "./brands";
import {
  age,
  areaStats,
  byPrice,
  CENTER,
  CONFIDENCE_LABEL,
  ethanolRatio,
  FUELS,
  fuelMeta,
  isStale,
  km,
  money2,
  money3,
  priceOf,
  QUALITY_LABEL,
  RADIUS_KM,
  signedDelta,
  SOURCE_LABEL,
  STATIONS,
  type Fuel,
  type ProtoStation,
} from "./data";
import { Icon, iconSvg } from "./icons";
import { PrototypeMap, type MarkerContent } from "./PrototypeMap";
import { useProto, type Scene } from "./useProto";

type Stats = NonNullable<ReturnType<typeof areaStats>>;

function marker(station: ProtoStation, fuel: Fuel, selected: boolean, stats: Stats | null): MarkerContent {
  const price = priceOf(station, fuel);
  const stale = price ? isStale(price) : false;
  let html: string;
  if (!price) html = `<span class="cm-tag">—</span>`;
  else if (stale || !stats) html = `<span class="cm-tag">${iconSvg("clock", "c", 12)}${money3(price.price)}</span>`;
  else {
    const delta = price.price - stats.avg;
    const dir = delta <= 0 ? "down" : "up";
    html = `<span class="cm-tag">${money3(price.price)}<span class="cm-delta cm-delta--${dir}">${iconSvg(
      dir === "down" ? "arrowDown" : "arrowUp",
      "c",
      11,
    )}${money2(Math.abs(delta))}</span></span>`;
  }
  return {
    html: `${html}<span class="cm-stem"></span><span class="cm-foot"></span>`,
    className: ["cm", !price && "cm--none", stale && "cm--stale", selected && "cm--sel"].filter(Boolean).join(" "),
    label: `${station.name}: ${
      price
        ? `R$ ${money3(price.price)}${stale ? ", desatualizado" : stats ? `, ${money2(Math.abs(price.price - stats.avg))} ${price.price <= stats.avg ? "abaixo" : "acima"} da média` : ""}`
        : "sem preço"
    }`,
    zIndex: selected ? 5 : price ? (stale ? 2 : 3) : 1,
  };
}

/** Mostrador semicircular da relacao etanol/gasolina, com a marca de 70%. */
function EthanolGauge({ ratio, size = 140 }: { ratio: number; size?: number }) {
  const r = 52;
  const cx = 64;
  const cy = 64;
  const min = 0.5;
  const max = 0.9;
  const angle = (v: number) => Math.PI * (1 - (Math.min(max, Math.max(min, v)) - min) / (max - min));
  const point = (v: number, radius = r) => [cx + radius * Math.cos(angle(v)), cy - radius * Math.sin(angle(v))];
  const [tx, ty] = point(0.7);
  const [tx2, ty2] = point(0.7, r - 12);
  const [nx, ny] = point(ratio, r - 8);
  const [sx, sy] = point(min);
  const [ex, ey] = point(max);
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 128 76" role="img" aria-label={`Etanol custa ${Math.round(ratio * 100)}% da gasolina`}>
      <path d={`M${sx} ${sy}A${r} ${r} 0 0 1 ${tx} ${ty}`} fill="none" stroke="var(--teal)" strokeWidth="9" />
      <path d={`M${tx} ${ty}A${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke="var(--track)" strokeWidth="9" />
      <path d={`M${tx} ${ty}L${tx2} ${ty2}`} stroke="var(--ink)" strokeWidth="2" />
      <path d={`M${cx} ${cy}L${nx} ${ny}`} stroke="var(--amber)" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill="var(--amber)" />
    </svg>
  );
}

function RangeBar({ value, stats, width = 72 }: { value: number; stats: Stats; width?: number | string }) {
  const t = stats.max === stats.min ? 0.5 : (value - stats.min) / (stats.max - stats.min);
  const avgT = stats.max === stats.min ? 0.5 : (stats.avg - stats.min) / (stats.max - stats.min);
  return (
    <span aria-hidden className="relative block h-2" style={{ width }}>
      <span className="absolute inset-x-0 top-[3px] h-0.5 bg-(--track)" />
      <span className="absolute top-0 h-2 w-px bg-(--muted)" style={{ left: `${avgT * 100}%` }} />
      <span
        className={`absolute top-0 h-2 w-2 -translate-x-1/2 rounded-full ${value <= stats.avg ? "bg-(--teal)" : "bg-(--coral)"}`}
        style={{ left: `${Math.min(1, Math.max(0, t)) * 100}%` }}
      />
    </span>
  );
}

function Delta({ value, avg, className = "" }: { value: number; avg: number; className?: string }) {
  const d = value - avg;
  const down = d <= 0;
  return (
    <span className={`tnum inline-flex items-center gap-0.5 font-semibold ${down ? "text-(--teal)" : "text-(--coral)"} ${className}`}>
      <Icon name={down ? "arrowDown" : "arrowUp"} variant="c" size={13} />
      {signedDelta(d).replace(/^[+−±]/, "")}
    </span>
  );
}

function Panorama({ fuel, stats }: { fuel: Fuel; stats: Stats | null }) {
  const gas = areaStats("GASOLINE_REGULAR");
  const eth = areaStats("ETHANOL");
  const ratio = ethanolRatio(eth?.avg, gas?.avg);
  return (
    <section aria-label="Panorama da área" className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 px-4 py-3">
      <div>
        <p className="text-[12px] text-(--muted)">Menor {fuelMeta(fuel).short.toLowerCase()}</p>
        <p className="tnum font-wide text-[26px] leading-none font-semibold text-(--teal)">{stats ? money3(stats.min) : "—"}</p>
      </div>
      <div>
        <p className="text-[12px] text-(--muted)">Média da área</p>
        <p className="tnum font-wide text-[26px] leading-none font-semibold">{stats ? money3(stats.avg) : "—"}</p>
      </div>
      {ratio && (
        <div className="flex items-end gap-1.5">
          <EthanolGauge ratio={ratio} size={64} />
          <p className="pb-0.5 text-[12px] leading-tight text-(--muted)">
            Etanol
            <span className="tnum block text-[18px] font-semibold text-(--ink)">{Math.round(ratio * 100)}%</span>
          </p>
        </div>
      )}
    </section>
  );
}

function FuelSegments({ fuel, onChange }: { fuel: Fuel; onChange: (f: Fuel) => void }) {
  return (
    <div role="group" aria-label="Combustível" className="scrollbar-none mx-4 flex overflow-x-auto rounded-[8px] bg-(--surface-2) p-1">
      {FUELS.map((f) => (
        <button
          key={f.id}
          type="button"
          aria-pressed={f.id === fuel}
          onClick={() => onChange(f.id)}
          className={`h-9 shrink-0 rounded-[6px] px-3 text-[14px] font-semibold ${
            f.id === fuel ? "bg-(--amber) text-(--amber-ink)" : "text-(--muted) hover:text-(--ink)"
          }`}
        >
          {f.short}
        </button>
      ))}
    </div>
  );
}

function Ranking({
  stations,
  fuel,
  stats,
  selectedId,
  onSelect,
}: {
  stations: ProtoStation[];
  fuel: Fuel;
  stats: Stats | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  // Posicao no ranking: so precos recentes recebem numero.
  const ranks = new Map<string, number>();
  for (const s of stations) {
    const price = priceOf(s, fuel);
    if (price && !isStale(price)) ranks.set(s.id, ranks.size + 1);
  }
  return (
    <ol aria-label="Postos por preço">
      {stations.map((s) => {
        const price = priceOf(s, fuel);
        const stale = price ? isStale(price) : false;
        const ranked = ranks.has(s.id);
        return (
          <li key={s.id} className="border-b border-(--line)">
            <button
              type="button"
              onClick={() => onSelect(s.id)}
              aria-pressed={s.id === selectedId}
              className={`grid w-full grid-cols-[28px_1fr_auto] items-center gap-2 px-4 py-3 text-left hover:bg-(--surface-2) ${
                s.id === selectedId ? "bg-(--surface-2) shadow-[inset_3px_0_0_var(--amber)]" : ""
              }`}
            >
              <span className="tnum font-wide text-[15px] text-(--muted)">{ranked ? String(ranks.get(s.id)).padStart(2, "0") : ""}</span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{s.name.replace("Demo ", "")}</span>
                <span className="mt-0.5 flex items-center gap-2.5 text-[12px] text-(--muted)">
                  <span className="inline-flex items-center gap-1">
                    <Icon name="straight" variant="c" size={12} /> {km(s.distance)}
                  </span>
                  {price && (
                    <span className={`inline-flex items-center gap-1 ${stale ? "font-semibold text-(--stale)" : ""}`}>
                      <Icon name="clock" variant="c" size={12} /> {stale ? `desatualizado, ${age(price.hoursAgo)}` : age(price.hoursAgo)}
                    </span>
                  )}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                {price ? (
                  <>
                    <span className="flex items-baseline gap-2">
                      {ranked && stats && <Delta value={price.price} avg={stats.avg} className="text-[12px]" />}
                      <span className={`tnum text-[20px] leading-none font-semibold ${stale ? "text-(--stale)" : ""}`}>{money3(price.price)}</span>
                    </span>
                    {ranked && stats && <RangeBar value={price.price} stats={stats} />}
                  </>
                ) : (
                  <span className="text-[13px] text-(--muted)">sem preço</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function Details({ station, fuel, onBack }: { station: ProtoStation; fuel: Fuel; onBack: () => void }) {
  const current = priceOf(station, fuel);
  const stats = areaStats(fuel);
  const previous = station.history.find((h) => h.fuel === fuel);
  const ratio = ethanolRatio(priceOf(station, "ETHANOL")?.price, priceOf(station, "GASOLINE_REGULAR")?.price);
  return (
    <article aria-labelledby="c-station-name" className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-2 text-[14px] font-semibold text-(--muted) hover:text-(--ink)">
          <Icon name="back" variant="c" /> Ranking
        </button>
        <button
          type="button"
          aria-disabled="true"
          aria-label="Acompanhar este posto (em breve)"
          className="grid h-11 w-11 place-items-center rounded-[8px] border border-(--line) text-(--muted)"
        >
          <Icon name="star" variant="c" />
        </button>
      </div>
      <header>
        <h2 id="c-station-name" className="font-wide text-[22px] leading-tight font-semibold">
          {station.name.replace("Demo ", "")}
        </h2>
        <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-(--muted)">
          <span>{station.address}</span>
          <span className="inline-flex items-center gap-1">
            <Icon name="straight" variant="c" size={13} /> {km(station.distance)} em linha reta
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="shield" variant="c" size={13} /> {QUALITY_LABEL[station.quality]}
          </span>
        </p>
      </header>

      {current && stats ? (
        <section aria-label={`Preço de ${fuelMeta(fuel).label}`} className="rounded-[10px] border border-(--line) bg-(--surface-2) p-4">
          <p className="text-[13px] text-(--muted)">{fuelMeta(fuel).label}, R$ por litro</p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <span className={`tnum font-wide text-[44px] leading-none font-semibold ${isStale(current) ? "text-(--stale)" : ""}`}>
              {money3(current.price)}
            </span>
            {!isStale(current) && (
              <span className="text-right text-[13px]">
                <Delta value={current.price} avg={stats.avg} className="text-[16px]" />
                <span className="block text-(--muted)">{current.price <= stats.avg ? "abaixo" : "acima"} da média</span>
              </span>
            )}
          </div>
          <div className="mt-4">
            <RangeBar value={current.price} stats={stats} width="100%" />
            <div className="tnum mt-1.5 flex justify-between text-[12px] text-(--muted)">
              <span>{money3(stats.min)} menor</span>
              <span>{money3(stats.max)} maior</span>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[12px] text-(--muted)">
            <Icon name="clock" variant="c" size={13} />
            {age(current.hoursAgo)}, fonte {SOURCE_LABEL[current.source]}, confiança {CONFIDENCE_LABEL[current.confidence]}
            {previous && (
              <span className="ml-auto inline-flex items-center gap-1">
                antes {money3(previous.price)}
                <Icon name={previous.price > current.price ? "arrowDown" : "arrowUp"} variant="c" size={12} />
              </span>
            )}
          </p>
        </section>
      ) : (
        <p className="rounded-[10px] border border-dashed border-(--line) p-4 text-(--muted)">Sem preço de {fuelMeta(fuel).label} neste posto.</p>
      )}

      {ratio && (
        <section aria-label="Etanol ou gasolina" className="flex items-center gap-4 rounded-[10px] border border-(--line) p-4">
          <EthanolGauge ratio={ratio} size={120} />
          <div>
            <p className="tnum font-wide text-[24px] leading-none font-semibold">{Math.round(ratio * 100)}%</p>
            <p className="mt-1 text-[14px] font-semibold">{ratio < 0.7 ? "Etanol compensa aqui" : "Gasolina compensa aqui"}</p>
            <p className="text-[12px] text-(--muted)">Etanol abaixo de 70% do preço da gasolina tende a compensar.</p>
          </div>
        </section>
      )}

      {station.prices.length > 0 && (
        <table className="w-full text-[14px]">
          <caption className="pb-2 text-left text-[13px] text-(--muted)">Todos os combustíveis</caption>
          <tbody>
            {station.prices.map((p) => {
              const fuelStats = areaStats(p.fuel);
              return (
                <tr key={p.fuel} className="border-t border-(--line)">
                  <th scope="row" className="py-2 text-left font-medium">
                    {fuelMeta(p.fuel).label}
                  </th>
                  <td className={`tnum py-2 text-right font-semibold ${isStale(p) ? "text-(--stale)" : ""}`}>{money3(p.price)}</td>
                  <td className="w-20 py-2 text-right text-[12px]">
                    {isStale(p) || !fuelStats ? (
                      <span className="text-(--stale)">desatualizado</span>
                    ) : (
                      <Delta value={p.price} avg={fuelStats.avg} />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="text-[12px] text-(--muted)">Posto e preços fictícios (demonstração).</p>
    </article>
  );
}

function TopBar({ theme }: { theme: Theme }) {
  return (
    <div className="flex h-14 items-center gap-3 px-4">
      <Logo id="c" theme={theme} size={32} />
      <span className="flex-1" />
      <span className="rounded-[4px] border border-(--amber) px-1.5 py-0.5 text-[11px] font-semibold text-(--amber-text)" role="note">
        Demonstração
      </span>
      <button
        type="button"
        aria-label="Usar minha localização"
        className="grid h-11 w-11 place-items-center rounded-[8px] border border-(--line) hover:border-(--ink)"
      >
        <Icon name="locate" variant="c" />
      </button>
    </div>
  );
}

function AreaButton() {
  return (
    <button type="button" className="flex h-11 w-full items-center gap-2 rounded-[8px] border border-(--line) bg-(--surface) px-3 text-left">
      <Icon name="search" variant="c" size={18} />
      <span className="flex-1 truncate text-[15px] font-medium">{CENTER.label}</span>
      <span className="text-[13px] text-(--muted)">{RADIUS_KM} km</span>
    </button>
  );
}

export function ProposalC({ theme, scene }: { theme: Theme; scene: Scene }) {
  const { fuel, setFuel, selectedId, select, back } = useProto(scene);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const stats = useMemo(() => areaStats(fuel), [fuel]);
  const stations = useMemo(() => byPrice(fuel), [fuel]);
  const selected = STATIONS.find((s) => s.id === selectedId) ?? null;
  const markerFn = useCallback((s: ProtoStation, sel: boolean) => marker(s, fuel, sel, stats), [fuel, stats]);
  const palette = BRANDS.c.themes[theme].map;
  const rootStyle = { ...themeStyle("c", theme), ["--focus" as string]: "var(--amber)" };

  const rankingHeader = (
    <div className="flex items-baseline justify-between px-4 pt-3 pb-2">
      <h2 className="font-wide text-[15px] font-semibold">Ranking de {fuelMeta(fuel).short.toLowerCase()}</h2>
      <span className="text-[12px] text-(--muted)">{stations.length} postos, distância em linha reta</span>
    </div>
  );

  if (isDesktop) {
    return (
      <div className="proto-root grid h-dvh grid-cols-[420px_1fr_minmax(380px,34%)] bg-(--bg) text-(--ink)" style={rootStyle}>
        <aside aria-label="Resultados" className="flex min-h-0 flex-col border-r border-(--line) bg-(--surface)">
          <TopBar theme={theme} />
          <div className="px-4 pb-3">
            <AreaButton />
          </div>
          <FuelSegments fuel={fuel} onChange={setFuel} />
          {rankingHeader}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Ranking stations={stations} fuel={fuel} stats={stats} selectedId={selectedId} onSelect={select} />
          </div>
        </aside>
        <main className="min-h-0 overflow-y-auto">
          <Panorama fuel={fuel} stats={stats} />
          <div className="mx-4 border-t border-(--line)" />
          {selected ? (
            <div className="mx-auto max-w-[560px]">
              <Details station={selected} fuel={fuel} onBack={back} />
            </div>
          ) : (
            <div className="grid place-items-center p-10 text-center text-(--muted)">
              <Icon name="gauge" variant="c" size={40} />
              <p className="mt-2 max-w-xs text-[14px]">Escolha um posto no ranking ou no mapa para ver a leitura completa.</p>
            </div>
          )}
        </main>
        <section aria-label="Mapa" className="relative border-l border-(--line)">
          <PrototypeMap
            stations={stations}
            selectedId={selectedId}
            palette={palette}
            padding={{ top: 50, bottom: 50, left: 50, right: 50 }}
            marker={markerFn}
            onSelect={select}
          />
        </section>
      </div>
    );
  }

  return (
    <div className="proto-root flex h-dvh flex-col overflow-hidden bg-(--bg) text-(--ink)" style={rootStyle}>
      <header className="shrink-0 border-b border-(--line) bg-(--surface)">
        <TopBar theme={theme} />
        {!selected && <Panorama fuel={fuel} stats={stats} />}
        <div className="pb-3">
          <FuelSegments fuel={fuel} onChange={setFuel} />
        </div>
      </header>
      <section aria-label="Mapa" className={`relative shrink-0 border-b border-(--line) ${selected ? "h-[26%]" : "h-[30%]"}`}>
        <PrototypeMap
          stations={stations}
          selectedId={selectedId}
          palette={palette}
          padding={{ top: 40, bottom: 20, left: 30, right: 30 }}
          marker={markerFn}
          onSelect={select}
        />
      </section>
      <div className="min-h-0 flex-1 overflow-y-auto bg-(--surface)">
        {selected ? (
          <Details station={selected} fuel={fuel} onBack={back} />
        ) : (
          <>
            {rankingHeader}
            <Ranking stations={stations} fuel={fuel} stats={stats} selectedId={selectedId} onSelect={select} />
          </>
        )}
      </div>
    </div>
  );
}
