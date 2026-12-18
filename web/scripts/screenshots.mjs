// Captura screenshots da aplicacao REAL (backend + banco + tiles) nos
// tamanhos de tela da revisao de design. Uso:
//   node scripts/screenshots.mjs [baseUrl] [outDir]
// Requer o app rodando (npm run build && npm start) e o backend com perfil demo.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const baseUrl = process.argv[2] ?? "http://localhost:3000";
const outDir = process.argv[3] ?? "../docs/design/screenshots";
mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: "360x800", width: 360, height: 800, mobile: true },
  { name: "390x844", width: 390, height: 844, mobile: true },
  { name: "430x932", width: 430, height: 932, mobile: true },
  { name: "768x1024", width: 768, height: 1024, mobile: true },
  { name: "1366x768", width: 1366, height: 768, mobile: false },
  { name: "1920x1080", width: 1920, height: 1080, mobile: false },
];

const browser = await chromium.launch();
for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.mobile && vp.width < 700,
    hasTouch: vp.mobile,
    locale: "pt-BR",
  });
  const page = await context.newPage();
  await page.goto(baseUrl);
  await page.locator(".price-pin").first().waitFor({ timeout: 20000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1200);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await page.screenshot({ path: `${outDir}/${vp.name}-list.jpg`, type: "jpeg", quality: 80 });

  // Seleciona o primeiro posto da lista e captura o detalhe.
  await page.getByRole("button", { pressed: false }).filter({ hasText: "Demo Posto" }).first().click();
  await page.getByRole("heading", { level: 2 }).waitFor();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${outDir}/${vp.name}-details.jpg`, type: "jpeg", quality: 80 });
  console.log(`${vp.name}: ok${overflow ? " (OVERFLOW HORIZONTAL!)" : ""}`);
  await context.close();
}
await browser.close();
