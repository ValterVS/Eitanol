import { expect, test } from "@playwright/test";
import { mockBackend, STATIONS, stubGeolocation } from "./fixtures";

const list = (page: import("@playwright/test").Page) => page.getByRole("list", { name: "Postos encontrados" });
const row = (page: import("@playwright/test").Page, name: string) =>
  list(page).getByRole("button").filter({ hasText: name });
const pin = (page: import("@playwright/test").Page, id: string) => page.locator(`.price-pin[data-station-id="${id}"]`);
const navButton = (page: import("@playwright/test").Page, name: "Mapa" | "Lista") =>
  page.getByRole("navigation", { name: "Navegação principal" }).getByRole("button", { name, exact: true });

async function openList(page: import("@playwright/test").Page, isMobile: boolean) {
  // No mobile, a lista fica no painel inferior: a navegacao a abre inteira.
  if (isMobile) await navButton(page, "Lista").click();
}

test.describe("núcleo funcional", () => {
  test("abre direto na interface funcional, sem login", async ({ page, isMobile }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    await mockBackend(page);
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "EiTanol", level: 1 })).toBeVisible();
    await expect(page.getByTestId("status")).toHaveText(/4 postos em 5 km/);
    await expect(page.locator(".price-pin")).toHaveCount(4);
    await expect(pin(page, STATIONS[0].id)).toHaveText("6,190");
    await expect(pin(page, STATIONS[3].id)).toHaveText("—");
    await expect(pin(page, STATIONS[2].id)).toHaveAttribute("data-stale", "true");
    // Mocks de teste nao sao dados de demonstracao: o aviso nao aparece.
    await expect(page.getByTestId("demo-notice")).toHaveCount(0);

    await openList(page, isMobile);
    await expect(row(page, "Teste Posto Norte")).toContainText("620 m em linha reta");
    await expect(row(page, "Teste Posto Antigo")).toContainText("Desatualizado");
    await expect(row(page, "Teste Posto Sem Preço")).toContainText("Sem preço de Gasolina");

    // Menor preco recente (Sul, 5,990; o Antigo e mais barato, mas desatualizado).
    await expect(row(page, "Teste Posto Sul")).toContainText("Menor preço recente");
    await expect(pin(page, STATIONS[1].id)).toHaveAttribute("data-best", "true");
    await expect(pin(page, STATIONS[2].id)).toHaveAttribute("data-best", "false");

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    // Sem divergencia de hidratacao (tema resolvido antes do React).
    expect(consoleErrors.filter((e) => /hydrat/i.test(e))).toEqual([]);
  });

  test("lista, marcador e detalhes ficam sincronizados", async ({ page }) => {
    await mockBackend(page);
    await page.goto("/");
    await expect(page.locator(".price-pin")).toHaveCount(4);

    // Marcador -> detalhes -> lista
    await pin(page, STATIONS[0].id).click();
    await expect(page.getByRole("heading", { level: 2, name: "Teste Posto Norte" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Preços do posto" })).toContainText("Etanol");
    await expect(pin(page, STATIONS[0].id)).toHaveAttribute("data-selected", "true");
    await page.getByRole("button", { name: "Voltar à lista" }).click();
    await expect(row(page, "Teste Posto Norte")).toHaveAttribute("aria-pressed", "true");

    // Lista -> detalhes -> marcador
    await row(page, "Teste Posto Sul").click();
    await expect(page.getByRole("heading", { level: 2, name: "Teste Posto Sul" })).toBeVisible();
    await expect(pin(page, STATIONS[1].id)).toHaveAttribute("data-selected", "true");
    await expect(pin(page, STATIONS[0].id)).toHaveAttribute("data-selected", "false");
    await expect(pin(page, STATIONS[1].id)).toBeInViewport();
  });

  test("filtros de combustível, raio e ordenação refazem a busca", async ({ page, isMobile }) => {
    const log = await mockBackend(page);
    await page.goto("/");
    await expect(page.locator(".price-pin")).toHaveCount(4);
    await openList(page, isMobile);

    await page.getByRole("button", { name: "Etanol", exact: true }).click();
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("fuel")).toBe("ETHANOL");
    await expect(row(page, "Teste Posto Sul")).toContainText("Sem preço de Etanol");

    await page.getByRole("group", { name: "Ordenar resultados" }).getByRole("button", { name: "Mais barato" }).click();
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("sort")).toBe("PRICE");
    await expect(page.getByTestId("status")).toContainText("Menor preço de Etanol");

    // Todos os raios suportados.
    for (const radius of ["2000", "10000", "20000", "50000"]) {
      await page.getByLabel("Raio da busca").selectOption(radius);
      await expect.poll(() => log.nearby.at(-1)?.searchParams.get("radiusMeters")).toBe(radius);
    }
  });

  test("todos os combustíveis são acessíveis", async ({ page }) => {
    const log = await mockBackend(page);
    await page.goto("/");
    const fuels = page.getByRole("group", { name: "Combustível" }).getByRole("button");
    await expect(fuels).toHaveCount(6);
    // O ultimo (GNV) fica fora da tela no celular: rola ate ele e funciona.
    await page.getByRole("button", { name: "GNV", exact: true }).click();
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("fuel")).toBe("CNG");
    await page.getByRole("button", { name: "Diesel S10", exact: true }).click();
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("fuel")).toBe("DIESEL_S10");
  });

  test("seleção manual de área", async ({ page }) => {
    const log = await mockBackend(page);
    await page.goto("/");
    await expect(page.locator(".price-pin")).toHaveCount(4);

    await page.getByRole("button", { name: /Área inicial/ }).click();
    await page.getByRole("dialog").getByLabel("Cidade").selectOption({ label: "Rio de Janeiro · RJ" });
    await page.getByRole("button", { name: "Buscar nesta cidade" }).click();

    await expect(page.getByTestId("area-label")).toHaveText("Rio de Janeiro · RJ");
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("lat")).toBe("-22.906800");
  });

  test("estado vazio oferece ampliar o raio", async ({ page, isMobile }) => {
    await mockBackend(page, { nearby: "empty" });
    await page.goto("/");
    await openList(page, isMobile);
    await expect(page.getByText("Nenhum posto com localização conhecida nesta área.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ampliar para 10 km" })).toBeVisible();
  });

  test("ambiente de demonstração é identificado mesmo sem postos", async ({ page }) => {
    await mockBackend(page, { nearby: "empty", demoEnvironment: true });
    await page.goto("/");
    await expect(page.getByTestId("status")).toHaveText(/Nenhum posto/);
    await expect(page.getByTestId("demo-notice")).toBeVisible();
  });

  test("detalhes têm prioridade sobre os filtros e a volta os restaura", async ({ page, isMobile }) => {
    await mockBackend(page);
    await page.goto("/");
    await pin(page, STATIONS[0].id).click();
    await expect(page.getByRole("heading", { level: 2, name: "Teste Posto Norte" })).toBeVisible();
    if (isMobile) {
      // Celular: os detalhes ocupam o painel; filtros e status saem.
      await expect(page.getByLabel("Raio da busca")).toHaveCount(0);
      await expect(page.getByTestId("status")).toHaveCount(0);
    } else {
      // Desktop: detalhes em painel proprio; a lista e os filtros continuam visiveis.
      await expect(page.getByRole("region", { name: "Detalhes do posto" })).toBeVisible();
      await expect(list(page)).toBeVisible();
    }
    // Fonte, confianca e atualizacao do preco no totem.
    await expect(page.getByRole("region", { name: "Preços do posto" })).toContainText("ANP, confiança alta");
    await page.getByRole("button", { name: "Voltar à lista" }).click();
    await expect(page.getByTestId("status")).toHaveText(/4 postos/);
  });

  test("totem troca o combustível e mostra três casas", async ({ page }) => {
    const log = await mockBackend(page);
    await page.goto("/");
    await pin(page, STATIONS[0].id).click();
    const totem = page.getByRole("region", { name: "Preços do posto" });
    await expect(totem).toContainText("6,190");
    await totem.getByRole("button", { name: /^Etanol: R\$ 4,290/ }).click();
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("fuel")).toBe("ETHANOL");
    await expect(page.getByRole("heading", { level: 3, name: "Histórico de Etanol" })).toBeVisible();
  });

  test("erro da API mostra alerta e permite tentar de novo", async ({ page, isMobile }) => {
    await mockBackend(page, { nearby: "error" });
    await page.goto("/");
    await openList(page, isMobile);
    await expect(page.getByRole("alert").filter({ hasText: "Não foi possível" })).toContainText(
      "Não foi possível carregar os postos.",
    );
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await expect(page.getByTestId("status")).toHaveText(/4 postos/);
  });

  test("sem mapa, a lista continua disponível", async ({ page }) => {
    await mockBackend(page, { mapStyle: "fail" });
    await page.goto("/");
    await expect(page.getByText(/Mapa indisponível/)).toBeVisible();
    await expect(row(page, "Teste Posto Norte")).toBeVisible();
  });

  test("navegação por teclado abre e fecha detalhes", async ({ page, isMobile }) => {
    test.skip(isMobile, "teclado físico: cenário de desktop");
    await mockBackend(page);
    await page.goto("/");
    await expect(page.locator(".price-pin")).toHaveCount(4);

    const first = row(page, "Teste Posto Norte");
    await first.focus();
    await expect(first).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 2, name: "Teste Posto Norte" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(first).toBeFocused();
  });
});

