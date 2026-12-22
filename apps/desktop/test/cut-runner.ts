// The runner of heavy commands (`chain-command-own-ends.ts#run`) in a process
// of its own, so a case of `heavy-run-killed.test.ts` can end that process
// with `SIGKILL`, as a bound that kills a waiting run does. The case bundles
// this file with esbuild, as `build.mjs` bundles the chain command, and runs
// it with Electron's Node in a worktree whose records name the heavy command.
// The arguments are the runner's. `OWLERY_CUT_PLACE` names the folder the
// run's folder is made in, so no case reads the machine's `/tmp`. Where
// `OWLERY_CUT_INSIDE` names a file, the runner's removal of a run's folder
// stops where the system's would be once it has deleted the folder's file
// `command`: it writes that file, and never goes on. Where
// `OWLERY_CUT_NAMED` is set, that removal fails once it has deleted
// `command`, and the process ends itself with `SIGKILL` directly after the
// folder has its first name back. Where
// `OWLERY_CUT_STARTED` is set, the process ends itself with `SIGKILL` once it
// has started the command's shell and before it does anything more.
import childProcess from "node:child_process";
import { existsSync, promises, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chainCommand } from "../src/daemon/chain-command";

const place = process.env.OWLERY_CUT_PLACE;
if (place === undefined || !existsSync(place)) throw new Error("OWLERY_CUT_PLACE names no folder");
const inside = process.env.OWLERY_CUT_INSIDE;
if (inside !== undefined) {
  const { rm } = promises;
  promises.rm = async (path) => {
    await rm(join(String(path), "command"));
    writeFileSync(inside, "");
    // The case's kill ends the process, and the interval keeps it running until then, while the case's folder stands.
    await new Promise<void>((done) => {
      const waiting = setInterval(() => {
        if (existsSync(inside)) return;
        clearInterval(waiting);
        done();
      }, 50);
    });
  };
}
if (process.env.OWLERY_CUT_NAMED !== undefined) {
  const { rename, rm } = promises;
  promises.rm = async (path) => {
    await rm(join(String(path), "command"));
    throw new Error("held");
  };
  let renames = 0;
  promises.rename = async (from, to) => {
    await rename(from, to);
    renames += 1;
    if (renames === 2) process.kill(process.pid, "SIGKILL");
  };
}

if (process.env.OWLERY_CUT_STARTED !== undefined) {
  const { spawn } = childProcess;
  // The runner starts the command's shell with this call and reads the memory of what it started with others.
  childProcess.spawn = ((command: string, ...rest: [string[], childProcess.SpawnOptions]) => {
    const child = spawn(command, ...rest);
    if (command === "/bin/sh") process.kill(process.pid, "SIGKILL");
    return child;
  }) as typeof spawn;
}

void chainCommand(["run", ...process.argv.slice(2)], {
  cwd: process.cwd(),
  env: process.env,
  bundleDir: undefined,
  version: undefined,
  now: Date.now,
  say: (line) => void process.stderr.write(`${line}\n`),
  gateFolderParent: place,
}).then(({ code, err }) => {
  process.stderr.write(err);
  process.exitCode = code;
});
