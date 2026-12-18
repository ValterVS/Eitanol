"use client";

import type { StationSort } from "@/lib/api/types";

export const RADIUS_OPTIONS = [2000, 5000, 10000, 20000, 50000] as const;

const selectClass =
  "h-11 w-full appearance-none rounded-[3px] border border-line bg-surface bg-[length:12px] bg-[right_12px_center] bg-no-repeat pr-8 pl-3 text-[15px] font-medium text-ink hover:border-ink";
// Seta do select em SVG inline (sem dependencia de icones).
const chevron = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23181a17' stroke-width='2'/%3E%3C/svg%3E\")",
};

export function SearchFilters(props: {
  radiusMeters: number;
  sort: StationSort;
  onRadiusChange: (radius: number) => void;
  onSortChange: (sort: StationSort) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="block">
        <span className="sr-only">Raio da busca</span>
        <select
          className={selectClass}
          style={chevron}
          value={props.radiusMeters}
          onChange={(e) => props.onRadiusChange(Number(e.target.value))}
        >
          {RADIUS_OPTIONS.map((r) => (
            <option key={r} value={r}>
              Raio de {r / 1000} km
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="sr-only">Ordenar resultados</span>
        <select
          className={selectClass}
          style={chevron}
          value={props.sort}
          onChange={(e) => props.onSortChange(e.target.value as StationSort)}
        >
          <option value="DISTANCE">Mais perto</option>
          <option value="PRICE">Menor preço</option>
        </select>
      </label>
    </div>
  );
}
