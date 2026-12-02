import { expect, test } from "@playwright/test";

test("share preview and download use a full-resolution PNG", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/2026#cierre");
  await page.getByRole("button", { name: "Arte para compartir" }).click();
  const image = page.locator(".share-art__panel img");
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1350]);
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Descargar imagen" }).click();
  expect((await download).suggestedFilename()).toBe("c3-rewind-2026.png");
});

test("each recipient preview generates its own image", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [id, name] of [["applaudo", "Applaudo"], ["techywe", "TechyWe"], ["rsm", "RSM"], ["ravn", "Ravn"], ["crecer", "Crecer"]]) {
    await page.goto(`/dev/preview/2026/${id}?live=1#cierre`);
    await page.getByRole("button", { name: "Arte para compartir" }).click();
    const image = page.locator(".share-art__panel img");
    await expect(image).toHaveAttribute("alt", `C3 Rewind 2026: ${name} apostó por el talento salvadoreño`);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1350]);
  }
});
