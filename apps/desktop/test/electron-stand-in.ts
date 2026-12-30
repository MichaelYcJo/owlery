// A stand-in for the Electron the launcher `scripts/test-in-electron.mjs`
// starts vitest with, for a case that starts the launcher and reads what it
// does before, beside and after vitest, with no run of vitest.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { standIn } from "./stand-ins";

/** The first lines of a stand-in's body that name the run's folder in its arguments, as the arguments or the environment of vitest's own process do: the stand-in is a shell, whose environment macOS does not show. It starts itself anew in the same process. */
export const NAMES_ITS_RUN = 'if [ "${1-}" != in-run ]; then exec "$0" in-run "$OWLERY_TEST_APP" "$@"; fi';

/** Makes in the folder `dist` a stand-in for Electron that runs `body`, where `require("electron")` looks when `ELECTRON_OVERRIDE_DIST_PATH` names `dist`: the package's path.txt where that stands, and `electron` where it does not. It gives `dist`. */
export function electronAt(dist: string, body: string): string {
  const pathFile = join(dirname(createRequire(import.meta.url).resolve("electron")), "path.txt");
  const electron = join(dist, existsSync(pathFile) ? readFileSync(pathFile, "utf8") : "electron");
  mkdirSync(dirname(electron), { recursive: true });
  standIn(electron, body);
  return dist;
}
