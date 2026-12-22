// layer: process
// The removal of the folders of checks' and heavy commands' runs that earlier
// runs left (`src/daemon/gate-folders-left.ts`), over a place of the case's
// own: which entries it takes, which it leaves, two removals at once, one cut
// short, one that fails, and the line each removed folder gives. For each
// condition a folder goes under, a case holds a folder that this condition
// alone keeps, so a removal that drops the condition fails there. The daemon's
// start and the makers that begin it stand in `daemon-gate.test.ts`,
// `chain-command-gate-folders.test.ts` and `heavy-run-killed.test.ts`.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, promises, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { leftRemovedSays, removeLeftFolders } from "../src/daemon/gate-folders-left";
import { GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX } from "../src/daemon/gate-folder";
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

/** Makes in `parent` a folder of the name, holding a file in its `tmp` as a run leaves one, and the file `command` with `says`, or none where it is null, and gives its path. */
function named(parent: string, name: string, says: string | null = "none\n"): string {
  const made = join(parent, name);
  mkdirSync(join(made, "tmp", "left"), { recursive: true });
  writeFileSync(join(made, "tmp", "left", "file"), "left\n");
  if (says !== null) writeFileSync(join(made, "command"), says);
  return made;
}

/** A removal over `parent` with the lines it logged. */
async function removal(parent: string, user?: number): Promise<string[]> {
  const lines: string[] = [];
  await removeLeftFolders(parent, (line) => lines.push(line), user);
  return lines;
}

/** The names in `parent`, sorted, each a folder that still holds what `named` or `runFolder` put in its `tmp`. */
function whole(parent: string): string[] {
  return readdirSync(parent)
    .filter((name) => existsSync(join(parent, name, "tmp", "left", "file")))
    .sort();
}

