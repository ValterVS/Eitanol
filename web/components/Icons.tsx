// Iconografia original do EiTanol (identidade Smart Fuel Mobility): traco de
// 2 px, terminais arredondados, grade de 24 px. Icones sao decorativos
// (aria-hidden): o texto ou o rotulo do controle carrega o significado.
import type { CSSProperties } from "react";
import type { FuelType } from "@/lib/api/types";

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  pump: `M4 21V5.5A2.5 2.5 0 0 1 6.5 3h5A2.5 2.5 0 0 1 14 5.5V21M2.5 21h13M6.5 7.5h5v3.5h-5zM14 9.5h2.2a1.8 1.8 0 0 1 1.8 1.8v5.2a1.5 1.5 0 0 0 3 0V8.5L18.5 6`,
  nozzle: `M3 8.5h8.5l3.5-3h4.5l1.5 1.5-3 3v2.5h-6.5v2.5a3 3 0 0 1-3 3H7M10 11.5V8.5M7 17v3`,
  drop: `M12 3.2c3.4 4.1 6 7.6 6 10.8a6 6 0 0 1-12 0c0-3.2 2.6-6.7 6-10.8z`,
  truck: `M2.5 6.5h11v10h-11zM13.5 10h4l3 3.5v3h-7M6.5 18.5a1.5 1.5 0 1 0 0-.1M17 18.5a1.5 1.5 0 1 0 0-.1`,
  cylinder: `M7 6.5a5 2 0 0 0 10 0a5 2 0 0 0-10 0v11a5 2 0 0 0 10 0v-11M10 2.5h4v2`,
  straight: `M7 17L17 7${circle(5.5, 18.5, 2)}${circle(18.5, 5.5, 2)}`,
  savings: `${circle(12, 12, 8.5)}M12 7.5v8M8.8 12.8l3.2 3.2 3.2-3.2`,
  clock: `${circle(12, 12, 8.5)}M12 7.5V12l3 2`,
  locate: `${circle(12, 12, 6)}M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5`,
  search: `${circle(10.5, 10.5, 6.5)}M15.5 15.5l5 5`,
  back: `M19 12H5.5M11 6l-6 6 6 6`,
  chevronDown: `M6 9l6 6 6-6`,
  shield: `M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6zM8.8 12l2.2 2.2 4.4-4.4`,
  route: `${circle(6, 18, 2)}${circle(18, 6, 2)}M6 16V11a3 3 0 0 1 3-3h4.5M18 8v5a3 3 0 0 1-3 3h-4.5`,
  sun: `${circle(12, 12, 4)}M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8`,
  moon: `M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z`,
  list: `M8.5 6.5h12M8.5 12h12M8.5 17.5h12M3.5 6.5h1M3.5 12h1M3.5 17.5h1`,
  map: `M3 6.5l6-3 6 3 6-3v14l-6 3-6-3-6 3zM9 3.5v14M15 6.5v14`,
  info: `${circle(12, 12, 8.5)}M12 11v5.5M12 7.5v.5`,
  pin: `M12 21.5s-7-6.3-7-11.5a7 7 0 0 1 14 0c0 5.2-7 11.5-7 11.5z${circle(12, 10, 2.6)}`,
  arrowDown: `M12 5v14M6.5 13.5L12 19l5.5-5.5`,
  arrowUp: `M12 19V5M6.5 10.5L12 5l5.5 5.5`,
  alert: `M12 3.5l9 16H3zM12 10v4.5M12 17.2v.3`,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Mesmo icone em texto, para os marcadores HTML do mapa. */
export function iconSvg(name: IconName, size = 15) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${PATHS[name]}"/></svg>`;
}

export const FUEL_ICON: Record<FuelType, IconName> = {
  GASOLINE_REGULAR: "pump",
  GASOLINE_ADDITIVATED: "nozzle",
  ETHANOL: "drop",
  DIESEL_S10: "truck",
  DIESEL: "truck",
  CNG: "cylinder",
};
