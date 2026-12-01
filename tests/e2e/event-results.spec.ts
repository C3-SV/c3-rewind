import { expect, test } from "@playwright/test";

test("the Copa podiums and all six Hackathon winners are readable in the deck", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const [slide, label, entries] of [
    ["copa-col", "Podio", ["JClever", "KarbonTeam", "Glitch Duo"]],
    ["copa-uni", "Podio", ["LosWAussianos", "7FQM 2QM 1JM y 1 Kolashampan 3L", "MechaBytes", "Among Us"]],
    ["htc-2", "Propuestas ganadoras", ["CipiTourist", "Creator’s Closet", "Pigmeo", "Parakeet", "Pulgarcito Platform", "SpotMe"]],
  ] as const) {
    await page.goto(`/2026#${slide}`);
    const scene = page.locator(`.experience-slide.is-active [data-slide-id="${slide}"]`);
    const results = scene.getByRole("list", { name: label });
    await expect(results.getByRole("listitem")).toHaveCount(entries.length);
    await expect(results.getByRole("listitem")).toHaveText(entries.map((name) => new RegExp(name)));
    for (const entry of await results.getByRole("listitem").all()) {
      await entry.scrollIntoViewIfNeeded();
      await expect(entry).toBeInViewport();
    }
  }
});


test("winning project descriptions appear on hover and keyboard focus", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/2026#htc-2");
  const project = page.locator('.experience-slide.is-active .h2-chips li').first();
  const description = project.locator('.h2-description');
  await expect(description).toBeHidden();
  await project.hover();
  await expect(description).toContainText('Cipitío');
  await expect(description).toBeVisible();
  await page.mouse.move(0, 0);
  await project.focus();
  await expect(description).toBeVisible();
});
