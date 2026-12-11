// layer: process
// The broad gate's run: one command handed to `/bin/sh -c` with no terminal,
// what it printed, and the end of its process group at a stop; the listing of
// the test files that read given paths; and the path the login shell prints.
// Every command is a stand-in the case writes, run in a temporary folder: no
// case runs a repository's own check, and none asks the person's own login
// shell. The environment a gate's command is given stands in
// `gate-environment.test.ts`, and the daemon's run of a gate in
// `daemon-gate.test.ts`.
import { existsSync, mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GATE_KILL_AFTER_MS, GATE_LIMIT_MS, GATE_OUTPUT_CHARS, LISTING_LIMIT_MS, PATH_SCRIPT, loginPath, outputCut, runListing, startGate } from "../src/daemon/gate";
import { alive } from "./built-app";
import { recordReading } from "./recorded-times";
import { removeFolder } from "./remove-folder";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) removeFolder(folder);
});

/** A temporary folder, by its real path, which `pwd -P` prints. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-")));
  folders.push(made);
  return made;
}

const ENV = { PATH: "/usr/bin:/bin" };

/** A file's text once the file stands with a line in it. */
async function written(file: string): Promise<string> {
  return until(() => (existsSync(file) && readFileSync(file, "utf8").includes("\n") ? readFileSync(file, "utf8") : undefined), `a line written to ${file}`);
}

/** Waits until none of the processes runs. */
const gone = (pids: readonly number[]): Promise<true> => until(() => (pids.some(alive) ? undefined : true), "the command's processes ended", { read: () => pids.filter(alive) });

