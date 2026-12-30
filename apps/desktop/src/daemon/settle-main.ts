// The entry `scripts/settle.mjs` bundles and runs: the release's settle, run
// in the folder pnpm starts it in, with the flags after the script's name. Its
// gits lead groups of their own (`bounded-git.ts`), so a signal the terminal
// sends to end the command does not reach them: the command ends them first.
import { command } from "./settle";
import { killUnderWay } from "./under-way";

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
  process.once(signal, () => {
    // Each only reads, so none leaves a lock behind.
    killUnderWay();
    process.kill(process.pid, signal);
  });
}

void command(process.argv.slice(2), process.cwd(), {
  out: (text) => process.stdout.write(text),
  err: (text) => process.stderr.write(text),
}).then((code) => {
  process.exitCode = code;
});
