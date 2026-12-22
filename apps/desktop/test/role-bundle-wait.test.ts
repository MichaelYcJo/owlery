// layer: process
// The wait on a long run that the role bundle's `skills/verify/SKILL.md`
// states: the cases take the command that starts a run and the command that
// waits on it from the file in the tree, put paths and a command in place of
// their placeholders, and run both on real processes, under `/bin/sh` and
// `/bin/zsh`. A stand-in `sleep`, first on the wait's `PATH`, notes each
// sleep the wait takes and sleeps a short time, so a case reads by the count
// of notes whether a wait ended before its bound or at it.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** The bound of the stated wait and the time one of its sleeps names, both in seconds. */
const BOUND_S = 540;
const STEP_S = 5;

/** The count of sleeps a wait takes where it runs to its bound. */
const AT_BOUND = BOUND_S / STEP_S;

/** The two commands of the verify skill's paragraph on a long run, the one that starts a run and the one that waits on it: its first two fenced blocks. */
function stated(): { start: string; wait: string } {
  const text = readFileSync(join(BUNDLE, "skills/verify/SKILL.md"), "utf8");
  const at = text.indexOf("**A run that lasts longer than one call may run starts in the background");
  expect(at, "the verify skill holds the paragraph on a long run").toBeGreaterThanOrEqual(0);
  const [start, wait] = [...text.slice(at).matchAll(/^```\n([\s\S]*?)\n```$/gmu)].map(([, command]) => command!);
  return { start: start!, wait: wait! };
}

describe.each(["/bin/sh", "/bin/zsh"])("the wait on a long run the verify skill states, under %s", (shell) => {
  let folder = "";
  const children: ChildProcess[] = [];

  afterEach(async () => {
    // Each child leads a group of its own, so the group's end takes what the child started with it.
    for (const child of children.splice(0)) {
      if (child.exitCode !== null || child.signalCode !== null) continue;
      process.kill(-child.pid!, "SIGKILL");
      await until(() => child.exitCode ?? child.signalCode ?? undefined, `process ${String(child.pid)} to end`);
    }
    removeFolder(folder);
  });

  /** A scratch folder with a stand-in `sleep` that notes each call and sleeps `seconds`. */
  function world(seconds: string): { pid: string; exit: string; slept: () => number; fill: (command: string) => string; run: (command: string) => ChildProcess } {
    // The path holds a space, as a role session's scratch folder does under `Application Support`.
    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery wait-")));
    mkdirSync(join(folder, "bin"));
    const notes = join(folder, "slept");
    standIn(join(folder, "bin", "sleep"), `echo "$@" >> '${notes}'\nexec /bin/sleep ${seconds}`);
    // The run: it ends with the code 3 once the file `go` stands, or once its folder is gone.
    const job = standIn(join(folder, "job"), `while [ ! -f '${folder}/go' ] && [ -d '${folder}' ]; do /bin/sleep 0.05; done\necho done\nexit 3`);
    return {
      pid: join(folder, "run.pid"),
      exit: join(folder, "run.exit"),
      slept: () => (existsSync(notes) ? readFileSync(notes, "utf8").split("\n").length - 1 : 0),
      fill: (command) => command.replaceAll("<scratch>", folder).replaceAll("<run>", "run").replace("<command>", `"${job}"`),
      run: (command) => {
        const child = spawn(shell, ["-c", command], { env: { PATH: `${join(folder, "bin")}:/usr/bin:/bin` }, stdio: "ignore", detached: true });
        children.push(child);
        return child;
      },
    };
  }

  /** The exit code of `child` once it has ended, or its signal where a signal ended it. */
  const ended = (child: ChildProcess): Promise<number | string> => until(() => child.exitCode ?? child.signalCode ?? undefined, `process ${String(child.pid)} to end`);

  /** A run started by the stated command, once its PID file holds its line, and a wait on it that has taken its first sleep. */
  async function waiting(scratch: ReturnType<typeof world>): Promise<{ run: ChildProcess; wait: ChildProcess }> {
    const { start, wait } = stated();
    const run = scratch.run(scratch.fill(start));
    await until(() => (existsSync(scratch.pid) && readFileSync(scratch.pid, "utf8").endsWith("\n") ? true : undefined), "the run's PID in its file");
    const held = scratch.run(scratch.fill(wait));
    await until(() => (scratch.slept() > 0 ? true : undefined), "the wait's first sleep", { read: () => held.exitCode });
    return { run, wait: held };
  }

  it("ends the wait once the run ends, with the run's exit code in its file (S8 of #1791)", async () => {
    const scratch = world("0.1");
    const { wait } = await waiting(scratch);
    expect(existsSync(scratch.exit)).toBe(false);
    writeFileSync(join(folder, "go"), "");
    expect(await ended(wait)).toBe(0);
    expect(readFileSync(scratch.exit, "utf8")).toBe("3\n");
    expect(readFileSync(join(folder, "run.txt"), "utf8")).toBe("done\n");
    expect(scratch.slept()).toBeLessThan(AT_BOUND);
  });

  it("ends the wait with no sleep where the exit-code file stands, though the run's PID still runs (S8 of #1791)", async () => {
    const scratch = world("0");
    writeFileSync(scratch.pid, "1\n");
    writeFileSync(scratch.exit, "0\n");
    const wait = scratch.run(scratch.fill(stated().wait));
    expect(await ended(wait)).toBe(0);
    expect(scratch.slept()).toBe(0);
  });

  it("ends the wait before its bound where the run was killed before its last act, and no exit-code file stands (S9 of #1791)", async () => {
    const scratch = world("0.1");
    const { run, wait } = await waiting(scratch);
    process.kill(-run.pid!, "SIGKILL");
    expect(await ended(wait)).toBe(0);
    expect(existsSync(scratch.exit)).toBe(false);
    expect(scratch.slept()).toBeLessThan(AT_BOUND);
  });

  it("goes on to its bound, and ends there, where `kill -0` is refused for a PID that runs, as for the PID 1 (S10 of #1791)", async () => {
    const scratch = world("0");
    writeFileSync(scratch.pid, "1\n");
    const wait = scratch.run(scratch.fill(stated().wait));
    expect(await ended(wait)).toBe(0);
    expect(scratch.slept()).toBe(AT_BOUND);
  });
});
