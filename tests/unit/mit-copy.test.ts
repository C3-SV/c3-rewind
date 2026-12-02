import test from "node:test";
import assert from "node:assert/strict";
import { mitCopy } from "../../src/content/2026/mit-copy.ts";
import { createShareImage } from "../../src/components/slides/scenes/share-image.ts";
import { getEdition, presentationContent } from "../../src/content/editions.ts";
import { mitPhotos, mitSlides } from "../../src/content/2026/mit-slides.ts";

test("MIT invitation presents a potential collaboration without claiming sponsorship", () => {
  assert.match(mitCopy.cover, /El Salvador/);
  assert.match(mitCopy.closing, /MIT and ESEN/);
  assert.doesNotMatch(Object.values(mitCopy).join(" "), /thank you for (?:your support|supporting)|apostó|apoyó/i);
});

test("MIT translations preserve slide identity and leave the general edition unchanged", () => {
  const edition = getEdition("2026");
  const content = presentationContent(edition, "private");
  const before = JSON.stringify(content);
  const slides = mitSlides(content.slides);
  const photos = mitPhotos(content.photos);
  assert.deepEqual(slides.map((slide) => slide.id), content.slides.map((slide) => slide.id));
  assert.equal(slides.find((slide) => slide.id === "cifras")?.blocks.find((block) => block.type === "stat")?.label, "young people");
  assert.equal(photos.grupo.alt, "C3 team at the 2026 Salvadoran Programming Cup");
  assert.equal(JSON.stringify(content), before);
});

test("MIT share art invites collaboration rather than claiming sponsorship", async () => {
  const words: string[] = [];
  const gradient = { addColorStop() {} };
  const base: Record<string, unknown> = { fillText(value: string) { words.push(value); }, measureText(value: string) { return { width: value.length * 20 }; }, createLinearGradient: () => gradient, createRadialGradient: () => gradient };
  const ctx = new Proxy(base, { get: (target, key: string) => (key in target ? target[key] : () => {}), set: () => true });
  const canvas = { width: 0, height: 0, getContext: () => ctx, toBlob: (callback: (blob: Blob) => void) => callback(new Blob(["png"])) };
  const original = globalThis.document;
  Object.defineProperty(globalThis, "document", { configurable: true, value: { fonts: { load: async () => [] }, createElement: () => canvas } });
  try {
    await createShareImage("MIT", true);
    assert.ok(words.includes("we could build"));
    assert.ok(words.includes("together."));
    assert.ok(!words.includes("apostó por"));
  } finally {
    Object.defineProperty(globalThis, "document", { configurable: true, value: original });
  }
});
