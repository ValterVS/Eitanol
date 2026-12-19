// Captura a proposta D (Smart Fuel Mobility, Etapa 01.3) com mapa e tiles reais,
// nos principais tamanhos de tela, e a folha de marca da pagina comparativa.
// Uso: node scripts/prototype-d-screenshots.mjs [baseUrl] [outDir]
// Requer o app rodando (npm run build && npm start). Nao precisa do backend.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const baseUrl = process.argv[2] ?? "http://localhost:3000";
const outDir = process.argv[3] ?? "../docs/design/prototypes/d";
mkdirSync(outDir, { recursive: true });

// Principal: 390x844 (celular) e 1440x900 (computador), com as cenas e temas.
// Extras: celular pequeno (360x740), celular grande (430x932) e notebook (1280x720).
const shots = [];
for (const t of ["light", "dark"]) {
  for (const s of ["list", "details", "empty"]) {
    shots.push({ name: `mobile-${t}-${s}`, w: 390, h: 844, mobile: true, t, s });
    shots.push({ name: `desktop-${t}-${s}`, w: 1440, h: 900, mobile: false, t, s });
  }
}
for (const t of ["light", "dark"]) {
  shots.push({ name: `small-360-${t}-details`, w: 360, h: 740, mobile: true, t, s: "details" });
  shots.push({ name: `large-430-${t}-list`, w: 430, h: 932, mobile: true, t, s: "list" });
  shots.push({ name: `laptop-1280-${t}-details`, w: 1280, h: 720, mobile: false, t, s: "details" });
}

async function settle(page) {
  await page.locator(".maplibregl-marker").first().waitFor({ state: "attached", timeout: 20000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1200);
}

const browser = await chromium.launch();
for (const shot of shots) {
  const context = await browser.newContext({
    viewport: { width: shot.w, height: shot.h },
    deviceScaleFactor: 1,
    isMobile: shot.mobile,
    hasTouch: shot.mobile,
    locale: "pt-BR",
  });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/prototipos/ver?p=d&t=${shot.t}&s=${shot.s}`);
  await settle(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await page.screenshot({ path: `${outDir}/d-${shot.name}.jpg`, type: "jpeg", quality: 84 });
  console.log(`${shot.name}${overflow ? " (OVERFLOW HORIZONTAL!)" : ""}`);
  await context.close();
}

// Tema pelo sistema operacional (sem ?t=) e persistencia da escolha manual.
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, colorScheme: "dark", locale: "pt-BR" });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/prototipos/ver?p=d`);
  await settle(page);
  const initial = await page.locator(".proto-root").getAttribute("data-theme");
  await page.getByRole("button", { name: "Usar tema claro" }).click();
  await page.reload();
  await settle(page);
  const afterReload = await page.locator(".proto-root").getAttribute("data-theme");
  console.log(`tema do sistema: ${initial}; apos escolher claro e recarregar: ${afterReload}`);
  await context.close();
}

// Pagina comparativa: painel da D (marca e variacoes) e lado a lado.
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, locale: "pt-BR" });
const page = await context.newPage();
await page.goto(`${baseUrl}/prototipos`);
await page.frames()[1]?.locator(".dm").first().waitFor({ state: "attached", timeout: 20000 });
await page.waitForLoadState("networkidle");
await page.waitForTimeout(1500);
await page.screenshot({ path: `${outDir}/d-comparador-marca.jpg`, type: "jpeg", quality: 84, fullPage: true });
await page.getByRole("button", { name: "Lado a lado" }).click();
for (const frame of page.frames().slice(1)) await frame.locator(".am, .bm, .cm, .dm").first().waitFor({ state: "attached", timeout: 20000 });
await page.waitForLoadState("networkidle");
await page.waitForTimeout(1500);
await page.screenshot({ path: `${outDir}/d-comparativo-lado-a-lado.jpg`, type: "jpeg", quality: 84 });
console.log("comparador ok");
await browser.close();
