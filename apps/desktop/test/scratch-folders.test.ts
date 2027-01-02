// layer: process
// The scratch folders of the headless sessions
// (`src/daemon/scratch-folders.ts`), over a run folder of the case's own: the
// look for those an earlier daemon left, which folders it takes and which it
// leaves, and a removal that failed. For each condition a folder goes under, a
// case holds a folder that this condition alone keeps, so a look that drops
// the condition fails there. The daemon's start and a session's end that ask
// for a look stand in `daemon-scratch-left.test.ts`, and the built daemon's in
// `run-folder-hold-app.test.ts`.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { MachineProcess, ProcessesRead } from "../src/daemon/gate-leftovers";
import { ScratchFolders, type ScratchOptions } from "../src/daemon/scratch-folders";
import { REFUSED, psStandsIn } from "./ps-stand-in";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-scratch-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** Makes a folder as an earlier daemon's session left one, holding a clone's file, and gives its path. */
function left(runDir: string, name: string, mode = 0o700): string {
  const made = join(runDir, "scratch", name);
  mkdirSync(join(made, "clone"), { recursive: true });
  writeFileSync(join(made, "clone", "file"), "left\n");
  chmodSync(made, mode);
  return made;
}

/** A reading of the machine that holds one process for each command line. */
const running = (...commands: string[]): ProcessesRead => ({ processes: commands.map((command, index): MachineProcess => ({ pid: index + 10, parent: 1, group: index + 10, state: "S", age: "00:01", cpu: "0:00.01", percent: 0, start: "Tue Dec 22 09:05:01 2026", environment: "", command })) });

/** The scratch folders of a daemon on `runDir`, with the lines they logged and how often the processes were read. */
function folders(runDir: string, options: Partial<ScratchOptions> & { read?: () => ProcessesRead | Promise<ProcessesRead>; closed?: () => boolean } = {}) {
  const lines: string[] = [];
  const seen = { reads: 0 };
  const { read = () => running("/sbin/launchd"), closed = () => false, ...given } = options;
  const made = new ScratchFolders(
    {
      runDir,
      earlierEnded: () => true,
      readProcesses: async () => {
        seen.reads += 1;
        return read();
      },
      ...given,
    },
    closed,
    (line) => lines.push(line),
  );
  return { made, lines, seen };
}

