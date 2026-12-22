// layer: logic
// The folder of one run of the launcher (`scripts/suite-folder.mjs`): how the
// launcher tells the person's shared temporary folder from a folder it was
// handed, where the run's folder stands and what it holds and hands vitest in
// each, what its file `command` says of vitest, and its removal. The cases
// that start the launcher stand in `suite-folder-runs.test.ts`, and the
// removal of the folders earlier runs left in `suite-folders-left.test.ts`.
import fs, { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COMMAND_FILE, darwinUserTemp, SHARED_PARENT, SUITE_FOLDER_PREFIX, sharedTemporary, suiteFolder } from "../scripts/suite-folder.mjs";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-suite-folder-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** A stand-in for the folder `getconf DARWIN_USER_TEMP_DIR` names, which counts its calls and answers with `answer`. */
function userTempGiving(answer: string | null): { userTemp: () => string | null; calls: () => number } {
  let calls = 0;
  return { userTemp: () => (calls++, answer), calls: () => calls };
}

describe("the person's shared temporary folder", () => {
  it("is read where `TMPDIR` is unset or empty, or names `/tmp` by any path, without asking for the person's own folder (S6)", () => {
    const asked = userTempGiving(null);
    const link = join(folder(), "tmp-link");
    symlinkSync("/tmp", link);
    expect([undefined, "", "/tmp", "/tmp/", realpathSync("/tmp"), link].map((handed) => sharedTemporary(handed, "darwin", asked.userTemp))).toEqual([true, true, true, true, true, true]);
    expect(asked.calls()).toBe(0);
  });

  it("is read on macOS where `TMPDIR` names, by its real path, the folder `getconf DARWIN_USER_TEMP_DIR` prints, and on no other platform (S6)", () => {
    const own = folder();
    const link = join(folder(), "own-link");
    symlinkSync(own, link);
    // `getconf` prints the folder with a slash at its end.
    const asked = userTempGiving(`${link}/`);
    expect([own, `${own}/`, link].map((handed) => sharedTemporary(handed, "darwin", asked.userTemp))).toEqual([true, true, true]);
    const elsewhere = userTempGiving(`${own}/`);
    expect([sharedTemporary(own, "linux", elsewhere.userTemp), elsewhere.calls()]).toEqual([false, 0]);
  });

  it("is not read where `TMPDIR` names another folder, a folder that does not stand, or any folder but `/tmp` where the person's own folder is named by none (S6)", () => {
    const own = folder();
    const asked = userTempGiving(own);
    expect([folder(), join(own, "deeper"), join(own, "gone")].map((handed) => sharedTemporary(handed, "darwin", asked.userTemp))).toEqual([false, false, false]);
    mkdirSync(join(own, "deeper"));
    expect(sharedTemporary(join(own, "deeper"), "darwin", asked.userTemp)).toBe(false);
    const none = userTempGiving(null);
    expect([sharedTemporary(own, "darwin", none.userTemp), sharedTemporary("/tmp", "darwin", none.userTemp)]).toEqual([false, true]);
    // A `TMPDIR` that does not stand is not the person's own folder where that folder does not stand either.
    const gone = userTempGiving(join(own, "also-gone"));
    expect(sharedTemporary(join(own, "gone"), "darwin", gone.userTemp)).toBe(false);
  });

  it("is named on macOS by what `getconf DARWIN_USER_TEMP_DIR` prints, and by none where it exits with a code other than 0 or prints nothing (S6)", () => {
    const calls: string[][] = [];
    const printing = (answer: string) => (command: string, args: string[]) => (calls.push([command, ...args]), answer);
    expect(darwinUserTemp(printing("/var/folders/ab/cd/T/\n"))).toBe("/var/folders/ab/cd/T/");
    expect(calls).toEqual([["getconf", "DARWIN_USER_TEMP_DIR"]]);
    expect([darwinUserTemp(printing("")), darwinUserTemp(printing("\n"))]).toEqual([null, null]);
    const failing = () => {
      throw new Error("Command failed: getconf DARWIN_USER_TEMP_DIR");
    };
    expect(darwinUserTemp(failing)).toBeNull();
  });
});

