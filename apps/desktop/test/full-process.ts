// A process with no file descriptor left that starts a git through
// `src/daemon/bounded-git.ts`, in a process of its own, since a full one can
// open nothing. The case of `bounded-git.test.ts` bundles this file with
// esbuild and runs it with Electron's Node, under a limit of the shell's on
// the descriptors. It prints what the call was refused with, a moment later,
// so an error nobody hears has ended the process by then.
import { openSync, writeSync } from "node:fs";
import { execGit } from "../src/daemon/bounded-git";

try {
  for (;;) openSync("/dev/null", "r");
} catch {
  // No descriptor is left.
}
execGit(["--version"], { cwd: "/", encoding: "utf8" }, (error) => {
  // The console would open its pipe with a descriptor more.
  setTimeout(() => writeSync(1, `refused: ${String(error?.message)}\n`), 50);
});
