// layer: process
// Whether the run of a folder still runs (`src/daemon/run-makers.ts`): the
// state each name and each maker gives, for a check's run's folder and a
// heavy command's, with makers that are real processes and runs this process
// made; and what earlier runs left, as the machine's `ps` shows a process a
// live run detached and the same process once that run has ended (#1760). The
// words of a run again stand in `chain-gate-leftovers.test.ts` and
// `chain-command-gate-leftovers.test.ts`, and which processes of a listing
// are counted in `gate-leftovers.test.ts`.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { gateFolder, heavyFolder } from "../src/daemon/gate-folder";
import { earlierLeftoversOf, readProcesses, runLeftovers } from "../src/daemon/gate-leftovers";
import { makerGone, makerOf, runState, runningMakers } from "../src/daemon/run-makers";
import { endChild } from "./left-child";
import { endedId, parentOf } from "./left-processes";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-makers-case-")));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** The id a command wrote as a line into a file, once it stands whole. */
const idIn = (file: string): Promise<number> => until(() => (existsSync(file) && readFileSync(file, "utf8").endsWith("\n") ? Number(readFileSync(file, "utf8")) : undefined), `the id in ${basename(file)}`);

/** Writes into `out` the script of a process a run detaches: a shell that holds one child, a Perl process, which writes its id into `child` and ends once `out` is gone, and the shell with it. */
function leftScript(out: string): void {
  writeFileSync(join(out, "left.sh"), `/usr/bin/perl -e 'open F, ">$ARGV[0]/child"; print F "$$\\n"; close F; sleep 1 while -d $ARGV[0]' "$2"\n:\n`);
}

/** The words that start the script of `leftScript` from a shell that ends at once, so its parent is process 1, with the path `$inside` in its arguments, and write its id into the file `left` of `$out`. */
const DETACHES = '( /bin/sh "$out/left.sh" "$inside" "$out" >/dev/null 2>&1 & echo $! > "$out/left" )';

/** The ids of the process `DETACHES` left in `out` and of its child, once the first's parent is process 1. The first ends with the case, and the child with the folder. */
async function detached(out: string): Promise<{ left: number; child: number }> {
  const left = await idIn(join(out, "left"));
  cleanups.push(() => endChild(left));
  const child = await idIn(join(out, "child"));
  await until(() => (parentOf(left) === 1 ? true : undefined), "the parent of the detached process to be process 1", { read: () => parentOf(left) });
  expect(parentOf(child)).toBe(left);
  return { left, child };
}

/** The ids of what earlier runs left in `parent`, read from the machine as a run made there would read them. */
async function earlierIn(parent: string): Promise<number[]> {
  const read = await readProcesses();
  if ("unread" in read) throw new Error(read.unread);
  return earlierLeftoversOf(read.processes, { group: 0, folder: join(parent, "owlery-gate-reads") })
    .map(({ pid }) => pid)
    .sort((a, b) => a - b);
}

describe("the maker a run's folder's name holds", () => {
  it("is the id between the prefix of a check's run's folder or a heavy command's and the next hyphen, and none where the name is of another prefix, holds no id, an id with a leading zero, or nothing after the hyphen (H1, S3)", () => {
    expect(["owlery-gate-123-aB3dE6", "owlery-heavy-45-aB3dE6", "owlery-gate-6-removing-7-aB3dE6"].map(makerOf)).toEqual([123, 45, 6]);
    expect(["owlery-gate-aB3dE6", "owlery-gate-123456", "owlery-gate-0123-aB3dE6", "owlery-gate-123-", "owlery-heavy-12a-aB3dE6", "owlery-suite-123-aB3dE6", "x-owlery-gate-123-aB3dE6"].map(makerOf)).toEqual([null, null, null, null, null, null, null]);
  });
});

