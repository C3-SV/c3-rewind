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
