"use client";

import { FUEL_TYPES, type FuelType } from "@/lib/api/types";
import { FUEL_LABELS } from "@/lib/format";

export function FuelPicker({ value, onChange }: { value: FuelType; onChange: (fuel: FuelType) => void }) {
  return (
    <div role="group" aria-label="Combustível" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
      {FUEL_TYPES.map((fuel) => {
        const selected = fuel === value;
        return (
          <button
            key={fuel}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(fuel)}
            className={`h-11 shrink-0 rounded-[3px] border px-3 text-[15px] font-medium whitespace-nowrap ${
              selected ? "border-ink bg-ink text-paper" : "border-line bg-surface text-ink hover:border-ink"
            }`}
          >
            {FUEL_LABELS[fuel]}
          </button>
        );
      })}
    </div>
  );
}
