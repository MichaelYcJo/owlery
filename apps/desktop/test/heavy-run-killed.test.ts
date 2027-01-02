// layer: process
// The folder of a heavy command's run whose runner a `SIGKILL` ended
// (`chain-command-own-ends.ts#run`): a later run in the same place removes it
// once the command does not run, and leaves it while the command goes on.
// Each case runs runners in processes of their own (`cut-runner.ts`) in a
// temporary repository, with a place for runs' folders of the case's own. The
// removal's own rules stand in `gate-folders-left.test.ts`.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { build } from "esbuild";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { noDaemonSays, waitingSays } from "../src/daemon/chain-command-own-ends";
import { HEAVY_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { leftRemovedSays } from "../src/daemon/gate-folders-left";
import { MachineTurns } from "../src/daemon/machine-turns";
import { makerGone } from "../src/daemon/run-makers";
import { TURN_SOCKET, TurnServer, takeTurn, turnGiver } from "../src/daemon/turn-socket";
import { MARKER } from "../src/shared/protocol-repository";
import { commandOn } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

let bundled = "";
beforeAll(async () => {
  bundled = realpathSync(mkdtempSync(join(tmpdir(), "owlery-cut-runner-")));
  // The bundle leaves node-pty out, as the chain command's does, and `NODE_PATH` below names where a runner finds it.
  await build({ entryPoints: [ownPath("apps/desktop/test/cut-runner.ts", __filename)], outfile: join(bundled, "cut-runner.js"), bundle: true, platform: "node", format: "cjs", logLevel: "warning", external: ["node-pty"] });
});
afterAll(() => rmSync(bundled, { recursive: true, force: true }));

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A place for runs' folders of the case's own, by its real path. */
function place(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-heavy-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** A command that writes its shell's id and its temporary folder into `$OUT`, waits until `$OUT/go` stands or `$OUT` is gone, and then writes whether its temporary folder still held its file. */
const HOLDS = 'touch "$TMPDIR/file"; printf "%s" "$TMPDIR" > "$OUT/tmp"; echo $$ > "$OUT/shell"; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done; if [ -e "$TMPDIR/file" ]; then echo held > "$OUT/said"; else echo lost > "$OUT/said"; fi';

/** A runner of the heavy command `name` of the repository in a process of its own: its process, its id, each line of its error output so far, and its exit code, or the signal that ended it, once its error output has closed. */
interface Runner {
  child: ChildProcess;
  pid: number;
  said: () => string[];
  ended: Promise<number | NodeJS.Signals | null>;
}

/** A repository whose records name the heavy commands `hold` (`HOLDS`) and `pass`, with a start of a runner in a process of its own over `parent`. */
async function repositoryOf(parent: string) {
  const on = await commandOn(cleanups);
  write(on.repo, "agentory/README.md", `${MARKER}\n`);
  write(on.repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "true", "Heavy commands": { hold: HOLDS, pass: "true" } }, null, 2)}\n`);
  commitAll(on.repo, "chore: name the heavy commands");
  const runner = (name: string, env: Record<string, string> = {}): Runner => {
    const child = spawn(process.execPath, [join(bundled, "cut-runner.js"), name], { cwd: on.repo, env: { PATH: process.env.PATH, ELECTRON_RUN_AS_NODE: "1", NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_RUN_DIR: on.runDir, OUT: on.folder, OWLERY_CUT_PLACE: parent, ...env }, stdio: ["ignore", "ignore", "pipe"] });
    if (child.pid === undefined) throw new Error("the runner was not started");
    cleanups.push(() => void child.kill("SIGKILL"));
    let out = "";
    child.stderr?.setEncoding("utf8").on("data", (chunk: string) => (out += chunk));
    const ended = new Promise<number | NodeJS.Signals | null>((done) => child.on("close", (code, signal) => done(code ?? signal)));
    // The command of a killed runner keeps the error output open, so the process's own end is what tells its kill.
    return { child, pid: child.pid, said: () => out.split("\n").filter((line) => line !== ""), ended };
  };
  return { on, runner };
}

/** Ends the runner with `SIGKILL` and waits until no process holds its id. */
async function kill({ child, pid }: Runner): Promise<void> {
  child.kill("SIGKILL");
  await until(() => (makerGone(pid) ? true : undefined), "the end of the killed runner");
}

describe("the folder of a heavy command's run whose runner was killed", () => {
  it("stands through a later run while the killed one's command goes on with its files, and goes at the first run after that command has ended, which names it on its error output (S2, S4 of #1759)", async () => {
    const parent = place();
    const { on, runner } = await repositoryOf(parent);
    const killed = runner("hold");
    const file = join(on.folder, "shell");
    const shell = Number(await until(() => (existsSync(file) && readFileSync(file, "utf8").endsWith("\n") ? readFileSync(file, "utf8") : undefined), "the id the command writes", { read: killed.said }));
    const left = dirname(readFileSync(join(on.folder, "tmp"), "utf8"));
    expect([dirname(left), basename(left)]).toEqual([parent, expect.stringMatching(new RegExp(`^${HEAVY_FOLDER_PREFIX}${String(killed.pid)}-[A-Za-z0-9]{6}$`, "u"))]);
    expect(await until(() => readFileSync(join(left, "command"), "utf8") || undefined, "the id in the folder's file")).toBe(`${String(shell)}\n`);
    await kill(killed);

    const beside = runner("pass");
    expect([await beside.ended, beside.said(), readdirSync(parent), makerGone(shell)]).toEqual([0, [noDaemonSays("pass")], [basename(left)], false]);

    writeFileSync(join(on.folder, "go"), "");
    await until(() => (makerGone(shell) ? true : undefined), "the end of the killed runner's command");
    expect(readFileSync(join(on.folder, "said"), "utf8")).toBe("held\n");
    const next = runner("pass");
    expect([await next.ended, next.said().sort(), readdirSync(parent)]).toEqual([0, [noDaemonSays("pass"), leftRemovedSays(left, killed.pid, HEAVY_FOLDER_PREFIX)].sort(), []]);
  });

  it("stands through a later run where the runner was killed between the start of its command and the write of that command's id, and the command goes on with its files (S6, H2 of #1759)", async () => {
    const parent = place();
    const { on, runner } = await repositoryOf(parent);
    const killed = runner("hold", { OWLERY_CUT_STARTED: "1" });
    const file = join(on.folder, "shell");
    const shell = Number(await until(() => (existsSync(file) && readFileSync(file, "utf8").endsWith("\n") ? readFileSync(file, "utf8") : undefined), "the id the command writes", { read: killed.said }));
    await until(() => (makerGone(killed.pid) ? true : undefined), "the end of the killed runner");
    const left = basename(dirname(readFileSync(join(on.folder, "tmp"), "utf8")));
    const beside = runner("pass");
    expect([await beside.ended, beside.said(), readdirSync(parent), makerGone(shell)]).toEqual([0, [noDaemonSays("pass")], [left], false]);
    writeFileSync(join(on.folder, "go"), "");
    await until(() => (makerGone(shell) ? true : undefined), "the end of the killed runner's command");
    expect(readFileSync(join(on.folder, "said"), "utf8")).toBe("held\n");
  });

  it("goes at the next run where the runner was killed while its command waited for its turn (S5 of #1759)", async () => {
    const parent = place();
    const { on, runner } = await repositoryOf(parent);
    const socketPath = join(on.runDir, TURN_SOCKET);
    const server = await TurnServer.listen(socketPath, turnGiver(new MachineTurns({ limit: 1 }), { cores: null }));
    cleanups.push(() => server.close());
    const holding = await takeTurn(socketPath, { folder: on.repo, name: "hold", place: "outside", alone: false }, () => {});
    if (!holding.held) throw new Error("the case's own turn was not given");
    const waiting = runner("pass");
    await until(() => (waiting.said().includes(waitingSays("pass", 0)) ? true : undefined), "the line the waiting runner said", { read: waiting.said });
    const [name = ""] = readdirSync(parent);
    await kill(waiting);
    await holding.end({ exitCode: 0, peakFootprint: null });
    expect(readdirSync(parent)).toEqual([name]);
    const next = runner("pass");
    expect([await next.ended, next.said(), readdirSync(parent)]).toEqual([0, [leftRemovedSays(join(parent, name), waiting.pid, HEAVY_FOLDER_PREFIX)], []]);
  });

  it("goes at the next run where the runner was killed inside its own removal, after the file `command` went and before the rest (S9 of #1759)", async () => {
    const parent = place();
    const { on, runner } = await repositoryOf(parent);
    const inside = join(on.folder, "inside");
    const removing = runner("pass", { OWLERY_CUT_INSIDE: inside });
    await until(() => (existsSync(inside) ? true : undefined), "the runner inside its own removal", { read: removing.said });
    const [name = ""] = readdirSync(parent);
    expect([name, readdirSync(join(parent, name))]).toEqual([expect.stringMatching(new RegExp(`^${HEAVY_FOLDER_PREFIX}${String(removing.pid)}-removing-${String(removing.pid)}-[A-Za-z0-9]{6}$`, "u")), ["tmp"]]);
    await kill(removing);
    const next = runner("pass");
    expect([await next.ended, next.said().sort(), readdirSync(parent)]).toEqual([0, [noDaemonSays("pass"), leftRemovedSays(join(parent, name), removing.pid, HEAVY_FOLDER_PREFIX, "was removing")].sort(), []]);
  });

  it("goes at the next run where the runner was killed directly after its failed removal gave the folder its first name back, since the file `command` says `none` by then (S10, H2 of #1759)", async () => {
    const parent = place();
    const { runner } = await repositoryOf(parent);
    const failing = runner("pass", { OWLERY_CUT_NAMED: "1" });
    expect(await failing.ended).toBe("SIGKILL");
    const [name = ""] = readdirSync(parent);
    expect(name).toMatch(new RegExp(`^${HEAVY_FOLDER_PREFIX}${String(failing.pid)}-[A-Za-z0-9]{6}$`, "u"));
    const next = runner("pass");
    expect([await next.ended, next.said().sort(), readdirSync(parent)]).toEqual([0, [noDaemonSays("pass"), leftRemovedSays(join(parent, name), failing.pid, HEAVY_FOLDER_PREFIX)].sort(), []]);
  });
});
