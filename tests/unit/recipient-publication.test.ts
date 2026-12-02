import assert from "node:assert/strict";
import test from "node:test";
import { isRecipientContentApproved, isRecipientPublishable, recipientPresentation } from "../../src/server/recipient-resolution.ts";
import type { RecipientRecord } from "../../src/server/recipients.ts";

const approvedRecipient: RecipientRecord = {
  id: "sample", edition: 2026, commercialName: "Sample", officialName: null, logo: "sample-logo.png",
  status: "published", tokenHash: "a".repeat(64), active: true,
  welcomeMessage: "Gracias por acompañar a C3.", supportedEvents: ["htc"],
  enabledByEvent: [{ eventId: "htc", contribution: "mentors", description: "Mentoría para equipos." }],
  impact: [], media: [{ file: "htc-01.webp", alt: "Equipo trabajando", status: "approved" }],
  people: [], testimonials: [], closingMessage: "Sigamos construyendo.", contactDestination: "https://example.com/contact", c3Owner: "C3 owner",
};

test("private content can be published without unavailable artwork or event evidence", () => {
  assert.equal(isRecipientPublishable({ ...approvedRecipient, logo: null, media: [], supportedEvents: [], enabledByEvent: [] }), true);
  assert.equal(isRecipientPublishable({ ...approvedRecipient, contactDestination: null }), false);
  assert.equal(isRecipientPublishable(approvedRecipient), true);
});

test("a new access link can only be issued after the private story is editorially approved", () => {
  assert.equal(isRecipientContentApproved({ ...approvedRecipient, tokenHash: null, active: false }), true);
  assert.equal(isRecipientContentApproved({ ...approvedRecipient, logo: null }), true);
  assert.equal(isRecipientContentApproved({ ...approvedRecipient, media: [{ file: "draft.webp", alt: "Pendiente", status: "pending" }] }), true);
});

test("empty messages and unmatched event claims cannot be published", () => {
  assert.equal(isRecipientContentApproved({ ...approvedRecipient, welcomeMessage: " " }), false);
  assert.equal(isRecipientContentApproved({ ...approvedRecipient, enabledByEvent: [{ eventId: "other", contribution: "mentors", description: "Mentoría." }] }), false);
});

test("the recipient payload excludes internal fields, draft evidence and unconsented testimonials", () => {
  const presentation = recipientPresentation({ ...approvedRecipient,
    impact: [{ label: "Draft", value: "Secret", status: "pending" }],
    media: [...approvedRecipient.media, { file: "secret.webp", alt: "Private draft", status: "pending" }],
    testimonials: [{ text: "Unconsented", person: "Private person", permission: false }],
  });
  for (const key of ["tokenHash", "active", "c3Owner", "officialName"]) assert.equal(key in presentation, false);
  assert.deepEqual(presentation.impact, []);
  assert.deepEqual(presentation.testimonials, []);
  assert.equal(presentation.media.length, 1);
});
