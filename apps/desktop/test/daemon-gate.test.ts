// layer: daemon
// The broad gate as the daemon runs it: a `Daemon` on a temporary repository
// whose gate is a stand-in command the case names, the login shell it asks
// for its path, the output it keeps, and the folders of runs that earlier
// runs left, which its start and its runs remove. The run of a gate's
// command alone stands in `gate.test.ts`.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Daemon } from "../src/daemon/daemon";
import { HEAVY_FOLDER_PREFIX } from "../src/daemon/gate-folder";
import { leftRemovedSays } from "../src/daemon/gate-folders-left";
import { makerGone } from "../src/daemon/run-makers";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { MARKER } from "../src/shared/protocol-repository";
import { clean, noted, roles } from "./chain-roles";
import { TOKEN, client, standing } from "./chain-run";
import { type Cleanups, NOW, commitAll, write } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const folders: string[] = [];
const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  for (const folder of folders.splice(0)) removeFolder(folder);
});

/** A temporary folder, by its real path, which `pwd -P` prints. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-")));
  folders.push(made);
  return made;
}

/** A stand-in for the login shell (`stand-ins.ts#standIn`). */
function shell(body: string): string {
  const path = join(folder(), "shell");
  return standIn(path, body);
}

// The daemon's own run of a gate, on a temporary repository whose command is a stand-in the case names.
describe("the broad gate as the daemon runs it", () => {
  type Client = Awaited<ReturnType<typeof client>>;
  /** What a `readGateOutput` is answered with: the text, or the error's sentence. */
  async function output(c: Client, id: number, requestId: number): Promise<string> {
    const answer = await c.asked({ type: "readGateOutput", requestId, workItemId: id });
    return answer.type === "gateOutput" ? answer.text : answer.type === "error" ? `error: ${answer.message}` : answer.type;
  }
  /** Waits until a file stands, whatever steps the chains of the client's lists take until then. */
  async function stands(c: Client, file: string): Promise<void> {
    await c.until(() => (existsSync(file) ? true : undefined));
  }
  /** Has the daemon's own process name the stand-in as the person's shell until the case ends. */
  function asShell(path: string): void {
    const was = process.env.SHELL;
    process.env.SHELL = path;
    cleanups.push(() => {
      if (was === undefined) delete process.env.SHELL;
      else process.env.SHELL = was;
    });
  }

  it("runs the command in the work item's worktree, on the branch's head, with no terminal on its input or its output, and with the environment it was given and the work item's branch, which no role session is started with (S23 of #2028)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    // What the process a role session starts from holds of the variable at each start, the inspector's after the gate among them.
    const held: [string | undefined, string | undefined][] = [];
    const starts = adapter.start.bind(adapter);
    adapter.start = async (options, listener) => {
      held.push([options.role?.role, process.env.OWLERY_GATE_BRANCH]);
      return starts(options, listener);
    };
    const gate = 'pwd -P; git rev-parse HEAD; for fd in 0 1 2; do if [ -t $fd ]; then echo "$fd terminal"; else echo "$fd none"; fi; done; echo "$OWLERY_CASE"; echo "$OWLERY_GATE_BRANCH"';
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OWLERY_CASE: "the case's own" }, roleAdapter: adapter });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.at(-3)).toMatchObject({ kind: "gate", state: "finished", gate: { command: gate, exitCode: 0, output: true } });
    // The head the command read is the commit of round 1's record: the run's own record and the inspector's verdict are the two commits after it.
    const ran = git(a.worktree, "rev-parse", "HEAD~2").trim();
    expect(await output(c, a.id, 2)).toBe(`${a.worktree}\n${ran}\n0 none\n1 none\n2 none\nthe case's own\n${a.branch ?? ""}\n`);
    expect(a.branch).toMatch(/\S/u);
    expect(held).toEqual([["proofer", undefined], ["inspector", undefined]]);
    expect(JSON.stringify(started)).not.toContain("OWLERY_GATE_BRANCH");
  });

  it("runs the command with the path the person's login shell prints, which it asks that shell for once in its life, and without the variables that say a terminal stands", async () => {
    const out = folder();
    asShell(shell(`echo asked >> '${out}/asked'; printf '\\n__owlery_path=%s\\n' "/stand-in/bin:$PATH"`));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: 'echo "$PATH"; env | grep -c -E "^(TERM|COLORTERM)="; true', gateEnv: undefined, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(await output(c, a.id, 2)).toMatch(/^\/stand-in\/bin:.*\n0\n$/u);
    write(a.worktree, "feature.txt", "Another greeting\n");
    commitAll(a.worktree, "feat: greet again");
    c.messages.length = 0;
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).stages.map(({ kind }) => kind)).toEqual(["round", "gate", "inspection", "pull-request", "round", "gate", "inspection", "pull-request"]);
    expect(readFileSync(join(out, "asked"), "utf8")).toBe("asked\n");
  });

  it("starts no command in a daemon that closed, nor in a work item that was archived, while the login shell was asked", async () => {
    const slow = (out: string): string => shell(`echo asked >> '${out}/asked'; sleep 1; printf '\\n__owlery_path=%s\\n' "$PATH"`);
    const closing = folder();
    asShell(slow(closing));
    const closed = await standing(cleanups, ["Cleared work"], { gate: `echo ran >> '${closing}/ran'`, gateEnv: undefined, roleAdapter: roles({ proofer: clean }) });
    expect(await closed.c.startChain(closed.workItems[0]!.id)).toBe("done");
    await stands(closed.c, join(closing, "asked"));
    await closed.d.close();
    expect(existsSync(join(closing, "ran"))).toBe(false);

    const archiving = folder();
    asShell(slow(archiving));
    const archived = await standing(cleanups, ["Cleared work"], { gate: `echo ran >> '${archiving}/ran'`, gateEnv: undefined, roleAdapter: roles({ proofer: clean }) });
    const a = archived.workItems[0]!;
    expect(await archived.c.startChain(a.id)).toBe("done");
    await stands(archived.c, join(archiving, "asked"));
    expect((await archived.c.asked({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] }, chain: true })).type).toBe("done");
    const chain = await archived.c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The chain stopped: work item ${String(a.id)} is archived, restore it first.`);
    expect(chain.stages.map(({ kind }) => kind)).toEqual(["round"]);
    expect(existsSync(join(archiving, "ran"))).toBe(false);
  });

  it("removes at its start a run's folder an earlier run left whose maker no longer runs, and logs it with the maker's id; it removes a heavy command's run's folder whose command does not run so too, leaves one whose maker runs, and once that maker has ended, the making of the next run's folder removes it and the run's own folder stands there for its command (S1, S2, S4, S11, S2 of #1759)", async () => {
    const parent = folder();
    const out = folder();
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    const lines = (): string[] => logged.mock.calls.map(([line]) => String(line));
    const { pid: ended } = spawnSync("/bin/sh", ["-c", "exit 0"]);
    // The maker of the second folder runs while the case's folder `out` stands.
    const maker = spawn("/bin/sh", ["-c", 'while [ -d "$0" ]; do sleep 0.05; done', out], { stdio: "ignore" });
    cleanups.push(() => void maker.kill());
    const [dead, live] = [`owlery-gate-${String(ended)}-aB3dE6`, `owlery-gate-${String(maker.pid)}-aB3dE6`].map((name) => {
      mkdirSync(join(parent, name, "tmp"), { recursive: true });
      writeFileSync(join(parent, name, "tmp", "file"), "left\n");
      return join(parent, name);
    });
    const heavy = join(parent, `owlery-heavy-${String(ended)}-aB3dE6`);
    mkdirSync(join(heavy, "tmp"), { recursive: true });
    writeFileSync(join(heavy, "command"), "none\n");
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { gate: `echo "$TMPDIR" > '${out}/tmp'`, gateFolderParent: parent, roleAdapter: roles({ proofer: clean }) });
    await until(() => (lines().includes(leftRemovedSays(heavy, ended ?? 0, HEAVY_FOLDER_PREFIX)) ? true : undefined), "the start's line of the heavy command's run's folder", { read: lines });
    // The start checks the maker of every entry before it removes the first, so once one is removed the live maker was read as running.
    await until(() => (lines().includes(leftRemovedSays(dead ?? "", ended ?? 0)) ? true : undefined), "the start's line of the removed folder", { read: lines });
    expect(readdirSync(parent)).toEqual([basename(live ?? "")]);
    maker.kill();
    await until(() => (makerGone(maker.pid ?? 0) ? true : undefined), "the maker's end");
    const a = workItems[0]!;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    await until(() => (lines().includes(leftRemovedSays(live ?? "", maker.pid ?? 0)) ? true : undefined), "the run's line of the removed folder", { read: lines });
    expect(dirname(dirname(readFileSync(join(out, "tmp"), "utf8").trim()))).toBe(parent);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("keeps nothing an earlier work item's gate printed, nor the texts of its failed checks, nor a stage's commit, under an id that is given to a new work item, and sets aside the copies of what was written in its merges (#1875's A11)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(join(runDir, "gate-output"), { recursive: true });
    writeFileSync(join(runDir, "gate-output", "1.txt"), "printed for a work item the daemon no longer lists\n");
    mkdirSync(join(runDir, "check-output", "1"), { recursive: true });
    writeFileSync(join(runDir, "check-output", "1", "kept.txt"), "what GitHub gave of a failed check of a work item the daemon no longer lists\n");
    mkdirSync(join(runDir, "stage-commits"));
    writeFileSync(join(runDir, "stage-commits", "1.json"), "a stage's commit of a work item the daemon no longer lists\n");
    mkdirSync(join(runDir, "taken-back", "1", "1"), { recursive: true });
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles(), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir, worktreesRoot: made.root, now: () => NOW });
    const port = await d.listen(0);
    cleanups.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, cleanups);
    await c.message("ready");
    const created = await c.asked({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Given the id", cols: 80, rows: 24 });
    expect(created).toMatchObject({ type: "workItemCreated", workItem: { id: 1 } });
    expect(await output(c, 1, 2)).toBe("error: Owlery keeps no output of a broad gate of work item 1.");
    expect(existsSync(join(runDir, "gate-output", "1.txt"))).toBe(false);
    expect(existsSync(join(runDir, "check-output", "1"))).toBe(false);
    expect(readdirSync(join(runDir, "stage-commits"))).toEqual([]);
    expect(readdirSync(join(runDir, "taken-back"))).toEqual(["1-earlier-1"]);
  });

  it("keeps what the command printed in memory where the daemon was given no run folder, with what the failed run a failure record names left, which the pass on it is handed with no second run, and drops it with the work item", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", '{ "Broad gate": "echo kept; exit 1" }\n');
    commitAll(made.repo, "chore: add the place for work records");
    const passed: string[] = [];
    const crafter = (_cwd: string, prompt: string): undefined => void passed.push(prompt);
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles({ proofer: clean, crafter }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), worktreesRoot: made.root, now: () => NOW, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    const port = await d.listen(0);
    cleanups.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, cleanups);
    await c.message("ready");
    const created = await c.asked({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Kept in memory", cols: 80, rows: 24 });
    // A creation with no kind opens no pane, so the delete names none running.
    if (created.type !== "workItemCreated" || created.session !== null) throw new Error(`the work item was not created with no pane: ${JSON.stringify(created)}`);
    const { id, worktree } = created.workItem;
    // A rename gives the work item its branch, which the chain commits its records on.
    expect((await c.asked({ type: "renameWorkItem", requestId: 2, id, title: "Kept in memory", branch: true })).type).toBe("done");
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    expect(await c.startChain(id)).toBe("done");
    const stopped = await c.chain(id, "stopped");
    // The crafter's pass, handed what the run printed from memory, hands back no close, so the chain stops after it.
    expect(stopped.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["gate", "failed"], ["fix-pass", "failed"]]);
    expect(passed).toHaveLength(1);
    expect(passed[0]).toContain("What the run printed:\n\n```text\nkept\n```");
    expect(stopped.stages.at(-2)).toMatchObject({ kind: "gate", state: "failed", gate: { exitCode: 1, output: true } });
    expect(await output(c, id, 3)).toBe("kept\n");
    const loss = await c.asked({ type: "readLoss", requestId: 4, id });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect((await c.asked({ type: "deleteWorkItem", requestId: 5, id, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect(await output(c, id, 6)).toBe(`error: no work item ${String(id)}`);
  });
});
