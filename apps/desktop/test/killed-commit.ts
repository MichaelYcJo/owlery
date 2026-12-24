// A daemon in a process of its own that ends with `SIGKILL` while a git hook
// holds the commit of its chain's judgment, as a crash of the app's daemon
// ends there. The process runs `cut-judgment-daemon.ts`. A case then starts
// another daemon on the same run folder, whose store holds the chain as
// running.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { expect } from "vitest";
import { TOKEN, type standing } from "./chain-run";
import type { Cleanups } from "./chain-work-item";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** Whether a process of that id runs. */
function runs(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Starts the chain of the first work item of `stood`, whose own daemon the
 * case closed, in a daemon in a process of its own, whose orchestrator
 * answers as `judges` names (`cut-judgment-daemon.ts`). It ends that process
 * with `SIGKILL` once a hook holds the commit whose subject is `subject`,
 * then lets the hook go, which refuses the commit, and returns once git and
 * the hook ended.
 */
export async function killedInCommit(cleanups: Cleanups, stood: Awaited<ReturnType<typeof standing>>, subject: string, judges: "settlement" | "route"): Promise<void> {
  const { worktree } = stood.workItems[0]!;
  const hooks = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim();
  const [arrived, released] = [join(hooks, "arrived"), join(hooks, "released")];
  // The hook holds the judgment's commit until the case releases it or its folder is gone, and then refuses it; once released it refuses nothing. It notes its process and git's first, the leader of the group both run in (`worktree-stands.ts#commitRunner`).
  standIn(join(hooks, "commit-msg"), `if [ ! -e '${released}' ] && [ "$(head -n 1 "$1")" = "${subject}" ]; then echo "$$ $PPID" > '${arrived}.new'; mv '${arrived}.new' '${arrived}'; while [ ! -e '${released}' ] && [ -d '${hooks}' ]; do sleep 0.02; done; exit 1; fi\nexit 0`);
  const held = (): number[] => (existsSync(arrived) ? readFileSync(arrived, "utf8").trim().split(" ").map(Number) : []);
  const script = join(stood.made.base, "cut-judgment-daemon.js");
  await build({ entryPoints: [ownPath("apps/desktop/test/cut-judgment-daemon.ts", __filename)], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "warning", external: ["node-pty", "ws", "bufferutil", "utf-8-validate"] });
  const daemon = spawn(process.execPath, [script], {
    env: { ...process.env, NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_CUT_RUN: stood.runDir, OWLERY_CUT_WORKTREES: stood.made.root, OWLERY_CUT_GH: stood.gh.gh[0], OWLERY_CUT_TOKEN: TOKEN, OWLERY_CUT_JUDGES: judges },
    stdio: ["pipe", "pipe", "inherit"],
  });
  const over = (): boolean => daemon.exitCode !== null || daemon.signalCode !== null;
  // Whatever failed, the daemon's process closes at the end of its input, once the hook is let go, and is killed where it does not; and git and the hook have ended before the folder goes.
  cleanups.push(async () => {
    writeFileSync(released, "");
    daemon.stdin.end();
    await until(() => over() || undefined, "the end of the daemon's process").catch(() => daemon.kill("SIGKILL"));
    await until(() => (held().some(runs) ? undefined : true), "the end of git and its hook");
  });
  let said = "";
  daemon.stdout.on("data", (text: Buffer) => (said += text.toString("utf8")));
  const pids = await until(
    () => {
      if (over() || said.includes("refused")) throw new Error(`the daemon's process started no chain: ${said}`);
      return held().length === 2 ? held() : undefined;
    },
    "the hook that holds the judgment's commit",
  );
  daemon.kill("SIGKILL");
  await until(() => over() || undefined, "the daemon's end");
  expect([daemon.signalCode, pids.map(runs)]).toEqual(["SIGKILL", [true, true]]);
  writeFileSync(released, "");
  await until(() => (pids.some(runs) ? undefined : true), "the end of git and its hook");
}
