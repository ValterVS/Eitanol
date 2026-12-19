// Identidades das propostas (A, B, C e a consolidada D): simbolo, paletas (clara e escura), cores do
// mapa e justificativas. Fonte unica para os prototipos e a pagina comparativa.
import type { CSSProperties } from "react";

export type ProposalId = "a" | "b" | "c" | "d";
export type Theme = "light" | "dark";

export interface MapPalette {
  land: string;
  water: string;
  park: string;
  building: string;
  roadMinor: string;
  roadMajor: string;
  motorway: string;
  casing: string;
  label: string;
  halo: string;
}

interface ThemeTokens {
  /** Variaveis CSS da interface (aplicadas na raiz do prototipo). */
  vars: Record<string, string>;
  /** Cores para as amostras da paleta (nome, hex). */
  swatches: [string, string][];
  map: MapPalette;
}

export interface Brand {
  id: ProposalId;
  letter: string;
  name: string;
  concept: string;
  typeface: string;
  fontVar: string;
  displayVar: string;
  rationale: string[];
  themes: Record<Theme, ThemeTokens>;
}

// ---------------------------------------------------------------------------
// A - Automotive Utility: placa rodoviaria de servico, asfalto, faixa amarela.
// ---------------------------------------------------------------------------
const A_LIGHT = {
  bg: "#E8EBE7",
  surface: "#FFFFFF",
  ink: "#15191C",
  muted: "#4B555B",
  line: "#C8CEC9",
  sign: "#00663A",
  "sign-ink": "#FFFFFF",
  lane: "#FFC20E",
  "lane-ink": "#15191C",
  asphalt: "#22292D",
  "asphalt-ink": "#F2F4F1",
  stale: "#8F5300",
  totem: "#15191C",
  "totem-digit": "#FFC20E",
};
const A_DARK = {
  bg: "#0F1214",
  surface: "#191E21",
  ink: "#EEF1ED",
  muted: "#A3ADB1",
  line: "#2D3539",
  sign: "#0A7A46",
  "sign-ink": "#FFFFFF",
  lane: "#FFC20E",
  "lane-ink": "#0F1214",
  asphalt: "#070909",
  "asphalt-ink": "#E6E9E5",
  stale: "#F2B550",
  totem: "#050606",
  "totem-digit": "#FFC20E",
};

// ---------------------------------------------------------------------------
// B - Smart Mobility: gota que vira pino de localizacao; verde-cana e tangerina.
// ---------------------------------------------------------------------------
const B_LIGHT = {
  bg: "#F2F5F8",
  surface: "#FFFFFF",
  "surface-2": "#EEF2F6",
  ink: "#0E1A2B",
  muted: "#56657A",
  line: "#DCE3EB",
  primary: "#0C9A63",
  "primary-ink": "#FFFFFF",
  "primary-soft": "#E1F5EC",
  warm: "#F26A0F",
  "warm-ink": "#FFFFFF",
  "warm-soft": "#FFEEDF",
  stale: "#9A5A06",
  shadow: "0 6px 24px rgb(14 26 43 / 0.14)",
};
const B_DARK = {
  bg: "#0A1322",
  surface: "#121D30",
  "surface-2": "#1A273D",
  ink: "#EDF2F9",
  muted: "#93A3B8",
  line: "#24334C",
  primary: "#3CD59A",
  "primary-ink": "#06281A",
  "primary-soft": "#123A2C",
  warm: "#FF9A4D",
  "warm-ink": "#2A1100",
  "warm-soft": "#3A2414",
  stale: "#F2B65A",
  shadow: "0 8px 28px rgb(0 0 0 / 0.45)",
};

