import { expect, test } from "@playwright/test";
import { mockBackend } from "./fixtures";

// Ambiente de prototipacao (Etapas 01.2 e 01.3): cada proposta abre nas duas cenas,
// com os 12 postos ficticios no mapa, sem tocar na interface principal.
for (const proposal of ["a", "b", "c"]) {
  test(`protótipo ${proposal.toUpperCase()} mostra lista e detalhes`, async ({ page }) => {
    await mockBackend(page); // intercepta os tiles do mapa
    await page.goto(`/prototipos/ver?p=${proposal}&t=dark&s=list`);
    await expect(page.locator(`.${proposal}m`)).toHaveCount(12);
    await expect(page.getByRole("list", { name: /Postos/ })).toBeVisible();

    await page.goto(`/prototipos/ver?p=${proposal}&t=light&s=details`);
    await expect(page.getByRole("heading", { level: 2, name: "Posto Alfa" })).toBeVisible();
    await expect(page.locator(`.${proposal}m--sel`)).toHaveCount(1);
  });
}

// Proposta D (Etapa 01.3): consolidada, com tema persistente e estados.
for (const theme of ["light", "dark"]) {
  test(`protótipo D (${theme}) mostra lista, ordenação e detalhes com totem`, async ({ page }) => {
    await mockBackend(page);
    await page.goto(`/prototipos/ver?p=d&t=${theme}&s=list`);
    await expect(page.locator(".proto-root")).toHaveAttribute("data-theme", theme);
    await expect(page.locator(".dm")).toHaveCount(12);
    await expect(page.getByText("Dados fictícios")).toBeVisible();
    await expect(page.getByRole("list", { name: "Postos encontrados" })).toBeVisible();
    // Tres casas decimais, sem arredondar (6,249 continua 6,249).
    await expect(page.getByRole("button", { name: "Demo Posto Consolação: R$ 6,249" })).toBeAttached();
    await expect(page.getByRole("list", { name: "Postos encontrados" }).getByRole("button", { name: /Consolação.*6,249/ })).toBeVisible();

    await page.getByRole("button", { name: "Mais barato" }).click();
    await expect(page.getByRole("button", { name: "Mais barato" })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("list", { name: "Postos encontrados" }).getByRole("button", { name: /Posto Alfa/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Posto Alfa" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Preços do posto" })).toBeVisible();
    await expect(page.getByText("Demonstração")).toBeVisible();
    await expect(page.locator(".dm--sel")).toHaveCount(1);
    await page.getByRole("button", { name: "Voltar à lista" }).click();
    await expect(page.getByRole("list", { name: "Postos encontrados" })).toBeVisible();
  });
}

test("protótipo D segue o sistema e guarda o tema escolhido", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await mockBackend(page);
  await page.goto("/prototipos/ver?p=d");
  await expect(page.locator(".proto-root")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Usar tema claro" }).click();
  await expect(page.locator(".proto-root")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator(".proto-root")).toHaveAttribute("data-theme", "light");
  await context.close();
});

test("protótipo D mantém a identificação de demonstração sem resultados", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/prototipos/ver?p=d&t=light&s=empty");
  await expect(page.getByRole("heading", { level: 2, name: "Nenhum posto" })).toBeVisible();
  await expect(page.getByText("Dados fictícios")).toBeVisible();
  await page.getByRole("button", { name: "Voltar para São Paulo, SP" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "12 postos" })).toBeVisible();
});

test("página comparativa abre na D e lista as quatro propostas", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/prototipos");
  await expect(page.getByRole("heading", { name: "Proposta D: Smart Fuel Mobility" })).toBeVisible();
  await expect(page.getByText("Logotipo e variações")).toBeVisible();
  await page.getByRole("button", { name: "Lado a lado" }).click();
  for (const letter of ["D", "A", "B", "C"]) {
    await expect(page.getByRole("region", { name: `Proposta ${letter}` })).toBeVisible();
  }
  await page.getByRole("button", { name: "Marcas e cores" }).click();
  await expect(page.getByText("Favicon, ícone de app e avatar")).toHaveCount(4);
});
