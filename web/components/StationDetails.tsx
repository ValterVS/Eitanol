"use client";

import { useEffect, useRef } from "react";
import { fetchPriceHistory, fetchStation } from "@/lib/api/client";
import type { FuelType, NearbyStation } from "@/lib/api/types";
import { useAsync } from "@/lib/hooks/useAsync";
import {
  CONFIDENCE_LABELS,
  COORDINATE_QUALITY_LABELS,
  formatAge,
  formatDateTime,
  formatDistance,
  formatPrice,
  FUEL_LABELS,
  SOURCE_LABELS,
  UNIT_LABELS,
} from "@/lib/format";
import { ArrowLeftIcon } from "./Icons";

export function StationDetails(props: {
  stationId: string;
  summary: NearbyStation | undefined;
  fuel: FuelType;
  onBack: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const details = useAsync(props.stationId, (signal) => fetchStation(props.stationId, signal));
  const history = useAsync(`${props.stationId}:${props.fuel}`, (signal) =>
    fetchPriceHistory(props.stationId, props.fuel, 6, signal),
  );

  useEffect(() => {
    // Leva o painel ao topo (botao "Voltar" visivel) e anuncia o posto.
    const heading = headingRef.current;
    heading?.closest("article")?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
  }, [props.stationId]);

  const station = details.status === "success" ? details.data : null;
  const name = station?.name ?? props.summary?.name ?? "Posto";
  const location = station?.location ?? props.summary?.location ?? null;
  const isDemo = station?.demo ?? props.summary?.demo ?? false;

  return (
    <article aria-labelledby="station-details-title" className="pb-6">
      <button
        type="button"
        onClick={props.onBack}
        className="mb-3 inline-flex h-11 items-center gap-2 pr-3 text-[15px] font-medium text-ink hover:underline"
      >
        <ArrowLeftIcon /> Voltar à lista
      </button>

      <h2 id="station-details-title" ref={headingRef} tabIndex={-1} className="text-[22px] leading-7 font-bold">
        {name}
      </h2>
      {isDemo && (
        <p className="mt-2 bg-ink px-2 py-1 text-[13px] font-medium text-paper">
          Posto fictício de demonstração — não existe.
        </p>
      )}
      <p className="mt-2 text-[15px] text-ink-2">
        {station?.addressLine ?? props.summary?.addressLine}
        {(station ?? props.summary) && (
          <>
            {station?.addressLine || props.summary?.addressLine ? <br /> : null}
            {(station ?? props.summary)!.municipality} · {(station ?? props.summary)!.state}
          </>
        )}
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[14px]">
        {props.summary && (
          <>
            <dt className="text-ink-3">Distância</dt>
            <dd>{formatDistance(props.summary.straightLineDistanceMeters)} em linha reta do centro da busca</dd>
          </>
        )}
        {location && (
          <>
            <dt className="text-ink-3">Posição</dt>
            <dd>{COORDINATE_QUALITY_LABELS[location.quality]}</dd>
          </>
        )}
        {station?.cnpj && (
          <>
            <dt className="text-ink-3">CNPJ</dt>
            <dd className="tabular-nums">
              {station.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")}
            </dd>
          </>
        )}
      </dl>

      {location && !isDemo && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-11 items-center bg-ink px-4 text-[15px] font-medium text-paper hover:bg-ink-2"
        >
          Traçar rota no Google Maps
        </a>
      )}

      <h3 className="section-label mt-6 mb-2">Preços por combustível</h3>
      {details.status === "loading" && <p className="text-[14px] text-ink-2">Carregando preços…</p>}
      {details.status === "error" && (
        <p role="alert" className="text-[14px] text-danger">
          Não foi possível carregar os preços deste posto.
        </p>
      )}
      {station && station.latestPrices.length === 0 && (
        <p className="text-[14px] text-ink-2">Nenhum preço conhecido para este posto.</p>
      )}
      {station && station.latestPrices.length > 0 && (
        <table className="w-full border-collapse text-left text-[14px]">
          <thead className="sr-only">
            <tr>
              <th>Combustível</th>
              <th>Preço</th>
              <th>Origem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-y border-line">
            {station.latestPrices.map((price) => (
              <tr key={price.observationId} className={price.fuelType === props.fuel ? "bg-surface" : ""}>
                <th scope="row" className="py-2 pr-2 font-medium">
                  {FUEL_LABELS[price.fuelType]}
                </th>
                <td className="py-2 pr-2 text-right whitespace-nowrap">
                  <span className={`text-[18px] font-bold tabular-nums ${price.stale ? "text-stale" : ""}`}>
                    {formatPrice(price.price)}
                  </span>
                  <span className="text-[12px] text-ink-3"> R$ {UNIT_LABELS[price.unit]}</span>
                </td>
                <td className="py-2 text-[13px] text-ink-2">
                  {price.stale && <span className="block font-medium text-stale">Desatualizado</span>}
                  <span className="block">
                    {formatAge(price.observedAt)} · {SOURCE_LABELS[price.source]}
                  </span>
                  <span className="block text-ink-3">confiança {CONFIDENCE_LABELS[price.confidence]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3 className="section-label mt-6 mb-2">Histórico de {FUEL_LABELS[props.fuel]}</h3>
      {history.status === "loading" && <p className="text-[14px] text-ink-2">Carregando histórico…</p>}
      {history.status === "error" && <p className="text-[14px] text-danger">Histórico indisponível.</p>}
      {history.status === "success" && history.data.observations.length === 0 && (
        <p className="text-[14px] text-ink-2">Sem observações para este combustível.</p>
      )}
      {history.status === "success" && history.data.observations.length > 0 && (
        <ol className="divide-y divide-line border-y border-line text-[14px]">
          {history.data.observations.map((obs) => (
            <li key={obs.observationId} className="flex items-baseline justify-between gap-3 py-2">
              <span className="text-ink-2">
                {formatDateTime(obs.observedAt)} · {SOURCE_LABELS[obs.source]}
              </span>
              <span className={`font-bold tabular-nums ${obs.stale ? "text-stale" : ""}`}>{formatPrice(obs.price)}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4 text-[12px] text-ink-3">
        Preços mudam com frequência e podem diferir da bomba. Confira no local.
      </p>
    </article>
  );
}