describe("the state of a run, from its folder's path", () => {
  it("is ended where no process holds the maker's id, whether the folder stands or not (H1)", () => {
    const parent = folder();
    const ended = endedId();
    for (const prefix of ["owlery-gate-", "owlery-heavy-"]) {
      const made = join(parent, `${prefix}${String(ended)}-aB3dE6`);
      expect(runState(made)).toBe("ended");
      mkdirSync(made);
      expect(runState(made)).toBe("ended");
    }
  });

  it("is that the run runs where another process holds the maker's id, one whose check the system refuses among them, and the folder stands, and untold where that folder is gone or the name holds no maker (H1, S3)", () => {
    const parent = folder();
    const child = spawn("/bin/sh", ["-c", 'while [ -d "$0" ]; do sleep 0.05; done', parent], { stdio: "ignore" });
    cleanups.push(() => child.kill());
    for (const name of [`owlery-gate-${String(child.pid)}-aB3dE6`, `owlery-heavy-${String(child.pid)}-aB3dE6`, "owlery-gate-1-aB3dE6"]) {
      expect([name, runState(join(parent, name))]).toEqual([name, "untold"]);
      mkdirSync(join(parent, name));
      expect([name, runState(join(parent, name))]).toEqual([name, "runs"]);
    }
    mkdirSync(join(parent, "owlery-gate-aB3dE6"));
    expect(runState(join(parent, "owlery-gate-aB3dE6"))).toBe("untold");
  });

  it("is, for a run this process made, that it runs from the folder's making, by each path macOS gives the folder, until its command has ended, while the folder still stands, or until the folder's removal, and ended for a folder named for this process that it holds no run of (H1, S2)", async () => {
    const parent = folder();
    const gate = gateFolder(parent);
    const heavy = heavyFolder(parent);
    expect([gate, heavy].map((run) => runState(run.folder))).toEqual(["runs", "runs"]);
    expect(runState(gate.folder.replace(/^\/private/u, ""))).toBe("runs");
    await runLeftovers({ group: undefined, folder: gate.folder });
    expect(existsSync(gate.folder)).toBe(true);
    expect([gate, heavy].map((run) => runState(run.folder))).toEqual(["ended", "runs"]);
    await heavy.remove();
    expect(runState(heavy.folder)).toBe("ended");
    const unheld = join(parent, `owlery-gate-${String(process.pid)}-aB3dE6`);
    mkdirSync(unheld);
    expect(runState(unheld)).toBe("ended");
  });
});

describe("the makers of the runs that still run", () => {
  it("are those the folders standing in a folder name, a check's run's and a heavy command's, whether a process names one or not, and none of a run that has ended, of a name that holds no maker or of a folder elsewhere; and are not read where that folder is not (H2, S14 of #1761)", async () => {
    const parent = folder();
    const child = (): number => {
      const started = spawn("/bin/sh", ["-c", 'while [ -d "$0" ]; do sleep 0.05; done', parent], { stdio: "ignore" });
      cleanups.push(() => started.kill());
      return started.pid ?? 0;
    };
    const [gate, heavy] = [child(), child()];
    const names = [`owlery-gate-${String(gate)}-aB3dE6`, `owlery-heavy-${String(heavy)}-aB3dE6`, `owlery-gate-${String(endedId())}-aB3dE6`, `owlery-gate-${String(process.pid)}-aB3dE6`, "owlery-gate-aB3dE6", `other-${String(child())}-aB3dE6`];
    for (const name of names) mkdirSync(join(parent, name));
    expect(await runningMakers(parent)).toEqual(new Set([gate, heavy]));
    const own = gateFolder(parent);
    expect(await runningMakers(parent)).toEqual(new Set([gate, heavy, process.pid]));
    await own.remove();
    expect(await runningMakers(parent)).toEqual(new Set([gate, heavy]));
    expect(await runningMakers(join(parent, "gone"))).toBeNull();
  });
});

describe("a process with parent 1 that names a run's folder", () => {
  it("is no leftover of an earlier run, nor is what descends from it, while the process that made the folder runs, and is one with its child once that maker has ended (S1, S2)", async () => {
    const parent = folder();
    const out = folder();
    leftScript(out);
    // The maker names the folder by its own id, as a chain command that runs a gate does, and waits.
    const maker = spawn("/bin/sh", ["-c", `parent="$0"; out="$1"; made="$parent/owlery-gate-$$-aB3dE6"; mkdir -p "$made/tmp"; inside="$made/tmp/left"; ${DETACHES}; while [ -d "$out" ]; do sleep 0.05; done`, parent, out], { stdio: "ignore" });
    cleanups.push(() => maker.kill());
    const { left, child } = await detached(out);
    expect(await earlierIn(parent)).toEqual([]);
    maker.kill();
    await until(() => (makerGone(maker.pid ?? 0) ? true : undefined), "the maker's end");
    expect(await earlierIn(parent)).toEqual([left, child].sort((a, b) => a - b));
  });

  it("is no leftover while a run this process made goes on, and is one once that run's command has ended, though this process still runs and the folder still stands (S1, S2)", async () => {
    const parent = folder();
    const out = folder();
    leftScript(out);
    const run = gateFolder(parent);
    spawnSync("/bin/sh", ["-c", `inside="$0"; out="$1"; ${DETACHES}`, join(run.folder, "tmp", "left"), out], { stdio: "ignore" });
    const { left, child } = await detached(out);
    expect(await earlierIn(parent)).toEqual([]);
    await runLeftovers({ group: undefined, folder: run.folder });
    expect(await earlierIn(parent)).toEqual([left, child].sort((a, b) => a - b));
  });
});
