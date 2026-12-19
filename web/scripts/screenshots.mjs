// Captura screenshots da aplicacao REAL (backend + banco + tiles) para a
// revisao de design, nos dois temas. Uso:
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
// Todos os tamanhos no claro; os principais tambem no escuro.
const runs = [
  ...viewports.map((vp) => ({ vp, theme: "light" })),
  ...viewports.filter((v) => ["390x844", "1366x768"].includes(v.name)).map((vp) => ({ vp, theme: "dark" })),
];

const problems = [];
const browser = await chromium.launch();

async function open(vp, theme, init) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.mobile && vp.width < 700,
    hasTouch: vp.mobile,
    locale: "pt-BR",
    colorScheme: theme,
  });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error" && /hydrat/i.test(msg.text())) problems.push(`${vp.name} ${theme}: ${msg.text()}`);
  });
  return { context, page };
}

async function settle(page, ms = 1200) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(ms);
}

async function shot(page, name) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (overflow) problems.push(`${name}: overflow horizontal`);
  await page.screenshot({ path: `${outDir}/${name}.jpg`, type: "jpeg", quality: 82 });
  console.log(name);
}

for (const { vp, theme } of runs) {
  const { context, page } = await open(vp, theme);
  await page.goto(baseUrl);
  await page.locator(".price-pin").first().waitFor({ timeout: 20000 });
  await settle(page);
  await shot(page, `${vp.name}-${theme}-list`);

  // Primeiro posto da lista -> detalhes (totem e historico).
  await page.getByRole("list", { name: "Postos encontrados" }).getByRole("button").first().click();
  await page.getByRole("heading", { level: 2 }).waitFor();
  await page.getByRole("region", { name: "Preços do posto" }).waitFor();
  await settle(page, 900);
  await shot(page, `${vp.name}-${theme}-details`);

  // Celular: lista inteira pela navegacao inferior.
  if (vp.mobile && vp.width < 1024) {
    await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("button", { name: "Lista" }).click();
    await settle(page, 600);
    await shot(page, `${vp.name}-${theme}-full-list`);
  }
  await context.close();
}

// Estados, em um celular e um desktop, nos dois temas.
for (const vp of viewports.filter((v) => v.name === "390x844" || v.name === "1366x768")) {
  const mobile = vp.width < 1024;
  for (const theme of ["light", "dark"]) {
    // Localizacao recusada pelo navegador.
    {
      const { context, page } = await open(vp, theme, () => {
        navigator.geolocation.getCurrentPosition = (_ok, fail) =>
          setTimeout(() => fail?.({ code: 1, message: "denied", PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }), 300);
      });
      await page.goto(baseUrl);
      await page.locator(".price-pin").first().waitFor({ timeout: 20000 });
      await page.getByRole("button", { name: "Usar minha localização" }).click();
      await page.getByTestId("geo-message").waitFor();
      await settle(page, 600);
      await shot(page, `${vp.name}-${theme}-location-denied`);

      // Busca sem resultados (nao ha postos demo no Rio).
      await page.getByRole("button", { name: /Área inicial/ }).click();
      await page.getByRole("dialog").getByLabel("Cidade").selectOption({ label: "Rio de Janeiro · RJ" });
      await page.getByRole("button", { name: "Buscar nesta cidade" }).click();
      if (mobile) await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("button", { name: "Lista" }).click();
      await page.getByText("Nenhum posto com localização conhecida nesta área.").waitFor();
      await settle(page);
      await shot(page, `${vp.name}-${theme}-empty`);
      await context.close();
    }
    // Localizacao concedida (posicao proxima aos postos demo).
    {
      const { context, page } = await open(vp, theme);
      await context.grantPermissions(["geolocation"]);
      await context.setGeolocation({ latitude: -23.5531, longitude: -46.6402, accuracy: 25 });
      await page.goto(baseUrl);
      await page.getByTestId("area-label").filter({ hasText: "Sua localização" }).waitFor();
      await page.locator(".price-pin").first().waitFor({ timeout: 20000 });
      await settle(page);
      await shot(page, `${vp.name}-${theme}-location-granted`);
      await context.close();
    }
    // Falha do mapa: estilo inacessivel -> lista continua.
    {
      const { context, page } = await open(vp, theme);
      await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
      await page.goto(baseUrl);
      await page.getByText(/Mapa indisponível/).waitFor();
      // Sem "networkidle": o estilo do mapa bloqueado nao conta como rede ociosa.
      await page.getByRole("list", { name: "Postos encontrados" }).waitFor();
      await page.waitForTimeout(1200);
      await shot(page, `${vp.name}-${theme}-map-unavailable`);
      await context.close();
    }
  }
}

// Persistencia do tema: sistema escuro, escolha manual do claro, recarrega.
{
  const { context, page } = await open(viewports[1], "dark");
  await page.goto(baseUrl);
  const before = await page.locator("html").getAttribute("data-theme");
  await page.getByRole("button", { name: "Usar tema claro" }).click();
  await page.reload();
  await page.locator(".price-pin").first().waitFor({ timeout: 20000 });
  const after = await page.locator("html").getAttribute("data-theme");
  console.log(`tema: sistema=${before}, apos escolher claro e recarregar=${after}`);
  if (before !== "dark" || after !== "light") problems.push("persistencia do tema falhou");
  await context.close();
}

await browser.close();
if (problems.length) {
  console.error("PROBLEMAS:\n" + problems.join("\n"));
  process.exitCode = 1;
} else console.log("sem overflow horizontal nem erros de hidratacao");
