// layer: logic
// The folder of one run of a check's command and of a heavy command
// (`src/daemon/gate-folder.ts`): where it stands, what it holds and hands
// the command, and its removal. The runs of the daemon's chain and of the
// chain command that make a check's run's folder stand in
// `chain-gate.test.ts` and `chain-command-stages.test.ts`, and the runner's
// runs that make a heavy command's in `heavy-run-command.test.ts`.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, promises, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMMAND_FILE, GATE_FOLDER_PARENT, GATE_FOLDER_PREFIX, GATE_NOTES_VARIABLE, GATE_WAITS_VARIABLE, HEAVY_FOLDER_PREFIX, gateFolder, heavyFolder } from "../src/daemon/gate-folder";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-gate-folder-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

describe("the folder of a check's run", () => {
  it("is made under `/tmp` by its real path, readable by the user alone, as `owlery-gate-`, the id of the process that made it, a hyphen and six characters, and holds an empty folder `tmp` readable by the user alone: the command is handed `notes.md` and `waits` of the folder, which no file holds yet, and `tmp`, and two runs get two folders (H1 of #615, H1, S4, S6)", async () => {
    const run = gateFolder();
    const other = gateFolder();
    // The cleanup reads none of the unit, so a break of its removal leaves nothing under `/tmp`.
    cleanups.push(() => rmSync(run.folder, { recursive: true, force: true }), () => rmSync(other.folder, { recursive: true, force: true }));
    expect(GATE_FOLDER_PARENT).toBe("/tmp");
    expect(run.folder).toMatch(new RegExp(`^${realpathSync("/tmp")}/${GATE_FOLDER_PREFIX}${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"));
    expect(other.folder).not.toBe(run.folder);
    expect(run.variables).toEqual({ [GATE_NOTES_VARIABLE]: join(run.folder, "notes.md"), [GATE_WAITS_VARIABLE]: join(run.folder, "waits"), TMPDIR: join(run.folder, "tmp") });
    expect([GATE_NOTES_VARIABLE, GATE_WAITS_VARIABLE]).toEqual(["OWLERY_GATE_NOTES", "OWLERY_GATE_WAITS"]);
    expect(run.variables.TMPDIR).toHaveLength(realpathSync("/tmp").length + 1 + GATE_FOLDER_PREFIX.length + String(process.pid).length + 1 + 6 + 4);
    expect([readdirSync(run.folder), readdirSync(join(run.folder, "tmp"))]).toEqual([["tmp"], []]);
    expect([statSync(run.folder).mode & 0o777, statSync(join(run.folder, "tmp")).mode & 0o777]).toEqual([0o700, 0o700]);
    expect([run.notes(), run.waits()]).toEqual([null, ""]);
    writeFileSync(join(run.folder, "notes.md"), "A note.\n");
    writeFileSync(join(run.folder, "waits"), "1 2\n");
    expect([run.notes(), run.waits()]).toEqual(["A note.\n", "1 2\n"]);
    await Promise.all([run.remove(), other.remove()]);
  });

  it("gives the command's notes and its waits through a link and however long they are, and nothing where a folder, a link to nothing or a file it may not read stands in their place", () => {
    for (const [file, variable, nothing] of [["notes", GATE_NOTES_VARIABLE, null], ["waits", GATE_WAITS_VARIABLE, ""]] as const) {
      const stood = (put: (at: string) => void): string | null => {
        const run = gateFolder(folder());
        put(run.variables[variable] ?? "");
        return run[file]();
      };
      const long = join(folder(), "long");
      // More than the daemon reads of a file of a person's repository: a wait of more than a day writes as much.
      const text = "1000 2000\n".repeat(150_000);
      expect(text.length).toBeGreaterThan(REPOSITORY_FILE_BYTES);
      writeFileSync(long, text);
      expect(stood((at) => symlinkSync(long, at)) === text).toBe(true);
      expect(stood((at) => mkdirSync(at))).toBe(nothing);
      expect(stood((at) => symlinkSync(join(at, "..", "no-such-file"), at))).toBe(nothing);
      expect(stood((at) => writeFileSync(at, "1 2\n", { mode: 0o000 }))).toBe(nothing);
    }
  });

  it("is removed with all it holds, a folder a program made in `tmp` among it, and a second removal, of a folder that no longer stands, gives nothing (H2, S3)", async () => {
    const run = gateFolder(folder());
    mkdirSync(join(run.variables.TMPDIR ?? "", "left", "deeper"), { recursive: true });
    writeFileSync(join(run.variables.TMPDIR ?? "", "left", "deeper", "file"), "left\n");
    writeFileSync(run.variables[GATE_NOTES_VARIABLE] ?? "", "A note.\n");
    await run.remove();
    expect(existsSync(run.folder)).toBe(false);
    await expect(run.remove()).resolves.toBeUndefined();
  });

  it("logs a removal that failed, naming the folder, and gives nothing: the run's result stands as it was, and the folder holds no file `command` (H2, H2 of #1759)", async () => {
    const run = gateFolder(folder());
    const locked = join(run.variables.TMPDIR ?? "", "locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "file"), "");
    // A folder the user may not write holds a file the removal cannot take away.
    chmodSync(locked, 0o500);
    cleanups.push(() => chmodSync(locked, 0o700));
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    await expect(run.remove()).resolves.toBeUndefined();
    expect(logged).toHaveBeenCalledTimes(1);
    expect(String(logged.mock.calls[0]?.[0])).toMatch(new RegExp(`^the folder of a check's run, ${run.folder}, was not removed: `, "u"));
    expect([existsSync(join(locked, "file")), readdirSync(run.folder)]).toEqual([true, ["tmp"]]);
  });

  it("is not made where its parent is a file, with a sentence that says the run's folder was not made and why (S5)", () => {
    const parent = join(folder(), "a-file");
    writeFileSync(parent, "");
    expect(() => gateFolder(parent)).toThrow(new RegExp(`^the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-gate-${String(process.pid)}-XXXXXX'$`, "u"));
  });

  it("is made for a heavy command's run as a check's run's is, under `/tmp` by its real path as `owlery-heavy-`, the id of the process that made it, a hyphen and six characters, holding an empty folder `tmp`, both readable by the user alone, and the file `command`, and hands the command `TMPDIR` alone (H2 of #1620)", async () => {
    const run = heavyFolder();
    // The cleanup reads none of the unit, so a break of its removal leaves nothing under `/tmp`.
    cleanups.push(() => rmSync(run.folder, { recursive: true, force: true }));
    expect(HEAVY_FOLDER_PREFIX).toBe("owlery-heavy-");
    expect(run.folder).toMatch(new RegExp(`^${realpathSync("/tmp")}/owlery-heavy-${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"));
    expect(run.variables).toEqual({ TMPDIR: join(run.folder, "tmp") });
    expect([readdirSync(run.folder).sort(), readdirSync(join(run.folder, "tmp"))]).toEqual([["command", "tmp"], []]);
    expect([statSync(run.folder).mode & 0o777, statSync(join(run.folder, "tmp")).mode & 0o777]).toEqual([0o700, 0o700]);
    writeFileSync(join(run.variables.TMPDIR, "left"), "left\n");
    await run.remove();
    expect(existsSync(run.folder)).toBe(false);
  });

  it("says in a heavy command's run's folder's file `command` `none` until the command is started, nothing from directly before that start, and then the id of its shell (H2 of #1759)", () => {
    const run = heavyFolder(folder());
    const says = (): string => readFileSync(join(run.folder, "command"), "utf8");
    const made = says();
    run.starting();
    const starting = says();
    run.started(4321);
    expect([COMMAND_FILE, made, starting, says()]).toEqual(["command", "none\n", "", "4321\n"]);
  });

  it("holds no file `command` where the file cannot be emptied before the command's start, so it says nothing of the command then, and no write that fails throws (H2 of #1759)", () => {
    const run = heavyFolder(folder());
    chmodSync(join(run.folder, "command"), 0o400);
    run.starting();
    expect(readdirSync(run.folder)).toEqual(["tmp"]);
    // A folder in the file's place can be neither written nor removed as a file.
    mkdirSync(join(run.folder, "command"));
    expect([run.starting(), run.started(4321), readdirSync(run.folder).sort()]).toEqual([undefined, undefined, ["command", "tmp"]]);
  });

  it("is removed under its own name where it cannot be renamed, and what a link in it leads to stays (S7 of #1759)", async () => {
    for (const [make, prefix] of [[gateFolder, GATE_FOLDER_PREFIX], [heavyFolder, HEAVY_FOLDER_PREFIX]] as const) {
      const parent = folder();
      const elsewhere = folder();
      writeFileSync(join(elsewhere, "file"), "elsewhere\n");
      const run = make(parent);
      symlinkSync(elsewhere, join(run.folder, "a-link"));
      // A file of the name the removal would give keeps the folder from taking it.
      const taken = `${prefix}${String(process.pid)}-removing-${basename(run.folder).slice(prefix.length)}`;
      writeFileSync(join(parent, taken), "");
      await run.remove();
      expect([readdirSync(parent), readFileSync(join(elsewhere, "file"), "utf8")]).toEqual([[taken], "elsewhere\n"]);
    }
  });

  it("no longer stands, under any name, once either of two calls of its removal at once has ended, as a signal's end of a run and the run itself make them (S9 of #1759)", async () => {
    for (const make of [gateFolder, heavyFolder]) {
      const parent = folder();
      const run = make(parent);
      for (let each = 0; each < 200; each += 1) writeFileSync(join(run.folder, "tmp", String(each)), "");
      const left = await Promise.race([run.remove().then(() => readdirSync(parent)), run.remove().then(() => readdirSync(parent))]);
      expect(left).toEqual([]);
    }
  });

  it("logs a removal of a heavy command's run's folder that failed, naming the folder, which keeps its name, says `none` in its file `command` again and goes at a later removal that can, and is not made where its parent is a file (H2, S10 and S11 of #1620, S10 of #1759)", async () => {
    const run = heavyFolder(folder());
    run.starting();
    run.started(4321);
    const locked = join(run.variables.TMPDIR, "locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "file"), "");
    chmodSync(locked, 0o500);
    cleanups.push(() => existsSync(locked) && chmodSync(locked, 0o700));
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    await expect(run.remove()).resolves.toBeUndefined();
    expect(logged.mock.calls.map((call) => String(call[0]))).toEqual([expect.stringMatching(new RegExp(`^the folder of a heavy command's run, ${run.folder}, was not removed: `, "u"))]);
    expect([existsSync(join(locked, "file")), readFileSync(join(run.folder, "command"), "utf8")]).toEqual([true, "none\n"]);
    chmodSync(locked, 0o700);
    await run.remove();
    expect([existsSync(run.folder), logged.mock.calls.length]).toEqual([false, 1]);
    const parent = join(folder(), "a-file");
    writeFileSync(parent, "");
    expect(() => heavyFolder(parent)).toThrow(new RegExp(`^the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-heavy-${String(process.pid)}-XXXXXX'$`, "u"));
  });

  it("keeps its own name, and a heavy command's says `none` in its file `command` again, where it can be neither renamed nor removed, with one line that names it (S10 of #1759)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    for (const [make, prefix, holds] of [[gateFolder, GATE_FOLDER_PREFIX, ["tmp"]], [heavyFolder, HEAVY_FOLDER_PREFIX, ["command", "tmp"]]] as const) {
      const parent = folder();
      const run = make(parent);
      // A file of the name the removal would give keeps the folder from taking it.
      const taken = `${prefix}${String(process.pid)}-removing-${basename(run.folder).slice(prefix.length)}`;
      writeFileSync(join(parent, taken), "");
      const locked = join(run.folder, "tmp", "locked");
      mkdirSync(locked);
      writeFileSync(join(locked, "file"), "");
      chmodSync(locked, 0o500);
      cleanups.push(() => chmodSync(locked, 0o700));
      logged.mockClear();
      await run.remove();
      expect(logged.mock.calls.map((call) => String(call[0]))).toEqual([expect.stringContaining(`, ${run.folder}, was not removed: EACCES`)]);
      expect([readdirSync(parent).sort(), readdirSync(run.folder).sort()]).toEqual([[basename(run.folder), taken].sort(), holds]);
      if (make === heavyFolder) expect(readFileSync(join(run.folder, "command"), "utf8")).toBe("none\n");
    }
  });

  it("keeps the name its removal gave it, with `none` in its file `command`, where the removal fails and the first name cannot be given back, and the line names it by that name (S10 of #1759)", async () => {
    const parent = folder();
    const run = heavyFolder(parent);
    const { rm } = promises;
    cleanups.push(() => {
      promises.rm = rm;
      syncBuiltinESMExports();
    });
    // The removal deletes the file `command` and fails, and a folder that holds something stands under the first name by then.
    promises.rm = async (path) => {
      await rm(join(String(path), "command"));
      mkdirSync(join(run.folder, "another"), { recursive: true });
      throw new Error("held");
    };
    syncBuiltinESMExports();
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    await run.remove();
    const taken = join(parent, `${HEAVY_FOLDER_PREFIX}${String(process.pid)}-removing-${basename(run.folder).slice(HEAVY_FOLDER_PREFIX.length)}`);
    expect(logged.mock.calls.map((call) => String(call[0]))).toEqual([`the folder of a heavy command's run, ${taken}, was not removed: held`]);
    expect([readFileSync(join(taken, "command"), "utf8"), readdirSync(run.folder)]).toEqual(["none\n", ["another"]]);
  });

  it("rejects nothing and has its name back where its removal fails and its file `command` cannot be written (S10 of #1759)", async () => {
    const run = heavyFolder(folder());
    run.started(4321);
    chmodSync(join(run.folder, "command"), 0o400);
    // A folder the user may not write keeps the file it holds.
    chmodSync(run.folder, 0o500);
    cleanups.push(() => chmodSync(run.folder, 0o700));
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    await expect(run.remove()).resolves.toBeUndefined();
    expect([logged.mock.calls.length, readFileSync(join(run.folder, "command"), "utf8")]).toEqual([1, "4321\n"]);
  });

  it("is not made, and leaves nothing, where its folder `tmp` cannot be made in it (S5)", () => {
    const parent = folder();
    // A folder of no mode left in the case's folder is given its mode back, so the case's folder can be removed.
    cleanups.push(() => {
      for (const name of readdirSync(parent)) chmodSync(join(parent, name), 0o700);
    });
    // Under a mask that takes every bit the folder is made with no mode, so nothing can be made in it.
    const mask = process.umask(0o777);
    try {
      expect(() => gateFolder(parent)).toThrow(new RegExp(`^the run's folder was not made: EACCES: permission denied, mkdir '.*/owlery-gate-${String(process.pid)}-[A-Za-z0-9]{6}/tmp'$`, "u"));
    } finally {
      process.umask(mask);
    }
    expect(readdirSync(parent)).toEqual([]);
  });
});
