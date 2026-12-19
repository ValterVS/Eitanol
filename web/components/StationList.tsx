"use client";

import { useEffect, useRef } from "react";
import type { FuelType, NearbyStation } from "@/lib/api/types";
import { formatAge, formatDistance, FUEL_LABELS, SOURCE_LABELS, UNIT_LABELS } from "@/lib/format";
import { Icon } from "./Icons";
import { Price } from "./Price";

export function StationList(props: {
  stations: NearbyStation[];
  fuel: FuelType;
  selectedId: string | null;
  /** Posto com o menor preco recente dos resultados (destaque em ambar). */
  bestId: string | null;
  focusSelected: boolean;
  onSelect: (id: string) => void;
  onHighlight: (id: string | null) => void;
}) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!props.selectedId) return;
    const row = listRef.current?.querySelector<HTMLButtonElement>(`[data-station-id="${props.selectedId}"]`);
    row?.scrollIntoView({ block: "nearest" });
    if (props.focusSelected) row?.focus({ preventScroll: true });
  }, [props.selectedId, props.focusSelected]);

  return (
    <ul ref={listRef} aria-label="Postos encontrados" className="space-y-0.5 px-1.5">
      {props.stations.map((station) => {
        const selected = station.id === props.selectedId;
        const best = station.id === props.bestId;
        const price = station.price;
        return (
          <li key={station.id}>
            <button
              type="button"
              data-station-id={station.id}
              aria-pressed={selected}
              onClick={() => props.onSelect(station.id)}
              onMouseEnter={() => props.onHighlight(station.id)}
              onMouseLeave={() => props.onHighlight(null)}
              onFocus={() => props.onHighlight(station.id)}
              onBlur={() => props.onHighlight(null)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left ${
                selected ? "bg-primary-soft shadow-[inset_0_0_0_2px_var(--primary)]" : best ? "bg-accent-soft" : "hover:bg-surface-2"
              }`}
            >
              <span className="min-w-0 flex-1">
                {best && (
                  <span className="mb-0.5 flex items-center gap-1 text-[12.5px] font-semibold text-accent-text">
                    <Icon name="savings" size={14} /> Menor preço recente
                  </span>
                )}
                <span className="block truncate text-[16px] font-semibold">{station.name}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Icon name="straight" size={13} />
                    {formatDistance(station.straightLineDistanceMeters)} em linha reta
                  </span>
                  {price &&
                    (price.stale ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-stale">
                        <Icon name="clock" size={13} /> Desatualizado, {formatAge(price.observedAt)}, {SOURCE_LABELS[price.source]}
                      </span>
                    ) : (
                      <span>
                        {formatAge(price.observedAt)}, {SOURCE_LABELS[price.source]}
                      </span>
                    ))}
                </span>
              </span>
              <span className="shrink-0 text-right">
                {price ? (
                  <>
                    <Price
                      value={price.price}
                      className={`inline-block text-[21px] leading-none font-bold ${
                        price.stale ? "rounded-lg border-[1.5px] border-dashed border-stale px-1.5 py-1 text-stale" : ""
                      }`}
                    />
                    <span className="mt-1 block text-[11.5px] text-muted">R${UNIT_LABELS[price.unit]}</span>
                  </>
                ) : (
                  <span className="text-[14px] text-muted">
                    Sem preço<span className="sr-only"> de {FUEL_LABELS[props.fuel]}</span>
                  </span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
