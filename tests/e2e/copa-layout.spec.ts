import { expect, test } from "@playwright/test";

test("Copa colegios keeps winners and statistics clear", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto('/2026#copa-col', { waitUntil: 'domcontentloaded' });
  const scene = page.locator('.experience-slide.is-active [data-slide-id="copa-col"]');
  const podium = scene.locator('.ck-podium');
  await expect(podium.getByRole('listitem')).toHaveCount(3);
  await expect(podium.getByText('JClever')).toBeVisible();
  if (testInfo.project.name === 'chromium-desktop') {
    const facts = await scene.locator('.cc-facts').boundingBox();
    const winners = await podium.boundingBox();
    const board = await scene.locator('.cc-grid').boundingBox();
    const stats = await scene.locator('.cc-foot .ck-stats').boundingBox();
    expect(Math.abs(facts!.y - winners!.y)).toBeLessThan(10);
    expect(stats!.y).toBeGreaterThanOrEqual(board!.y + board!.height);
  }
});

test("Copa universidades omits the scoreboard explanation", async ({ page }) => {
  await page.goto('/2026#copa-uni', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Marcador: lenguaje gráfico, no son resultados')).toHaveCount(0);
});
