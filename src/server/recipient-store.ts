import { readFileSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import drafts from "./private/recipients.json" with { type: "json" };
import { RecipientListSchema } from "./recipient-schema.ts";

export function recipientFile(): string {
  const file = resolve(/* turbopackIgnore: true */ process.env.REWIND_RECIPIENTS_FILE || "src/server/private/recipients.json");
  const fromPublic = relative(resolve("public"), file);
  const outsidePublic = isAbsolute(fromPublic) || fromPublic === ".." || fromPublic.startsWith(`..${sep}`);
  if (!outsidePublic) throw new Error("Recipient configuration must stay outside public/.");
  return file;
}

export function readRecipientRecords() {
  if (process.env.REWIND_RECIPIENTS_JSON !== undefined) {
    if (process.env.REWIND_RECIPIENTS_FILE) throw new Error("Set only one recipient configuration source.");
    let records: unknown;
    try {
      records = JSON.parse(process.env.REWIND_RECIPIENTS_JSON);
    } catch {
      throw new Error("Invalid recipient configuration JSON.");
    }
    return RecipientListSchema.parse(records);
  }
  return RecipientListSchema.parse(process.env.REWIND_RECIPIENTS_FILE ? JSON.parse(readFileSync(/* turbopackIgnore: true */ recipientFile(), "utf8")) : drafts);
}
