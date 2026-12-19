import type { Metadata, Viewport } from "next";
import { Urbanist } from "next/font/google";
import "maplibre-gl/dist/maplibre-gl.css";
import { THEME_COLOR, THEME_INIT_SCRIPT } from "@/lib/theme-config";
import "./globals.css";

// next/font baixa a fonte no build e a serve pelo proprio app:
// o navegador do usuario nao faz requisicoes ao Google Fonts.
const urbanist = Urbanist({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-urbanist",
  display: "swap",
});

const TITLE = "EiTanol: descubra onde realmente compensa abastecer";
const DESCRIPTION = "Postos e preços de combustível perto de você, com fonte e data de cada preço.";

// Icones: app/icon.svg, app/favicon.ico e app/apple-icon.png (gerados por
// scripts/generate-brand-assets.mjs) sao detectados pelo Next.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "EiTanol",
  appleWebApp: { title: "EiTanol" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "EiTanol",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  // Ajustado ao tema escolhido pelo script de tema (lib/theme.ts).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-theme e color-scheme sao definidos pelo script antes da hidratacao.
    <html lang="pt-BR" className={urbanist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
