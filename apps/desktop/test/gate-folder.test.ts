// layer: logic
// The folder of one run of a check's command and of a heavy command
// (`src/daemon/gate-folder.ts`): where it stands, what it holds and hands
// the command, and its removal. The runs of the daemon's chain and of the
// chain command that make a check's run's folder stand in
// `chain-gate.test.ts` and `chain-command-stages.test.ts`, and the runner's
// runs that make a heavy command's in `heavy-run-command.test.ts`.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GATE_FOLDER_PARENT, GATE_FOLDER_PREFIX, GATE_NOTES_VARIABLE, HEAVY_FOLDER_PREFIX, gateFolder, heavyFolder } from "../src/daemon/gate-folder";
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
  it("is made under `/tmp` by its real path, readable by the user alone, as `owlery-gate-`, the id of the process that made it, a hyphen and six characters, and holds an empty folder `tmp` readable by the user alone: the command is handed `notes.md` of the folder, which no file holds yet, and `tmp`, and two runs get two folders (H1 of #615, H1, S4, S6)", async () => {
    const run = gateFolder();
    const other = gateFolder();
    // The cleanup reads none of the unit, so a break of its removal leaves nothing under `/tmp`.
    cleanups.push(() => rmSync(run.folder, { recursive: true, force: true }), () => rmSync(other.folder, { recursive: true, force: true }));
    expect(GATE_FOLDER_PARENT).toBe("/tmp");
    expect(run.folder).toMatch(new RegExp(`^${realpathSync("/tmp")}/${GATE_FOLDER_PREFIX}${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"));
    expect(other.folder).not.toBe(run.folder);
    expect(run.variables).toEqual({ [GATE_NOTES_VARIABLE]: join(run.folder, "notes.md"), TMPDIR: join(run.folder, "tmp") });
    expect(GATE_NOTES_VARIABLE).toBe("OWLERY_GATE_NOTES");
    expect(run.variables.TMPDIR).toHaveLength(realpathSync("/tmp").length + 1 + GATE_FOLDER_PREFIX.length + String(process.pid).length + 1 + 6 + 4);
    expect([readdirSync(run.folder), readdirSync(join(run.folder, "tmp"))]).toEqual([["tmp"], []]);
    expect([statSync(run.folder).mode & 0o777, statSync(join(run.folder, "tmp")).mode & 0o777]).toEqual([0o700, 0o700]);
    expect(run.notes()).toBeNull();
    writeFileSync(join(run.folder, "notes.md"), "A note.\n");
    expect(run.notes()).toBe("A note.\n");
    await Promise.all([run.remove(), other.remove()]);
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

  it("logs a removal that failed, naming the folder, and gives nothing: the run's result stands as it was (H2)", async () => {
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
    expect(existsSync(join(locked, "file"))).toBe(true);
  });

  it("is not made where its parent is a file, with a sentence that says the run's folder was not made and why (S5)", () => {
    const parent = join(folder(), "a-file");
    writeFileSync(parent, "");
    expect(() => gateFolder(parent)).toThrow(new RegExp(`^the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-gate-${String(process.pid)}-XXXXXX'$`, "u"));
  });

  it("is made for a heavy command's run as a check's run's is, under `/tmp` by its real path as `owlery-heavy-`, the id of the process that made it, a hyphen and six characters, holding an empty folder `tmp`, both readable by the user alone, and hands the command `TMPDIR` alone (H2 of #1620)", async () => {
    const run = heavyFolder();
    // The cleanup reads none of the unit, so a break of its removal leaves nothing under `/tmp`.
    cleanups.push(() => rmSync(run.folder, { recursive: true, force: true }));
    expect(HEAVY_FOLDER_PREFIX).toBe("owlery-heavy-");
    expect(run.folder).toMatch(new RegExp(`^${realpathSync("/tmp")}/owlery-heavy-${String(process.pid)}-[A-Za-z0-9]{6}$`, "u"));
    expect(run.variables).toEqual({ TMPDIR: join(run.folder, "tmp") });
    expect([readdirSync(run.folder), readdirSync(join(run.folder, "tmp"))]).toEqual([["tmp"], []]);
    expect([statSync(run.folder).mode & 0o777, statSync(join(run.folder, "tmp")).mode & 0o777]).toEqual([0o700, 0o700]);
    writeFileSync(join(run.variables.TMPDIR, "left"), "left\n");
    await run.remove();
    expect(existsSync(run.folder)).toBe(false);
  });

  it("logs a removal of a heavy command's run's folder that failed, naming the folder, and is not made where its parent is a file (H2, S10 and S11 of #1620)", async () => {
    const run = heavyFolder(folder());
    const locked = join(run.variables.TMPDIR, "locked");
    mkdirSync(locked);
    writeFileSync(join(locked, "file"), "");
    chmodSync(locked, 0o500);
    cleanups.push(() => chmodSync(locked, 0o700));
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    await expect(run.remove()).resolves.toBeUndefined();
    expect(logged.mock.calls.map((call) => String(call[0]))).toEqual([expect.stringMatching(new RegExp(`^the folder of a heavy command's run, ${run.folder}, was not removed: `, "u"))]);
    const parent = join(folder(), "a-file");
    writeFileSync(parent, "");
    expect(() => heavyFolder(parent)).toThrow(new RegExp(`^the run's folder was not made: ENOTDIR: not a directory, mkdtemp '.*/a-file/owlery-heavy-${String(process.pid)}-XXXXXX'$`, "u"));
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
