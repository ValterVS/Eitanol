import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EiTanol",
  description: "EiTanol — descubra onde realmente compensa abastecer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
