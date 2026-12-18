import type { NextConfig } from "next";

// URL do backend Spring Boot. As rotas /api/v1/* do Next.js sao repassadas
// para ele, entao o navegador so conversa com a propria origem do app.
// Lida no build e no start (rewrites ficam no manifesto de rotas).
const apiUrl = process.env.EITANOL_API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }];
  },
};

export default nextConfig;