// ---------------------------------------------------------------------------
// C - Fuel Intelligence: painel de instrumentos; ambar de mostrador,
// turquesa (abaixo da media) e coral (acima da media).
// ---------------------------------------------------------------------------
const C_DARK = {
  bg: "#14181D",
  surface: "#1C2127",
  "surface-2": "#242A31",
  ink: "#EBEEF1",
  muted: "#8E98A3",
  line: "#2C333B",
  amber: "#FFB547",
  "amber-text": "#FFB547",
  "amber-ink": "#1C1303",
  teal: "#3CC7B8",
  coral: "#FF7F70",
  stale: "#D9A660",
  track: "#323A43",
};
const C_LIGHT = {
  bg: "#E7EAEE",
  surface: "#FFFFFF",
  "surface-2": "#F3F5F7",
  ink: "#13171C",
  muted: "#59636F",
  line: "#D2D8DE",
  amber: "#FFB547",
  "amber-text": "#A15F00",
  "amber-ink": "#1C1303",
  teal: "#08796D",
  coral: "#BC3B2A",
  stale: "#8A5600",
  track: "#DCE1E6",
};

// ---------------------------------------------------------------------------
// D - Smart Fuel Mobility (consolidada): interface da B, marca automotiva da
// A refinada, linguagem analitica da C reservada a Etapa 03. Um verde de
// marca, um ambar de destaque (so o menor preco e os digitos do totem).
// Desatualizado e neutro (cinza + tracejado + relogio) para nao disputar o
// ambar com o destaque.
// ---------------------------------------------------------------------------
const D_LIGHT = {
  bg: "#F3F5F4",
  surface: "#FFFFFF",
  "surface-2": "#EEF1EF",
  ink: "#121A17",
  muted: "#56635E",
  line: "#DDE3E0",
  primary: "#0A7F4F",
  "primary-ink": "#FFFFFF",
  "primary-soft": "#E3F2EA",
  accent: "#FFC233",
  "accent-ink": "#1F1600",
  "accent-soft": "#FFF4D1",
  "accent-text": "#865800",
  stale: "#66706B",
  down: "#0A7F4F",
  up: "#C2372B",
  totem: "#131B1E",
  "totem-line": "#131B1E",
  "totem-ink": "#F1F4F2",
  "totem-muted": "#9AA6A1",
  "totem-digit": "#FFC233",
  "totem-sel": "#34C784",
  "marker-line": "rgb(18 26 23 / 0.10)",
  shadow: "0 1px 2px rgb(18 26 23 / 0.06), 0 6px 20px rgb(18 26 23 / 0.10)",
};
const D_DARK = {
  bg: "#0D1316",
  surface: "#151D21",
  "surface-2": "#1D272C",
  ink: "#ECF1EF",
  muted: "#97A5A0",
  line: "#27333A",
  primary: "#34C784",
  "primary-ink": "#04210F",
  "primary-soft": "#11372A",
  accent: "#FFC233",
  "accent-ink": "#1F1600",
  "accent-soft": "#33290E",
  "accent-text": "#FFCB52",
  stale: "#A3AEA9",
  down: "#34C784",
  up: "#FF8A7A",
  totem: "#090D0F",
  "totem-line": "#2A363D",
  "totem-ink": "#ECF1EF",
  "totem-muted": "#8E9B96",
  "totem-digit": "#FFC233",
  "totem-sel": "#34C784",
  "marker-line": "#34434B",
  shadow: "0 1px 2px rgb(0 0 0 / 0.4), 0 8px 24px rgb(0 0 0 / 0.45)",
};

const swatchesOf = (vars: Record<string, string>, keys: [string, string][]) =>
  keys.map(([label, key]) => [label, vars[key]] as [string, string]);

