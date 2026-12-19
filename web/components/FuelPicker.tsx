"use client";

import { FUEL_TYPES, type FuelType } from "@/lib/api/types";
import { FUEL_LABELS, FUEL_SHORT_LABELS } from "@/lib/format";
import { FUEL_ICON, Icon } from "./Icons";

/**
 * Seis combustiveis suportados. No celular os chips flutuam sobre o mapa e
 * rolam na horizontal (borda esmaecida indica que ha mais); no desktop
 * quebram linha dentro do painel, todos visiveis.
 */
export function FuelPicker({ value, onChange }: { value: FuelType; onChange: (fuel: FuelType) => void }) {
  return (
    <div
      role="group"
      aria-label="Combustível"
      className="scrollbar-none fade-end -mx-3 flex gap-2 overflow-x-auto px-3 py-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none]"
    >
      {FUEL_TYPES.map((fuel) => {
        const selected = fuel === value;
        const short = FUEL_SHORT_LABELS[fuel];
        return (
          <button
            key={fuel}
            type="button"
            aria-pressed={selected}
            aria-label={short === FUEL_LABELS[fuel] ? undefined : FUEL_LABELS[fuel]}
            onClick={() => onChange(fuel)}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[15px] font-semibold whitespace-nowrap ${
              selected
                ? "bg-primary text-primary-ink shadow-float lg:shadow-none"
                : "border border-edge bg-surface text-ink shadow-float hover:bg-surface-2 lg:border-transparent lg:bg-surface-2 lg:shadow-none lg:hover:border-edge"
            }`}
          >
            <Icon name={FUEL_ICON[fuel]} size={17} />
            {short}
          </button>
        );
      })}
    </div>
  );
}
