import { expect, test } from "@playwright/test";

test("photo selections change the featured image in each gallery", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [slide, selector, featured, slot] of [
    ["copa-uni", ".cu-thumbs", ".cu-gallery-main", "copaU2"],
    ["htc-1", ".h1-extra", ".h1-pn--2 .h1-ph", "htc3"],
    ["htc-2", ".h2-thumbs", ".h2-tl--1 .h2-tp", "htcWin2"],
  ]) {
    await page.goto(`/2026#${slide}`);
    const scene = page.locator(`.experience-slide.is-active [data-slide-id="${slide}"]`);
    const button = scene.locator(`${selector} button`).filter({ has: page.locator(`[data-slot="${slot}"]`) });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(scene.locator(featured)).toHaveAttribute("data-slot", slot);
  }
});
