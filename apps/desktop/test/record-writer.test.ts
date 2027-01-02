// layer: process
// The one way the daemon writes a file of a work item's directory. A worktree
// is a checkout the daemon did not write, so a folder on the way to a record,
// or the record's own path, may be a link that leaves the worktree. Each case
// puts one such thing in the way and reads what the write did.
import { chmodSync, existsSync, linkSync, lstatSync, mkdirSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RECORD_FILE, writeRecord } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { onRecordWrite, rewriteRecordFile, writeRecordFile } from "../src/daemon/record-writer";
import { temporaryRepository } from "./repositories";

/** What each call of `writeSync` does in turn, in place of the system's own: the bytes it writes at most, or what refuses it. */
const disk = vi.hoisted(() => ({ takes: [] as (number | string)[] }));
vi.mock("node:fs", async (original) => {
  const real = await original<typeof import("node:fs")>();
  const writeSync = (at: number, bytes: Buffer, from: number, length: number, place: number): number => {
    const takes = disk.takes.shift();
    if (typeof takes === "string") throw new Error(takes);
    return real.writeSync(at, bytes, from, Math.min(length, takes ?? length), place);
  };
  return { ...real, writeSync };
});

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const ITEM = join("agentory", "threads", "1-x");
const ROUND = join(ITEM, "trail", "rounds", "round-1.md");
const TEXT = "# Review round 1: 1-x\n";
const decide = (text: string): string => withDecision(text, { kind: "scope", decided: "No push.", grounds: "None asked." });

/** A worktree that holds `agentory/threads/`, and a folder beside it, outside the worktree, that holds one file. */
function worktree(): { worktree: string; outside: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const outside = join(made.base, "outside");
  mkdirSync(join(made.repo, "agentory", "threads"), { recursive: true });
  mkdirSync(outside);
  writeFileSync(join(outside, "kept.md"), "kept\n");
  return { worktree: made.repo, outside };
}

/** Every file and folder below a folder, by its path from it. */
function below(folder: string, from = ""): string[] {
  return readdirSync(join(folder, from)).flatMap((name) => {
    const path = join(from, name);
    return lstatSync(join(folder, path)).isDirectory() ? [path, ...below(folder, path)] : [path];
  });
}

