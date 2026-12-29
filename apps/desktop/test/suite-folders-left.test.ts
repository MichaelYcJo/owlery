// layer: process
// The removal of the folders earlier runs of the launcher left
// (`scripts/suite-folders-left.mjs`), over a place of the case's own: which
// entries it takes, which it leaves, two removals at once, one cut short, one
// that fails, and the lines it says. For each condition a folder goes under, a
// case holds a folder that this condition alone keeps, so a removal that drops
// the condition fails there. The launchers that begin it stand in
// `suite-folder-runs.test.ts`.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, promises, readdirSync, readFileSync, realpathSync, renameSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { suiteFolder } from "../scripts/suite-folder.mjs";
import { removeLeftSuiteFolders } from "../scripts/suite-folders-left.mjs";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-left-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** Whether no process holds the id. */
function gone(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ESRCH";
  }
}

/** The id of a process that ran and has ended, which no process holds. */
function endedId(): number {
  const { pid } = spawnSync("/bin/sh", ["-c", "exit 0"]);
  if (pid === undefined || !gone(pid)) throw new Error(`the ended process's id ${String(pid)} is held again`);
  return pid;
}

/** A process that runs while the file or folder `standing` stands, with its id, ended with the case. */
function running(standing: string): { child: ChildProcess; pid: number } {
  const child = spawn("/bin/sh", ["-c", 'while [ -e "$0" ]; do sleep 0.05; done', standing], { stdio: "ignore" });
  cleanups.push(() => child.kill());
  if (child.pid === undefined) throw new Error("the case's process was not started");
  return { child, pid: child.pid };
}

/** Makes in `parent` a folder of the name, holding a file in its `tmp` as a run leaves one, and the file `command` with `says`, or none where it is null. It gives the folder's path. */
function runFolder(parent: string, name: string, says: string | null = "none\n"): string {
  const made = join(parent, name);
  mkdirSync(join(made, "tmp", "left"), { recursive: true });
  writeFileSync(join(made, "tmp", "left", "file"), "left\n");
  if (says !== null) writeFileSync(join(made, "command"), says);
  return made;
}

/** A removal over `parent` with the lines it said. */
async function removal(parent: string, more: { user?: number; kept?: string[] | null } = {}): Promise<string[]> {
  const lines: string[] = [];
  await removeLeftSuiteFolders({ parent, say: (line) => lines.push(line), ...more });
  return lines;
}

/** The line of a folder that was removed under the name its launcher gave it, or, where `did` says so, under one a removal gave it. */
function removedLine(folder: string, id: number, did: "made" | "was removing" = "made"): string {
  return `The folder of an earlier run of the launcher, ${folder}, was removed: the process ${String(id)} that ${did} it no longer runs`;
}

/** The names in `parent`, sorted, each a folder that still holds what `runFolder` put in it. */
function whole(parent: string): string[] {
  return readdirSync(parent)
    .filter((name) => existsSync(join(parent, name, "tmp", "left", "file")))
    .sort();
}

