"use client";

import type { StationSort } from "@/lib/api/types";

export const RADIUS_OPTIONS = [2000, 5000, 10000, 20000, 50000] as const;

const SORTS: [StationSort, string][] = [
  ["DISTANCE", "Mais perto"],
  ["PRICE", "Mais barato"],
];

export function SearchFilters(props: {
  radiusMeters: number;
  sort: StationSort;
  onRadiusChange: (radius: number) => void;
  onSortChange: (sort: StationSort) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label="Ordenar resultados" className="flex rounded-xl bg-surface-2 p-0.5">
        {SORTS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={props.sort === value}
            onClick={() => props.onSortChange(value)}
            className={`h-10 rounded-[10px] px-3 text-[14px] font-semibold ${
              props.sort === value ? "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.14)]" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="ml-auto flex items-center gap-2 text-[14px] text-muted">
        <span>
          Raio<span className="sr-only"> da busca</span>
        </span>
        <select
          value={props.radiusMeters}
          onChange={(e) => props.onRadiusChange(Number(e.target.value))}
          className="h-10 rounded-xl border border-line bg-surface px-2.5 text-[14px] font-semibold text-ink hover:border-muted"
        >
          {RADIUS_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r / 1000} km
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
