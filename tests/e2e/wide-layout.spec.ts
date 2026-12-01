import { expect, test } from "@playwright/test";

test("voice controls fit in a full-screen landscape slide", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/2026#voces");
  const thumbnails = page.locator(".experience-slide.is-active .vo-ths");
  await expect(thumbnails.locator(".vo-th")).toHaveCount(7);
  await expect.poll(() => thumbnails.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await thumbnails.locator(".vo-th").last().click();
  await expect(thumbnails.locator(".vo-th").last()).toHaveAttribute("aria-current", "true");
});

test("wide slides keep their content centered", async ({ page }) => {
  await page.setViewportSize({ width: 2400, height: 900 });
  for (const [id, selector, leftEm] of [["conecta", ".cn-head", 5], ["copa-uni", ".cu-frame", 5]] as const) {
    await page.goto(`/2026#${id}`);
    const scene = page.locator(`.experience-slide.is-active [data-slide-id="${id}"]`);
    const actual = await scene.locator(selector).evaluate((el) => el.getBoundingClientRect().left);
    const expected = (2400 - 1600) / 2 + leftEm * 16;
    expect(Math.abs(actual - expected)).toBeLessThan(5);
  }
});