test.describe("geolocalização", () => {
  test("concedida: busca a partir da posição do usuário", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: -23.56, longitude: -46.65, accuracy: 30 });
    const log = await mockBackend(page);
    await page.goto("/");

    // Permissao ja concedida: localiza sem novo pedido ao usuario.
    await expect(page.getByTestId("area-label")).toHaveText("Sua localização");
    await expect.poll(() => log.nearby.at(-1)?.searchParams.get("lat")).toBe("-23.560000");
    await expect(page.getByRole("img", { name: "Sua localização" })).toBeVisible();
  });

  test("precisão insuficiente é avisada", async ({ page, context }) => {
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: -23.56, longitude: -46.65, accuracy: 5000 });
    await mockBackend(page);
    await page.goto("/");
    await expect(page.getByTestId("geo-message")).toContainText("Localização aproximada");
  });

  test("recusada: avisa e não pede de novo", async ({ page }) => {
    await stubGeolocation(page, "denied");
    const log = await mockBackend(page);
    await page.goto("/");
    await expect(page.locator(".price-pin")).toHaveCount(4);

    const locate = page.getByRole("button", { name: "Usar minha localização" });
    await locate.click();
    await expect(page.getByTestId("geo-message")).toContainText("Localização bloqueada");
    // aria-disabled: o Playwright exige force para clicar, como faria o usuario.
    await page.getByRole("button", { name: "Localização bloqueada no navegador" }).click({ force: true });
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as unknown as { __geoCalls: number }).__geoCalls)).toBe(1);
    // A busca continua na area inicial.
    expect(log.nearby.at(-1)?.searchParams.get("lat")).toBe("-23.550500");
  });

  test("indisponível no navegador", async ({ page }) => {
    await stubGeolocation(page, "unavailable");
    await mockBackend(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Usar minha localização" }).click();
    await expect(page.getByTestId("geo-message")).toContainText("não oferece localização");
  });

  test("timeout permite tentar de novo", async ({ page }) => {
    await stubGeolocation(page, "timeout");
    await mockBackend(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Usar minha localização" }).click();
    await expect(page.getByTestId("geo-message")).toContainText("demorou demais");
    await page.getByRole("button", { name: "Tentar de novo" }).click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __geoCalls: number }).__geoCalls))
      .toBe(2);
  });
});