export const BRANDS: Record<ProposalId, Brand> = {
  a: {
    id: "a",
    letter: "A",
    name: "Automotive Utility",
    concept: "Sinalização de serviço da estrada: placa verde, bomba em pictograma, faixa amarela e o totem de preços do posto.",
    typeface: "Barlow e Barlow Condensed",
    fontVar: "var(--font-barlow)",
    displayVar: "var(--font-barlow-condensed)",
    rationale: [
      "O símbolo é uma placa de serviço (borda branca interna, como as placas reais) com uma bomba e uma gota amarela: lê-se \u201cposto\u201d em 16 px.",
      "Barlow vem da tipografia de sinalização viária; a versão condensada dá aos preços o peso dos dígitos de totem sem ocupar largura.",
      "Marcadores são placas presas a um poste; a distância vira uma placa amarela, como as de saída. O detalhe do posto é um totem de preços.",
      "Tema escuro = estrada à noite: asfalto quase preto, vias principais em amarelo de faixa, placas mantêm o verde retrorrefletivo.",
    ],
    themes: {
      light: {
        vars: A_LIGHT,
        swatches: swatchesOf(A_LIGHT, [["Placa", "sign"], ["Faixa", "lane"], ["Asfalto", "asphalt"], ["Concreto", "bg"], ["Texto", "ink"], ["Desatualizado", "stale"]]),
        map: {
          land: "#E3E6E1",
          water: "#A7C4D3",
          park: "#CCDCC5",
          building: "#D6D9D3",
          roadMinor: "#FFFFFF",
          roadMajor: "#FFFFFF",
          motorway: "#FFD54A",
          casing: "#BFC5BF",
          label: "#3A4247",
          halo: "#F3F5F1",
        },
      },
      dark: {
        vars: A_DARK,
        swatches: swatchesOf(A_DARK, [["Placa", "sign"], ["Faixa", "lane"], ["Asfalto", "bg"], ["Superfície", "surface"], ["Texto", "ink"], ["Desatualizado", "stale"]]),
        map: {
          land: "#14181A",
          water: "#0C2833",
          park: "#15241A",
          building: "#1C2225",
          roadMinor: "#2B3337",
          roadMajor: "#3F494E",
          motorway: "#B8931F",
          casing: "#14181A",
          label: "#98A3A8",
          halo: "#0F1214",
        },
      },
    },
  },
  b: {
    id: "b",
    letter: "B",
    name: "Smart Mobility",
    concept: "O mapa é a tela. Uma gota de combustível que vira pino de localização; controles flutuantes e um painel que acompanha o polegar.",
    typeface: "Urbanist",
    fontVar: "var(--font-urbanist)",
    displayVar: "var(--font-urbanist)",
    rationale: [
      "Símbolo: pino de localização com uma gota dentro, \u201ccombustível encontrado\u201d. Funciona sozinho como ícone de app e avatar.",
      "Urbanist, geométrica e arredondada, combina com controles em pílula e dá leitura rápida aos números em movimento.",
      "Verde-cana (etanol) identifica a marca; tangerina aparece só no menor preço recente, para que o olho vá direto à economia.",
      "Navegação inferior já reserva Favoritos e Meu carro (Etapa 04) sem fingir que existem: aparecem como \u201cem breve\u201d.",
    ],
    themes: {
      light: {
        vars: B_LIGHT,
        swatches: swatchesOf(B_LIGHT, [["Cana", "primary"], ["Tangerina", "warm"], ["Noite", "ink"], ["Névoa", "bg"], ["Linha", "line"], ["Desatualizado", "stale"]]),
        map: {
          land: "#EDF1F4",
          water: "#B5DAEE",
          park: "#D2ECDA",
          building: "#E1E6EC",
          roadMinor: "#FFFFFF",
          roadMajor: "#FFFFFF",
          motorway: "#FFD9AE",
          casing: "#D7DEE6",
          label: "#4B5B6F",
          halo: "#FFFFFF",
        },
      },
      dark: {
        vars: B_DARK,
        swatches: swatchesOf(B_DARK, [["Cana", "primary"], ["Tangerina", "warm"], ["Noite", "bg"], ["Superfície", "surface"], ["Texto", "ink"], ["Desatualizado", "stale"]]),
        map: {
          land: "#0E1A2B",
          water: "#0A2440",
          park: "#0F2A22",
          building: "#152239",
          roadMinor: "#1C2B44",
          roadMajor: "#2A3B5A",
          motorway: "#3B5276",
          casing: "#0E1A2B",
          label: "#7F92AD",
          halo: "#0A1322",
        },
      },
    },
  },
  c: {
    id: "c",
    letter: "C",
    name: "Fuel Intelligence",
    concept: "Painel de instrumentos do carro aplicado a preços: cada posto é lido contra a média da área, e o etanol tem seu próprio mostrador.",
    typeface: "Archivo (larguras normal e expandida)",
    fontVar: "var(--font-archivo)",
    displayVar: "var(--font-archivo)",
    rationale: [
      "O símbolo é um marcador de combustível: arco âmbar, faixa final turquesa (economia) e o eixo do ponteiro em forma de gota.",
      "Archivo em largura expandida para marca e números de destaque lembra a gravação de painéis automotivos; a largura normal cuida do texto.",
      "Os postos são apresentados como leitura de dados: diferença para a média, posição na faixa de preços da área e a relação etanol/gasolina (regra dos 70%).",
      "O tema escuro é o principal, como um painel à noite; o claro usa o mesmo sistema em porcelana fria, com âmbar mais escuro para manter o contraste.",
    ],
    themes: {
      light: {
        vars: C_LIGHT,
        swatches: swatchesOf(C_LIGHT, [["Âmbar", "amber"], ["Abaixo da média", "teal"], ["Acima da média", "coral"], ["Porcelana", "bg"], ["Texto", "ink"], ["Desatualizado", "stale"]]),
        map: {
          land: "#E4E8EB",
          water: "#C0D1DC",
          park: "#D6E1D6",
          building: "#D8DDE2",
          roadMinor: "#FFFFFF",
          roadMajor: "#F8F9FA",
          motorway: "#F0D6A6",
          casing: "#CDD3D9",
          label: "#56606B",
          halo: "#FFFFFF",
        },
      },
      dark: {
        vars: C_DARK,
        swatches: swatchesOf(C_DARK, [["Âmbar", "amber"], ["Abaixo da média", "teal"], ["Acima da média", "coral"], ["Grafite", "bg"], ["Texto", "ink"], ["Desatualizado", "stale"]]),
        map: {
          land: "#191E24",
          water: "#0F1F2A",
          park: "#1A241E",
          building: "#20262D",
          roadMinor: "#282F37",
          roadMajor: "#37404A",
          motorway: "#5E4C2A",
          casing: "#191E24",
          label: "#7D8894",
          halo: "#14181D",
        },
      },
    },
  },
  d: {
    id: "d",
    letter: "D",
    name: "Smart Fuel Mobility",
    concept: "Consolidada: a fluidez e o mapa em tela cheia da B, com a marca de abastecimento da A (bomba e totem de preços) e a leitura analítica da C reservada à Etapa 03.",
    typeface: "Urbanist",
    fontVar: "var(--font-urbanist)",
    displayVar: "var(--font-urbanist)",
    rationale: [
      "O símbolo vem da A: bomba com visor e gota âmbar. Saíram a borda dupla de placa e os cantos vivos; o ladrilho verde tem cantos suaves, como um ícone de app atual.",
      "Urbanist (da B) em tudo. Preços com três casas, o último dígito menor como no totem do posto, em algarismos de largura fixa para alinhar.",
      "Uma cor de marca (verde) e uma de destaque (âmbar), usada só no menor preço recente e nos dígitos do totem. Verde e vermelho só quando o preço caiu ou subiu.",
      "Desatualizado é cinza, tracejado e com relógio, para não confundir com o destaque. O tema escuro é grafite, com totem e marcadores contornados para não sumirem no mapa.",
    ],
    themes: {
      light: {
        vars: D_LIGHT,
        swatches: swatchesOf(D_LIGHT, [["Verde", "primary"], ["Âmbar", "accent"], ["Texto", "ink"], ["Fundo", "bg"], ["Totem", "totem"], ["Desatualizado", "stale"]]),
        map: {
          land: "#EEF1EF",
          water: "#B9D3DF",
          park: "#D5E6D8",
          building: "#E2E6E3",
          roadMinor: "#FFFFFF",
          roadMajor: "#FFFFFF",
          motorway: "#F7E2A6",
          casing: "#D6DCD8",
          label: "#56635E",
          halo: "#FFFFFF",
        },
      },
      dark: {
        vars: D_DARK,
        swatches: swatchesOf(D_DARK, [["Verde", "primary"], ["Âmbar", "accent"], ["Texto", "ink"], ["Grafite", "bg"], ["Superfície", "surface"], ["Desatualizado", "stale"]]),
        map: {
          land: "#12191C",
          water: "#0B2230",
          park: "#13231B",
          building: "#1A2327",
          roadMinor: "#222D32",
          roadMajor: "#2F3D44",
          motorway: "#56471F",
          casing: "#12191C",
          label: "#8A9893",
          halo: "#0D1316",
        },
      },
    },
  },
};

