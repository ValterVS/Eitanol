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

// Estados de revisao em um celular e um desktop: localizacao indisponivel e
// busca sem resultados. A falha de localizacao e simulada no navegador
// (POSITION_UNAVAILABLE); a busca vazia e real (nao ha postos demo no Rio).
for (const vp of viewports.filter((v) => v.name === "390x844" || v.name === "1366x768")) {
  const mobile = vp.width < 1024;
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
    locale: "pt-BR",
  });
  await context.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_ok, fail) =>
      setTimeout(() => fail?.({ code: 2, message: "Position unavailable", PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }), 300);
  });
  const page = await context.newPage();
  await page.goto(baseUrl);
  await page.locator(".price-pin").first().waitFor({ timeout: 20000 });
  await page.getByRole("button", { name: "Usar minha localização" }).click();
  await page.getByTestId("geo-message").waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${outDir}/${vp.name}-location-unavailable.jpg`, type: "jpeg", quality: 80 });

  await page.getByRole("button", { name: /Área inicial/ }).click();
  await page.getByRole("dialog").getByLabel("Cidade").selectOption({ label: "Rio de Janeiro · RJ" });
  await page.getByRole("button", { name: "Buscar nesta cidade" }).click();
  if (mobile) await page.getByRole("button", { name: "Mostrar lista" }).click();
  await page.getByText("Nenhum posto com localização conhecida nesta área.").waitFor();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${outDir}/${vp.name}-empty.jpg`, type: "jpeg", quality: 80 });
  console.log(`${vp.name}: estados ok`);
  await context.close();
}
await browser.close();
