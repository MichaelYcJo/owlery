// The launcher `scripts/test-in-electron.mjs` copied into a tree of a case's
// own, with each module of its folder it imports at any depth. The list is
// read from the import lines of each module copied, so a module the launcher
// comes to import is copied with it: a tree whose list was written by hand
// missed `kept-failures.mjs`, and its launcher failed at that import
// (issue #1517). Each module is reached through `ownPath`, so
// `PATH_READERS` of `scripts/suite-reads.mjs` names each test file that
// copies the launcher among each module's readers, and `ownPath` throws with
// the line to add for a module it does not name.
import { cpSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ownPath } from "./own-repository";

/** The names of the modules of its own folder that a module's text imports or exports from, in their order. */
export function importedBeside(text: string): string[] {
  return [...text.matchAll(/^\s*(?:import|export)\b[^;]*?\bfrom\s+"\.\/([^"/]+\.mjs)"/gm)].map((match) => match[1] ?? "");
}

/**
 * Copies the launcher and each module of `apps/desktop/scripts` it imports,
 * at any depth, into the folder `scripts`, made where it is not there, each
 * reached through `ownPath` for `reader`, the test file that copies them (its
 * `__filename`). It gives the copied launcher's path.
 */
export function copyLauncher(scripts: string, reader: string): string {
  mkdirSync(scripts, { recursive: true });
  const copied = new Set<string>();
  const waiting = ["test-in-electron.mjs"];
  for (let name = waiting.shift(); name !== undefined; name = waiting.shift()) {
    if (copied.has(name)) continue;
    copied.add(name);
    const source = ownPath(`apps/desktop/scripts/${name}`, reader);
    cpSync(source, join(scripts, name));
    waiting.push(...importedBeside(readFileSync(source, "utf8")));
  }
  return join(scripts, "test-in-electron.mjs");
}
