// layer: logic
// The acts the stores of the daemon's state files share
// (`src/daemon/state-file.ts`): what is taken of a file, which files are
// unread, where one is kept aside, what is written at once, the file no
// write goes over, and the reading that moves nothing. Each store's own reading
// and words stand in the store's cases.
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type AsideWords, type Refused, StateFile, type Taken, asideSays, idAbove, readStateFile, storeNoticeOf } from "../src/daemon/state-file";
import { partialOf } from "../src/daemon/whole-file";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own, and what the console's error stream was told while the case ran. */
function started(): { runDir: string; file: string; said: string[] } {
  const runDir = mkdtempSync(join(tmpdir(), "owlery-state-file-"));
  cleanups.push(() => removeFolder(runDir));
  const said: string[] = [];
  const error = console.error;
  console.error = (...parts: unknown[]) => void said.push(parts.join(" "));
  cleanups.push(() => {
    console.error = error;
  });
  return { runDir, file: join(runDir, "colours.json"), said };
}

const now = (): number => Date.UTC(2026, 11, 23, 9, 5, 7);
const KEPT = "colours-unread-20261223T090507Z.json";
const WORDS: AsideWords = { what: "its colours", did: "started with those it could read", lost: "no colour" };
const says = (refused: Refused): string => asideSays(WORDS, refused);

/** A store's reading that judges each value: it takes the texts, and finds the file unread where one value is no text, or where the file is no object. */
function coloursRead(json: unknown): Taken<Record<string, string>> {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { taken: null, unread: true };
  const texts = Object.entries(json).filter((entry): entry is [string, string] => typeof entry[1] === "string");
  return { taken: Object.fromEntries(texts), unread: texts.length < Object.keys(json).length };
}
const PART = JSON.stringify({ sky: "blue", grass: 3 });

