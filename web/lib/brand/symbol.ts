/**
 * Simbolo do EiTanol (identidade Smart Fuel Mobility): bomba de combustivel
 * com visor, mangueira e gota ambar, num ladrilho verde. Fonte unica dos
 * tracados: usada pelo componente React e pelo gerador de icones
 * (scripts/generate-brand-assets.mjs), por isso sem JSX.
 *
 * Grade de 64 x 64. "compact" engrossa a mangueira e aumenta a gota para
 * continuar legivel em 16 px (favicon).
 */

export const BRAND_GREEN = "#0A7F4F";
/** Verde do ladrilho sobre fundos escuros (um passo mais claro). */
export const BRAND_GREEN_ON_DARK = "#0E8F5A";
export const BRAND_AMBER = "#FFC233";

export const SYMBOL_PATHS = {
  /** Corpo da bomba com o visor vazado (fill-rule evenodd): funciona sobre qualquer fundo. */
  body: "M17.5 50V19.5a5.5 5.5 0 0 1 5.5-5.5h11a5.5 5.5 0 0 1 5.5 5.5V50zM24 19h9a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V21a2 2 0 0 1 2-2z",
  base: { x: 14.5, y: 47.5, width: 28, height: 5.5, rx: 2.75 },
  hose: "M39.5 26h3a3 3 0 0 1 3 3V41a2.75 2.75 0 0 0 5.5 0V24.5l-4-4.5",
  hoseCompact: "M39.5 26h3.5a3.5 3.5 0 0 1 3.5 3.5V40a3 3 0 0 0 6 0V24l-4.5-5",
  drop: "M28.5 31.5c2.8 3.4 4.6 5.9 4.6 8.2a4.6 4.6 0 0 1-9.2 0c0-2.3 1.8-4.8 4.6-8.2z",
  dropCompact: "M28.5 30c3.4 4 5.6 7 5.6 9.7a5.6 5.6 0 0 1-11.2 0c0-2.7 2.2-5.7 5.6-9.7z",
} as const;

export interface SymbolOptions {
  /** Ladrilho: "rounded" (padrao), "bleed" (quadrado cheio, para icones com mascara) ou "none". */
  tile?: "rounded" | "bleed" | "none";
  compact?: boolean;
  /** Cor do ladrilho. */
  color?: string;
  /** Cor da bomba (sem ladrilho, normalmente a cor do texto). */
  fg?: string;
  /** Escala da bomba dentro do ladrilho (icones com area segura). */
  scale?: number;
}

/** SVG completo em texto (favicon, icones de app, arquivos da marca). */
export function symbolSvg(options: SymbolOptions = {}, size?: number): string {
  const { tile = "rounded", compact = false, color = BRAND_GREEN, scale = 1 } = options;
  const fg = options.fg ?? (tile === "none" ? "#121A17" : "#FFFFFF");
  const p = SYMBOL_PATHS;
  const offset = (64 * (1 - scale)) / 2;
  const tileEl =
    tile === "rounded"
      ? `<rect width="64" height="64" rx="15" fill="${color}"/>`
      : tile === "bleed"
        ? `<rect width="64" height="64" fill="${color}"/>`
        : "";
  const dims = size ? ` width="${size}" height="${size}"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${dims}>${tileEl}` +
    `<g transform="translate(${offset} ${offset}) scale(${scale})">` +
    `<path d="${p.body}" fill="${fg}" fill-rule="evenodd"/>` +
    `<rect x="${p.base.x}" y="${p.base.y}" width="${p.base.width}" height="${p.base.height}" rx="${p.base.rx}" fill="${fg}"/>` +
    `<path d="${compact ? p.hoseCompact : p.hose}" fill="none" stroke="${fg}" stroke-width="${compact ? 4.6 : 3.4}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${compact ? p.dropCompact : p.drop}" fill="${BRAND_AMBER}"/>` +
    `</g></svg>`
  );
}
