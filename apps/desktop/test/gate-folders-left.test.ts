// layer: process
// The removal of the folders of checks' runs that earlier runs left
// (`src/daemon/gate-folders-left.ts`): which entries of a place it takes,
// which it leaves, two removals at once, a removal that fails, and the line
// each removed folder gives. The daemon's start and the two makers that
// begin it stand in `daemon-gate.test.ts` and
// `chain-command-gate-folders.test.ts`.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { leftRemovedSays, removeLeftFolders } from "../src/daemon/gate-folders-left";
import { makerGone } from "../src/daemon/run-makers";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-left-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** The id of a process that ran and has ended, which no process holds. */
function endedId(): number {
  const { pid } = spawnSync("/bin/sh", ["-c", "exit 0"]);
  if (pid === undefined || !makerGone(pid)) throw new Error(`the ended process's id ${String(pid)} is held again`);
  return pid;
}

/** A process the case keeps running while `out` stands, ended with the case. */
function running(out: string): ChildProcess {
  const child = spawn("/bin/sh", ["-c", 'while [ -d "$0" ]; do sleep 0.05; done', out], { stdio: "ignore" });
  cleanups.push(() => child.kill());
  return child;
}

/** Makes in `parent` a run's folder named for `maker`, holding a file in its `tmp`, as a run leaves one, and gives its path. */
function runFolder(parent: string, maker: number | string, rest = "aB3dE6"): string {
  const made = join(parent, `owlery-gate-${String(maker)}-${rest}`);
  mkdirSync(join(made, "tmp", "left"), { recursive: true });
  writeFileSync(join(made, "tmp", "left", "file"), "left\n");
  writeFileSync(join(made, "notes.md"), "A note.\n");
  return made;
}

/** A removal over `parent` with the lines it logged. */
async function removal(parent: string): Promise<string[]> {
  const lines: string[] = [];
  await removeLeftFolders(parent, (line) => lines.push(line));
  return lines;
}

describe("the removal of the folders earlier runs left", () => {
  it("removes a run's folder named for a process that no longer runs, with all it holds, leaves nothing in its place, and logs one line naming the folder and the id of the process that made it (S1, S11)", async () => {
    const parent = folder();
    const ended = endedId();
    const left = runFolder(parent, ended);
    expect(await removal(parent)).toEqual([leftRemovedSays(left, ended)]);
    expect(leftRemovedSays(left, ended)).toBe(`the folder of a check's run, ${left}, was removed: the process ${String(ended)} that made it no longer runs`);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("leaves with all it holds, and logs nothing for, a run's folder named for the case's own process, for a process the case keeps running, and for process 1, another user's, whose check the system refuses (S4, S11)", async () => {
    const parent = folder();
    const child = running(parent);
    const pid = child.pid ?? 0;
    expect(makerGone(pid)).toBe(false);
    expect(makerGone(1)).toBe(false);
    const kept = [runFolder(parent, process.pid), runFolder(parent, pid), runFolder(parent, 1)];
    expect(await removal(parent)).toEqual([]);
    for (const each of kept) expect(readFileSync(join(each, "tmp", "left", "file"), "utf8")).toBe("left\n");
    expect(readdirSync(parent).sort()).toEqual(kept.map((each) => each.slice(parent.length + 1)).sort());
  });

  it("leaves every entry whose name is no check's run's folder that names its maker, a heavy command's run's folder whose maker has ended among them, and an entry named as one that is a file or a link, whatever it holds (S6)", async () => {
    const parent = folder();
    const ended = endedId();
    const elsewhere = folder();
    writeFileSync(join(elsewhere, "file"), "elsewhere\n");
    const named = ["owlery-gate-aB3dE6", "owlery-gate-123456", "owlery-gate-case-aB3dE6", "owlery-gate-failures-aB3dE6", `owlery-gate-0${String(ended)}-aB3dE6`, `owlery-gate-${String(ended)}-`, `owlery-gate-${String(ended)}`, `owlery-heavy-${String(ended)}-aB3dE6`];
    for (const name of named) mkdirSync(join(parent, name, "tmp"), { recursive: true });
    writeFileSync(join(parent, `owlery-gate-${String(ended)}-file00`), "a file\n");
    symlinkSync(elsewhere, join(parent, `owlery-gate-${String(ended)}-link00`));
    expect(await removal(parent)).toEqual([]);
    expect(readdirSync(parent).sort()).toEqual([...named, `owlery-gate-${String(ended)}-file00`, `owlery-gate-${String(ended)}-link00`].sort());
    expect(readFileSync(join(elsewhere, "file"), "utf8")).toBe("elsewhere\n");
  });

  it("takes each folder once where two removals run over one place at once: each folder gives one line between them, and neither logs the folder the other took as a failure (S5)", async () => {
    const parent = folder();
    const left = [endedId(), endedId(), endedId()].flatMap((ended, index) => [runFolder(parent, ended, `aaaaa${String(index)}`), runFolder(parent, ended, `bbbbb${String(index)}`)]);
    const [first, second] = await Promise.all([removal(parent), removal(parent)]);
    const lines = [...(first ?? []), ...(second ?? [])];
    expect(lines.filter((line) => line.includes("was not removed"))).toEqual([]);
    expect(lines.map((line) => /, (.*), was removed: /u.exec(line)?.[1]).sort()).toEqual([...left].sort());
    expect(readdirSync(parent)).toEqual([]);
  });

  it("logs the place it could not read, and the folder it could not remove with the folder's path, gives that folder its name back, and a later removal takes it once it can (S7)", async () => {
    const place = folder();
    const file = join(place, "a-file");
    writeFileSync(file, "");
    const unread = await removal(file);
    expect(unread).toHaveLength(1);
    expect(unread[0]).toMatch(new RegExp(`^the folders earlier checks' runs left in ${file} were not read: ENOTDIR: `, "u"));

    const ended = endedId();
    const left = runFolder(place, ended);
    const locked = join(left, "tmp", "left");
    // A folder the user may not write holds a file the removal cannot take away.
    chmodSync(locked, 0o500);
    cleanups.push(() => existsSync(locked) && chmodSync(locked, 0o700));
    const failed = await removal(place);
    expect(failed).toHaveLength(1);
    expect(failed[0]).toMatch(new RegExp(`^the folder of a check's run, ${left}, was not removed: `, "u"));
    expect(readdirSync(place).sort()).toEqual(["a-file", `owlery-gate-${String(ended)}-aB3dE6`]);
    expect(existsSync(join(locked, "file"))).toBe(true);
    chmodSync(locked, 0o700);
    expect(await removal(place)).toEqual([leftRemovedSays(left, ended)]);
    expect(readdirSync(place)).toEqual(["a-file"]);
  });

  it("takes the folder of a run whose maker ends while the folder stands, at the first removal after that end", async () => {
    const parent = folder();
    const out = folder();
    const child = running(out);
    const left = runFolder(parent, child.pid ?? 0);
    expect(await removal(parent)).toEqual([]);
    removeFolder(out);
    await until(() => (makerGone(child.pid ?? 0) ? true : undefined), "the maker's end");
    expect(await removal(parent)).toEqual([leftRemovedSays(left, child.pid ?? 0)]);
  });
});
