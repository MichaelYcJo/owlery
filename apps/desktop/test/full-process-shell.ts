// A process with no file descriptor left that asks the login shell for its
// `PATH` through `src/daemon/login-shell.ts`, as `full-process.ts` starts a
// git: `login-shell.test.ts` bundles it and runs it in a process of its own.
import { openSync, writeSync } from "node:fs";
import { askShell, inLoginShell, PATH_SCRIPT } from "../src/daemon/login-shell";

const env = { SHELL: "/bin/sh", HOME: "/var/empty", PATH: "/usr/bin:/bin" };
try {
  for (;;) openSync("/dev/null", "r");
} catch {
  // No descriptor is left.
}
void askShell(inLoginShell(env, PATH_SCRIPT), env, 10_000).then(({ unstarted }) => {
  // The console would open its pipe with a descriptor more. An error nobody hears has ended the process by then.
  setTimeout(() => writeSync(1, `unstarted: ${String(unstarted)}\n`), 50);
});
