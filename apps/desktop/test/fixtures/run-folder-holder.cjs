// A process that takes the hold of the run folder `OWLERY_RUN_DIR` names, as
// the daemon does, and stands in for one that holds it: it answers nobody and
// writes no `daemon.json`. It opens the file with the two flags of macOS's
// lock that `src/daemon/run-folder-hold.ts` opens it with, so the case reads
// the daemon's code against the system's lock and not against itself.
// `OWLERY_HOLDER_CHILD=1` has it start a process that outlives it, whose id
// it writes into the file `child`, and `OWLERY_HOLDER_UNNAMED=1` has it leave
// its own id out of `daemon.lock`. It writes `held` once it holds the folder,
// and ends by itself `OWLERY_HOLDER_MS` after, or two minutes after where that
// is not set.
const { spawn } = require("node:child_process");
const { constants, openSync, writeFileSync, writeSync } = require("node:fs");
const { join } = require("node:path");

const runDir = process.env.OWLERY_RUN_DIR;
const descriptor = openSync(join(runDir, "daemon.lock"), constants.O_RDWR | constants.O_CREAT | constants.O_TRUNC | constants.O_NONBLOCK | 0x20, 0o600);
if (process.env.OWLERY_HOLDER_UNNAMED !== "1") writeSync(descriptor, `${process.pid}\n`);
if (process.env.OWLERY_HOLDER_CHILD === "1") {
  const child = spawn("/bin/sleep", ["120"], { detached: true, stdio: "ignore" });
  child.unref();
  writeFileSync(join(runDir, "child"), String(child.pid));
}
writeFileSync(join(runDir, "held"), "");
setTimeout(() => process.exit(0), Number(process.env.OWLERY_HOLDER_MS ?? 120_000));