export function themeStyle(id: ProposalId, theme: Theme): CSSProperties {
  const style: Record<string, string> = {};
  for (const [key, value] of Object.entries(BRANDS[id].themes[theme].vars)) style[`--${key}`] = value;
  style.fontFamily = BRANDS[id].fontVar;
  return style as CSSProperties;
}

// ---------------------------------------------------------------------------
// Simbolos (SVG). "variant" ajusta as cores ao fundo em que o simbolo aparece.
// ---------------------------------------------------------------------------

export function SymbolA({ size = 40, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect width="64" height="64" rx="12" fill="#00663A" />
      <rect x="4.5" y="4.5" width="55" height="55" rx="8.5" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M16.5 50V18.5a4 4 0 0 1 4-4h13a4 4 0 0 1 4 4V50z" fill="#FFFFFF" />
      <rect x="20.5" y="19" width="13" height="8.5" rx="1.5" fill="#00663A" />
      <rect x="13.5" y="48.5" width="27" height="4.5" rx="1" fill="#FFFFFF" />
      <path d="M37.5 25.5h4.5a3 3 0 0 1 3 3V41a3 3 0 0 0 6 0V24.5l-4-4" fill="none" stroke="#FFFFFF" strokeWidth="3.6" />
      <path d="M27 31.5c2.7 3.3 4.5 5.8 4.5 8a4.5 4.5 0 0 1-9 0c0-2.2 1.8-4.7 4.5-8z" fill="#FFC20E" />
    </svg>
  );
}

