// A hold for the cases of the order inside the stand-ins for `gh` that
// publish through `stand-in-answers.ts`: `stand-in-answers.test.ts` and
// `github-stand-in.test.ts`. It holds a call at the first outside command the
// call runs once its note stands, which is the call's first print where it
// took its answer before its note, and its take where it noted itself first.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { standIn } from "./stand-ins";

/** The commands a stand-in runs in its take or in its print, each with the program it stands in for. */
const HELD = [
  ["cat", "/bin/cat"],
  ["readlink", "/usr/bin/readlink"],
  ["mv", "/bin/mv"],
] as const;

/**
 * A folder under `base`, to stand first on a call's `PATH`, with a `cat`, a
 * `readlink` and a `mv` that hold the first of their runs made once the
 * stand-in's notes file `calls` holds a note, until `release` or until the
 * folder is gone, and then do what the command does; `arrived` says that
 * such a run came. A stand-in that takes its answer before its note runs its
 * take unheld and is held at its first print; one that notes first is held
 * inside its take, so an answer set at the hold reaches the noted call. The
 * release is pushed to `cleanups` too.
 */
export function heldAfterNote(base: string, calls: string, cleanups: (() => void)[]): { bin: string; arrived: () => boolean; release: () => void } {
  const bin = join(base, "held-after-note");
  const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
  mkdirSync(bin);
  for (const [name, real] of HELD) {
    standIn(join(bin, name), `if [ -s '${calls}' ] && [ ! -e '${arrived}' ]; then /usr/bin/touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; fi\nexec ${real} "$@"`);
  }
  const release = () => writeFileSync(released, "");
  cleanups.push(release);
  return { bin, arrived: () => existsSync(arrived), release };
}
