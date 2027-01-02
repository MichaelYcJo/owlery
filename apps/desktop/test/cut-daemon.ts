// The daemon of `pnpm run role:run:cut` (`role-session.test.ts`), of the
// crash of `pnpm run role:stopped` and of `pnpm run role:run:left`
// (`role-session-stopped.test.ts`), and of the cases of the last one's steps
// (`role-session-left.test.ts`), in a
// process of its own, so the case can end that process with `SIGKILL` while a
// crafter session the daemon started works, as a crash or `kill -9` ends the
// app's daemon. Each case bundles this file with esbuild and runs it with
// Electron's Node, the Node the daemon ships on. The environment names the
// run folder (`OWLERY_CUT_RUN`), the folder the worktrees are made in
// (`OWLERY_CUT_WORKTREES`), the role bundle (`OWLERY_CUT_BUNDLE`) and the
// token (`OWLERY_CUT_TOKEN`), and where a stand-in takes the place of Claude
// Code, the signature its program satisfies (`OWLERY_CLAUDE_SIGNATURE`). Every role session is the person's own CLI,
// found through their login shell, as the app's daemon launches it
// (`daemon/main.ts`). Once the daemon listens, the process prints its port as
// one line of JSON; each line of its input then names a work item whose
// chain it starts as the person's start does (`Daemon#startChain`), and it
// prints one line of JSON for each start: `started` with the id, or
// `refused` with the sentence. The line `close` closes the daemon
// (`Daemon#close`): the process prints `closing` once the close has begun, and
// ends once it is over.
import { join } from "node:path";
import { createInterface } from "node:readline";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { takeSignature } from "../src/daemon/claude-program";
import { Daemon } from "../src/daemon/daemon";
import { writeDiscovery } from "../src/daemon/discovery";
import { PANE_KINDS } from "../src/daemon/pane-kinds";

/** The value of the variable `name`, and the process's end with code 2 where it is not set. */
function needed(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") {
    console.error(`${name} is not set`);
    process.exit(2);
  }
  return value;
}

const said = (value: unknown): void => void process.stdout.write(`${JSON.stringify(value)}\n`);

async function main(): Promise<void> {
  const runDir = needed("OWLERY_CUT_RUN");
  const bundleDir = needed("OWLERY_CUT_BUNDLE");
  const token = needed("OWLERY_CUT_TOKEN");
  const signature = takeSignature(process.env);
  const daemon = new Daemon({
    token,
    runDir,
    paneKinds: PANE_KINDS,
    roleAdapter: claudeAdapter(process.env, { bundleDir, rulesDir: join(runDir, "roles"), ...(signature === undefined ? {} : { signature }) }),
    commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }),
    worktreesRoot: needed("OWLERY_CUT_WORKTREES"),
    bundleDir,
  });
  const port = await daemon.listen(0);
  writeDiscovery(runDir, { port, token, pid: process.pid });
  said({ port });
  for await (const line of createInterface({ input: process.stdin })) {
    if (line === "close") {
      const closed = daemon.close();
      said({ closing: true });
      await closed;
      process.exit(0);
    }
    const id = Number(line);
    daemon.startChain(id, true).then(
      () => said({ started: id }),
      (error: unknown) => said({ refused: error instanceof Error ? error.message : String(error) }),
    );
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
