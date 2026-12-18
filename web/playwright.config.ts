import { defineConfig, devices } from "@playwright/test";

/**
 * Testes de ponta a ponta dos fluxos essenciais da interface.
 *
 * A API e os tiles do mapa sao interceptados no navegador com dados de
 * TESTE (e2e/fixtures.ts). O servidor do Next aponta EITANOL_API_URL para
 * um endereco inacessivel, de modo que nenhuma requisicao chegue a um
 * backend real por engano. A integracao real backend + PostGIS e coberta
 * pelos testes do backend (Testcontainers).
 */
const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: "pt-BR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: { EITANOL_API_URL: "http://127.0.0.1:9" },
  },
});