/** How the names of the two makers' folders begin, a check's run's and a heavy command's run's. */
const PREFIXES = [GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX];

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

  it("leaves every entry whose name is no check's run's folder that names its maker, a folder of a run of the suite's launcher among them, and an entry named as one that is a file or a link, whatever it holds (S6)", async () => {
    const parent = folder();
    const ended = endedId();
    const elsewhere = folder();
    writeFileSync(join(elsewhere, "file"), "elsewhere\n");
    const named = ["owlery-gate-aB3dE6", "owlery-gate-123456", "owlery-gate-case-aB3dE6", "owlery-gate-failures-aB3dE6", `owlery-gate-0${String(ended)}-aB3dE6`, `owlery-gate-${String(ended)}-`, `owlery-gate-${String(ended)}`, `owlery-suite-${String(ended)}-aB3dE6`];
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
    expect(unread[0]).toMatch(new RegExp(`^the folders earlier runs left in ${file} were not read: ENOTDIR: `, "u"));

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

  it("leaves, and logs nothing of, a folder of either maker whose name differs in any character from a run's folder's, one a person renamed among them (S6, S8 of #1759)", async () => {
    const parent = folder();
    const id = String(endedId());
    const names = PREFIXES.flatMap((prefix) => [
      `${prefix}aB3dE6`,
      `${prefix}${id}-aB3dE`,
      `${prefix}${id}-aB3dE67`,
      `${prefix}${id}-aB3dE_`,
      `${prefix}${id}-aB3dE6\n`,
      `${prefix}${id}-aB3dE6-keep`,
      `${prefix}${id}-aB3dE6.kept`,
      `${prefix}0${id}-aB3dE6`,
      `${prefix}${id}${"0".repeat(20)}-aB3dE6`,
      `kept-${prefix}${id}-aB3dE6`,
      `${prefix}${id}-removing-aB3dE6`,
      `${prefix}${id}-removing-${id}-aB3dE6-keep`,
      `${prefix}${id}-removing-0${id}-aB3dE6`,
      `${prefix}${id}-removed-${id}-aB3dE6`,
      `kept-${prefix}${id}-removing-${id}-aB3dE6`,
    ]);
    for (const name of names) named(parent, name);
    expect(await removal(parent)).toEqual([]);
    expect(whole(parent)).toEqual(names.sort());
  });

  it("leaves, and logs nothing of, a folder of either maker that another user than the one that removes owns, and takes it as its owner (S7, S8 of #1759)", async () => {
    const parent = folder();
    const id = endedId();
    const names = PREFIXES.flatMap((prefix) => [`${prefix}${String(id)}-aB3dE6`, `${prefix}${String(id)}-removing-${String(id)}-aB3dE6`]);
    for (const name of names) named(parent, name);
    const user = process.getuid?.() ?? 0;
    expect(await removal(parent, user + 1)).toEqual([]);
    expect(whole(parent)).toEqual([...names].sort());
    expect(await removal(parent, user)).toHaveLength(names.length);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("takes what a removal that was cut left, whose name holds that removal's id before the maker's, once or more, with no file `command`, and names that id as the removal's (S9 of #1759)", async () => {
    const parent = folder();
    const cut = endedId();
    const maker = String(endedId());
    const left = PREFIXES.flatMap((prefix) => [`${prefix}${String(cut)}-removing-${maker}-aB3dE6`, `${prefix}${String(cut)}-removing-${String(endedId())}-removing-${maker}-aB3dE6`].map((name) => leftRemovedSays(named(parent, name, null), cut, prefix, "was removing")));
    expect((await removal(parent)).sort()).toEqual(left.sort());
    expect(readdirSync(parent)).toEqual([]);
    expect(leftRemovedSays("/a", 7, GATE_FOLDER_PREFIX, "was removing")).toBe("the folder of a check's run, /a, was removed: the process 7 that was removing it no longer runs");
  });
});

describe("the removal of a heavy command's run's folder an earlier run left", () => {
  /** The name of a run's folder that the runner of this id made. */
  const heavy = (maker: number, rest = "aB3dE6"): string => `${HEAVY_FOLDER_PREFIX}${String(maker)}-${rest}`;
  /** The line of a folder that was removed under the name its runner gave it. */
  const removedLine = (left: string, maker: number): string => leftRemovedSays(left, maker, HEAVY_FOLDER_PREFIX);

  it("removes with all it holds a folder whose maker has ended and whose file `command` holds `none` or the id of a process that has ended, logs one line that names the folder and its maker, and leaves what a link in it leads to (S2, S5, S7 of #1759)", async () => {
    const parent = folder();
    const elsewhere = folder();
    writeFileSync(join(elsewhere, "file"), "elsewhere\n");
    const makers = [endedId(), endedId()] as const;
    const waited = named(parent, heavy(makers[0]));
    const ran = named(parent, heavy(makers[1]), `${String(endedId())}\n`);
    symlinkSync(elsewhere, join(waited, "tmp", "a-link"));
    symlinkSync(join(elsewhere, "file"), join(waited, "another-link"));
    expect((await removal(parent)).sort()).toEqual([removedLine(waited, makers[0]), removedLine(ran, makers[1])].sort());
    expect(removedLine(waited, makers[0])).toBe(`the folder of a heavy command's run, ${waited}, was removed: the process ${String(makers[0])} that made it no longer runs`);
    expect([readdirSync(parent), readFileSync(join(elsewhere, "file"), "utf8")]).toEqual([[], "elsewhere\n"]);
  });

  it("leaves, and logs nothing of, a folder whose maker's id a process holds: this process, one the case keeps running, and process 1, another user's, whose check the system refuses (S3 of #1759)", async () => {
    const parent = folder();
    const names = [process.pid, running(parent).pid ?? 0, 1].flatMap((maker) => [heavy(maker), `${HEAVY_FOLDER_PREFIX}${String(maker)}-removing-${String(endedId())}-aB3dE6`]);
    for (const name of names) named(parent, name);
    expect(await removal(parent)).toEqual([]);
    expect(whole(parent)).toEqual(names.sort());
  });

  it("leaves, and logs nothing of, a folder whose maker has ended and whose file `command` is absent, empty or holds anything else, the id of a process that runs, a folder and a link among them (S4, S6 of #1759)", async () => {
    const parent = folder();
    const maker = endedId();
    const ended = String(endedId());
    const says = [null, "", "none", "none\nnone\n", " none\n", "None\n", ended, `${ended}\n\n`, ` ${ended}\n`, `0${ended}\n`, `-${ended}\n`, `${ended}x\n`, "0\n", "1\n", `${ended}${"0".repeat(20)}\n`, `${String(running(parent).pid)}\n`];
    const names = says.map((text, index) => basename(named(parent, heavy(maker, `says${String(index).padStart(2, "0")}`), text)));
    const held = named(parent, heavy(maker, "folder"), null);
    mkdirSync(join(held, "command"));
    const linked = named(parent, heavy(maker, "linked"), null);
    writeFileSync(join(linked, "says"), "none\n");
    symlinkSync("says", join(linked, "command"));
    expect(await removal(parent)).toEqual([]);
    expect(whole(parent)).toEqual([...names, basename(held), basename(linked)].sort());
  });

  it("leaves, and logs nothing of, an entry of a run's folder's name that is a link to a folder or a file, with what the link leads to (S7 of #1759)", async () => {
    const parent = folder();
    const elsewhere = folder();
    named(elsewhere, "target");
    const id = endedId();
    const names = [heavy(id, "link00"), `${HEAVY_FOLDER_PREFIX}${String(id)}-removing-${String(id)}-link01`];
    for (const name of names) symlinkSync(join(elsewhere, "target"), join(parent, name));
    writeFileSync(join(parent, heavy(id, "file00")), "none\n");
    expect(await removal(parent)).toEqual([]);
    expect([readdirSync(parent).sort(), whole(elsewhere)]).toEqual([[...names, heavy(id, "file00")].sort(), ["target"]]);
  });

  it("has written `none` into the file `command` of a folder it cannot remove before it gives the folder its first name back, so what a kill between the two leaves goes later (S10, H2 of #1759)", async () => {
    const parent = folder();
    const left = named(parent, heavy(endedId()));
    const { rename, rm } = promises;
    cleanups.push(() => {
      Object.assign(promises, { rename, rm });
      syncBuiltinESMExports();
    });
    // The removal deletes the file and fails, and what the file says is read as the first name comes back.
    const says: string[] = [];
    promises.rm = async (path) => {
      await rm(join(String(path), "command"));
      throw new Error("held");
    };
    promises.rename = async (from, to) => {
      await rename(from, to);
      if (to === left) says.push(existsSync(join(left, "command")) ? readFileSync(join(left, "command"), "utf8") : "no file");
    };
    syncBuiltinESMExports();
    expect(await removal(parent)).toEqual([`the folder of a heavy command's run, ${left}, was not removed: held`]);
    expect(says).toEqual(["none\n"]);
  });

  it("logs one line that names a folder it cannot remove and why, gives the folder its name back, and takes it at a later removal once it can, though the file `command` went before the failure; a check's run's folder is given no such file (S10 of #1759)", async () => {
    const parent = folder();
    const maker = endedId();
    const left = named(parent, heavy(maker), `${String(endedId())}\n`);
    const check = runFolder(parent, maker);
    const locked = [left, check].map((each) => join(each, "tmp", "left"));
    // A folder the user may not write holds a file the removal cannot take away.
    for (const each of locked) chmodSync(each, 0o500);
    cleanups.push(() => locked.forEach((each) => existsSync(each) && chmodSync(each, 0o700)));
    expect((await removal(parent)).sort()).toEqual([expect.stringMatching(new RegExp(`^the folder of a check's run, ${check}, was not removed: `, "u")), expect.stringMatching(new RegExp(`^the folder of a heavy command's run, ${left}, was not removed: `, "u"))]);
    expect(whole(parent)).toEqual([basename(check), basename(left)]);
    expect([readFileSync(join(left, "command"), "utf8"), existsSync(join(check, "command"))]).toEqual(["none\n", false]);
    for (const each of locked) chmodSync(each, 0o700);
    expect((await removal(parent)).sort()).toEqual([leftRemovedSays(check, maker), removedLine(left, maker)]);
    expect(readdirSync(parent)).toEqual([]);
  });
});
