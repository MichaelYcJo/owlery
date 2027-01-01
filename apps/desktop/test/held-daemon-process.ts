// The stand-in for a daemon that does not answer (`fixtures/held-daemon.cjs`),
// started on a run folder of the case's own, and its end, for the cases of
// `held-daemon.test.ts`, which signal it, and of `held-daemon-guards.test.ts`,
// where nothing the app's side sends reaches a process. Both end what they
// started through the handle of the process and never by an id read from a
// file.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { closeSync, constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

/** What the stand-in does beside taking the hold: whether it writes a `daemon.json` and serves its address, whether the pipe holds its thread, how late it answers a hello, whether it stays at a SIGTERM it heard, whether it writes the line of a stop then, which it does where the case does not say, and what it starts, each a leader of a process group. */
export interface HeldDaemon {
  named?: boolean;
  holds?: boolean;
  answersAfterMs?: number;
  stays?: boolean;
  logs?: boolean;
  children?: { file: string; args: string[] }[];
}

const running = new Set<{ child: ChildProcess; ended: Promise<void> }>();
const folders: string[] = [];

export function runFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), "owlery-held-daemon-"));
  folders.push(folder);
  execFileSync("mkfifo", [join(folder, "pipe")]);
  return folder;
}

/** A process the case started: its id, whether it has ended, and its end by SIGKILL, through its handle, once it is over. */
export interface Started {
  pid: number;
  over: () => boolean;
  ended: Promise<void>;
  end: () => Promise<void>;
}

export function start(file: string, args: string[], env: NodeJS.ProcessEnv = {}): Started {
  const child = spawn(file, args, { env: { ...process.env, ...env }, stdio: "ignore" });
  let over = false;
  const ended = new Promise<void>((resolve) => child.once("exit", () => ((over = true), resolve())));
  const one = { child, ended };
  running.add(one);
  void ended.then(() => running.delete(one));
  return { pid: child.pid as number, over: () => over, ended, end: () => (child.kill("SIGKILL"), ended) };
}

/** Copies a stand-in of `fixtures/` to `dist/daemon.js` under the folder, the place of a daemon's script, since the app takes no process for a daemon whose command line names no such script, and gives the copy's path. */
export function asDaemonScript(folder: string, fixture: string): string {
  const script = join(folder, "dist", "daemon.js");
  mkdirSync(dirname(script), { recursive: true });
  copyFileSync(join(__dirname, "fixtures", fixture), script);
  return script;
}

/** Starts the stand-in on the run folder, and waits until it holds it. */
export async function heldDaemon(runDir: string, given: HeldDaemon = {}): Promise<Started & { children: number[] }> {
  const ws = createRequire(import.meta.url).resolve("ws");
  const one = start(process.execPath, [asDaemonScript(runDir, "held-daemon.cjs")], { ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, HELD_CASE: JSON.stringify({ ws, ...given }) });
  await until(() => (existsSync(join(runDir, "held")) ? true : undefined), "the stand-in's hold");
  return { ...one, children: readFileSync(join(runDir, "children"), "utf8").split(" ").filter(Boolean).map(Number) };
}

/** Lets the thread of a stand-in that `holds` go on, once it stands in the open of its pipe. */
export async function freed(runDir: string): Promise<void> {
  const writer = await until(() => {
    try {
      return openSync(join(runDir, "pipe"), constants.O_WRONLY | constants.O_NONBLOCK);
    } catch (error) {
      // Nobody has it open to read yet.
      if ((error as NodeJS.ErrnoException).code === "ENXIO") return undefined;
      throw error;
    }
  }, "the stand-in at its pipe");
  closeSync(writer);
}

/** How many SIGTERMs the code of the folder's stand-ins heard. */
export const heardSignals = (runDir: string): number => (existsSync(join(runDir, "signals")) ? readFileSync(join(runDir, "signals"), "utf8").length : 0);

/** Ends every process a case started that still runs, and removes its folders. */
export async function endStarted(): Promise<void> {
  const left = [...running];
  for (const { child } of left) child.kill("SIGKILL");
  await Promise.all(left.map(({ ended }) => ended));
  for (const folder of folders.splice(0)) removeFolder(folder);
}