describe("a broad gate's command", () => {
  it("runs through /bin/sh in the folder given, with no terminal on its input or on either output stream, an input that reads as ended, and the environment given and no other", async () => {
    const cwd = folder();
    const command = 'pwd -P; for fd in 0 1 2; do if [ -t $fd ]; then echo "$fd terminal"; else echo "$fd none"; fi; done; cat; echo "read ended"; env | grep -E "^(GIVEN|HOME|TERM)="';
    const end = await startGate({ command, cwd, env: { ...ENV, GIVEN: "given" } }).ended;
    expect(end).toEqual({ exitCode: 0, signal: null, error: null, output: `${cwd}\n0 none\n1 none\n2 none\nread ended\nGIVEN=given\n` });
  });

  it("hands the whole line to the shell, gives the code the line exits with, and keeps what it printed on both streams", async () => {
    const end = await startGate({ command: "echo out && echo err >&2 && false || exit 3", cwd: folder(), env: ENV }).ended;
    expect(end).toEqual({ exitCode: 3, signal: null, error: null, output: "out\nerr\n" });
  });

  it("leads a process group of its own, which is not the group of the process that started it", async () => {
    const end = await startGate({ command: "echo $$; ps -o pgid= -p $$", cwd: folder(), env: ENV }).ended;
    const [pid, group] = end.output.trim().split(/\s+/u).map(Number);
    expect(end.exitCode).toBe(0);
    expect(group).toBe(pid);
    expect(pid).not.toBe(process.pid);
  });

  it("keeps the last characters of a longer output, as many as the bound, and all of a shorter one, and a kept text is cut where it is as long as the bound", async () => {
    const long = await startGate({ command: "printf 'abcdefghij'; sleep 0.2; printf 'klmno' >&2", cwd: folder(), env: ENV, outputChars: 8 }).ended;
    expect(long.output).toBe("hijklmno");
    expect(outputCut(long.output, 8)).toBe(true);
    const short = await startGate({ command: "printf 'abcdefg'", cwd: folder(), env: ENV, outputChars: 8 }).ended;
    expect(short.output).toBe("abcdefg");
    expect(outputCut(short.output, 8)).toBe(false);
    expect([outputCut("x".repeat(GATE_OUTPUT_CHARS - 1)), outputCut("x".repeat(GATE_OUTPUT_CHARS))]).toEqual([false, true]);
    expect(GATE_OUTPUT_CHARS).toBe(262_144);
  });

  it("ends the command's process group at a stop: the shell and the process it started have both exited, and the end names the signal", async () => {
    const cwd = folder();
    const gate = startGate({ command: "sleep 30 & echo $! > child; echo $$ > shell; wait", cwd, env: ENV });
    const pids = [Number(await written(join(cwd, "child"))), Number(await written(join(cwd, "shell")))];
    expect(pids.map(alive)).toEqual([true, true]);
    await gate.stop();
    expect(await gate.ended).toMatchObject({ exitCode: null, signal: "SIGTERM", error: null });
    await gone(pids);
    // A stop of a command that has ended signals nothing and settles.
    await gate.stop();
  });

  it("kills the group where the command has not exited once the wait after the signal is over", async () => {
    const cwd = folder();
    // An ignored signal stays ignored in what the shell starts. The shell replaces itself with a `sleep`, so the group's leader ignores the signal and only the kill ends it: a shell that rested on `wait` could see that builtin return and exit 0 on its own, which a broad gate under load once read (#477).
    const gate = startGate({ command: "trap '' TERM; sleep 30 & echo $! > child; echo $$ > shell; exec sleep 30", cwd, env: ENV, killAfterMs: 200 });
    const pids = [Number(await written(join(cwd, "child"))), Number(await written(join(cwd, "shell")))];
    const before = Date.now();
    await gate.stop();
    // The wait is the one the caller gave, and not the two seconds of a daemon's stop.
    const took = Date.now() - before;
    recordReading("the milliseconds the stop took to kill the group after the caller's wait", took);
    expect(took).toBeGreaterThanOrEqual(190);
    expect(took).toBeLessThan(GATE_KILL_AFTER_MS);
    expect(await gate.ended).toMatchObject({ exitCode: null, signal: "SIGKILL" });
    await gone(pids);
    expect([GATE_KILL_AFTER_MS, GATE_LIMIT_MS]).toEqual([2000, 60 * 60_000]);
  });

  it("ends once the shell has exited, whatever a process it left behind holds of the streams, and keeps nothing that process prints later", async () => {
    const cwd = folder();
    // An end that waited for the streams would hold the line the left process prints two seconds on.
    const end = await startGate({ command: "(sleep 2; echo late) & echo $! > child; echo done", cwd, env: ENV }).ended;
    expect(end).toEqual({ exitCode: 0, signal: null, error: null, output: "done\n" });
    await gone([Number(await written(join(cwd, "child")))]);
  });

  it("ends with why no process started where the folder does not stand, and a stop of it settles", async () => {
    const gate = startGate({ command: "true", cwd: join(folder(), "gone"), env: ENV });
    const end = await gate.ended;
    expect(end).toMatchObject({ exitCode: null, signal: null, output: "" });
    expect(end.error).toMatch(/ENOENT/u);
    await gate.stop();
  });
});