describe("a state file", () => {
  it("takes what the reading takes of a file that reads, and nothing where none stands, and moves, writes and says nothing", () => {
    const { runDir, file, said } = started();
    const absent = new StateFile(runDir, "colours.json");
    expect(absent.start(coloursRead, says, now)).toBeNull();
    expect(absent.setAside()).toBeNull();
    absent.renew(() => "{}", true);
    expect(readdirSync(runDir)).toEqual([]);
    writeFileSync(file, JSON.stringify({ sky: "blue" }));
    const read = new StateFile(runDir, "colours.json");
    expect(read.start(coloursRead, says, now)).toEqual({ sky: "blue" });
    expect(read.setAside()).toBeNull();
    read.renew(() => "{}", true);
    expect(readFileSync(file, "utf8")).toBe(JSON.stringify({ sky: "blue" }));
    expect(readdirSync(runDir)).toEqual(["colours.json"]);
    expect(said).toEqual([]);
  });

  it("keeps a file read in part aside whole, gives the part, and writes it at once into a new file that the next start reads", () => {
    const { runDir, file, said } = started();
    writeFileSync(file, PART);
    const state = new StateFile(runDir, "colours.json");
    const taken = state.start(coloursRead, says, now);
    expect(taken).toEqual({ sky: "blue" });
    const kept = join(runDir, KEPT);
    expect(state.setAside()).toEqual({ refused: file, keptAs: kept, partly: true, says: `Owlery could not read its colours, so it kept the file as ${kept} and started with those it could read. Nothing in that file was changed.` });
    expect(said).toEqual([state.setAside()?.says]);
    state.renew(() => JSON.stringify(taken));
    expect(readFileSync(kept, "utf8")).toBe(PART);
    const next = new StateFile(runDir, "colours.json");
    expect(next.start(coloursRead, says, now)).toEqual({ sky: "blue" });
    expect(next.setAside()).toBeNull();
  });

  it("writes no new file at once where nothing was taken of the unread one, but where the store asks for it always, and throws nothing where that write fails", () => {
    const { runDir, file } = started();
    writeFileSync(file, "{ not json");
    const state = new StateFile(runDir, "colours.json");
    expect(state.start(coloursRead, says, now)).toBeNull();
    state.renew(() => "{}");
    expect(readdirSync(runDir)).toEqual([KEPT]);
    // A folder stands at the name of the partial file, so the write fails.
    mkdirSync(partialOf(file));
    expect(() => state.renew(() => "{}", true)).not.toThrow();
    expect(() => state.write("{}")).toThrow(/EISDIR/u);
    removeFolder(partialOf(file));
    state.renew(() => "{}", true);
    expect(readFileSync(file, "utf8")).toBe("{}");
  });

  it("goes on from a counted id by one, from one as high as a drawn id by a draw, and by one where a number would not hold the sum", () => {
    const drawn = 2 ** 40;
    expect([idAbove(4), idAbove(drawn - 1), idAbove(2 ** 53 - 10)]).toEqual([5, drawn, 2 ** 53 - 9]);
    expect(idAbove(drawn)).toBeGreaterThanOrEqual(drawn + 2 ** 40);
  });

  it("answers that an unread file of its name stands, moved now or before or not moved, and where it cannot list the folder, and writes a file asked for always beside one kept before", () => {
    const { runDir, file } = started();
    const stands = (): boolean => {
      const state = new StateFile(runDir, "colours.json");
      state.start(coloursRead, says, now);
      return state.keptStands();
    };
    writeFileSync(join(runDir, "shapes-unread-20261223T090507Z.json"), "{}");
    expect([stands(), new StateFile(undefined, "colours.json").keptStands(), new StateFile(join(runDir, "none"), "colours.json").keptStands()]).toEqual([false, false, false]);
    const none = new StateFile(runDir, "colours.json");
    expect([none.keptAt(), new StateFile(undefined, "colours.json").keptAt()]).toEqual([null, null]);
    writeFileSync(file, "{ not json");
    const moved = new StateFile(runDir, "colours.json");
    moved.start(coloursRead, says, now);
    expect([moved.keptStands(), moved.keptAt(), readdirSync(runDir).includes(KEPT), stands()]).toEqual([true, join(runDir, KEPT), true, true]);
    const beside = new StateFile(runDir, "colours.json");
    expect(beside.start(coloursRead, says, now)).toBeNull();
    // The last by name of those kept before.
    writeFileSync(join(runDir, "colours-unread-20200101T000000Z.json"), "{");
    expect(beside.keptAt()).toBe(join(runDir, KEPT));
    removeFolder(join(runDir, "colours-unread-20200101T000000Z.json"));
    beside.renew(() => "{}");
    expect(readdirSync(runDir)).not.toContain("colours.json");
    beside.renew(() => "{}", true);
    expect(readFileSync(file, "utf8")).toBe("{}");
    removeFolder(join(runDir, KEPT));
    chmodSync(runDir, 0o300);
    cleanups.push(() => chmodSync(runDir, 0o700));
    expect([stands(), beside.keptAt()]).toEqual([true, null]);
    // A file the start could not move is named where it stands.
    writeFileSync(file, "{ not json");
    chmodSync(runDir, 0o500);
    const unmoved = new StateFile(runDir, "colours.json");
    unmoved.start(coloursRead, says, now);
    expect(unmoved.keptAt()).toBe(file);
  });

  it("leaves an unread file it cannot move as it stands, writes nothing over it later, and says so with the error in the log", () => {
    const { runDir, file, said } = started();
    writeFileSync(file, PART);
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    const state = new StateFile(runDir, "colours.json");
    expect(state.path).toBe(file);
    expect(state.start(coloursRead, says, now)).toEqual({ sky: "blue" });
    const text = `Owlery could not read its colours at ${file}, nor move it aside. The file stays as it is, and no colour is kept once the daemon stops.`;
    expect(state.setAside()).toEqual({ refused: file, keptAs: null, partly: true, says: text });
    expect(said).toHaveLength(1);
    expect(said[0]?.startsWith(`${text} The move failed: EACCES`)).toBe(true);
    expect(state.path).toBeUndefined();
    // The folder takes a write again, so a write that was tried would go over the file.
    chmodSync(runDir, 0o700);
    state.renew(() => "{}", true);
    state.write("{}");
    expect(readFileSync(file, "utf8")).toBe(PART);
    expect(readdirSync(runDir)).toEqual(["colours.json"]);
  });

  it("reads and writes nothing where it is given no folder", () => {
    const state = new StateFile(undefined, "colours.json");
    expect(state.start(() => ({ taken: "read", unread: true }), says, now)).toBeNull();
    expect([state.path, state.setAside()]).toEqual([undefined, null]);
    expect(() => state.write("{}")).not.toThrow();
  });

  it("read by a process that is not the daemon, is judged the same way and is neither moved nor said, a file the system refuses to read among them", () => {
    const { runDir, file, said } = started();
    expect(readStateFile(file, coloursRead)).toEqual({ taken: null, unread: false });
    for (const [text, read] of [[PART, { taken: { sky: "blue" }, unread: true }], ["{ not json", { taken: null, unread: true }], ["null", { taken: null, unread: true }], ["{}", { taken: {}, unread: false }]] as const) {
      writeFileSync(file, text);
      expect(readStateFile(file, coloursRead), text).toEqual(read);
      expect(readFileSync(file, "utf8")).toBe(text);
    }
    chmodSync(file, 0o000);
    expect(readStateFile(file, coloursRead)).toEqual({ taken: null, unread: true });
    expect(readdirSync(runDir)).toEqual(["colours.json"]);
    expect(said).toEqual([]);
  });

  it("gives the stores' texts in the order given, joined by one space, and null where no file was unread", () => {
    const aside = (text: string) => ({ refused: "/r", keptAs: null, partly: false, says: text });
    expect(storeNoticeOf([null, aside("One."), null, aside("Two.")])).toBe("One. Two.");
    expect(storeNoticeOf([null, null])).toBeNull();
  });
});
