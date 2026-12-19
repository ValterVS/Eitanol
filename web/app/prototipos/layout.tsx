import type { Metadata } from "next";
import { Archivo, Barlow, Barlow_Condensed, Urbanist } from "next/font/google";
import "./prototypes.css";

// Ambiente de prototipacao das Etapas 01.2 e 01.3 (identidade visual). Temporario:
// sera removido quando a direcao visual for escolhida e aplicada ao app.
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });
const barlowCondensed = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-barlow-condensed" });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "EiTanol, propostas de identidade visual",
  robots: { index: false, follow: false },
  // Favicon da proposta D so no ambiente de prototipos; o app segue com o atual.
  icons: { icon: "/prototipos/d-favicon.svg" },
};

export default function PrototypesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${barlow.variable} ${barlowCondensed.variable} ${urbanist.variable} ${archivo.variable}`}>{children}</div>
  );
}