export function SymbolB({ size = 40, title, color = "#0C9A63" }: { size?: number; title?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M32 61S11 43.4 11 26.5a21 21 0 0 1 42 0C53 43.4 32 61 32 61z" fill={color} />
      <path d="M32 12.5c6 7.1 10.2 12.9 10.2 17.9a10.2 10.2 0 0 1-20.4 0c0-5 4.2-10.8 10.2-17.9z" fill="#FFFFFF" />
      <path d="M27.4 31.2a4.8 4.8 0 0 0 4.6 4.6" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function SymbolC({ size = 40, title, light = false }: { size?: number; title?: string; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect width="64" height="64" rx="14" fill={light ? "#13171C" : "#242A31"} />
      <path d="M14.7 46A20 20 0 0 1 49.3 26" fill="none" stroke="#FFB547" strokeWidth="5" />
      <path d="M49.3 26A20 20 0 0 1 49.3 46" fill="none" stroke="#3CC7B8" strokeWidth="5" />
      <path d="M22 46.5l-2.4 2M42 46.5l2.4 2" stroke="#8E98A3" strokeWidth="2" />
      <path d="M32 36.5L44 25" stroke="#EBEEF1" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 31.8c2.6 3 4.3 5.3 4.3 7.3a4.3 4.3 0 0 1-8.6 0c0-2 1.7-4.3 4.3-7.3z" fill="#FFB547" />
    </svg>
  );
}

// D: bomba da A redesenhada. "tile" = ladrilho verde (icone de app, favicon,
// avatar); sem tile = so a bomba, na cor do texto (uso monocromatico).
// "compact" engrossa a mangueira e aumenta a gota para 16 px.
export const D_GREEN = "#0A7F4F";
export const D_AMBER = "#FFC233";

export function SymbolD({
  size = 40,
  title,
  tile = true,
  compact = false,
  color = D_GREEN,
}: {
  size?: number;
  title?: string;
  tile?: boolean;
  compact?: boolean;
  color?: string;
}) {
  const fg = tile ? "#FFFFFF" : "currentColor";
  const hole = tile ? color : "var(--d-hole, #FFFFFF)";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {tile && <rect width="64" height="64" rx="15" fill={color} />}
      <path d="M17.5 50V19.5a5.5 5.5 0 0 1 5.5-5.5h11a5.5 5.5 0 0 1 5.5 5.5V50z" fill={fg} />
      <rect x="14.5" y="47.5" width="28" height="5.5" rx="2.75" fill={fg} />
      <rect x="22" y="19" width="13" height="8.5" rx="2" fill={hole} />
      <path
        d={compact ? "M39.5 26h3.5a3.5 3.5 0 0 1 3.5 3.5V40a3 3 0 0 0 6 0V24l-4.5-5" : "M39.5 26h3a3 3 0 0 1 3 3V41a2.75 2.75 0 0 0 5.5 0V24.5l-4-4.5"}
        fill="none"
        stroke={fg}
        strokeWidth={compact ? 4.6 : 3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={compact ? "M28.5 30c3.4 4 5.6 7 5.6 9.7a5.6 5.6 0 0 1-11.2 0c0-2.7 2.2-5.7 5.6-9.7z" : "M28.5 31.5c2.8 3.4 4.6 5.9 4.6 8.2a4.6 4.6 0 0 1-9.2 0c0-2.3 1.8-4.8 4.6-8.2z"}
        fill={D_AMBER}
      />
    </svg>
  );
}

/** Logotipo completo (simbolo + nome) no estilo de cada proposta. */
export function Logo({ id, theme, size = 36 }: { id: ProposalId; theme: Theme; size?: number }) {
  if (id === "a") {
    return (
      <span className="inline-flex items-center gap-2.5">
        <SymbolA size={size} />
        <span
          style={{ fontFamily: "var(--font-barlow-condensed)", fontSize: size * 0.82, fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1 }}
        >
          EiTanol
        </span>
      </span>
    );
  }
  if (id === "d") {
    return (
      <span className="inline-flex items-center gap-2">
        <SymbolD size={size} color={theme === "dark" ? "#0E8F5A" : D_GREEN} />
        <span style={{ fontFamily: "var(--font-urbanist)", fontSize: size * 0.68, fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1 }}>
          EiTanol
        </span>
      </span>
    );
  }
  if (id === "b") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <SymbolB size={size} color={theme === "dark" ? "#3CD59A" : "#0C9A63"} />
        <span style={{ fontFamily: "var(--font-urbanist)", fontSize: size * 0.7, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>
          EiTanol
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2.5">
      <SymbolC size={size} light={theme === "light"} />
      <span
        style={{
          fontFamily: "var(--font-archivo)",
          fontStretch: "125%",
          fontVariationSettings: '"wdth" 125',
          fontSize: size * 0.58,
          fontWeight: 700,
          letterSpacing: "0.01em",
          lineHeight: 1,
        }}
      >
        EiTanol
      </span>
    </span>
  );
}
