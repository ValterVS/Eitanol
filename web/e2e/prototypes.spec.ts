import { expect, test } from "@playwright/test";
import { mockBackend } from "./fixtures";

// Ambiente de prototipacao (Etapa 01.2): cada proposta abre nas duas cenas,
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

test("página comparativa lista as três propostas", async ({ page }) => {
  await mockBackend(page);
  await page.goto("/prototipos");
  for (const name of ["A. Automotive Utility", "B. Smart Mobility", "C. Fuel Intelligence"]) {
    await expect(page.getByRole("region", { name: `Proposta ${name[0]}` })).toBeVisible();
  }
  await page.getByRole("button", { name: "Marcas e cores" }).click();
  await expect(page.getByText("Favicon, ícone de app e avatar")).toHaveCount(3);
});