describe("the removal of the folders earlier runs of the launcher left", () => {
  it("removes with all it holds a folder whose maker has ended and whose file `command` holds `none` or the id of a process that has ended, says one line that names the folder and its maker, and leaves what a link in it leads to (S1, S5, S7)", async () => {
    const parent = folder();
    const elsewhere = folder();
    writeFileSync(join(elsewhere, "file"), "elsewhere\n");
    const makers = [endedId(), endedId()];
    const waited = runFolder(parent, `owlery-suite-${String(makers[0])}-aB3dE6`);
    const ran = runFolder(parent, `owlery-suite-${String(makers[1])}-aB3dE6`, `${String(endedId())}\n`);
    symlinkSync(elsewhere, join(waited, "tmp", "a-link"));
    symlinkSync(join(elsewhere, "file"), join(waited, "another-link"));
    expect((await removal(parent)).sort()).toEqual([removedLine(waited, makers[0] ?? 0), removedLine(ran, makers[1] ?? 0)].sort());
    expect([readdirSync(parent), readFileSync(join(elsewhere, "file"), "utf8")]).toEqual([[], "elsewhere\n"]);
  });

  it("reads the folder `suiteFolder` makes: it takes one whose vitest was not started or has ended, and leaves one whose vitest was about to be started (S5, H2)", async () => {
    const parent = folder();
    const maker = String(endedId());
    // The case's process made each folder and still runs, so each takes the name an ended launcher's would have.
    const left = (prepare: (run: ReturnType<typeof suiteFolder>) => void): string => {
      const run = suiteFolder({ handed: undefined, shared: true, parent });
      prepare(run);
      const named = join(parent, basename(run.folder).replace(`-${String(process.pid)}-`, `-${maker}-`));
      renameSync(run.folder, named);
      return named;
    };
    const waited = left(() => undefined);
    const starting = left((run) => run.starting());
    const ended = left((run) => run.started(endedId()));
    expect((await removal(parent)).sort()).toEqual([removedLine(waited, Number(maker)), removedLine(ended, Number(maker))].sort());
    expect(readdirSync(parent)).toEqual([basename(starting)]);
  });

  it("leaves, and says nothing of, a folder whose maker's id a process holds: this process, one the case keeps running, and process 1, another user's, whose check the system refuses (S3)", async () => {
    const parent = folder();
    const names = [process.pid, running(parent).pid, 1].flatMap((maker) => [`owlery-suite-${String(maker)}-aB3dE6`, `owlery-suite-${String(maker)}-removing-${String(endedId())}-aB3dE6`]);
    for (const name of names) runFolder(parent, name);
    expect(await removal(parent)).toEqual([]);
    expect(whole(parent)).toEqual(names.sort());
  });

  it("leaves a folder whose maker has ended while its vitest runs, with the files that process uses, and takes it at the first removal after that process has ended (S4)", async () => {
    const parent = folder();
    const maker = endedId();
    const left = runFolder(parent, `owlery-suite-${String(maker)}-aB3dE6`);
    // The process runs while its file in the folder stands, as a run's test goes on with its files.
    const using = join(left, "tmp", "left", "in-use");
    writeFileSync(using, "");
    const { child, pid } = running(using);
    writeFileSync(join(left, "command"), `${String(pid)}\n`);
    expect(await removal(parent)).toEqual([]);
    expect([gone(pid), existsSync(using), whole(parent)]).toEqual([false, true, [basename(left)]]);
    child.kill();
    await until(() => (gone(pid) ? true : undefined), "the end of the process that used the folder");
    expect(await removal(parent)).toEqual([removedLine(left, maker)]);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("leaves a folder whose vitest was started and has ended where the launcher ended nothing of what killed runs left, takes one whose vitest was never started and one a removal took, and takes the first at a launcher that did (S23 of #2109)", async () => {
    const parent = folder();
    const maker = endedId();
    const ran = runFolder(parent, `owlery-suite-${String(maker)}-aB3dE6`, `${String(endedId())}\n`);
    const waited = runFolder(parent, `owlery-suite-${String(maker)}-aB3dE7`);
    const taken = runFolder(parent, `owlery-suite-${String(maker)}-removing-${String(endedId())}-aB3dE8`, null);
    expect((await removal(parent, { kept: null })).sort()).toEqual([removedLine(waited, maker), removedLine(taken, maker, "was removing")].sort());
    expect(whole(parent)).toEqual([basename(ran)]);
    expect(await removal(parent, { kept: [] })).toEqual([removedLine(ran, maker)]);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("leaves, and says nothing of, a folder whose maker has ended and whose file `command` is absent, empty or holds anything else, one that names a process another user runs, a number that is no id, a folder and a link among them (S6)", async () => {
    const parent = folder();
    const maker = String(endedId());
    const ended = String(endedId());
    const says = [null, "", "none", "none\nnone\n", " none\n", "None\n", ended, `${ended}\n\n`, ` ${ended}\n`, `0${ended}\n`, `-${ended}\n`, `${ended}x\n`, "0\n", "1\n", `${ended}${"0".repeat(20)}\n`];
    const names = says.map((text, index) => basename(runFolder(parent, `owlery-suite-${maker}-says${String(index).padStart(2, "0")}`, text)));
    const held = runFolder(parent, `owlery-suite-${maker}-folder`, null);
    mkdirSync(join(held, "command"));
    const linked = runFolder(parent, `owlery-suite-${maker}-linked`, null);
    writeFileSync(join(linked, "says"), "none\n");
    symlinkSync("says", join(linked, "command"));
    expect(await removal(parent)).toEqual([]);
    expect(whole(parent)).toEqual([...names, basename(held), basename(linked)].sort());
  });

  it("leaves, and says nothing of, a folder whose name differs in any character from a run's folder's, one of an older launcher and one a person renamed among them (S6)", async () => {
    const parent = folder();
    const id = String(endedId());
    const names = [
      "owlery-suite-aB3dE6",
      "owlery-suite-123456",
      `owlery-suite-${id}`,
      `owlery-suite-${id}-`,
      `owlery-suite-${id}-aB3dE`,
      `owlery-suite-${id}-aB3dE67`,
      `owlery-suite-${id}-aB3dE_`,
      `owlery-suite-${id}-aB3dE6 `,
      `owlery-suite-${id}-aB3dE6\n`,
      `owlery-suite-${id}-aB3dE6-keep`,
      `owlery-suite-${id}-aB3dE6.kept`,
      `owlery-suite-0${id}-aB3dE6`,
      `owlery-suite--${id}-aB3dE6`,
      `owlery-suite-${id}${"0".repeat(20)}-aB3dE6`,
      `kept-owlery-suite-${id}-aB3dE6`,
      `Owlery-suite-${id}-aB3dE6`,
      `owlery-heavy-${id}-aB3dE6`,
      `owlery-gate-${id}-aB3dE6`,
      `owlery-suite-${id}-removing-aB3dE6`,
      `owlery-suite-${id}-removing-${id}-aB3dE6-keep`,
      `owlery-suite-${id}-removing-0${id}-aB3dE6`,
      `owlery-suite-${id}-removed-${id}-aB3dE6`,
      `owlery-suite-removing-${id}-aB3dE6`,
      `kept-owlery-suite-${id}-removing-${id}-aB3dE6`,
    ];
    for (const name of names) runFolder(parent, name);
    expect(await removal(parent)).toEqual([]);
    expect(whole(parent)).toEqual(names.sort());
  });

  it("leaves, and says nothing of, an entry of a run's folder's name that is a link to a folder or a file, with what the link leads to (S7)", async () => {
    const parent = folder();
    const elsewhere = folder();
    runFolder(elsewhere, "target");
    const id = String(endedId());
    const names = [`owlery-suite-${id}-link00`, `owlery-suite-${id}-file00`, `owlery-suite-${id}-removing-${id}-link01`, `owlery-suite-${id}-removing-${id}-file01`];
    for (const name of names) {
      if (name.includes("link")) symlinkSync(join(elsewhere, "target"), join(parent, name));
      else writeFileSync(join(parent, name), "none\n");
    }
    expect(await removal(parent)).toEqual([]);
    expect([readdirSync(parent).sort(), whole(elsewhere)]).toEqual([names.sort(), ["target"]]);
  });

  it("leaves, and says nothing of, a folder of another user than the one that removes, and takes it as its owner (S7)", async () => {
    const parent = folder();
    const id = endedId();
    const names = [`owlery-suite-${String(id)}-aB3dE6`, `owlery-suite-${String(id)}-removing-${String(endedId())}-aB3dE6`];
    for (const name of names) runFolder(parent, name);
    const user = process.getuid?.() ?? 0;
    expect(await removal(parent, { user: user + 1 })).toEqual([]);
    expect(whole(parent)).toEqual([...names].sort());
    expect((await removal(parent, { user })).sort()).toEqual(names.map((name) => removedLine(join(parent, name), id, name.includes("-removing-") ? "was removing" : "made")).sort());
  });

  it("takes each folder once where two removals run over one place at once: one line for each folder between them, and none for a failure (S9)", async () => {
    const parent = folder();
    const left = [endedId(), endedId(), endedId()].flatMap((maker) => ["aaaaaa", "bbbbbb"].map((rest) => ({ maker, path: runFolder(parent, `owlery-suite-${String(maker)}-${rest}`) })));
    const lines = (await Promise.all([removal(parent), removal(parent)])).flat();
    expect(lines.sort()).toEqual(left.map(({ maker, path }) => removedLine(path, maker)).sort());
    expect(readdirSync(parent)).toEqual([]);
  });

  it("takes what a removal that was cut left, whose name holds that removal's id before the maker's, once or more, with no file `command`, and names that id as the removal's (S9)", async () => {
    const parent = folder();
    const cut = endedId();
    const maker = String(endedId());
    const once = runFolder(parent, `owlery-suite-${String(cut)}-removing-${maker}-aB3dE6`, null);
    const twice = runFolder(parent, `owlery-suite-${String(cut)}-removing-${String(endedId())}-removing-${maker}-aB3dE6`, null);
    expect((await removal(parent)).sort()).toEqual([removedLine(once, cut, "was removing"), removedLine(twice, cut, "was removing")].sort());
    expect(readdirSync(parent)).toEqual([]);
  });

  it("takes the folder of a launcher killed inside its own removal, after the file `command` went and before the rest (S9)", async () => {
    const parent = folder();
    const out = folder();
    // A process makes a run's folder and removes it as the launcher does. Its removal of the folder stops where the system's would be once it has deleted the file `command`, and the process waits there for its kill.
    const maker = join(out, "maker.mjs");
    writeFileSync(
      maker,
      [
        'import fs from "node:fs";',
        'import { syncBuiltinESMExports } from "node:module";',
        'import { join } from "node:path";',
        "const remove = fs.rmSync;",
        "fs.rmSync = (path) => {",
        '  remove(join(path, "command"));',
        `  fs.writeFileSync(${JSON.stringify(join(out, "inside"))}, "");`,
        `  while (fs.existsSync(${JSON.stringify(out)})) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);`,
        "};",
        "syncBuiltinESMExports();",
        `const { suiteFolder } = await import(${JSON.stringify(pathToFileURL(ownPath("apps/desktop/scripts/suite-folder.mjs", __filename)).href)});`,
        `const run = suiteFolder({ handed: undefined, shared: true, parent: ${JSON.stringify(parent)} });`,
        "run.starting();",
        "run.remove();",
        "",
      ].join("\n"),
    );
    const child = spawn(process.execPath, [maker], { stdio: "ignore" });
    cleanups.push(() => child.kill("SIGKILL"));
    const ended = new Promise<NodeJS.Signals | null>((resolve) => child.on("exit", (_code, signal) => resolve(signal)));
    await until(() => (existsSync(join(out, "inside")) ? true : undefined), "the process inside its own removal");
    const [name = ""] = readdirSync(parent);
    // While that process runs, the folder is its own to remove.
    expect([await removal(parent), readdirSync(join(parent, name))]).toEqual([[], ["tmp"]]);
    child.kill("SIGKILL");
    expect(await ended).toBe("SIGKILL");
    expect(await removal(parent)).toEqual([removedLine(join(parent, name), child.pid ?? 0, "was removing")]);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("takes the folder of a launcher killed directly after its failed removal gave the folder its first name back, since the file `command` says `none` by then (S10, H2)", async () => {
    const parent = folder();
    // The process's removal deletes the file `command` and fails, and its second rename, which gives the name back, ends the process as it returns.
    const maker = join(folder(), "maker.mjs");
    writeFileSync(
      maker,
      [
        'import fs from "node:fs";',
        'import { syncBuiltinESMExports } from "node:module";',
        'import { join } from "node:path";',
        "const { renameSync, rmSync } = fs;",
        "fs.rmSync = (path) => {",
        '  rmSync(join(path, "command"));',
        '  throw new Error("held");',
        "};",
        "let renames = 0;",
        "fs.renameSync = (from, to) => {",
        "  renameSync(from, to);",
        '  if (++renames === 2) process.kill(process.pid, "SIGKILL");',
        "};",
        "syncBuiltinESMExports();",
        `const { suiteFolder } = await import(${JSON.stringify(pathToFileURL(ownPath("apps/desktop/scripts/suite-folder.mjs", __filename)).href)});`,
        `const run = suiteFolder({ handed: undefined, shared: true, parent: ${JSON.stringify(parent)} });`,
        "run.starting();",
        "run.remove();",
        "",
      ].join("\n"),
    );
    const { pid, signal } = spawnSync(process.execPath, [maker], { stdio: "ignore" });
    const [name = ""] = readdirSync(parent);
    expect([signal, name]).toEqual(["SIGKILL", expect.stringMatching(new RegExp(`^owlery-suite-${String(pid)}-[A-Za-z0-9]{6}$`, "u"))]);
    expect(await removal(parent)).toEqual([removedLine(join(parent, name), pid)]);
    expect(readdirSync(parent)).toEqual([]);
  });

  it("has written `none` into the file `command` of a folder it cannot remove before it gives the folder its first name back, so what a kill between the two leaves goes later (S10, H2)", async () => {
    const parent = folder();
    const left = runFolder(parent, `owlery-suite-${String(endedId())}-aB3dE6`);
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
    expect(await removal(parent)).toEqual([`The folder of an earlier run of the launcher, ${left}, was not removed: held`]);
    expect(says).toEqual(["none\n"]);
  });

  it("says one line that names a place it cannot read and why (S10)", async () => {
    const file = join(folder(), "a-file");
    writeFileSync(file, "");
    expect(await removal(file)).toEqual([expect.stringMatching(new RegExp(`^The folders earlier runs of the launcher left in ${file} were not read: ENOTDIR: `, "u"))]);
  });

  it("says one line that names a folder it cannot remove and why, gives the folder its name back, and takes it at a later removal once it can, though the file `command` went before the failure (S10)", async () => {
    const parent = folder();
    const maker = endedId();
    const left = runFolder(parent, `owlery-suite-${String(maker)}-aB3dE6`, `${String(endedId())}\n`);
    const locked = join(left, "tmp", "left");
    // A folder the person may not write holds a file the removal cannot take away.
    chmodSync(locked, 0o500);
    cleanups.push(() => existsSync(locked) && chmodSync(locked, 0o700));
    expect(await removal(parent)).toEqual([expect.stringMatching(new RegExp(`^The folder of an earlier run of the launcher, ${left}, was not removed: `, "u"))]);
    expect([whole(parent), readFileSync(join(left, "command"), "utf8")]).toEqual([[basename(left)], "none\n"]);
    chmodSync(locked, 0o700);
    expect(await removal(parent)).toEqual([removedLine(left, maker)]);
    expect(readdirSync(parent)).toEqual([]);
  });
});