describe("the writer of a work item's records", () => {
  it("writes the file whole and makes the folders above it that do not stand, replaces a plain file that stands at its path, and leaves no other file beside it", () => {
    const made = worktree();
    writeRecordFile(made.worktree, join(made.worktree, ROUND), TEXT);
    expect(readFileSync(join(made.worktree, ROUND), "utf8")).toBe(TEXT);
    expect(below(join(made.worktree, "agentory"))).toEqual(["threads", "threads/1-x", "threads/1-x/trail", "threads/1-x/trail/rounds", "threads/1-x/trail/rounds/round-1.md"]);
    writeRecordFile(made.worktree, join(made.worktree, ROUND), `${TEXT}\nA second write.\n`);
    expect(readFileSync(join(made.worktree, ROUND), "utf8")).toBe(`${TEXT}\nA second write.\n`);
    expect(readdirSync(join(made.worktree, ITEM, "trail", "rounds"))).toEqual(["round-1.md"]);
  });

  it("changes the text of a file that stands in the file itself, to a shorter one and a longer one, with its mode, tells of the write, and leaves it where the change gives nothing", () => {
    const made = worktree();
    const file = join(made.worktree, ROUND);
    writeRecordFile(made.worktree, file, "one two three\n");
    chmodSync(file, 0o755);
    const { ino } = statSync(file);
    const writes: unknown[] = [];
    cleanups.push(onRecordWrite(({ stood, text, change }) => void writes.push([stood, text, change?.("x")])));
    for (const text of ["one\n", `one${" two".repeat(9)}\n`]) {
      rewriteRecordFile(made.worktree, file, () => text, (now) => `${now ?? ""}y`);
      expect([readFileSync(file, "utf8"), statSync(file).ino, statSync(file).mode & 0o777]).toEqual([text, ino, 0o755]);
    }
    rewriteRecordFile(made.worktree, file, () => null);
    expect(writes).toEqual([["one two three\n", "one\n", "xy"], ["one\n", readFileSync(file, "utf8"), "xy"]]);
  });

  it("leaves the text that stood where a write fails halfway, tells of no write, and throws what refused it", () => {
    const made = worktree();
    const file = join(made.worktree, ROUND);
    const stood = "one\ntwo\nthree\n";
    writeRecordFile(made.worktree, file, stood);
    const writes: unknown[] = [];
    cleanups.push(onRecordWrite((write) => void writes.push(write)));
    for (const text of ["1\n2\n3\n", "longer\n".repeat(9)]) {
      disk.takes = [3, "ENOSPC"];
      expect(() => rewriteRecordFile(made.worktree, file, () => text)).toThrow("ENOSPC");
      expect([readFileSync(file, "utf8"), writes]).toEqual([stood, []]);
    }
    // Where the disk takes that text no more either, the caller is still told of the first refusal.
    disk.takes = [3, "ENOSPC", "EIO"];
    expect(() => rewriteRecordFile(made.worktree, file, () => "1\n2\n3\n")).toThrow("ENOSPC");
  });

  it("puts another file in the place of one that has a second name, which keeps its text, and of one its owner cannot write, each with its mode", () => {
    const made = worktree();
    const [file, second] = [join(made.worktree, ROUND), join(made.outside, "second.md")];
    writeRecordFile(made.worktree, file, "one\n");
    linkSync(file, second);
    rewriteRecordFile(made.worktree, file, (stood) => `${stood.toString()}two\n`);
    expect([readFileSync(file, "utf8"), readFileSync(second, "utf8")]).toEqual(["one\ntwo\n", "one\n"]);
    chmodSync(file, 0o444);
    rewriteRecordFile(made.worktree, file, () => "three\n");
    expect([readFileSync(file, "utf8"), statSync(file).mode & 0o777]).toEqual(["three\n", 0o444]);
  });

  it("changes no file through a link above it", () => {
    const made = worktree();
    writeFileSync(join(made.outside, "a.md"), "one\n");
    symlinkSync(made.outside, join(made.worktree, "agentory/threads/2-y"));
    expect(() => rewriteRecordFile(made.worktree, join(made.worktree, "agentory/threads/2-y/a.md"), () => "two\n")).toThrow("agentory/threads/2-y is a link");
    expect(readFileSync(join(made.outside, "a.md"), "utf8")).toBe("one\n");
  });

  it("makes no folder for a worktree that is gone, and throws", () => {
    const made = worktree();
    const gone = join(made.outside, "gone");
    expect(() => writeRecordFile(gone, join(gone, ROUND), TEXT)).toThrow("ENOENT");
    expect(existsSync(gone)).toBe(false);
  });

  it("refuses a round record and a decision where the work item's directory is a link to a folder outside the worktree, with a sentence that names the path, and writes nothing there", () => {
    const made = worktree();
    symlinkSync(made.outside, join(made.worktree, ITEM));
    expect(() => writeRecordFile(made.worktree, join(made.worktree, ROUND), TEXT)).toThrow("Owlery writes no record at agentory/threads/1-x/trail/rounds/round-1.md: agentory/threads/1-x is a link, and each folder above a record is a folder of the worktree itself.");
    expect(() => writeRecord(made.worktree, join(made.worktree, ITEM), decide)).toThrow("Owlery writes no record at agentory/threads/1-x/decisions.md: agentory/threads/1-x is a link, and each folder above a record is a folder of the worktree itself.");
    expect(below(made.outside)).toEqual(["kept.md"]);
  });

  it("refuses a round record where `trail` is a link to a folder outside the worktree, and one where it is a link to a folder inside it, and makes no folder through either", () => {
    const made = worktree();
    mkdirSync(join(made.worktree, ITEM));
    symlinkSync(made.outside, join(made.worktree, ITEM, "trail"));
    expect(() => writeRecordFile(made.worktree, join(made.worktree, ROUND), TEXT)).toThrow("Owlery writes no record at agentory/threads/1-x/trail/rounds/round-1.md: agentory/threads/1-x/trail is a link, and each folder above a record is a folder of the worktree itself.");
    expect(below(made.outside)).toEqual(["kept.md"]);

    const inside = worktree();
    mkdirSync(join(inside.worktree, ITEM, "elsewhere"), { recursive: true });
    symlinkSync(join(inside.worktree, ITEM, "elsewhere"), join(inside.worktree, ITEM, "trail"));
    expect(() => writeRecordFile(inside.worktree, join(inside.worktree, ROUND), TEXT)).toThrow("agentory/threads/1-x/trail is a link");
    expect(readdirSync(join(inside.worktree, ITEM, "elsewhere"))).toEqual([]);
  });

  it("refuses a round record and a decision where a link stands at the record's own path, to a file outside the worktree and to nothing alike, and leaves the link a link and what it leads to as it was", () => {
    const made = worktree();
    const round = join(made.worktree, ROUND);
    mkdirSync(join(made.worktree, ITEM, "trail", "rounds"), { recursive: true });
    symlinkSync(join(made.outside, "kept.md"), round);
    expect(() => writeRecordFile(made.worktree, round, TEXT)).toThrow("Owlery writes no record at agentory/threads/1-x/trail/rounds/round-1.md: a link stands at that path, and a record is a file of its own.");
    symlinkSync(join(made.outside, "kept.md"), join(made.worktree, ITEM, RECORD_FILE));
    expect(() => writeRecord(made.worktree, join(made.worktree, ITEM), decide)).toThrow("decisions.md is a link, and Owlery reads it only as a file of its own");
    expect([lstatSync(round).isSymbolicLink(), lstatSync(join(made.worktree, ITEM, RECORD_FILE)).isSymbolicLink(), readFileSync(join(made.outside, "kept.md"), "utf8"), below(made.outside)]).toEqual([true, true, "kept\n", ["kept.md"]]);

    const nowhere = worktree();
    mkdirSync(join(nowhere.worktree, ITEM, "trail", "rounds"), { recursive: true });
    symlinkSync(join(nowhere.outside, "no-such-file"), join(nowhere.worktree, ROUND));
    expect(() => writeRecordFile(nowhere.worktree, join(nowhere.worktree, ROUND), TEXT)).toThrow("a link stands at that path");
    expect(below(nowhere.outside)).toEqual(["kept.md"]);
  });

  it("refuses a record where a link stands at the path of the partial file the write goes through, and writes nothing through the link", () => {
    const made = worktree();
    mkdirSync(join(made.worktree, ITEM, "trail", "rounds"), { recursive: true });
    symlinkSync(join(made.outside, "written.md"), `${join(made.worktree, ROUND)}.${String(process.pid)}`);
    expect(() => writeRecordFile(made.worktree, join(made.worktree, ROUND), TEXT)).toThrow(`Owlery writes no record at agentory/threads/1-x/trail/rounds/round-1.md: a link stands at agentory/threads/1-x/trail/rounds/round-1.md.${String(process.pid)}, which the write goes through.`);
    expect(below(made.outside)).toEqual(["kept.md"]);
    expect(existsSync(join(made.worktree, ROUND))).toBe(false);
  });

  it("refuses a record where a file stands at a folder's path, where a folder stands at the record's own, and where the path is the worktree's or outside it, and changes nothing", () => {
    const made = worktree();
    writeFileSync(join(made.worktree, ITEM), "a file\n");
    expect(() => writeRecordFile(made.worktree, join(made.worktree, ROUND), TEXT)).toThrow("Owlery writes no record at agentory/threads/1-x/trail/rounds/round-1.md: agentory/threads/1-x is not a folder.");
    expect(readFileSync(join(made.worktree, ITEM), "utf8")).toBe("a file\n");

    const folder = worktree();
    mkdirSync(join(folder.worktree, ROUND), { recursive: true });
    expect(() => writeRecordFile(folder.worktree, join(folder.worktree, ROUND), TEXT)).toThrow("Owlery writes no record at agentory/threads/1-x/trail/rounds/round-1.md: what stands at that path is not a plain file.");
    expect(statSync(join(folder.worktree, ROUND)).isDirectory()).toBe(true);

    expect(() => writeRecordFile(folder.worktree, join(folder.outside, "round-1.md"), TEXT)).toThrow("Owlery writes no record at ../outside/round-1.md: the path is not inside the worktree.");
    expect(() => writeRecordFile(folder.worktree, join(folder.worktree, "agentory", "..", "..", "outside", "round-1.md"), TEXT)).toThrow("the path is not inside the worktree");
    expect(() => writeRecordFile(folder.worktree, folder.worktree, TEXT)).toThrow("the path is not inside the worktree");
    expect(below(folder.outside)).toEqual(["kept.md"]);
  });
});
