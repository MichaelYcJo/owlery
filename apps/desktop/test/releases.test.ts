// layer: logic
// The releases the daemon opened (`src/daemon/releases.ts`): its file
// `releases.json` of the run folder, which outlives the daemon, the ids it
// gives, a file it cannot read kept aside, a release of a state a later build
// gave and a field it does not know written back as they stood, and the step
// an opening ran when the daemon ended (#919, `frame/design.md` H1, A11 and
// A14), and the proposal a release keeps (#1677, H2, A11 and A13).
import { chmodSync, existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DAEMON_ENDED, type NewRelease, RELEASES_FILE, ReleaseStore, releaseOf } from "../src/daemon/releases";
import type { Release, ReleaseClose } from "../src/shared/protocol-release";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A run folder of the case's own. */
function runFolder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-releases-"));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** What the console's error stream was told while the case ran. */
function logged(): string[] {
  const said: string[] = [];
  const error = console.error;
  console.error = (...parts: unknown[]) => void said.push(parts.join(" "));
  cleanups.push(() => {
    console.error = error;
  });
  return said;
}

/** The 2026-12-15 09:00 UTC the cases' stores start at. */
const PRESS = Date.UTC(2026, 11, 15, 9);
const ANSWERS: NewRelease["answers"] = {
  route: { route: "whole", destination: "merge" },
  workItemMerges: { by: "owlery", words: "Merge each into release/next", at: PRESS },
  releaseMerge: { by: "person", words: "I merge it and tag it", at: PRESS },
};
const NEW: NewRelease = { repositoryId: 2, version: "0.8.0", remote: "origin", defaultBranch: "main", issues: [919, 917, 147], versionMove: 917, order: "Track 1: #919, #917.", answers: ANSWERS, proposal: null };
/** The release `NEW` adds as the first: H1's fields, on the integration branch (#1672's H1), nothing cut, taken or handed over yet. */
const ADDED: Release = { id: 1, ...NEW, branch: "release/next", cutFrom: null, milestone: null, request: null, state: "opening", stopped: null, openedAt: PRESS, close: null, numberTaken: null };
const fileOf = (runDir: string): { nextReleaseId: number; releases: Record<string, unknown>[] } & Record<string, unknown> => JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8"));

