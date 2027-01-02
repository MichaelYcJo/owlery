// The stand-ins of the screenshot run's login shell (`fixtures/sample-pane.sh`)
// where its daemon runs them: the shell, and beside it the stand-in for
// `claude` and the folder of the one for `gh`, which the shell names by its own
// folder. They are made outside the tree, since Owlery starts no program of a
// linked worktree by its `PATH` or by the login shell's `claude`, and takes the
// one at its place in the main checkout instead (`src/daemon/worktree-starts.ts`).
// A tree that is a linked worktree would so have its stand-ins read from the
// main checkout, which can stand on another commit.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { standInFrom } from "./stand-ins";

/** Makes the stand-ins in `folder`, and gives the shell and the `gh` that the shell's `PATH` names first. */
export function sampleShell(folder: string): { shell: string; gh: string } {
  mkdirSync(join(folder, "sample-gh"), { recursive: true });
  const made = (...name: string[]): string => standInFrom(join(folder, ...name), join(__dirname, "fixtures", ...name));
  made("sample-cli.sh");
  return { shell: made("sample-pane.sh"), gh: made("sample-gh", "gh") };
}
