// Captura os prototipos de identidade (Etapa 01.2) com mapa e tiles reais.
// Uso: node scripts/prototype-screenshots.mjs [baseUrl] [outDir]
// Requer o app rodando (npm run build && npm start). Nao precisa do backend.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const baseUrl = process.argv[2] ?? "http://localhost:3000";
const outDir = process.argv[3] ?? "../docs/design/prototypes";
mkdirSync(outDir, { recursive: true });

const devices = {
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
  desktop: { width: 1440, height: 900, isMobile: false, hasTouch: false },
};

async function settle(page) {
  await page.locator(".am, .bm, .cm").first().waitFor({ timeout: 20000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1200);
}

const browser = await chromium.launch();
for (const [device, size] of Object.entries(devices)) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
    isMobile: size.isMobile,
    hasTouch: size.hasTouch,
    locale: "pt-BR",
  });
  const page = await context.newPage();
  for (const p of ["a", "b", "c"]) {
    for (const t of ["light", "dark"]) {
      for (const s of ["list", "details"]) {
        await page.goto(`${baseUrl}/prototipos/ver?p=${p}&t=${t}&s=${s}`);
        await settle(page);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        await page.screenshot({ path: `${outDir}/${p}-${device}-${t}-${s}.jpg`, type: "jpeg", quality: 82 });
        console.log(`${p} ${device} ${t} ${s}${overflow ? " (OVERFLOW HORIZONTAL!)" : ""}`);
      }
    }
  }
  await context.close();
}

// Pagina comparativa: lado a lado (celular, claro) e folha de marcas.
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, locale: "pt-BR" });
const page = await context.newPage();
await page.goto(`${baseUrl}/prototipos`);
for (const frame of page.frames().slice(1)) await frame.locator(".am, .bm, .cm").first().waitFor({ timeout: 20000 });
await page.waitForLoadState("networkidle");
await page.waitForTimeout(1500);
await page.screenshot({ path: `${outDir}/comparativo-lado-a-lado.jpg`, type: "jpeg", quality: 82 });
await page.getByRole("button", { name: "Marcas e cores" }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: `${outDir}/marcas-e-cores.jpg`, type: "jpeg", quality: 82, fullPage: true });
console.log("comparativo ok");
await browser.close();