describe("the folder of a launcher's run", () => {
  it("is made under `/tmp` by its real path, readable by the person alone, as `owlery-suite-`, this process's id, a hyphen and six characters, where the launcher was handed the shared folder, and holds an empty folder `tmp` readable by the person alone, which vitest is handed as `TMPDIR`; two runs get two folders (H1, S1, S4)", () => {
    const run = suiteFolder({ handed: undefined, shared: true });
    const other = suiteFolder({ handed: "/tmp", shared: true });
    // The cleanup reads none of the unit, so a break of its removal leaves nothing under `/tmp`.
    cleanups.push(() => rmSync(run.folder, { recursive: true, force: true }), () => rmSync(other.folder, { recursive: true, force: true }));
    expect([SHARED_PARENT, SUITE_FOLDER_PREFIX]).toEqual(["/tmp", "owlery-suite-"]);
    expect(run.folder).toMatch(new RegExp(`^${realpathSync("/tmp")}/owlery-suite-${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"));
    expect(other.folder).not.toBe(run.folder);
    expect(run.variables).toEqual({ TMPDIR: join(run.folder, "tmp") });
    expect([readdirSync(run.folder).sort(), readdirSync(join(run.folder, "tmp"))]).toEqual([["command", "tmp"], []]);
    expect([statSync(run.folder).mode & 0o777, statSync(join(run.folder, "tmp")).mode & 0o777]).toEqual([0o700, 0o700]);
    run.remove();
    other.remove();
  });

  it("is made inside the folder the launcher was handed, by its real path, as `owlery-suite-`, this process's id, a hyphen and six characters, holding no `tmp`, and hands vitest nothing, so vitest keeps that `TMPDIR` (H1, S2)", () => {
    const handed = folder();
    const link = join(folder(), "handed-link");
    symlinkSync(handed, link);
    const run = suiteFolder({ handed: `${link}/`, shared: false });
    expect(run.folder).toMatch(new RegExp(`^${handed}/owlery-suite-${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"));
    expect([readdirSync(handed), readdirSync(run.folder), run.variables]).toEqual([[run.folder.slice(handed.length + 1)], ["command"], {}]);
    expect(statSync(run.folder).mode & 0o777).toBe(0o700);
    run.remove();
  });

  it("is removed with all it holds, a folder a case made in `tmp` among it, and a second removal, of a folder that no longer stands, gives nothing (S3)", () => {
    const run = suiteFolder({ handed: undefined, shared: true, parent: folder() });
    mkdirSync(join(run.variables.TMPDIR ?? "", "left", "deeper"), { recursive: true });
    writeFileSync(join(run.variables.TMPDIR ?? "", "left", "deeper", "file"), "left\n");
    mkdirSync(join(run.folder, "app"));
    run.remove();
    expect(existsSync(run.folder)).toBe(false);
    expect(run.remove()).toBeUndefined();
  });

  it("says in its file `command`, wherever it is made, `none` until vitest is started, nothing from directly before that start, and then vitest's id (H2 of #1759)", () => {
    expect(COMMAND_FILE).toBe("command");
    for (const shared of [true, false]) {
      const parent = folder();
      const run = suiteFolder({ handed: parent, shared, parent });
      const says = (): string => readFileSync(join(run.folder, "command"), "utf8");
      const made = says();
      run.starting();
      const starting = says();
      run.started(4321);
      expect([shared, made, starting, says()]).toEqual([shared, "none\n", "", "4321\n"]);
    }
  });

  it("holds no file `command` where the file cannot be emptied before vitest's start, so it says nothing of vitest then, and no write that fails throws (H2 of #1759)", () => {
    const run = suiteFolder({ handed: folder(), shared: false });
    chmodSync(join(run.folder, "command"), 0o400);
    run.starting();
    expect(readdirSync(run.folder)).toEqual([]);
    // A folder in the file's place can be neither written nor removed as a file.
    mkdirSync(join(run.folder, "command"));
    expect([run.starting(), run.started(4321), readdirSync(run.folder)]).toEqual([undefined, undefined, ["command"]]);
  });

  it("is removed under its own name where it cannot be renamed, and what a link in it leads to stays (S3, S7 of #1759)", () => {
    const parent = folder();
    const elsewhere = folder();
    writeFileSync(join(elsewhere, "file"), "elsewhere\n");
    const run = suiteFolder({ handed: undefined, shared: true, parent });
    symlinkSync(elsewhere, join(run.folder, "a-link"));
    // A file of the name the removal would give keeps the folder from taking it.
    const taken = `owlery-suite-${String(process.pid)}-removing-${basename(run.folder).slice("owlery-suite-".length)}`;
    writeFileSync(join(parent, taken), "");
    run.remove();
    expect([readdirSync(parent), readFileSync(join(elsewhere, "file"), "utf8")]).toEqual([[taken], "elsewhere\n"]);
  });

  it("writes one line naming the folder to the error output where its removal fails, says `none` in its file `command` again, keeps its name, throws nothing, and goes at a later removal that can (S3, S10 of #1759)", () => {
    const run = suiteFolder({ handed: folder(), shared: false });
    run.starting();
    run.started(4321);
    const locked = join(run.folder, "locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "file"), "");
    // A folder the person may not write holds a file the removal cannot take away.
    chmodSync(locked, 0o500);
    cleanups.push(() => existsSync(locked) && chmodSync(locked, 0o700));
    const written = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    cleanups.push(() => written.mockRestore());
    expect(run.remove()).toBeUndefined();
    expect(written).toHaveBeenCalledTimes(1);
    expect(String(written.mock.calls[0]?.[0])).toMatch(new RegExp(`^The launcher's folder of its run, ${run.folder}, was not removed: EACCES[^\\n]*\\n$`, "u"));
    expect(existsSync(join(locked, "file"))).toBe(true);
    expect(readFileSync(join(run.folder, "command"), "utf8")).toBe("none\n");
    chmodSync(locked, 0o700);
    run.remove();
    expect([existsSync(run.folder), written.mock.calls.length]).toEqual([false, 1]);
  });

  it("keeps its own name and says `none` in its file `command` again where it can be neither renamed nor removed, with one line that names it (S10 of #1759)", () => {
    const parent = folder();
    const run = suiteFolder({ handed: parent, shared: false });
    run.started(4321);
    // A file of the name the removal would give keeps the folder from taking it.
    const taken = `owlery-suite-${String(process.pid)}-removing-${basename(run.folder).slice("owlery-suite-".length)}`;
    writeFileSync(join(parent, taken), "");
    const locked = join(run.folder, "locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "file"), "");
    chmodSync(locked, 0o500);
    cleanups.push(() => chmodSync(locked, 0o700));
    const written = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    cleanups.push(() => written.mockRestore());
    run.remove();
    expect(written.mock.calls.map((call) => String(call[0]))).toEqual([expect.stringMatching(new RegExp(`^The launcher's folder of its run, ${run.folder}, was not removed: EACCES`, "u"))]);
    expect([readdirSync(parent).sort(), readFileSync(join(run.folder, "command"), "utf8")]).toEqual([[basename(run.folder), taken].sort(), "none\n"]);
  });

  it("keeps the name its removal gave it, with `none` in its file `command`, where the removal fails and the first name cannot be given back, and the line names it by that name (S10 of #1759)", () => {
    const parent = folder();
    const run = suiteFolder({ handed: parent, shared: false });
    const { rmSync: remove } = fs;
    cleanups.push(() => {
      fs.rmSync = remove;
      syncBuiltinESMExports();
    });
    // The removal deletes the file `command` and fails, and a folder that holds something stands under the first name by then.
    fs.rmSync = (path) => {
      remove(join(String(path), "command"));
      mkdirSync(join(run.folder, "another"), { recursive: true });
      throw new Error("held");
    };
    syncBuiltinESMExports();
    const written = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    cleanups.push(() => written.mockRestore());
    run.remove();
    const taken = join(parent, `owlery-suite-${String(process.pid)}-removing-${basename(run.folder).slice("owlery-suite-".length)}`);
    expect(written.mock.calls.map((call) => String(call[0]))).toEqual([`The launcher's folder of its run, ${taken}, was not removed: held\n`]);
    expect([readFileSync(join(taken, "command"), "utf8"), readdirSync(run.folder)]).toEqual(["none\n", ["another"]]);
  });

  it("throws nothing and has its name back where its removal fails and its file `command` cannot be written (S10 of #1759)", () => {
    const run = suiteFolder({ handed: folder(), shared: false });
    run.started(4321);
    chmodSync(join(run.folder, "command"), 0o400);
    // A folder the person may not write keeps the file it holds.
    chmodSync(run.folder, 0o500);
    cleanups.push(() => chmodSync(run.folder, 0o700));
    const written = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    cleanups.push(() => written.mockRestore());
    expect(run.remove()).toBeUndefined();
    expect([written.mock.calls.length, readFileSync(join(run.folder, "command"), "utf8")]).toEqual([1, "4321\n"]);
  });

  it("is not made where the folder it would stand in is a file, with the second half of a sentence that says the run's folder was not made, where and why (S5)", () => {
    const file = join(folder(), "a-file");
    writeFileSync(file, "");
    expect(() => suiteFolder({ handed: undefined, shared: true, parent: file })).toThrow(new RegExp(`^the run's folder was not made in ${file}: ENOTDIR: not a directory, mkdtemp '${file}/owlery-suite-${String(process.pid)}-XXXXXX'$`, "u"));
    expect(() => suiteFolder({ handed: file, shared: false })).toThrow(new RegExp(`^the run's folder was not made in ${file}: ENOTDIR: `, "u"));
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
      expect(() => suiteFolder({ handed: undefined, shared: true, parent })).toThrow(/^the run's folder was not made in .*: EACCES: permission denied, mkdir '.*\/owlery-suite-[1-9][0-9]*-[A-Za-z0-9]{6}\/tmp'$/u);
    } finally {
      process.umask(mask);
    }
    expect(readdirSync(parent)).toEqual([]);
  });
});