test.describe("mobile", () => {
  test("painel inferior alterna entre resumo, lista e detalhes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "somente mobile");
    await mockBackend(page);
    await page.goto("/");
    const sheet = page.getByRole("complementary", { name: "Resultados" });
    await expect(sheet).toHaveAttribute("data-sheet", "peek");
    // No resumo: combustivel e o primeiro posto inteiro; raio e ordem so com o painel aberto.
    await expect(page.getByRole("button", { name: "Gasolina", exact: true })).toBeInViewport();
    await expect(row(page, "Teste Posto Norte")).toBeInViewport({ ratio: 1 });
    await expect(page.getByLabel("Raio da busca")).toHaveCount(0);

    await navButton(page, "Lista").click();
    await expect(sheet).toHaveAttribute("data-sheet", "full");
    await expect(navButton(page, "Lista")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByLabel("Raio da busca")).toBeVisible();
    await navButton(page, "Mapa").click();
    await expect(sheet).toHaveAttribute("data-sheet", "peek");

    await pin(page, STATIONS[1].id).click();
    await expect(sheet).toHaveAttribute("data-sheet", "half");
    await expect(page.getByRole("heading", { level: 2, name: "Teste Posto Sul" })).toBeVisible();
    // O marcador selecionado continua visivel acima do painel.
    await expect(pin(page, STATIONS[1].id)).toBeInViewport();
  });
});

