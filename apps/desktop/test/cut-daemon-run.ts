// Runs the daemon of `cut-judgment-daemon.ts` in a process of its own on a
// world of `chain-run.ts#standing`, for a client to connect to, or ends it
// with `SIGKILL` while git is held in a commit of its chain, before that
// commit stands or right after, as a crash ends the app's daemon.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { TOKEN, type standing } from "./chain-run";
import { untilStored } from "./chain-stages";
import type { Cleanups } from "./chain-work-item";
import { gitThat } from "./hanging-hook";
import { ownPath } from "./own-repository";
import { git } from "./repositories";
import { signsThrough } from "./signing-program";
import { until } from "./waits";

/** What the roles of the daemon's process answer (`cut-judgment-daemon.ts`). */
export type CutRoles = "settles" | "leaves" | "asks" | "fails" | "judges" | "answers";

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
 * Has the program that signs commits hold each one whose subject is
 * `subject` until `release` is called or its folder is gone, and then refuse
 * it; once released it refuses nothing. It gives the ids of that program's
 * process and of git's, the leader of the group both run in
 * (`bounded-git.ts#commitRunner`), once the program holds a commit. Where
 * `stands` is given, no program of git's holds it: a `git` before the real
 * one on the path does, once the commit stands, and both ids are its own. The
 * case that asks for it takes that `git` off the path by what it is given,
 * its cleanups and the folder that `git` is written into.
 */
export function holdsCommitOf(worktree: string, subject: string, stands?: { cleanups: Cleanups; base: string }): { held: () => number[]; release: () => void; over: () => Promise<true> } {
  const place = git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  const [arrived, released] = [join(place, "arrived"), join(place, "released")];
  const holds = `echo "$$ ${stands ? "$$" : "$PPID"}" > '${arrived}.new'; mv '${arrived}.new' '${arrived}'; while [ ! -e '${released}' ] && [ -d '${place}' ]; do sleep 0.02; done; exit 1`;
  if (stands) gitThat(stands.cleanups, stands.base, '[ "$1" = commit ]', `code=$?; if [ ! -e '${released}' ] && [ "$(git log -1 --format=%s)" = "${subject}" ]; then ${holds}; fi; exit $code`);
  else signsThrough(worktree, `if [ ! -e '${released}' ] && [ "$subject" = "${subject}" ]; then ${holds}; fi`);
  const held = (): number[] => (existsSync(arrived) ? readFileSync(arrived, "utf8").trim().split(" ").map(Number) : []);
  return { held, release: () => writeFileSync(released, ""), over: () => until(() => (held().some(runs) ? undefined : (true as const)), "the end of git and of what held it") };
}

/** Starts the daemon's process on the run folder of `stood`, whose own daemon the case closed, and gives it with whether it is over and what it said so far. */
async function daemonProcess(stood: Awaited<ReturnType<typeof standing>>, given: CutRoles) {
  const script = join(stood.made.base, "cut-judgment-daemon.js");
  await build({ entryPoints: [ownPath("apps/desktop/test/cut-judgment-daemon.ts", __filename)], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "warning", external: ["node-pty", "ws", "bufferutil", "utf-8-validate"] });
  const daemon = spawn(process.execPath, [script], {
    env: { ...process.env, NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_CUT_RUN: stood.runDir, OWLERY_CUT_WORKTREES: stood.made.root, OWLERY_CUT_GH: stood.gh.gh[0], OWLERY_CUT_TOKEN: TOKEN, OWLERY_CUT_ROLES: given },
    stdio: ["pipe", "pipe", "inherit"],
  });
  let said = "";
  daemon.stdout.on("data", (text: Buffer) => (said += text.toString("utf8")));
  return { daemon, over: (): boolean => daemon.exitCode !== null || daemon.signalCode !== null, said: () => said };
}

/** Ends the input of the daemon's process, at whose end it closes the daemon, and kills it where it does not end. */
async function closed({ daemon, over }: Awaited<ReturnType<typeof daemonProcess>>): Promise<void> {
  daemon.stdin.end();
  await until(() => over() || undefined, "the end of the daemon's process").catch(() => daemon.kill("SIGKILL"));
}

/** The address of the daemon's process on the run folder of `stood`, whose own daemon the case closed, once it asked for the start of work item 1's chain, whether the start was made or refused. A cleanup closes the daemon. */
export async function listensApart(cleanups: Cleanups, stood: Awaited<ReturnType<typeof standing>>, given: CutRoles): Promise<string> {
  const own = await daemonProcess(stood, given);
  cleanups.push(() => closed(own));
  const line = await until(
    () => {
      if (own.over()) throw new Error(`the daemon's process ended: ${own.said()}`);
      return own.said().split("\n").slice(0, -1)[0];
    },
    "the line of the daemon's process",
  );
  const { port } = JSON.parse(line) as { port: number };
  return `ws://127.0.0.1:${String(port)}`;
}

/**
 * Starts the daemon's process on the run folder of `stood`, whose own daemon
 * the case closed, waits until the commit of its chain with the subject given
 * is held, ends the process with `SIGKILL`, sees that git and what holds it
 * outlive it, and then has the commit refused, so the worktree stands as the
 * daemon left it, with no commit. Where `stands` is given git is held once
 * that commit stands, so the branch holds it.
 */
export async function killedAt(cleanups: Cleanups, stood: Awaited<ReturnType<typeof standing>>, at: { worktree: string; subject: string; roles: CutRoles; stands?: true }): Promise<void> {
  const hold = holdsCommitOf(at.worktree, at.subject, at.stands && { cleanups, base: stood.made.base });
  const own = await daemonProcess(stood, at.roles);
  const { daemon, over } = own;
  // Whatever failed, the daemon's process closes at the end of its input, once git is let go, and is killed where it does not; and git and what held it have ended before the folder goes.
  cleanups.push(async () => {
    hold.release();
    await closed(own);
    await hold.over();
  });
  const pids = await untilStored(
    stood.runDir,
    () => {
      if (over() || own.said().includes("refused")) throw new Error(`the daemon's process started no chain: ${own.said()}`);
      return hold.held().length === 2 ? hold.held() : undefined;
    },
    `the commit "${at.subject}", held`,
  );
  daemon.kill("SIGKILL");
  await until(() => over() || undefined, "the daemon's end");
  if (daemon.signalCode !== "SIGKILL" || !pids.every(runs)) throw new Error(`the daemon's process ended by ${String(daemon.signalCode)}, and git and what holds it run: ${pids.map(runs).join(", ")}`);
  hold.release();
  await hold.over();
}
