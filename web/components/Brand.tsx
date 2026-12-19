// Marca EiTanol: simbolo (bomba em ladrilho verde) e logotipo horizontal.
// Tracados em lib/brand/symbol.ts (fonte unica, tambem usada nos icones).
import { BRAND_AMBER, BRAND_GREEN, SYMBOL_PATHS as P } from "@/lib/brand/symbol";

export function BrandSymbol({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      {/* No tema escuro o ladrilho usa um verde um passo mais claro (globals.css). */}
      <rect width="64" height="64" rx="15" fill={`var(--brand-tile, ${BRAND_GREEN})`} />
      <path d={P.body} fill="#FFFFFF" fillRule="evenodd" />
      <rect {...P.base} fill="#FFFFFF" />
      <path d={P.hose} fill="none" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={P.drop} fill={BRAND_AMBER} />
    </svg>
  );
}

/** Simbolo + nome. O texto "EiTanol" e real (lido por leitores de tela). */
export function Logo({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <BrandSymbol size={size} />
      <span className="font-extrabold tracking-[-0.025em]" style={{ fontSize: size * 0.68, lineHeight: 1 }}>
        EiTanol
      </span>
    </span>
  );
}
