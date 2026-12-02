// What the "New work item" form does at Create for one issue picked, once a
// person chose it and asked it to be remembered, kept by the main process in
// `create-choice.json` in the app's user data folder. It is this client's own
// choice, like the editor's (./editor), so the daemon neither keeps nor reads
// it. Nothing here is Electron's, so the cases run without it.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { writeWholeFile } from "../daemon/whole-file";

const FILE = "create-choice.json";

/** What a value names as a remembered choice: a non-empty string, the hand-over's `"hand-over"` or the name of a kind of pane as the daemon sends it, as it is. Anything else is no choice. Whether a kind of pane is one the daemon offers is the window's to judge, since only it holds the daemon's kinds (../renderer/view/create-choice, `rememberedOption`). */
export function createChoice(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

/** The choice `create-choice.json` keeps, or null where none was kept, where the file is not JSON, where it holds no `create`, and where its `create` is no choice `createChoice` reads. Each read goes to the file, so a choice another process of the app kept is the one read. */
export function readCreateChoice(userData: string): string | null {
  try {
    return createChoice((JSON.parse(readFileSync(join(userData, FILE), "utf8")) as { create?: unknown } | null)?.create);
  } catch {
    return null;
  }
}

/** Keeps a choice in `create-choice.json`, readable by the user alone and never half-written, or forgets it where `value` is null, and answers whether it was kept: a value that is neither null nor a choice `createChoice` reads is not kept, and a write the disk refuses is not either. The choice kept before stands in both. */
export function writeCreateChoice(userData: string, value: unknown): boolean {
  const chosen = value === null ? null : createChoice(value);
  if (value !== null && chosen === null) return false;
  try {
    writeWholeFile(join(userData, FILE), JSON.stringify({ create: chosen }));
    return true;
  } catch {
    return false;
  }
}