describe("a look for the scratch folders an earlier daemon left", () => {
  it("removes each folder no process names, with all it holds and nothing a link in it leads to, and names it in the log (L1 of #1258)", async () => {
    const runDir = folder();
    const outside = folder();
    writeFileSync(join(outside, "kept"), "the person's\n");
    const gone = left(runDir, "1-aB3dE6");
    symlinkSync(outside, join(gone, "clone", "link"));
    left(runDir, "24-Zz9Zz9");
    const { made, lines } = folders(runDir);
    await made.look();
    expect(readdirSync(join(runDir, "scratch"))).toEqual([]);
    expect(readFileSync(join(outside, "kept"), "utf8")).toBe("the person's\n");
    expect(lines).toHaveLength(2);
    expect(lines).toContain(`the scratch folder ${gone}, which no session has any more, was removed`);
  });

  it("leaves a folder a living process names in its command line, by whatever path, and takes it at a later look once none does (L2 of #1258)", async () => {
    const runDir = folder();
    const held = left(runDir, "3-aB3dE6");
    left(runDir, "4-aB3dE6");
    let commands = [`/usr/local/bin/claude -p --add-dir /elsewhere/spelt/scratch/${basename(held)}`];
    const { made } = folders(runDir, { read: () => running("/sbin/launchd", ...commands) });
    await made.look();
    expect(readdirSync(join(runDir, "scratch"))).toEqual(["3-aB3dE6"]);
    expect(readFileSync(join(held, "clone", "file"), "utf8")).toBe("left\n");
    commands = [];
    await made.look();
    expect(existsSync(held)).toBe(false);
  });

  it("removes nothing and says so once where the processes were not read, and tries again at the next look (L3 of #1258)", async () => {
    const runDir = folder();
    left(runDir, "1-aB3dE6");
    left(runDir, "2-aB3dE6");
    let answer: ProcessesRead = { unread: "`/bin/ps` exited with code 1" };
    const { made, lines } = folders(runDir, { read: () => answer });
    await made.look();
    expect(readdirSync(join(runDir, "scratch"))).toHaveLength(2);
    expect(lines).toEqual([`the scratch folders an earlier daemon left in ${join(runDir, "scratch")} were not removed, since the processes were not read: \`/bin/ps\` exited with code 1`]);
    answer = running("/sbin/launchd");
    await made.look();
    expect(readdirSync(join(runDir, "scratch"))).toEqual([]);
  });

  it("removes nothing and says why where macOS refuses to start `/bin/ps` (S2 of #402)", async () => {
    const runDir = folder();
    const kept = left(runDir, "1-aB3dE6");
    psStandsIn(cleanups, () => REFUSED);
    const { made, lines } = folders(runDir, { readProcesses: undefined });
    await made.look();
    expect([existsSync(kept), lines]).toEqual([true, [`the scratch folders an earlier daemon left in ${join(runDir, "scratch")} were not removed, since the processes were not read: \`/bin/ps\` did not start, since macOS refuses it, as it does inside a sandbox: spawn EPERM`]]);
  });

  it("touches no folder a session of this daemon was given, one given while the processes are read among them, and reads no process where it finds no other (L4 of #1258)", async () => {
    const runDir = folder();
    const { made, seen } = folders(runDir, { read: () => (made.make(2), running("/sbin/launchd")) });
    const first = made.make(1);
    writeFileSync(join(first, "probe"), "at work\n");
    await made.look();
    expect(seen.reads).toBe(0);
    left(runDir, "9-aB3dE6");
    await made.look();
    expect(seen.reads).toBe(1);
    expect(readdirSync(join(runDir, "scratch")).map((name) => name.split("-")[0]).sort()).toEqual(["1", "2"]);
    expect(readFileSync(join(first, "probe"), "utf8")).toBe("at work\n");
  });

  it.each([
    ["a name of another form", (runDir: string) => ["notes", "1-aB3dE6-copy", "01-aB3dE6", "1-aB3d", "1-aB3 E6"].map((name) => left(runDir, name))],
    ["a file", (runDir: string) => (mkdirSync(join(runDir, "scratch")), writeFileSync(join(runDir, "scratch", "1-aB3dE6"), "", { mode: 0o700 }))],
    ["a link", (runDir: string) => (mkdirSync(join(runDir, "scratch")), symlinkSync(left(folder(), "1-aB3dE6"), join(runDir, "scratch", "1-aB3dE6")))],
    ["a folder others may read, which Owlery makes none of", (runDir: string) => left(runDir, "1-aB3dE6", 0o755)],
  ])("leaves %s as it stands, and reads no process for it (L5 of #1258)", async (_what, make) => {
    const runDir = folder();
    make(runDir);
    const before = readdirSync(join(runDir, "scratch"), { recursive: true }).sort();
    const { made, lines, seen } = folders(runDir);
    await made.look();
    expect(readdirSync(join(runDir, "scratch"), { recursive: true }).sort()).toEqual(before);
    expect([lines, seen.reads]).toEqual([[], 0]);
  });

  it("leaves another run folder's scratch folders, those that a link in the place of its own `scratch/` leads to among them (L5 of #1258)", async () => {
    const [runDir, other] = [folder(), folder()];
    const theirs = left(other, "1-aB3dE6");
    const { made } = folders(runDir);
    await made.look();
    symlinkSync(join(other, "scratch"), join(runDir, "scratch"));
    await made.look();
    expect(readFileSync(join(theirs, "clone", "file"), "utf8")).toBe("left\n");
  });

  it("removes nothing while an earlier daemon may still run, nor in a daemon that cannot tell, nor once this one closed", async () => {
    const runDir = folder();
    const kept = left(runDir, "1-aB3dE6");
    let ended = false;
    let closed = false;
    let closing = false;
    const { made, seen } = folders(runDir, { earlierEnded: () => ended, closed: () => closed, read: () => ((closed = closing), running("/sbin/launchd")) });
    await made.look();
    await folders(runDir, { earlierEnded: undefined }).made.look();
    expect(seen.reads).toBe(0);
    ended = true;
    closed = true;
    await made.look();
    expect(seen.reads).toBe(0);
    // Closed while the processes were read.
    [closed, closing] = [false, true];
    await made.look();
    expect([seen.reads, existsSync(kept)]).toEqual([1, true]);
    [closed, closing] = [false, false];
    await made.look();
    expect(existsSync(kept)).toBe(false);
  });

  it("takes what a failed removal left at a later look, a session's own folder's at its end among them, names it once in the log, and removes every other folder meanwhile (L6 of #1258)", async () => {
    const runDir = folder();
    const { made, lines } = folders(runDir);
    const own = made.make(1);
    // A folder nobody may write in keeps what stands in it, so the removal of the folder above it fails.
    mkdirSync(join(own, "shut"));
    writeFileSync(join(own, "shut", "file"), "");
    chmodSync(join(own, "shut"), 0o500);
    cleanups.push(() => existsSync(join(own, "shut")) && chmodSync(join(own, "shut"), 0o700));
    left(runDir, "2-aB3dE6");
    await made.drop(own);
    await made.look();
    expect(readdirSync(join(runDir, "scratch"))).toEqual([basename(own)]);
    expect(lines.filter((line) => line.startsWith(`the scratch folder ${own} was not removed: `))).toHaveLength(1);
    chmodSync(join(own, "shut"), 0o700);
    await made.look();
    expect(readdirSync(join(runDir, "scratch"))).toEqual([]);
  });

  it("looks once more after the look under way where one is asked for meanwhile", async () => {
    const runDir = folder();
    left(runDir, "1-aB3dE6");
    let asked = false;
    const { made, seen } = folders(runDir, {
      read: () => {
        if (!asked) {
          asked = true;
          left(runDir, "2-aB3dE6");
          void made.look();
        }
        return running("/sbin/launchd");
      },
    });
    await made.look();
    expect([readdirSync(join(runDir, "scratch")), seen.reads]).toEqual([[], 2]);
  });
});
