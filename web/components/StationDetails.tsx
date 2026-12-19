"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { fetchPriceHistory, fetchStation } from "@/lib/api/client";
import type { FuelType, NearbyStation, Price as PriceDto } from "@/lib/api/types";
import { useAsync } from "@/lib/hooks/useAsync";
import {
  CONFIDENCE_LABELS,
  COORDINATE_QUALITY_LABELS,
  formatAge,
  formatDateTime,
  formatDistance,
  formatPrice,
  FUEL_LABELS,
  FUEL_SHORT_LABELS,
  SOURCE_LABELS,
  UNIT_LABELS,
} from "@/lib/format";
import { DemoBadge } from "./DemoBadge";
import { FUEL_ICON, Icon } from "./Icons";
import { Price } from "./Price";

/**
 * Totem de precos do posto: o combustivel escolhido em destaque (com fonte,
 * confianca e data) e os demais abaixo; tocar em um troca o combustivel.
 * O totem e escuro nos dois temas, como o objeto real.
 */
function Totem({ prices, fuel, onFuelChange }: { prices: PriceDto[]; fuel: FuelType; onFuelChange: (fuel: FuelType) => void }) {
  const current = prices.find((p) => p.fuelType === fuel);
  const others = prices.filter((p) => p.fuelType !== fuel);
  return (
    <section
      aria-label="Preços do posto"
      className="rounded-2xl border border-totem-line bg-totem p-1.5 text-totem-ink"
      style={{ "--focus-ring": "var(--totem-sel)" } as CSSProperties}
    >
      {current ? (
        <div className="px-3 pt-2.5 pb-3">
          <div className="flex items-center justify-between text-[14px]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Icon name={FUEL_ICON[fuel]} size={17} className="text-totem-sel" />
              {FUEL_LABELS[fuel]}
            </span>
            <span className="text-totem-muted">R${UNIT_LABELS[current.unit]}</span>
          </div>
          <Price
            value={current.price}
            className={`mt-1.5 block text-[52px] leading-none font-bold ${current.stale ? "text-totem-muted" : "text-totem-digit"}`}
          />
          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-[13px] text-totem-muted">
            {current.stale && <Icon name="clock" size={14} />}
            {current.stale ? "Desatualizado, " : "Atualizado "}
            {formatAge(current.observedAt)}. {SOURCE_LABELS[current.source]}, confiança {CONFIDENCE_LABELS[current.confidence]}.
          </p>
        </div>
      ) : (
        <p className="px-3 py-4 text-[15px] text-totem-muted">Sem preço de {FUEL_LABELS[fuel]} neste posto.</p>
      )}
      {others.length > 0 && (
        <ul className="rounded-xl bg-white/[0.06]">
          {others.map((p) => (
            <li key={p.observationId} className="border-t border-white/10 first:border-0">
              <button
                type="button"
                onClick={() => onFuelChange(p.fuelType)}
                aria-label={`${FUEL_LABELS[p.fuelType]}: R$ ${formatPrice(p.price)}${p.stale ? ", desatualizado" : ""}, ${formatAge(p.observedAt)}, ${SOURCE_LABELS[p.source]}. Mostrar este combustível`}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/[0.05]"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-2 text-[14px] text-totem-ink">
                    <Icon name={FUEL_ICON[p.fuelType]} size={16} className="text-totem-muted" />
                    {FUEL_SHORT_LABELS[p.fuelType]}
                  </span>
                  <span className="flex items-center gap-1 text-[12px] text-totem-muted">
                    {p.stale && <Icon name="clock" size={12} />}
                    {p.stale ? "Desatualizado, " : ""}
                    {formatAge(p.observedAt)}, {SOURCE_LABELS[p.source]}
                  </span>
                </span>
                <Price value={p.price} className={`text-[22px] font-bold ${p.stale ? "text-totem-muted" : "text-totem-ink"}`} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function StationDetails(props: {
  stationId: string;
  summary: NearbyStation | undefined;
  fuel: FuelType;
  onFuelChange: (fuel: FuelType) => void;
  onBack: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const details = useAsync(props.stationId, (signal) => fetchStation(props.stationId, signal));
  const history = useAsync(`${props.stationId}:${props.fuel}`, (signal) =>
    fetchPriceHistory(props.stationId, props.fuel, 6, signal),
  );

  useEffect(() => {
    // Leva o painel ao topo ("Voltar" visivel) e anuncia o posto.
    const heading = headingRef.current;
    heading?.closest("article")?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
  }, [props.stationId]);

  const station = details.status === "success" ? details.data : null;
  const base = station ?? props.summary;
  const name = base?.name ?? "Posto";
  const location = station?.location ?? props.summary?.location ?? null;
  const isDemo = base?.demo ?? false;

  const observations =
    history.status === "success" ? [...history.data.observations].sort((a, b) => b.observedAt.localeCompare(a.observedAt)) : [];
  const [latest, previous] = observations;

  return (
    <article aria-labelledby="station-details-title" className="pb-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={props.onBack}
          aria-label="Voltar à lista"
          className="-ml-2 inline-flex h-11 items-center gap-1.5 rounded-xl pr-3 pl-2 text-[15px] font-semibold hover:bg-surface-2"
        >
          <Icon name="back" /> Voltar
        </button>
        {isDemo && <DemoBadge text="Posto fictício" detail="posto de demonstração, não existe." />}
      </div>

      <h2 id="station-details-title" ref={headingRef} tabIndex={-1} className="mt-1 text-[24px] leading-tight font-extrabold">
        {name}
      </h2>
      {base && (
        <p className="mt-0.5 text-[14px] text-muted">
          {base.addressLine ? `${base.addressLine}, ` : ""}
          {base.municipality}, {base.state}
        </p>
      )}
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-muted">
        {props.summary && (
          <li className="inline-flex items-center gap-1">
            <Icon name="straight" size={14} /> {formatDistance(props.summary.straightLineDistanceMeters)} em linha reta do centro da busca
          </li>
        )}
        {location && (
          <li className="inline-flex items-center gap-1">
            <Icon name="shield" size={14} /> {COORDINATE_QUALITY_LABELS[location.quality]}
          </li>
        )}
        {station?.cnpj && (
          <li className="tnum">CNPJ {station.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")}</li>
        )}
      </ul>

      {location && !isDemo && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[15px] font-semibold text-primary-ink"
        >
          <Icon name="route" size={18} /> Traçar rota no Google Maps
        </a>
      )}

      <div className="mt-4">
        {details.status === "loading" && <p className="text-[14px] text-muted">Carregando preços…</p>}
        {details.status === "error" && (
          <p role="alert" className="text-[14px] text-danger">
            Não foi possível carregar os preços deste posto.
          </p>
        )}
        {station && station.latestPrices.length === 0 && (
          <p className="rounded-xl bg-surface-2 p-3 text-[14px] text-muted">Nenhum preço conhecido para este posto.</p>
        )}
        {station && station.latestPrices.length > 0 && (
          <Totem prices={station.latestPrices} fuel={props.fuel} onFuelChange={props.onFuelChange} />
        )}
      </div>

      <section aria-labelledby="history-title" className="mt-5">
        <h3 id="history-title" className="text-[16px] font-bold">
          Histórico de {FUEL_LABELS[props.fuel]}
        </h3>
        {history.status === "loading" && <p className="mt-1 text-[14px] text-muted">Carregando histórico…</p>}
        {history.status === "error" && <p className="mt-1 text-[14px] text-danger">Histórico indisponível.</p>}
        {history.status === "success" && observations.length === 0 && (
          <p className="mt-1 text-[14px] text-muted">Sem observações para este combustível.</p>
        )}
        {latest && previous && latest.price !== previous.price && (
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[14px]">
            <span className={`inline-flex items-center gap-1 font-semibold ${latest.price < previous.price ? "text-down" : "text-up"}`}>
              <Icon name={latest.price < previous.price ? "arrowDown" : "arrowUp"} size={15} />
              {latest.price < previous.price ? "Caiu" : "Subiu"} R$ {formatPrice(Math.abs(latest.price - previous.price))}
            </span>
            <span className="text-muted">em relação à observação anterior</span>
          </p>
        )}
        {observations.length > 0 && (
          <ol className="mt-2 divide-y divide-line rounded-xl border border-line text-[14px]">
            {observations.map((obs) => (
              <li key={obs.observationId} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-muted">
                  {formatDateTime(obs.observedAt)}, {SOURCE_LABELS[obs.source]}
                  {obs.stale && (
                    <span className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-stale">
                      <Icon name="clock" size={12} /> desatualizado
                    </span>
                  )}
                </span>
                <Price value={obs.price} className={`font-bold ${obs.stale ? "text-stale" : ""}`} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="mt-4 text-[12.5px] text-muted">Preços mudam com frequência e podem diferir da bomba. Confira no local.</p>
    </article>
  );
}
