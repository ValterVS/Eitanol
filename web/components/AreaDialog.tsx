"use client";

import { useEffect, useRef, useState } from "react";
import { CAPITAL_AREAS, type SearchArea } from "@/lib/geo/areas";

/**
 * Selecao manual da area de busca (alternativa a localizacao do navegador
 * e ao arraste do mapa). Usa <dialog> nativo: foco preso, Esc fecha.
 */
export function AreaDialog(props: { open: boolean; onClose: () => void; onChoose: (area: SearchArea) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [areaId, setAreaId] = useState(CAPITAL_AREAS[0].id);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (props.open && !dialog.open) dialog.showModal();
    if (!props.open && dialog.open) dialog.close();
  }, [props.open]);

  return (
    <dialog
      ref={ref}
      onClose={props.onClose}
      aria-labelledby="area-dialog-title"
      className="m-auto w-[min(92vw,420px)] border border-ink bg-paper p-0 text-ink backdrop:bg-ink/40"
    >
      <form
        method="dialog"
        className="p-5"
        onSubmit={() => {
          const area = CAPITAL_AREAS.find((a) => a.id === areaId);
          if (area) props.onChoose(area);
        }}
      >
        <h2 id="area-dialog-title" className="text-[20px] font-bold">
          Escolher área da busca
        </h2>
        <p className="mt-1 text-[14px] text-ink-2">
          A busca parte do centro aproximado da cidade. Você também pode arrastar o mapa e tocar em
          “Buscar nesta área”.
        </p>
        <label className="mt-4 block">
          <span className="section-label">Cidade</span>
          <select
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            className="mt-1 h-12 w-full rounded-[3px] border border-ink bg-surface px-3 text-[16px]"
          >
            {CAPITAL_AREAS.map((area) => (
              <option key={area.id} value={area.id}>
                {area.label}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={props.onClose}
            className="h-11 border border-line px-4 text-[15px] font-medium hover:border-ink"
          >
            Cancelar
          </button>
          <button type="submit" className="h-11 bg-ink px-4 text-[15px] font-medium text-paper hover:bg-ink-2">
            Buscar nesta cidade
          </button>
        </div>
      </form>
    </dialog>
  );
}