describe("the releases the daemon keeps", () => {
  it("reads a missing file as no release, writes each release whole into releases.json, readable by the user alone, with every field H1 names, and a store started on the same run folder reads it back", () => {
    const runDir = runFolder();
    const store = new ReleaseStore(runDir, () => PRESS);
    expect(store.releases()).toEqual([]);
    expect(existsSync(join(runDir, RELEASES_FILE))).toBe(false);
    expect(store.add(NEW)).toEqual(ADDED);
    expect(fileOf(runDir)).toEqual({ nextReleaseId: 2, releases: [ADDED] });
    expect(statSync(join(runDir, RELEASES_FILE)).mode & 0o777).toBe(0o600);
    const milestone = { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: true, description: null };
    expect(store.set(1, { cutFrom: "7914d1658", milestone, request: 4 })).toBe(true);
    expect(store.set(1, { state: "open" })).toBe(true);
    const open = { ...ADDED, cutFrom: "7914d1658", milestone, request: 4, state: "open" };
    expect(store.release(1)).toEqual(open);
    expect(new ReleaseStore(runDir).releases()).toEqual([open]);
  });

  it("keeps a taken milestone's description and reads it back, and reads a milestone an earlier build kept with no description as one with none (#1250)", () => {
    const runDir = runFolder();
    const store = new ReleaseStore(runDir, () => PRESS);
    store.add(NEW);
    const taken = { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: false, description: "Track 1: #919, then #917." };
    store.set(1, { milestone: taken });
    expect(new ReleaseStore(runDir).release(1)?.milestone).toEqual(taken);
    const { description: _, ...earlier } = taken;
    writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [{ ...ADDED, milestone: earlier }] }));
    expect(new ReleaseStore(runDir).release(1)?.milestone).toEqual({ ...earlier, description: null });
  });

  it("gives no id twice: not to a store started later, not one a file's count gave to a release no longer in it, and past the highest id of a file whose count stands below it", () => {
    const runDir = runFolder();
    const store = new ReleaseStore(runDir, () => PRESS);
    store.add(NEW);
    store.add({ ...NEW, version: "0.9.0" });
    expect(new ReleaseStore(runDir).add({ ...NEW, version: "1.0.0" }).id).toBe(3);
    writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 9, releases: [ADDED] }));
    expect(new ReleaseStore(runDir).add(NEW).id).toBe(9);
    writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [{ ...ADDED, id: 7 }] }));
    expect(new ReleaseStore(runDir).add(NEW).id).toBe(8);
  });

  it("hands out copies, so a caller's change of a release it was given changes nothing the store holds", () => {
    const store = new ReleaseStore(undefined, () => PRESS);
    // The store is given a copy of its own too, so that no change below reaches `NEW` or `ADDED` either.
    const given = store.add(structuredClone(NEW));
    given.issues.push(1);
    given.answers.releaseMerge.by = "owlery";
    const listed = store.releases()[0] as Release;
    listed.issues.push(2);
    const read = store.release(1) as Release;
    read.issues.push(3);
    expect(store.release(1)).toEqual(ADDED);
  });

  it("keeps aside a file that holds no JSON, and one not of H1's form, as releases-unread-<UTC time>.json, starts with no release, says so, and writes its next release into a new file", () => {
    const runDir = runFolder();
    writeFileSync(join(runDir, RELEASES_FILE), "{ not json");
    const first = new ReleaseStore(runDir, () => PRESS);
    expect(first.releases()).toEqual([]);
    const keptAs = join(runDir, "releases-unread-20261215T090000Z.json");
    expect(first.setAside()).toEqual({ refused: join(runDir, RELEASES_FILE), keptAs, partly: false, says: `Owlery could not read its list of releases, so it kept the file as ${keptAs} and started with none. Nothing in that file was changed.` });
    expect(readFileSync(keptAs, "utf8")).toBe("{ not json");
    // A release whose issues do not name the version's move is not of H1's form, nor is a file with no count.
    for (const text of [JSON.stringify({ nextReleaseId: 2, releases: [{ ...ADDED, versionMove: 5 }] }), JSON.stringify({ releases: [ADDED] }), JSON.stringify([ADDED])]) {
      writeFileSync(join(runDir, RELEASES_FILE), text);
      expect(new ReleaseStore(runDir, () => PRESS).releases()).toEqual([]);
      expect(existsSync(join(runDir, RELEASES_FILE))).toBe(false);
    }
    expect(readdirSync(runDir).sort()).toEqual(["releases-unread-20261215T090000Z-2.json", "releases-unread-20261215T090000Z-3.json", "releases-unread-20261215T090000Z-4.json", "releases-unread-20261215T090000Z.json"]);
    expect(new ReleaseStore(runDir, () => PRESS).setAside()).toBeNull();
    const store = new ReleaseStore(runDir, () => PRESS);
    store.add(NEW);
    expect(fileOf(runDir).releases).toEqual([ADDED]);
  });

  it("keeps its releases in memory alone where a file it refused cannot be moved, and tries no write over that file", () => {
    const said = logged();
    const runDir = runFolder();
    writeFileSync(join(runDir, RELEASES_FILE), "{ not json");
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    const store = new ReleaseStore(runDir, () => PRESS);
    const says = `Owlery could not read its list of releases at ${join(runDir, RELEASES_FILE)}, nor move it aside. The file stays as it is, and no change to a release is kept once the daemon stops.`;
    expect(store.setAside()).toEqual({ refused: join(runDir, RELEASES_FILE), keptAs: null, partly: false, says });
    store.add(NEW);
    expect(store.releases()).toEqual([ADDED]);
    expect(readFileSync(join(runDir, RELEASES_FILE), "utf8")).toBe("{ not json");
    // The folder refuses a write too, so a write tried would fail and say so: the store tried none, and its log holds the move's failure alone.
    expect(said).toHaveLength(1);
    expect(said[0]?.startsWith(`${says} The move failed: EACCES`)).toBe(true);
  });

  it("lists a release of a state a later build gave as it stands, changes it by nothing, and writes back each field it does not know, in a release, inside a field of one, and beside the list (A14)", () => {
    const runDir = runFolder();
    const later = { ...ADDED, id: 3, state: "paused", closedAt: PRESS + 1, milestone: { number: 33, title: "release: 0.8.0", url: "u", made: false, dueOn: "2027-01-01" } };
    const known = { ...ADDED, id: 4, version: "0.9.0", branch: "release/v0.9.0", state: "open", answers: { ...ANSWERS, releaseMerge: { ...ANSWERS.releaseMerge, by: "owlery", asked: "later" } } };
    writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 5, releases: [later, known], kept: { by: "a later build" } }));
    const store = new ReleaseStore(runDir, () => PRESS);
    expect(store.releases().map(({ id, version, state }) => ({ id, version, state }))).toEqual([
      { id: 3, version: "0.8.0", state: "paused" },
      { id: 4, version: "0.9.0", state: "open" },
    ]);
    expect(store.set(3, { state: "open" })).toBe(false);
    expect(store.stepping(3, "push")).toBe(false);
    expect(store.set(4, { request: 9 })).toBe(true);
    expect(fileOf(runDir)).toEqual({ nextReleaseId: 5, releases: [later, { ...known, request: 9 }], kept: { by: "a later build" } });
  });

  it("states in its file the step under way as the release's stop, so the next daemon lists it stopped at the step that had not ended, while this store lists it as it runs (A11)", () => {
    const runDir = runFolder();
    const store = new ReleaseStore(runDir, () => PRESS);
    store.add(NEW);
    expect(store.stepping(1, "push")).toBe(true);
    expect(store.release(1)?.stopped).toBeNull();
    expect(fileOf(runDir).releases[0]?.stopped).toEqual({ step: "push", says: DAEMON_ENDED });
    expect(new ReleaseStore(runDir).release(1)).toEqual({ ...ADDED, stopped: { step: "push", says: DAEMON_ENDED } });
    // A step that held clears its stop at the next mark, and a stop the opening met replaces it.
    store.set(1, { cutFrom: "7914d1658" });
    expect(store.stepping(1, null)).toBe(true);
    expect(fileOf(runDir).releases[0]?.stopped).toBeNull();
    store.stepping(1, "milestone");
    const refused = { step: "milestone" as const, says: "gh is not logged in to GitHub" };
    store.set(1, { stopped: refused });
    expect(fileOf(runDir).releases[0]?.stopped).toEqual(refused);
    expect(new ReleaseStore(runDir).release(1)?.stopped).toEqual(refused);
    // The state open ends the step under way too.
    store.stepping(1, "hand-over");
    store.set(1, { stopped: null, state: "open" });
    expect(fileOf(runDir).releases[0]).toMatchObject({ state: "open", stopped: null });
  });

  it("reads a release the file holds as opening with no stop as stopped at the first step, where the daemon ended before the step began, and a release that is open as it stands", () => {
    const runDir = runFolder();
    writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 3, releases: [ADDED, { ...ADDED, id: 2, state: "open" }] }));
    expect(new ReleaseStore(runDir).releases().map((release) => release.stopped)).toEqual([{ step: "fetch", says: DAEMON_ENDED }, null]);
  });

  it("refuses a release added or changed out of H1's form, and keeps what it held", () => {
    const store = new ReleaseStore(undefined, () => PRESS);
    expect(() => store.add({ ...NEW, versionMove: 5 })).toThrow("a release is added with its issues, the one of them that moves the version, and the answers of the file's form");
    store.add(NEW);
    expect(() => store.set(1, { request: 0 })).toThrow("the change of release 1 leaves no release of the file's form");
    expect(store.releases()).toEqual([ADDED]);
    expect(store.set(2, { request: 1 })).toBe(false);
  });

  it("reads an entry whose every field H1 names is of its form, and no other", () => {
    expect(releaseOf(ADDED)).toEqual(ADDED);
    const broken: Record<string, unknown>[] = [
      { ...ADDED, id: 0 },
      { ...ADDED, version: 8 },
      { ...ADDED, cutFrom: 1 },
      { ...ADDED, milestone: { number: 1, title: "t", url: "u" } },
      { ...ADDED, issues: [] },
      { ...ADDED, issues: [919, 1.5] },
      { ...ADDED, answers: { ...ANSWERS, route: { route: "review", destination: "merge" } } },
      { ...ADDED, answers: { ...ANSWERS, workItemMerges: { by: "someone", words: "", at: 0 } } },
      { ...ADDED, request: "4" },
      { ...ADDED, state: null },
      { ...ADDED, stopped: { step: "tag", says: "" } },
      { ...ADDED, openedAt: undefined },
    ];
    expect(broken.map(releaseOf)).toEqual(broken.map(() => null));
  });

  describe("the proposal a release keeps (#1677, H2)", () => {
    const PROPOSAL = { version: "0.8.0", versionGrounds: "Two features since 0.7.0.", tracks: [{ issues: [{ number: 919, grounds: "The dialog first." }, { number: 917, grounds: "It stands on #919." }] }, { issues: [{ number: 147, grounds: "Alone." }] }], versionMove: 917 };

    it("keeps the proposal its press carried from the release's first write of the file, and a store started on the same run folder reads it back (A11)", () => {
      const runDir = runFolder();
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.add({ ...NEW, proposal: PROPOSAL }).proposal).toEqual(PROPOSAL);
      expect(fileOf(runDir).releases[0]?.proposal).toEqual(PROPOSAL);
      expect(new ReleaseStore(runDir).release(1)?.proposal).toEqual(PROPOSAL);
    });

    it("reads an entry with no proposal, as an earlier build wrote it, and one whose proposal is not of H1's form as a release that keeps none, sets no file aside, and writes the field back as it stood (A13)", () => {
      const { proposal: _proposal, ...earlier } = { ...ADDED, state: "open" };
      const unread = { ...ADDED, state: "open", id: 2, version: "0.9.0", branch: "release/v0.9.0", proposal: { ...PROPOSAL, tracks: "Track 1: #919." } };
      expect([releaseOf(earlier)?.proposal, releaseOf(unread)?.proposal]).toEqual([null, null]);
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 3, releases: [earlier, unread] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.setAside()).toBeNull();
      expect(store.releases().map(({ id, proposal }) => [id, proposal])).toEqual([
        [1, null],
        [2, null],
      ]);
      expect(store.set(2, { request: 9 })).toBe(true);
      expect(fileOf(runDir).releases).toEqual([earlier, { ...unread, request: 9 }]);
    });
  });

  describe("the number a release took at its close (#1673, H1)", () => {
    const TAKEN = { planned: "0.8.0", proposed: "0.9.0", grounds: "A person gains a new dialog.", says: null, word: null, milestoneSays: null, at: PRESS + 60_000 };

    it("keeps the number a release that reads open takes, with its planned number, its grounds or its sentence, and the time, writes them whole, a store started on the same run folder reads them back, and takes no second number (N6, N13)", () => {
      const runDir = runFolder();
      const store = new ReleaseStore(runDir, () => PRESS);
      store.add(NEW);
      store.set(1, { state: "open" });
      expect(store.takeNumber(1, "0.9.0", { grounds: TAKEN.grounds, says: null, at: TAKEN.at })).toBe(true);
      expect(store.release(1)).toMatchObject({ version: "0.9.0", numberTaken: TAKEN });
      expect(fileOf(runDir).releases[0]).toMatchObject({ version: "0.9.0", numberTaken: TAKEN });
      expect(new ReleaseStore(runDir).release(1)).toMatchObject({ version: "0.9.0", numberTaken: TAKEN });
      expect(store.takeNumber(1, "1.0.0", { grounds: "again", says: null, at: TAKEN.at })).toBe(false);
      expect(store.release(1)).toMatchObject({ version: "0.9.0", numberTaken: TAKEN });
      // A release kept as planned keeps its version, with the sentence and no grounds.
      store.add(NEW);
      store.set(2, { state: "open" });
      expect(store.takeNumber(2, "0.8.0", { grounds: null, says: "kept", at: TAKEN.at })).toBe(true);
      expect(store.release(2)).toMatchObject({ version: "0.8.0", numberTaken: { planned: "0.8.0", proposed: null, grounds: null, says: "kept", word: null, milestoneSays: null, at: TAKEN.at } });
    });

    it("takes no number for a release that reads opening, closing, closed or a state a later build gave, nor for an id it does not hold (N3)", () => {
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 5, releases: ["opening", "closing", "closed", "settling"].map((state, at) => ({ ...ADDED, id: at + 1, state, stopped: state === "opening" ? { step: "fetch", says: "x" } : null })) }));
      const store = new ReleaseStore(runDir, () => PRESS);
      const before = readFileSync(join(runDir, RELEASES_FILE), "utf8");
      for (const id of [1, 2, 3, 4, 9]) expect(store.takeNumber(id, "0.9.0", { grounds: "g", says: null, at: PRESS }), String(id)).toBe(false);
      expect(store.releases().map(({ version, numberTaken }) => [version, numberTaken])).toEqual(Array.from({ length: 4 }, () => ["0.8.0", null]));
      expect(readFileSync(join(runDir, RELEASES_FILE), "utf8")).toBe(before);
    });

    it("keeps the title GitHub holds of the milestone and the milestone's sentence of the number taken of a release that reads open or closing, holds a milestone and took a number, writes them with each other field as the file held it, and changes no other release (M1, M4, M5)", () => {
      const milestone = { number: 33, title: "release: 0.8.0", url: "u", made: true, description: null, dueOn: "2027-01-01" };
      const taken = { ...ADDED, version: "0.9.0", milestone, numberTaken: { ...TAKEN, later: 1 } };
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 9, releases: [{ ...taken, state: "open" }, { ...taken, id: 2, state: "closing" }, { ...taken, id: 3, state: "closed" }, { ...taken, id: 4, state: "open", numberTaken: null }, { ...taken, id: 5, state: "open", milestone: null }] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.keepMilestone(1, "release: 0.8.0", "kept")).toBe(true);
      expect(store.keepMilestone(2, "release: 0.9.0", null)).toBe(true);
      for (const id of [3, 4, 5, 9]) expect(store.keepMilestone(id, "release: 0.9.0", "x"), String(id)).toBe(false);
      const [first, second, ...rest] = fileOf(runDir).releases;
      expect(first).toEqual({ ...taken, state: "open", numberTaken: { ...TAKEN, later: 1, milestoneSays: "kept" } });
      expect(second).toEqual({ ...taken, id: 2, state: "closing", milestone: { ...milestone, title: "release: 0.9.0" } });
      expect(rest).toEqual([{ ...taken, id: 3, state: "closed" }, { ...taken, id: 4, state: "open", numberTaken: null }, { ...taken, id: 5, state: "open", milestone: null }]);
      expect(new ReleaseStore(runDir).release(2)).toMatchObject({ milestone: { title: "release: 0.9.0" }, numberTaken: { milestoneSays: null } });
    });

    it("keeps the milestone's sentence apart from the orchestrator's: a rename's sentence leaves `says` as it stood, and a rename that holds clears `milestoneSays` alone (W11)", () => {
      const milestone = { number: 33, title: "release: 0.8.0", url: "u", made: true, description: null };
      const kept = { ...TAKEN, says: "The orchestrator's answer gives no number.", proposed: null, grounds: null };
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [{ ...ADDED, version: "0.8.0", state: "open", milestone, numberTaken: kept }] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.keepMilestone(1, "release: 0.8.0", "The milestone keeps its title.")).toBe(true);
      expect(store.release(1)?.numberTaken).toEqual({ ...kept, milestoneSays: "The milestone keeps its title." });
      expect(store.keepMilestone(1, "release: 0.9.0", null)).toBe(true);
      expect(store.release(1)?.numberTaken).toEqual(kept);
      expect(fileOf(runDir).releases[0]?.numberTaken).toEqual({ ...kept, milestoneSays: null });
    });

    it("keeps the person's word of a release that reads open and holds no word, beside the number taken it holds, and takes no second word (W3, W4)", () => {
      const runDir = runFolder();
      const store = new ReleaseStore(runDir, () => PRESS);
      store.add(NEW);
      store.set(1, { state: "open" });
      store.add(NEW);
      store.set(2, { state: "open" });
      const WORD = PRESS + 120_000;
      // After the step: the version is the person's, and each other field stays as the file held it, the orchestrator's proposal among them.
      expect(store.takeNumber(1, "0.9.0", { grounds: TAKEN.grounds, says: null, at: TAKEN.at })).toBe(true);
      expect(store.giveWord(1, "0.10.0", WORD)).toBe(true);
      const given = { version: "0.10.0", numberTaken: { ...TAKEN, word: WORD } };
      expect(store.release(1)).toMatchObject(given);
      expect(new ReleaseStore(runDir).release(1)).toMatchObject(given);
      expect(store.giveWord(1, "0.11.0", WORD + 1)).toBe(false);
      expect(store.release(1)).toMatchObject(given);
      // Before the step: the planned number, no proposal, no grounds, no sentence, and the time of the word as the time of the number.
      expect(store.giveWord(2, "0.8.1", WORD)).toBe(true);
      expect(store.release(2)).toMatchObject({ version: "0.8.1", numberTaken: { planned: "0.8.0", proposed: null, grounds: null, says: null, word: WORD, milestoneSays: null, at: WORD } });
      expect(store.takeNumber(2, "0.9.0", { grounds: "g", says: null, at: WORD })).toBe(false);
    });

    it("keeps no word for a release that reads opening, closing, closed or a state a later build gave, nor for an id it does not hold, and changes no file (W6)", () => {
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 5, releases: ["opening", "closing", "closed", "settling"].map((state, at) => ({ ...ADDED, id: at + 1, state, stopped: state === "opening" ? { step: "fetch", says: "x" } : null })) }));
      const store = new ReleaseStore(runDir, () => PRESS);
      const before = readFileSync(join(runDir, RELEASES_FILE), "utf8");
      for (const id of [1, 2, 3, 4, 9]) expect(store.giveWord(id, "0.9.0", PRESS), String(id)).toBe(false);
      expect(readFileSync(join(runDir, RELEASES_FILE), "utf8")).toBe(before);
    });

    it("keeps the orchestrator's proposal of an entry an earlier build wrote, which holds none, as the number it took, when the word changes the version, and keeps each field it does not know (E1)", () => {
      const { proposed: _proposed, word: _word, milestoneSays: _milestoneSays, ...earlierTaken } = TAKEN;
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [{ ...ADDED, version: "0.9.0", state: "open", numberTaken: { ...earlierTaken, later: 1 } }] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.release(1)?.numberTaken).toEqual({ ...TAKEN, proposed: "0.9.0", earlier: true });
      expect(store.giveWord(1, "0.10.0", PRESS + 5)).toBe(true);
      expect(store.release(1)).toMatchObject({ version: "0.10.0", numberTaken: { proposed: "0.9.0", word: PRESS + 5 } });
      expect(store.release(1)?.numberTaken?.earlier).toBeUndefined();
      expect(fileOf(runDir).releases[0]?.numberTaken).toEqual({ ...earlierTaken, later: 1, proposed: "0.9.0", milestoneSays: null, word: PRESS + 5 });
    });

    it("reads the fields of issue #1699's H1 of an entry that holds none as an earlier build wrote it, and a field that does not read as absent, and keeps the number taken (E1)", () => {
      const { proposed: _proposed, word: _word, milestoneSays: _milestoneSays, ...earlier } = TAKEN;
      const read = (taken: unknown, version = "0.9.0") => releaseOf({ ...ADDED, state: "open", version, numberTaken: taken })?.numberTaken;
      // The proposal reads as the version where the grounds are a text, and as none otherwise; `says` beside null grounds reads as it stands, and a rename's sentence that release 0.15.0 wrote beside grounds reads as `milestoneSays` (issue #1777's A4).
      expect(read(earlier)).toEqual({ ...TAKEN, proposed: "0.9.0", earlier: true });
      expect(read({ ...earlier, grounds: null, says: "The release's milestone keeps its title." }, "0.8.0")).toEqual({ ...TAKEN, planned: "0.8.0", proposed: null, grounds: null, says: "The release's milestone keeps its title.", earlier: true });
      for (const bad of [{ proposed: 9 }, { proposed: undefined }]) expect(read({ ...TAKEN, ...bad }), JSON.stringify(bad)).toEqual(TAKEN);
      expect(read({ ...TAKEN, proposed: null })).toEqual({ ...TAKEN, proposed: null });
      for (const bad of [{ word: "now" }, { word: false }, { milestoneSays: 4 }, { proposed: {} }]) expect(read({ ...TAKEN, ...bad }), JSON.stringify(bad)).toEqual(TAKEN);
      expect(read({ ...TAKEN, word: PRESS, milestoneSays: "Kept." })).toEqual({ ...TAKEN, word: PRESS, milestoneSays: "Kept." });
    });

    it("reads an entry whose number taken holds no key `word` as one release 0.15.0 wrote, and an entry that holds the key, null or a time, as this build's (issue #1777's H1)", () => {
      const { proposed: _proposed, word: _word, milestoneSays: _milestoneSays, ...zero15 } = TAKEN;
      const read = (taken: unknown) => releaseOf({ ...ADDED, state: "open", version: "0.9.0", numberTaken: taken })?.numberTaken;
      expect(read(zero15)?.earlier).toBe(true);
      expect(read({ ...zero15, word: null })?.earlier).toBeUndefined();
      expect(read({ ...zero15, word: PRESS })?.earlier).toBeUndefined();
      // A key that does not read is a key held, so the entry stays one of this build's.
      expect(read({ ...zero15, word: "now" })?.earlier).toBeUndefined();
      expect(read(TAKEN)?.earlier).toBeUndefined();
    });

    it("reads the sentence of a rename that failed, which release 0.15.0 wrote as `says` beside grounds, as the milestone's, and reads `says` as it stands where the grounds are null or the entry holds the key `milestoneSays` (issue #1777's A4)", () => {
      const { proposed: _proposed, word: _word, milestoneSays: _milestoneSays, ...zero15 } = TAKEN;
      const read = (taken: unknown, version = "0.9.0") => releaseOf({ ...ADDED, state: "open", version, numberTaken: taken })?.numberTaken;
      const SENTENCE = "The release's milestone keeps its title \"release: 0.8.0\", since Owlery could not rename it \"release: 0.9.0\", and each read of the close tries again: x.";
      expect(read({ ...zero15, says: SENTENCE })).toMatchObject({ says: null, milestoneSays: SENTENCE, earlier: true });
      expect(read({ ...zero15, says: null })).toMatchObject({ says: null, milestoneSays: null });
      expect(read({ ...zero15, grounds: null, says: "The orchestrator's answer gives no number." }, "0.8.0")).toMatchObject({ says: "The orchestrator's answer gives no number.", milestoneSays: null });
      expect(read({ ...zero15, says: SENTENCE, milestoneSays: null })).toMatchObject({ says: SENTENCE, milestoneSays: null });
      expect(read({ ...TAKEN, says: SENTENCE })).toMatchObject({ says: SENTENCE, milestoneSays: null });
    });

    it("writes `says` and `milestoneSays` as it read them at each write over a number taken, keeps each other key as the file held it, and adds no key `word` to an entry of release 0.15.0 but at the word (issue #1777's A5, H2)", () => {
      const { proposed: _proposed, word: _word, milestoneSays: _milestoneSays, ...zero15 } = TAKEN;
      const SENTENCE = "The milestone keeps its title.";
      const milestone = { number: 33, title: "release: 0.8.0", url: "u", made: true, description: null };
      const runDir = runFolder();
      const entry = { ...ADDED, version: "0.9.0", state: "open", milestone, numberTaken: { ...zero15, says: SENTENCE, later: 1 } };
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [entry] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      // The write of a rename that failed again writes the new sentence as the milestone's and `says` as null, with no key `word`.
      expect(store.keepMilestone(1, "release: 0.8.0", "Again.")).toBe(true);
      expect(fileOf(runDir).releases[0]?.numberTaken).toEqual({ ...zero15, says: null, milestoneSays: "Again.", later: 1 });
      expect(store.release(1)?.numberTaken).toMatchObject({ says: null, milestoneSays: "Again.", earlier: true });
      // A rename that holds clears the milestone's sentence, and the release holds neither sentence.
      expect(store.keepMilestone(1, "release: 0.9.0", null)).toBe(true);
      expect(fileOf(runDir).releases[0]?.numberTaken).toEqual({ ...zero15, says: null, milestoneSays: null, later: 1 });
      expect(store.release(1)?.numberTaken).toMatchObject({ says: null, milestoneSays: null, earlier: true });
      expect(new ReleaseStore(runDir).release(1)?.numberTaken).toMatchObject({ earlier: true });
      // Only the word's write adds the key, and it writes `says` and `milestoneSays` as read.
      expect(store.giveWord(1, "0.10.0", PRESS + 5)).toBe(true);
      expect(fileOf(runDir).releases[0]?.numberTaken).toEqual({ ...zero15, says: null, milestoneSays: null, later: 1, proposed: "0.9.0", word: PRESS + 5 });
    });

    it("reads an entry with no number taken, as an earlier build wrote it, and one whose number taken is not of H1's form as a release that took none, sets no file aside, and writes the field back as it stood (E1)", () => {
      const { numberTaken: _numberTaken, ...earlier } = { ...ADDED, state: "open" };
      expect(releaseOf(earlier)?.numberTaken).toBeNull();
      expect(releaseOf({ ...earlier, numberTaken: TAKEN })?.numberTaken).toEqual(TAKEN);
      for (const bad of [5, "0.9.0", { ...TAKEN, planned: "v0.8.0." }, { ...TAKEN, planned: 8 }, { ...TAKEN, grounds: 1 }, { ...TAKEN, says: false }, { ...TAKEN, at: "now" }]) {
        expect(releaseOf({ ...earlier, numberTaken: bad })?.numberTaken, JSON.stringify(bad)).toBeNull();
      }
      const unread = { ...earlier, id: 2, numberTaken: { ...TAKEN, at: "now" } };
      const runDir = runFolder();
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 3, releases: [earlier, unread] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.setAside()).toBeNull();
      expect(store.releases().map(({ numberTaken }) => numberTaken)).toEqual([null, null]);
      expect(store.set(2, { request: 9 })).toBe(true);
      expect(fileOf(runDir).releases).toEqual([earlier, { ...unread, request: 9 }]);
    });
  });

  describe("the close of a release (#1107, H1)", () => {
    const READ = PRESS + 60_000;
    const CLOSE: ReleaseClose = { pullRequest: { number: 1330, url: "https://github.com/owner/project/pull/1330" }, mergeCommit: null, tagged: false, says: "waits for its checks", readAt: READ };
    /** A store with the release `ADDED` made `open`, in a run folder of its own. */
    function opened(): { runDir: string; store: ReleaseStore } {
      const runDir = runFolder();
      const store = new ReleaseStore(runDir, () => PRESS);
      store.add(NEW);
      store.set(1, { state: "open" });
      return { runDir, store };
    }

    it("reads a release whose file holds no close, or one that is null or not of H1's form, with a null close, and keeps the file's other fields", () => {
      const { close: _close, ...without } = ADDED;
      expect(releaseOf(without)).toEqual(ADDED);
      for (const bad of [null, 5, [], { ...CLOSE, tagged: "yes" }, { ...CLOSE, pullRequest: { number: 0, url: "u" } }, { ...CLOSE, readAt: "now" }, { ...CLOSE, mergeCommit: 7 }]) {
        expect(releaseOf({ ...ADDED, close: bad })?.close, JSON.stringify(bad)).toBeNull();
      }
      expect(releaseOf({ ...ADDED, close: CLOSE })?.close).toEqual(CLOSE);
      expect(releaseOf({ ...ADDED, close: { ...CLOSE, pullRequest: null, says: null } })?.close).toEqual({ ...CLOSE, pullRequest: null, says: null });
    });

    it("reads since when a release holds the merges into its branch as a number or as null, and as absent where the file holds none, as an earlier build's does, or another kind, and keeps it through a write of the close that does not name it (#1739, H1, A11)", () => {
      const sinceOf = (close: object): object => releaseOf({ ...ADDED, close })?.close ?? {};
      expect([sinceOf({ ...CLOSE, holdsSince: READ }), sinceOf({ ...CLOSE, holdsSince: null })]).toEqual([{ ...CLOSE, holdsSince: READ }, { ...CLOSE, holdsSince: null }]);
      for (const close of [CLOSE, { ...CLOSE, holdsSince: "now" }, { ...CLOSE, holdsSince: true }]) expect("holdsSince" in sinceOf(close), JSON.stringify(close)).toBe(false);
      const { runDir, store } = opened();
      expect(store.setClose(1, { ...CLOSE, holdsSince: READ })).toBe(true);
      expect(new ReleaseStore(runDir).release(1)?.close?.holdsSince).toBe(READ);
      // An earlier build writes the close it knows over the fields of the file, which keep the hold.
      expect(store.setClose(1, { ...CLOSE, says: null })).toBe(true);
      expect(new ReleaseStore(runDir).release(1)?.close).toEqual({ ...CLOSE, says: null, holdsSince: READ });
      expect(store.setClose(1, { ...CLOSE, holdsSince: null })).toBe(true);
      expect(new ReleaseStore(runDir).release(1)?.close?.holdsSince).toBeNull();
    });

    it("reads which pull request lifted the hold as the settle's or the release's, and as absent where the file holds none or another text, keeps it through a write of the close that does not name it, and forgets it at one that names none (#1739, H1, A6c)", () => {
      const liftedBy = (close: object): unknown => releaseOf({ ...ADDED, close })?.close?.liftedBy;
      expect([{ liftedBy: "settle" }, { liftedBy: "release" }, {}, { liftedBy: "person" }, { liftedBy: null }].map((more) => liftedBy({ ...CLOSE, holdsSince: null, ...more }))).toEqual(["settle", "release", undefined, undefined, undefined]);
      const { runDir, store } = opened();
      // The side of the sentence reads where it is `true` alone, and a file of an earlier build holds none (#2017, round 3).
      expect([true, false, "yes", undefined].map((heldForPerson) => releaseOf({ ...ADDED, close: { ...CLOSE, heldForPerson } })?.close?.heldForPerson)).toEqual([true, undefined, undefined, undefined]);
      store.setClose(1, { ...CLOSE, holdsSince: null, liftedBy: "settle" });
      store.setClose(1, { ...CLOSE, holdsSince: null });
      expect(new ReleaseStore(runDir).release(1)?.close?.liftedBy).toBe("settle");
      store.setClose(1, { ...CLOSE, holdsSince: READ, liftedBy: undefined });
      expect(new ReleaseStore(runDir).release(1)?.close).toEqual({ ...CLOSE, holdsSince: READ });
    });

    it("reads what is left to settle beside the release's pull request as waited for or as standing, and as absent where the file holds none or another text, and forgets it at a write that names none (#1004)", () => {
      expect(["holds", "stands", "left", true, undefined].map((unsettled) => releaseOf({ ...ADDED, close: { ...CLOSE, unsettled } })?.close?.unsettled)).toEqual(["holds", "stands", undefined, undefined, undefined]);
      const { runDir, store } = opened();
      store.setClose(1, { ...CLOSE, unsettled: "holds" });
      expect(new ReleaseStore(runDir).release(1)?.close?.unsettled).toBe("holds");
      store.setClose(1, { ...CLOSE, unsettled: undefined });
      expect(new ReleaseStore(runDir).release(1)?.close).toEqual(CLOSE);
    });

    it("reads the stop of a close back whole through a restart, and as absent, with the rest of the close as it stands, where the file holds none, a kind this build does not know, or a stop of no such form, and in a closed release (#2016, S19)", () => {
      const stop = { is: "check", at: "1".repeat(40) } as const;
      const { runDir, store } = opened();
      store.setClose(1, { ...CLOSE, heldForPerson: true, stops: stop });
      expect(new ReleaseStore(runDir).release(1)?.close).toEqual({ ...CLOSE, heldForPerson: true, stops: stop });
      for (const stops of [undefined, null, "check", [], { is: "signature", at: "x" }, { is: "toString", at: "x" }, { is: 4, at: "x" }, { is: "check" }, { is: "check", at: 7 }]) {
        const close = releaseOf({ ...ADDED, close: { ...CLOSE, heldForPerson: true, stops } })?.close;
        expect(close, JSON.stringify(stops)).toEqual({ ...CLOSE, heldForPerson: true });
        expect(close, JSON.stringify(stops)).not.toHaveProperty("stops");
      }
      // A build before the field closes a release over the fields of the file, which keep the stop.
      expect(releaseOf({ ...ADDED, state: "closed", close: { ...CLOSE, stops: stop } })?.close).not.toHaveProperty("stops");
      store.setClose(1, { ...CLOSE, stops: undefined });
      expect(new ReleaseStore(runDir).release(1)?.close).not.toHaveProperty("stops");
    });

    it("moves a release from open to closing and from closing to closed, writes its close whole, and a store started on the run folder reads both back", () => {
      const { runDir, store } = opened();
      expect(store.setClose(1, { ...CLOSE, pullRequest: null, says: "waits for 1 work item" })).toBe(true);
      expect(store.release(1)).toMatchObject({ state: "open", close: { pullRequest: null, says: "waits for 1 work item" } });
      expect(store.setClose(1, CLOSE, "closing")).toBe(true);
      expect(fileOf(runDir).releases[0]).toMatchObject({ state: "closing", close: CLOSE });
      expect(store.setClose(1, { ...CLOSE, says: null, readAt: READ + 1 })).toBe(true);
      expect(store.release(1)?.state).toBe("closing");
      const closed: ReleaseClose = { pullRequest: CLOSE.pullRequest, mergeCommit: "a".repeat(40), tagged: true, says: null, readAt: READ + 2 };
      expect(store.setClose(1, closed, "closed")).toBe(true);
      expect(new ReleaseStore(runDir).release(1)).toEqual({ ...ADDED, state: "closed", close: closed });
    });

    it("moves nothing back and changes no release that is opening, closed, of another state or unknown", () => {
      const { runDir, store } = opened();
      store.add({ ...NEW, version: "0.9.0" });
      expect(store.setClose(2, CLOSE)).toBe(false);
      expect(store.setClose(7, CLOSE)).toBe(false);
      expect(store.setClose(1, { ...CLOSE, tagged: true }, "closed")).toBe(true);
      expect(store.setClose(1, CLOSE, "closing")).toBe(false);
      expect(store.release(1)).toMatchObject({ state: "closed", close: { tagged: true } });
      expect(store.release(2)).toMatchObject({ state: "opening", close: null });
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [{ ...ADDED, state: "paused" }] }));
      expect(new ReleaseStore(runDir).setClose(1, CLOSE)).toBe(false);
    });

    it("sets the answer again on who merges the release and tags it of a release that reads open or closing, writes back each field of the answers it does not know, and changes no other release (round 1's finding 5)", () => {
      const { runDir, store } = opened();
      store.add({ ...NEW, version: "0.9.0" });
      const again = { by: "owlery" as const, words: "Owlery merges it into main and tags it", at: PRESS + 1 };
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ ...fileOf(runDir), releases: fileOf(runDir).releases.map((release) => ({ ...release, answers: { ...(release.answers as object), notes: "a later build" } })) }));
      const read = new ReleaseStore(runDir, () => PRESS);
      expect(read.answerReleaseMerge(1, again)).toBe(true);
      expect(new ReleaseStore(runDir).release(1)?.answers).toEqual({ ...ANSWERS, releaseMerge: again });
      expect(fileOf(runDir).releases[0]?.answers).toMatchObject({ notes: "a later build", releaseMerge: again });
      expect(read.setClose(1, CLOSE, "closing")).toBe(true);
      expect(read.answerReleaseMerge(1, { ...again, by: "person" })).toBe(true);
      expect(read.release(1)?.answers.releaseMerge.by).toBe("person");
      expect([read.answerReleaseMerge(2, again), read.answerReleaseMerge(7, again)]).toEqual([false, false]);
      expect(read.release(2)?.answers).toEqual(ANSWERS);
      expect(read.setClose(1, CLOSE, "closed")).toBe(true);
      expect(read.answerReleaseMerge(1, again)).toBe(false);
      expect(store.release(1)?.state).toBe("open");
    });

    it("keeps the issues a take-on handed over at the end of a release's issues, each it does not hold once and in the order given, in a release that reads open or closing, adds no field, so a store that reads the file as an earlier build does lists them, and changes no other release (#1238, H6, T9)", () => {
      const { runDir, store } = opened();
      store.add({ ...NEW, version: "0.9.0" });
      expect(store.takeOn(1, [12, 919, 10, 12])).toBe(true);
      expect(Object.keys(fileOf(runDir).releases[0] ?? {}).sort()).toEqual(Object.keys(ADDED).sort());
      expect(new ReleaseStore(runDir).release(1)?.issues).toEqual([919, 917, 147, 12, 10]);
      expect(store.setClose(1, CLOSE, "closing")).toBe(true);
      expect(store.takeOn(1, [11])).toBe(true);
      expect(new ReleaseStore(runDir).release(1)?.issues).toEqual([919, 917, 147, 12, 10, 11]);
      expect([store.takeOn(2, [11]), store.takeOn(7, [11])]).toEqual([false, false]);
      expect(store.setClose(1, CLOSE, "closed")).toBe(true);
      expect(store.takeOn(1, [13])).toBe(false);
      expect(new ReleaseStore(runDir).releases().map((release) => release.issues)).toEqual([[919, 917, 147, 12, 10, 11], NEW.issues]);
    });

    it("lists a release that reads closing or closed as it stands, and writes back each field of its close that it does not know (A12)", () => {
      const runDir = runFolder();
      const later = { ...ADDED, state: "closing", close: { ...CLOSE, notes: ["a later build"] } };
      writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [later] }));
      const store = new ReleaseStore(runDir, () => PRESS);
      expect(store.release(1)).toEqual({ ...ADDED, state: "closing", close: CLOSE });
      expect(store.setClose(1, { ...CLOSE, says: null })).toBe(true);
      expect(fileOf(runDir).releases[0]?.close).toEqual({ ...CLOSE, says: null, notes: ["a later build"] });
    });
  });

  it("keeps its releases in memory where its file cannot be written, which its log says once", () => {
    const said = logged();
    const runDir = runFolder();
    chmodSync(runDir, 0o500);
    cleanups.push(() => chmodSync(runDir, 0o700));
    const store = new ReleaseStore(runDir, () => PRESS);
    store.add(NEW);
    store.add({ ...NEW, version: "0.9.0" });
    expect(store.releases()).toHaveLength(2);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^the releases were not written, so the next daemon reads them as they last stood: /);
  });
});
