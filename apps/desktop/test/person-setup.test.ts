// layer: logic
// What a new worktree's setup is (`src/daemon/person-setup.ts`, #1094): the
// command and the patterns the person set for a repository beside the ones its
// two files hold, what the store keeps of them, and whose command an answer
// says it is and may run (`src/daemon/setup-command.ts`). What a daemon makes
// of them stands in `daemon-person-setup.test.ts` and, of a ready worktree, in
// `ready-worktree-person.test.ts`.
import { describe, expect, it } from "vitest";
import { changedPersonSetup, isStoredPersonSetup, newSetup, personSetupIn, personSetupOf, samePersonSetup, storedPersonSetup } from "../src/daemon/person-setup";
import { commandFrom, keptIn, mayRun } from "../src/daemon/setup-command";
import type { RepositoryStore } from "../src/daemon/repositories";

const NONE = { command: null, patterns: null };
const OWN = "make mine\n";
const THEIRS = "pnpm install\n";
/** What the two files hold: both of them, and neither. */
const FILES = { include: true, patterns: ".env\n", command: THEIRS, unread: null };
const NEITHER = { include: false, patterns: null, command: null, unread: null };
/** Two repositories, the first with a setup of the person's and an approval of the repository's command, the second with the approval alone. */
const store = { repositories: () => [{ folder: "/r/project", setupApproved: THEIRS, setupOwn: { command: OWN } }, { folder: "/r/docs", setupApproved: THEIRS }] } as unknown as Pick<RepositoryStore, "repositories">;

describe("the setup of a new worktree", () => {
  it("runs the person's command in place of the repository's, whatever the file holds and where it cannot be read, and the repository's where they set none", () => {
    const own = { command: OWN, patterns: null };
    for (const files of [FILES, NEITHER, { ...FILES, command: "make theirs\n" }, { ...FILES, command: null, unread: "EACCES" }]) expect(newSetup(files, own)).toEqual({ command: OWN, includes: files.include, unread: null });
    expect([newSetup(FILES, NONE), newSetup(NEITHER, NONE)]).toEqual([{ command: THEIRS, includes: true, unread: null }, { command: null, includes: false, unread: null }]);
  });

  it("copies paths where either text names them, and names nothing but why where the repository's command would run and cannot be read", () => {
    const own = { command: null, patterns: ".env.local\n" };
    expect([newSetup(NEITHER, own), newSetup(FILES, own)]).toEqual([{ command: null, includes: true, unread: null }, { command: THEIRS, includes: true, unread: null }]);
    expect(newSetup({ ...FILES, command: null, unread: "EACCES" }, own)).toEqual({ command: null, includes: false, unread: "EACCES" });
  });
});

describe("the setup a person sets", () => {
  it("sets the text a change names, whole, clears it with null and with white space alone, and leaves the one it does not name", () => {
    const own = { command: OWN, patterns: ".env\n" };
    expect([changedPersonSetup(own, undefined), changedPersonSetup(own, {}), changedPersonSetup(own, { command: " make\n\n" })]).toEqual([own, own, { command: " make\n\n", patterns: ".env\n" }]);
    for (const none of [null, "", " \n\t"]) expect(changedPersonSetup(own, { patterns: none })).toEqual({ command: OWN, patterns: null });
    expect([samePersonSetup(own, { ...own }), samePersonSetup(own, { ...own, command: "make mine" }), samePersonSetup(own, { ...own, patterns: null })]).toEqual([true, false, false]);
  });

  it("is stored with a key for each text that is set, read back as it was, and refused in another form", () => {
    for (const own of [NONE, { command: OWN, patterns: null }, { command: null, patterns: "!.env" }, { command: OWN, patterns: ".env" }]) expect(personSetupOf(storedPersonSetup(own))).toEqual(own);
    expect([storedPersonSetup(NONE), storedPersonSetup({ command: OWN, patterns: null })]).toEqual([undefined, { command: OWN }]);
    expect([{}, { command: OWN }, { patterns: "" }].map(isStoredPersonSetup)).toEqual([true, true, true]);
    expect([null, "make", [], { command: 1 }, { patterns: null }].map(isStoredPersonSetup)).toEqual([false, false, false, false, false]);
  });

  it("is read for the repository asked about alone, and is none for one the store does not keep", () => {
    expect(["/r/project", "/r/docs", "/r/gone"].map((repo) => personSetupIn(store, repo).command)).toEqual([OWN, null, null]);
  });
});

describe("whether the command of a setup may run beside the person's own", () => {
  it("runs the person's command under no approval, and while it stands no other, the approved one among them", () => {
    const kept = keptIn(store, "/r/project");
    expect([OWN, THEIRS, "make mine", null].map((command) => mayRun(command, kept))).toEqual([true, false, false, false]);
    expect([OWN, THEIRS, null].map((command) => mayRun(command, keptIn(store, "/r/docs")))).toEqual([false, true, true]);
    expect(mayRun(THEIRS, { approved: null, own: NONE })).toBe(false);
  });

  it("says of the person's command that it is theirs, and of the repository's whether it is approved", () => {
    expect([commandFrom(store, "/r/project", OWN), commandFrom(store, "/r/docs", OWN), commandFrom(store, "/r/docs", THEIRS), commandFrom(store, "/r/project", null)]).toEqual([{ setupCommandFrom: "person" }, { setupCommandFrom: "unapproved" }, { setupCommandFrom: "approved" }, {}]);
  });
});
