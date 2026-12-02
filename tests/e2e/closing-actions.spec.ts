import { expect, test } from "@playwright/test";

test("closing actions stay in one row and artwork can be downloaded", async ({ page }) => {
  await page.goto("/2026#cierre");
  const scene = page.locator('.experience-slide.is-active [data-slide-id="cierre"]');
  const bar = scene.locator('.cl-bar');
  const share = bar.getByRole('button', { name: 'Arte para compartir' });
  const home = bar.getByRole('button', { name: 'Volver al inicio' });
  const site = bar.getByRole('link', { name: 'Visitar c3.com.sv' });
  const boxes = await Promise.all([share, home, site].map(el => el.boundingBox()));
  expect(boxes.every(b => b !== null)).toBeTruthy();
  expect(Math.max(...boxes.map(b => b!.y)) - Math.min(...boxes.map(b => b!.y))).toBeLessThan(5);
  await share.click();
  await expect(bar.getByRole('link', { name: 'Descargar imagen' })).toHaveAttribute('download', 'c3-rewind-2026.png');
});