describe("the listing of the test files that read given paths (#472)", () => {
  it("runs the command once in the folder given with each path one word after it, quoted for the shell, and gives its exit code and what it printed", async () => {
    const cwd = folder();
    const end = await runListing({ command: "printf '%s|'", paths: ["src/my part.ts", "it's.ts", "$HOME;x"], cwd, env: ENV });
    expect(end).toEqual({ exitCode: 0, output: "src/my part.ts|it's.ts|$HOME;x|" });
    expect(await runListing({ command: "echo none >&2; exit 4", paths: [], cwd, env: ENV })).toEqual({ exitCode: 4, output: "none\n" });
  });

  it("ends the command once its limit has passed, and once the signal it was given is aborted, and gives no code then; starts nothing where the signal was aborted before; and gives 127 with the system's words where no process starts", async () => {
    expect(LISTING_LIMIT_MS).toBe(120_000);
    const cwd = folder();
    // A command that was not ended ends after its sleep with a code of 0.
    const LIMIT_MS = 200;
    const listed = Date.now();
    expect(await runListing({ command: "echo begun; sleep 20", paths: [], cwd, env: ENV, limitMs: LIMIT_MS })).toEqual({ exitCode: null, output: "begun\n" });
    const took = Date.now() - listed;
    recordReading("the milliseconds the listing took to end at its limit of 200 ms", took);
    // The listing ends at its limit, and not later: a limit that ran its length twice would still end the command before its sleep.
    expect(took).toBeLessThan(2 * LIMIT_MS);
    const ended = new AbortController();
    const running = runListing({ command: "sleep 20", paths: [], cwd, env: ENV, ended: ended.signal });
    setTimeout(() => ended.abort(), 200);
    expect(await running).toEqual({ exitCode: null, output: "" });
    const marker = join(cwd, "started");
    expect(await runListing({ command: `touch ${marker}`, paths: [], cwd, env: ENV, ended: ended.signal })).toEqual({ exitCode: null, output: "" });
    expect(existsSync(marker)).toBe(false);
    const gone = await runListing({ command: "true", paths: [], cwd: join(cwd, "gone"), env: ENV });
    expect(gone.exitCode).toBe(127);
    expect(gone.output).toMatch(/^the command did not start: .*ENOENT/u);
  });
});

/** A stand-in for the login shell (`stand-ins.ts#standIn`). */
function shell(body: string): string {
  const path = join(folder(), "shell");
  return standIn(path, body);
}

describe("a broad gate's environment", () => {
  it("asks the login shell for its path as an interactive login shell, with the script that prints it, and reads the marked line whatever else the profile prints and whatever the shell exits with", async () => {
    const asked = shell(`echo "a profile's greeting"; printf '%s\\n' "$1 $2 $3" "\${CLAUDECODE:-unset} \${TERM:-unset}" "$4" > "$0.asked"; printf '\\n__owlery_path=%s\\n' '/login/bin:/usr/bin'; exit 7`);
    expect(await loginPath({ SHELL: asked, PATH: "/usr/bin:/bin", CLAUDECODE: "1" })).toBe("/login/bin:/usr/bin");
    // The shell is started as a pane's is: with a terminal's type, and without what the process that started the app gave it.
    expect(readFileSync(`${asked}.asked`, "utf8")).toBe(`-l -i -c\nunset xterm-256color\n${PATH_SCRIPT}\n`);
    // The script itself, run by a shell, prints the shell's own path on the marked line.
    expect(await loginPath({ SHELL: shell(`PATH=/from/profile:/usr/bin:/bin; shift 3; eval "$1"`), PATH: "/usr/bin:/bin" })).toBe("/from/profile:/usr/bin:/bin");
  });

  it("gives no path where the shell prints no marked line, where the line is empty, and where the shell does not answer within the wait", async () => {
    expect(await loginPath({ SHELL: shell("echo nothing marked"), PATH: "/usr/bin:/bin" })).toBeNull();
    expect(await loginPath({ SHELL: shell("printf '\\n__owlery_path=\\n'"), PATH: "/usr/bin:/bin" })).toBeNull();
    // A lookup that waited for the shell would end only after the shell's sleep.
    const sleepMs = 5000;
    const WAIT_MS = 200;
    const before = Date.now();
    expect(await loginPath({ SHELL: shell(`exec sleep ${String(sleepMs / 1000)}`), PATH: "/usr/bin:/bin" }, WAIT_MS)).toBeNull();
    const took = Date.now() - before;
    recordReading("the milliseconds loginPath took with a shell that sleeps past its limit of 200 ms", took);
    // The lookup gives up at the wait it was handed, and not later: a wait that ran its length twice would still end before the shell's sleep.
    expect(took).toBeLessThan(2 * WAIT_MS);
  });
});