test.describe("mobile: avisos", () => {
  test("painel aberto não encobre o aviso de localização", async ({ page, isMobile }) => {
    test.skip(!isMobile, "somente mobile");
    await stubGeolocation(page, "unavailable");
    await mockBackend(page, { demoEnvironment: true });
    await page.goto("/");
    await page.getByRole("button", { name: "Usar minha localização" }).click();
    const message = page.getByTestId("geo-message");
    await expect(message).toBeVisible();
    await navButton(page, "Lista").click();
    const sheet = page.getByRole("complementary", { name: "Resultados" });
    await expect(sheet).toHaveAttribute("data-sheet", "full");
    await page.waitForTimeout(300); // transicao de altura do painel
    const messageBox = await message.boundingBox();
    const sheetBox = await sheet.boundingBox();
    expect(messageBox!.y + messageBox!.height).toBeLessThanOrEqual(sheetBox!.y);
    await expect(page.getByTestId("demo-notice")).toBeInViewport();
  });
});

test.describe("mobile: navegação inferior", () => {
  test("não esconde o fim da lista nem o painel", async ({ page, isMobile }) => {
    test.skip(!isMobile, "somente mobile");
    await mockBackend(page);
    await page.goto("/");
    await navButton(page, "Lista").click();
    const nav = page.getByRole("navigation", { name: "Navegação principal" });
    const last = row(page, "Teste Posto Sem Preço");
    await last.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const navBox = await nav.boundingBox();
    const lastBox = await last.boundingBox();
    expect(lastBox!.y + lastBox!.height).toBeLessThanOrEqual(navBox!.y);
    await expect(last).toBeInViewport({ ratio: 1 });
  });
});

test.describe("tema", () => {
  test.use({ colorScheme: "dark" });

  test("segue o sistema, alterna e guarda a escolha", async ({ page }) => {
    await mockBackend(page);
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Usar tema claro" }).click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("button", { name: "Usar tema escuro" })).toBeVisible();
  });

  test("é aplicado antes do JavaScript da página (sem flash)", async ({ page }) => {
    await mockBackend(page);
    // Sem os scripts do Next o React nunca hidrata: so o script inline atua.
    await page.route(/\/_next\/static\/chunks\/.*\.js/, (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe("rgb(13, 19, 22)");
  });
});

test.describe("marca", () => {
  test("metadados, favicon e ícones", async ({ page, request }) => {
    await mockBackend(page);
    await page.goto("/");
    await expect(page).toHaveTitle(/EiTanol/);
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    for (const path of ["/icon.svg", "/favicon.ico", "/apple-icon.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png", "/brand/eitanol-symbol.svg"]) {
      expect((await request.get(path)).ok(), path).toBe(true);
    }
  });
});
