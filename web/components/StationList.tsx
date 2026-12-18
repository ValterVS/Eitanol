"use client";

import { useEffect, useRef } from "react";
import type { FuelType, NearbyStation } from "@/lib/api/types";
import { ClockIcon } from "./Icons";
import { formatAge, formatDistance, formatPrice, FUEL_LABELS, SOURCE_LABELS, UNIT_LABELS } from "@/lib/format";

export function StationList(props: {
  stations: NearbyStation[];
  fuel: FuelType;
  selectedId: string | null;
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
    <ul ref={listRef} aria-label="Postos encontrados" className="divide-y divide-line border-y border-line">
      {props.stations.map((station) => {
        const selected = station.id === props.selectedId;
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
              className={`grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-l-4 py-3 pr-4 pl-3 text-left ${
                selected
                  ? "border-signal bg-surface shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
                  : "border-transparent hover:bg-surface"
              }`}
            >
              <span className="min-w-0">
                <span className="block truncate text-[16px] font-medium">{station.name}</span>
                <span className="block truncate text-[14px] text-ink-2">
                  {station.addressLine ?? `${station.municipality} · ${station.state}`}
                </span>
              </span>
              <span className="text-right">
                {price ? (
                  <>
                    <span
                      className={`flex items-center justify-end gap-1 text-[20px] leading-6 font-bold tabular-nums ${
                        price.stale ? "text-stale" : ""
                      }`}
                    >
                      {price.stale && <ClockIcon width={16} height={16} strokeLinecap="round" />}
                      {formatPrice(price.price)}
                    </span>
                    <span className="block text-[12px] text-ink-3">R$ {UNIT_LABELS[price.unit]}</span>
                  </>
                ) : (
                  <>
                    <span className="block text-[20px] leading-6 font-bold text-ink-3" aria-hidden="true">
                      —
                    </span>
                    <span className="block max-w-24 text-[12px] leading-4 text-ink-3">
                      Sem preço de {FUEL_LABELS[props.fuel]}
                    </span>
                  </>
                )}
              </span>
              <span className="col-span-2 flex flex-wrap gap-x-3 text-[13px] text-ink-2">
                <span>{formatDistance(station.straightLineDistanceMeters)} em linha reta</span>
                {price && (
                  <span className={price.stale ? "font-medium text-stale" : ""}>
                    {price.stale ? "Desatualizado · " : ""}
                    {formatAge(price.observedAt)} · {SOURCE_LABELS[price.source]}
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
