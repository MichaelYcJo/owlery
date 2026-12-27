// layer: process
// The file the repositories' store keeps: where it is written, what a start
// reads of it, of a file it refuses and of `work-items.json` before it, and
// the file it keeps aside, and what each write puts back of the fields of the
// file that the build does not know.
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RepositoryStore } from "../src/daemon/repositories";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { partialOf } from "../src/daemon/whole-file";
import { cleanups, counts, file, OWN, PLACE, PLAIN, runDir, SETUP, UNSET, whole } from "./repositories-cases";
import { git, temporaryRepository } from "./repositories";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A work item's fields as a build wrote them before Owlery kept whether it made the branch. */
const { ownsBranch: _owns, ...CUT } = PLACE;
/** An entry of `work-items.json`, as a build before the repositories wrote it. */
const OLD = { id: 1, ...CUT, createdAt: 1 };

/** The time a case's store starts at, 2026-11-26 12:30:05 UTC, and the name it keeps a refused file under at that time. */
const NOW = Date.UTC(2026, 10, 26, 12, 30, 5);
const KEPT = "repositories-unread-20261126T123005Z.json";
/** A store whose one work item has a branch that is a number, a shape this build does not read, as a later build might write one. */
const LATER = JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [{ id: 1, ...OWN, createdAt: 1, ...UNSET, branch: 3 }] }] });
/** Each kind of `repositories.json` the store refuses, made at a path: the bytes it writes there, or null for a folder. */
const REFUSED: [string, (path: string) => string | null][] = [
  ["a text that is no JSON", (path) => (writeFileSync(path, "{ not json"), "{ not json")],
  ["the text null", (path) => (writeFileSync(path, "null"), "null")],
  ["a store of a shape this build does not read", (path) => (writeFileSync(path, LATER), LATER)],
  ["a file it cannot open", (path) => (writeFileSync(path, LATER, { mode: 0o000 }), LATER)],
  ["a folder", (path) => (mkdirSync(path), null)],
];

describe("RepositoryStore", () => {
  it("writes repositories.json in the run directory, readable by the user alone", () => {
    const dir = runDir();
    new RepositoryStore(dir).addWorkItem(PLACE);
    expect(statSync(join(dir, "repositories.json")).mode & 0o777).toBe(0o600);
  });

  it("reads at start the store an earlier daemon wrote, and goes on from its last ids", () => {
    const dir = runDir();
    const earlier = new RepositoryStore(dir, () => 1);
    earlier.addWorkItem(PLACE);
    earlier.addRepository("/r/docs");
    const later = new RepositoryStore(dir, () => 2);
    expect(later.repositories()).toEqual(earlier.repositories());
    expect(later.addWorkItem({ ...PLACE, title: "Another" }).item.id).toBe(2);
    expect(later.addRepository("/r/third").repository.id).toBe(3);
    expect(file(dir)).toEqual(later.repositories());
  });

  it("reads only the fields of the store, whatever else the file's entries carry", () => {
    const dir = runDir();
    const item = { id: 4, ...OWN, createdAt: 1, ...UNSET, pinned: true, muted: true, groupId: 2, archivedAt: 9, setup: SETUP };
    const repository = { id: 3, folder: "/r/project", name: "The project", icon: "P", defaultBase: "origin/main", hidden: true, addedAt: 5, groups: [{ id: 2, name: "Later" }], workItems: [item], accountId: null, personMerges: null };
    const carried = { ...SETUP, extra: 1, failedCopies: [{ ...SETUP.failedCopies[0], code: "EACCES" }] };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify([{ ...repository, note: "x", groups: [{ id: 2, name: "Later", colour: "red" }], workItems: [{ ...item, repo: "/r/project", setup: carried }] }]));
    // A setup is read naming no pane, as every setup at a daemon's start is.
    expect(new RepositoryStore(dir).repositories()).toEqual([{ ...repository, workItems: [{ ...item, setup: { ...SETUP, paneId: null } }] }]);
  });

  it("starts empty where the file is not a list of repositories, gives ids no count reaches whether or not the file states its counts, and does not read work-items.json in its place", () => {
    const dir = runDir();
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD]));
    const repository = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [{ id: 1, ...OWN, createdAt: 1, ...UNSET }] };
    const read = (value: unknown): unknown => {
      writeFileSync(join(dir, "repositories.json"), typeof value === "string" ? value : JSON.stringify(value));
      return new RepositoryStore(dir).repositories();
    };
    expect(read("{ not json")).toEqual([]);
    // The repositories without the three counts, with a count that is no number, and with the three counts beside repositories that do not read: the store written at once gives a group's id from 1, and a work item's and a repository's from ids no count reaches.
    const beyond = expect.toSatisfy((id: number) => id >= 2 ** 40) as unknown;
    const DRAWN = [beyond, beyond, 1];
    expect(read({ repositories: [repository] })).toEqual([]);
    expect(counts(dir)).toEqual(DRAWN);
    const COUNTS = { nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1 };
    for (const wrong of [{ nextWorkItemId: "2" }, { nextRepositoryId: null }, { nextGroupId: undefined }]) {
      expect(read({ ...COUNTS, repositories: [repository], ...wrong })).toEqual([]);
      expect(counts(dir), JSON.stringify(wrong)).toEqual(DRAWN);
    }
    for (const wrong of [{ repositories: {} }, { repositories: [{ ...repository, id: "1" }] }]) {
      expect(read({ ...COUNTS, ...wrong })).toEqual([]);
      expect(counts(dir), JSON.stringify(wrong)).toEqual(DRAWN);
    }
    expect(read({ ...COUNTS, repositories: [repository] })).toEqual([repository]);
    for (const wrong of [{ id: "1" }, { folder: 3 }, { name: 3 }, { icon: 3 }, { defaultBase: 3 }, { hidden: "no" }, { addedAt: "1" }, { groups: {} }, { groups: [{ id: "2", name: "Later" }] }, { groups: [{ id: 2 }] }, { workItems: {} }, { workItems: [null] }]) {
      expect(read([{ ...repository, ...wrong }])).toEqual([]);
    }
    for (const wrong of [{ id: "1" }, { title: 3 }, { branch: 3 }, { worktree: 3 }, { createdAt: "1" }, { baseCommit: 7 }, { baseBranch: 7 }, { pinned: "no" }, { muted: 1 }, { groupId: "2" }, { archivedAt: "9" }, { setup: "running" }, { setup: { ...SETUP, state: "done" } }, { setup: { ...SETUP, copied: [1] } }, { setup: { ...SETUP, failedCopies: [{ path: ".env" }] } }, { setup: { ...SETUP, endedAt: undefined } }, { setup: { ...SETUP, idleKeepOuts: "!.env" } }, { setup: { ...SETUP, idleKeepOuts: [1] } }]) {
      expect(read([{ ...repository, workItems: [{ ...repository.workItems[0], ...wrong }] }])).toEqual([]);
    }
    for (const absent of ["baseCommit", "baseBranch", "pinned", "muted", "groupId", "archivedAt"]) {
      expect(read([{ ...repository, workItems: [{ ...repository.workItems[0], [absent]: undefined }] }])).toEqual([]);
    }
    // The file as the cases above would have it read, so the reader is the one under test.
    expect(read([repository])).toEqual([repository]);
  });

  it.each(REFUSED)("keeps aside %s under a name of its own in the run directory, starts with no repository, does not read work-items.json in its place, writes a new repositories.json at once, and gives ids no count reaches", (_kind, make) => {
    const dir = runDir();
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD]));
    const refused = join(dir, "repositories.json");
    const bytes = make(refused);
    const held = lstatSync(refused);
    const store = new RepositoryStore(dir, () => NOW);
    expect(store.repositories()).toEqual([]);
    // The refused file itself, renamed: its inode and its mode, which says its kind, are the ones it had.
    const kept = join(dir, KEPT);
    expect([lstatSync(kept).ino, lstatSync(kept).mode]).toEqual([held.ino, held.mode]);
    // The store with no repository stands at the old path before any change.
    const { nextWorkItemId, nextRepositoryId, nextRequestId } = whole(dir) as { nextWorkItemId: number; nextRepositoryId: number; nextRequestId: number };
    expect([nextWorkItemId, nextRepositoryId, nextRequestId].map((id) => id >= 2 ** 40)).toEqual([true, true, true]);
    expect(whole(dir)).toEqual({ nextWorkItemId, nextRepositoryId, nextGroupId: 1, nextRequestId, repositories: [] });
    const setAside = store.setAside();
    expect(setAside).toMatchObject({ refused, keptAs: kept, partly: false });
    expect(setAside?.says).toBe(`Owlery could not read its list of repositories, so it kept the file as ${kept} and started with none. Nothing in that file was changed.`);
    // No id of a work item and none of a repository the refused file gave is given again.
    const { item, repository } = store.addWorkItem(PLACE);
    expect([item.id, repository.id]).toEqual([nextWorkItemId, nextRepositoryId]);
    expect(whole(dir)).toEqual({ nextWorkItemId: nextWorkItemId + 1, nextRepositoryId: nextRepositoryId + 1, nextGroupId: 1, nextRequestId, repositories: [repository] });
    if (bytes !== null) {
      chmodSync(kept, 0o600);
      expect(readFileSync(kept, "utf8")).toBe(bytes);
    }
  });

  it("says that an unread list stands, and where, at the start that kept it aside and at each start while the kept file stands, gives a work item, a repository and a request an id no count reaches where a daemon ended before it wrote the new file, and goes on past the ids it is told (A12, A24)", () => {
    const dir = runDir();
    const kept = join(dir, KEPT);
    const none = new RepositoryStore(dir);
    expect([none.listAwaited(), none.awaitedAt()]).toEqual([false, null]);
    writeFileSync(kept, "{ not json");
    const store = new RepositoryStore(dir);
    expect([store.setAside(), store.listAwaited(), store.awaitedAt()]).toEqual([null, true, kept]);
    const [next, repository] = counts(dir) as number[];
    expect([next! >= 2 ** 40, repository! >= 2 ** 40, store.newRequest() >= 2 ** 40]).toEqual([true, true, true]);
    const read = new RepositoryStore(dir);
    expect(read.listAwaited()).toBe(true);
    read.passOver([next! + 6, 4, Number.MAX_SAFE_INTEGER]);
    // Not the id next above a drawn one, which the kept file may hold.
    const { id } = read.addWorkItem(PLACE).item;
    expect([id >= next! + 6 + 2 ** 40, Number.isSafeInteger(id)]).toEqual([true, true]);
    rmSync(kept);
    expect(new RepositoryStore(dir).listAwaited()).toBe(false);
    writeFileSync(join(dir, "repositories.json"), "{ not json");
    const again = new RepositoryStore(dir, () => NOW);
    expect([again.listAwaited(), again.awaitedAt()]).toEqual([true, kept]);
  });

  it("gives, once an unread list that states its counts is put back, no id that it gave meanwhile, so nothing another file keeps under one is read as a later one's (A25)", () => {
    const dir = runDir();
    const list = join(dir, "repositories.json");
    writeFileSync(list, LATER);
    const unread = new RepositoryStore(dir, () => NOW);
    const ids = (store: RepositoryStore): number[] => {
      const { item, repository } = store.addWorkItem(PLACE);
      return [item.id, repository.id, store.newRequest()];
    };
    const meanwhile = ids(unread);
    // The list repaired, in place of the new one.
    writeFileSync(list, LATER.replace('"branch":3', '"branch":"three"'));
    const back = new RepositoryStore(dir, () => NOW);
    expect([back.setAside(), back.workItems().map(({ item }) => item.id)]).toEqual([null, [1]]);
    const after = ids(back);
    expect([after, meanwhile.filter((id, at) => id === after[at])]).toEqual([[2, 1, 1], []]);
    expect(back.addRepository("/r/third").repository.id).toBe(2);
    expect(meanwhile[1]).toBeGreaterThanOrEqual(2 ** 40);
  });

  it("leaves a store the next start reads, and not work-items.json, where it stops before any change after keeping a file aside", () => {
    const dir = runDir();
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD]));
    writeFileSync(join(dir, "repositories.json"), "{ not json");
    expect(new RepositoryStore(dir, () => NOW).setAside()?.keptAs).toBe(join(dir, KEPT));
    const next = new RepositoryStore(dir, () => NOW);
    expect(next.repositories()).toEqual([]);
    expect(next.setAside()).toBeNull();
  });

  it("starts all the same where the store it writes at once is refused, keeps the file aside whole, and throws at the next change what refuses that write", () => {
    const dir = runDir();
    const refused = join(dir, "repositories.json");
    writeFileSync(refused, LATER);
    // A folder stands at the name of the partial file, so the write fails after the rename has succeeded.
    mkdirSync(partialOf(refused));
    const store = new RepositoryStore(dir, () => NOW);
    expect(store.setAside()).toMatchObject({ refused, keptAs: join(dir, KEPT) });
    expect(readFileSync(join(dir, KEPT), "utf8")).toBe(LATER);
    expect(existsSync(refused)).toBe(false);
    expect(() => store.addWorkItem(PLACE)).toThrow(/EISDIR/);
  });

  it("keeps a refused file under the next number where a file or a folder stands at its name, and replaces nothing kept earlier", () => {
    const dir = runDir();
    const refused = join(dir, "repositories.json");
    const numbered = (n: number): string => join(dir, `repositories-unread-20261126T123005Z-${n}.json`);
    writeFileSync(join(dir, KEPT), "kept earlier");
    writeFileSync(refused, "{ not json");
    const second = new RepositoryStore(dir, () => NOW);
    expect(readFileSync(numbered(2), "utf8")).toBe("{ not json");
    expect(second.setAside()?.keptAs).toBe(numbered(2));
    mkdirSync(numbered(3));
    writeFileSync(refused, LATER);
    const fourth = new RepositoryStore(dir, () => NOW);
    expect(readFileSync(numbered(4), "utf8")).toBe(LATER);
    expect(fourth.setAside()?.keptAs).toBe(numbered(4));
    expect(readFileSync(join(dir, KEPT), "utf8")).toBe("kept earlier");
    expect(readFileSync(numbered(2), "utf8")).toBe("{ not json");
    expect(readdirSync(numbered(3))).toEqual([]);
    // Beside the kept files, the store the last start wrote at once.
    expect(readdirSync(dir).sort()).toEqual([KEPT, numbered(2), numbered(3), numbered(4), refused].map((path) => basename(path)).sort());
  });

  it("leaves a refused file it cannot move as it stands, writes nothing over it, keeps its repositories in memory alone under ids no count reaches, and says so", () => {
    const dir = runDir();
    const refused = join(dir, "repositories.json");
    writeFileSync(refused, LATER);
    // A run directory the user can read and not write: the rename is refused, and so would be a write.
    chmodSync(dir, 0o500);
    cleanups.push(() => chmodSync(dir, 0o700));
    const store = new RepositoryStore(dir, () => NOW);
    expect(() => store.addWorkItem(PLACE)).not.toThrow();
    // What the daemon keeps under a work item's id is written whether the store's file is or not, so it takes none of the ids the file gave or gives next.
    expect(store.workItems().map(({ item, repository }) => [item.id >= 2 ** 40, repository.id >= 2 ** 40])).toEqual([[true, true]]);
    expect(readdirSync(dir)).toEqual(["repositories.json"]);
    expect(readFileSync(refused, "utf8")).toBe(LATER);
    const setAside = store.setAside();
    expect(setAside).toMatchObject({ refused, keptAs: null });
    expect(setAside?.says).toBe(`Owlery could not read its list of repositories at ${refused}, nor move it aside. The file stays as it is, and no change to the repositories is kept once the daemon stops.`);
  });

  it("answers that it kept nothing aside, and renames nothing, where it read its file, one of no repository among them, or found none", () => {
    const dir = runDir();
    expect(new RepositoryStore(dir).setAside()).toBeNull();
    for (const text of ["[]", JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 1, nextGroupId: 1, repositories: [] }), JSON.stringify([{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [] }])]) {
      writeFileSync(join(dir, "repositories.json"), text);
      expect(new RepositoryStore(dir).setAside(), text).toBeNull();
      expect(readdirSync(dir), text).toEqual(["repositories.json"]);
    }
  });

  it("throws where the rename fails, and removes the partial file it wrote", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir);
    // A folder stands where the file goes once the store has started, so the partial file is written and its rename refused.
    mkdirSync(join(dir, "repositories.json"));
    expect(() => store.addWorkItem(PLACE)).toThrow(/rename/);
    expect(readdirSync(dir)).toEqual(["repositories.json"]);
  });

  it("keeps the store in memory alone where it is given no run directory", () => {
    // Where a store with no run directory would write, were it to write at all.
    const stray = join(process.cwd(), "repositories.json");
    cleanups.push(() => rmSync(stray, { force: true }));
    const store = new RepositoryStore(undefined);
    expect(store.addWorkItem(PLACE).item.id).toBe(1);
    expect(store.workItems()).toHaveLength(1);
    expect(existsSync(stray)).toBe(false);
  });
});

describe("RepositoryStore, started from work-items.json", () => {
  const SEARCH = { ...OLD, id: 2, title: "Speed up search", branch: "owlery/speed-up-search", worktree: "/w/project/speed-up-search", createdAt: 3 };
  const DOCS = { ...OLD, id: 5, title: "Write the guide", repo: "/r/docs", branch: "owlery/write-the-guide", worktree: "/w/docs/write-the-guide", createdAt: 2 };
  // A build before the repositories made every work item's branch.
  const own = ({ repo: _folder, ...item }: typeof OLD) => ({ ...item, ownsBranch: true, ...UNSET });

  it("starts as one repository for each distinct folder, in the order of each one's first work item, every work item under its own with its id and nothing set", () => {
    const dir = runDir();
    // The second repository's work item stands between the two of the first.
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD, DOCS, SEARCH]));
    const store = new RepositoryStore(dir, () => 99);
    expect(store.repositories()).toEqual([
      { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [own(OLD), own(SEARCH)] },
      { id: 2, folder: "/r/docs", ...PLAIN, addedAt: 2, workItems: [own(DOCS)] },
    ]);
    expect(store.workItem(5)).toEqual({ repository: store.repositories()[1], item: own(DOCS) });
    // The start alone writes nothing.
    expect(readdirSync(dir)).toEqual(["work-items.json"]);
  });

  it("writes them to repositories.json at the first change, goes on from the highest id, and leaves work-items.json the bytes it held", () => {
    const dir = runDir();
    const bytes = JSON.stringify([OLD, DOCS, SEARCH]);
    writeFileSync(join(dir, "work-items.json"), bytes);
    const store = new RepositoryStore(dir, () => 99);
    const made = store.addWorkItem({ ...PLACE, repo: "/r/docs", title: "Another" });
    expect(made.item.id).toBe(6);
    expect(made.repository.id).toBe(2);
    expect(file(dir)).toEqual(store.repositories());
    expect(store.repositories().map((repository) => repository.workItems.map((item) => item.id))).toEqual([[1, 2], [5, 6]]);
    // Each count is one past the highest id of its kind the old file gave.
    expect(counts(dir)).toEqual([7, 3, 1]);
    expect(readFileSync(join(dir, "work-items.json"), "utf8")).toBe(bytes);
  });

  it("puts a work item whose folder is a linked worktree's under the repository of its main checkout, and one whose folder git cannot read under the folder the file holds", () => {
    const dir = runDir();
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const linked = join(made.base, "linked");
    git(made.repo, "worktree", "add", "--quiet", "-b", "side", linked);
    const missing = join(made.base, "missing");
    const items = [
      { ...OLD, id: 1, repo: missing, createdAt: 5 },
      { ...OLD, id: 2, repo: linked, createdAt: 6 },
      { ...OLD, id: 3, repo: made.repo, createdAt: 7 },
      { ...OLD, id: 4, repo: join(linked, "nowhere"), createdAt: 8 },
    ];
    const bytes = JSON.stringify(items);
    writeFileSync(join(dir, "work-items.json"), bytes);
    const store = new RepositoryStore(dir, () => 99);
    // The linked worktree's folder and the main checkout's name one repository, added when the first work item of either was made.
    expect(store.repositories().map(({ id, folder, addedAt, workItems }) => [id, folder, addedAt, workItems.map((item) => item.id)])).toEqual([
      [1, missing, 5, [1]],
      [2, made.repo, 6, [2, 3]],
      [3, join(linked, "nowhere"), 8, [4]],
    ]);
    // Every start before the first change gives the same store, and writes nothing.
    expect(new RepositoryStore(dir, () => 100).repositories()).toEqual(store.repositories());
    expect(readdirSync(dir)).toEqual(["work-items.json"]);
    store.setWorkItem(2, { pinned: true });
    expect(file(dir)).toEqual(store.repositories());
    expect(readFileSync(join(dir, "work-items.json"), "utf8")).toBe(bytes);
  });

  it("reads each distinct folder of work-items.json once, through the reader it is handed", () => {
    const dir = runDir();
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD, DOCS, SEARCH]));
    const read: string[] = [];
    const store = new RepositoryStore(dir, () => 1, (folder) => {
      read.push(folder);
      return folder === "/r/docs" ? "/r/project" : null;
    });
    expect(read).toEqual(["/r/project", "/r/docs"]);
    expect(store.repositories().map(({ id, folder, workItems }) => [id, folder, workItems.map((item) => item.id)])).toEqual([[1, "/r/project", [1, 5, 2]]]);
  });

  it("reads repositories.json alone once it exists, whatever work-items.json holds", () => {
    const dir = runDir();
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD]));
    new RepositoryStore(dir, () => 1).addRepository("/r/docs");
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([OLD, DOCS, SEARCH]));
    expect(new RepositoryStore(dir).workItems().map(({ item }) => item.id)).toEqual([1]);
    expect(new RepositoryStore(dir).repositories().map((repository) => repository.folder)).toEqual(["/r/project", "/r/docs"]);
  });

  it("reads a work item written before the base commit was recorded with none", () => {
    const dir = runDir();
    const { baseCommit: _none, ...before } = OLD;
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([before]));
    expect(new RepositoryStore(dir).workItems().map(({ item }) => item)).toEqual([{ ...own(OLD), baseCommit: null }]);
  });

  it("reads a work item written before the base branch was recorded with none, and keeps one that was cut from no branch", () => {
    const dir = runDir();
    const { baseBranch: _none, ...before } = OLD;
    writeFileSync(join(dir, "work-items.json"), JSON.stringify([before, { ...before, id: 2, baseBranch: null }]));
    const store = new RepositoryStore(dir);
    expect(store.workItems().map(({ item }) => item)).toEqual([{ ...own(OLD), baseBranch: null }, { ...own(OLD), id: 2, baseBranch: null }]);
    const cut = store.addWorkItem({ ...PLACE, baseBranch: null });
    expect(new RepositoryStore(dir).workItem(cut.item.id)?.item).toEqual(cut.item);
  });

  it("starts empty where work-items.json is not a list of work items", () => {
    const dir = runDir();
    const read = (text: string): unknown => {
      writeFileSync(join(dir, "work-items.json"), text);
      return new RepositoryStore(dir).repositories();
    };
    expect(read("{ not json")).toEqual([]);
    expect(read(JSON.stringify([{ id: "1", title: 3 }]))).toEqual([]);
    expect(read(JSON.stringify([{ ...OLD, baseCommit: 7 }]))).toEqual([]);
    expect(read(JSON.stringify([{ ...OLD, baseBranch: 7 }]))).toEqual([]);
    expect(read(JSON.stringify([{ ...OLD, repo: 7 }]))).toEqual([]);
    expect(read(JSON.stringify([OLD]))).toHaveLength(1);
  });
});

describe("RepositoryStore, on a file with fields this build does not know", () => {
  const STAGE: Chain["stages"][number] = { kind: "gate", round: 1, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: { command: "true", exitCode: 0, output: false } };
  const CHAIN: Chain = { state: "rested", says: "It rests.", stages: [STAGE], since: 3 };
  const PULL: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "passed", list: [{ name: "unit", state: "passed", link: null }], listCount: 1, readAt: 5, failure: null };
  const ENDED = { ...SETUP, paneId: null };
  /** What a later build may write under a name of its own: one of each type a file holds. */
  const LATER_VALUE = { text: "t", list: [1, null, { deep: true }], none: null };
  const LATER_FIELDS = { later: LATER_VALUE, laterNone: null };
  /** Each inner value of a work item, with unknown fields at its top or deeper, and another the daemon stores in its place. */
  const INNER = {
    setup: { held: { ...ENDED, ...LATER_FIELDS, failedCopies: [{ ...SETUP.failedCopies[0]!, later: 1 }] }, next: { ...ENDED, startedAt: 9 } },
    chain: { held: { ...CHAIN, stages: [{ ...STAGE, later: 1, gate: { ...STAGE.gate!, later: 2 } }] }, next: { ...CHAIN, since: 9 } },
    pullRequest: { held: { ...PULL, list: [{ ...PULL.list[0]!, later: 1 }] }, next: { ...PULL, readAt: 9 } },
    worktreeSize: { held: { kilobytes: 1, measuredAt: 2, later: 1 }, next: { kilobytes: 3, measuredAt: 4 } },
    ports: { held: { first: 4000, count: 10, later: 1 }, next: { first: 5000, count: 10 } },
  };
  const ROUTE = { route: "whole", destination: "stop", answeredAt: 1, later: 1 };
  const CHANGE = { grounds: "g", at: 1, later: 1 };
  const HOTFIX = { workItemId: 1, branch: "b", number: 7, url: "u", at: 1, later: 1 };
  const item = (id: number, fields: object = {}) => ({ id, ...OWN, createdAt: 1, ...UNSET, ...fields });
  const repository = (id: number, fields: object = {}) => ({ id, folder: `/r/${String(id)}`, ...PLAIN, addedAt: 1, workItems: [] as object[], ...fields });
  const COUNTS = { nextWorkItemId: 9, nextRepositoryId: 9, nextGroupId: 9, nextRequestId: 9 };

  /** A run directory whose file holds the value given, and a store on it. */
  function storeOn(value: unknown): { dir: string; store: RepositoryStore } {
    const dir = runDir();
    writeFileSync(join(dir, "repositories.json"), JSON.stringify(value));
    return { dir, store: new RepositoryStore(dir, () => NOW) };
  }
  const written = (dir: string) => whole(dir) as unknown as { repositories: { groups: object[]; workItems: Record<string, unknown>[] }[] };
  const inner = Object.fromEntries(Object.entries(INNER).map(([key, { held }]) => [key, held]));

  it("writes each back beside the counts, in a repository, a group and a work item, and in an inner value it holds as it read it, at a change of another part and at one of a store started on that file, keeps no file aside for one, and holds none in its objects (B1, B2)", () => {
    const values = { ...inner, route: ROUTE, routeChange: CHANGE };
    const held = { ...COUNTS, ...LATER_FIELDS, repositories: [repository(1, { ...LATER_FIELDS, groups: [{ id: 2, name: "Later", ...LATER_FIELDS }], workItems: [item(1, { ...LATER_FIELDS, ...values })], hotfixPullRequests: [HOTFIX], hotfixMerges: [{ ...HOTFIX, number: 8 }] })] };
    const { dir, store } = storeOn(held);
    expect([store.setAside(), store.listAwaited(), readdirSync(dir)]).toEqual([null, false, ["repositories.json"]]);
    expect(JSON.stringify(store.repositories())).not.toContain("later");
    store.setWorkItem(1, { pinned: true, title: "Named" });
    store.setRepository(1, { hidden: true });
    store.addHotfixPullRequest(1, { workItemId: 1, branch: "b", number: 9, url: "u", at: 2 });
    const after = { ...held, repositories: [{ ...held.repositories[0]!, hidden: true, hotfixPullRequests: [HOTFIX, { workItemId: 1, branch: "b", number: 9, url: "u", at: 2 }], workItems: [item(1, { ...LATER_FIELDS, ...values, pinned: true, title: "Named" })] }] };
    expect(whole(dir)).toEqual(after);
    const second = new RepositoryStore(dir, () => NOW);
    expect(second.setAside()).toBeNull();
    second.setWorkItem(1, { pinned: false });
    after.repositories[0]!.workItems = [{ ...after.repositories[0]!.workItems[0]!, pinned: false }];
    expect(whole(dir)).toEqual(after);
  });

  it.each(Object.entries(INNER).flatMap(([key, { next }]) => [[key, next], [key, null]] as const))("writes the %s it stores in place of one with unknown fields, %j, with none of them, and leaves the work item's own and those of its other values (B3)", (key, next) => {
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { workItems: [item(1, { ...LATER_FIELDS, ...inner })] })] });
    store.setWorkItem(1, { [key]: next });
    expect(written(dir).repositories[0]!.workItems).toEqual([item(1, { ...LATER_FIELDS, ...inner, [key]: next })]);
  });

  it("writes a route, and a change of the route, it stores in place of ones with unknown fields with none of them, and no change once a commit holds it (B3)", () => {
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { workItems: [item(1, { ...LATER_FIELDS, route: ROUTE, routeChange: CHANGE }), item(2, { ...LATER_FIELDS, route: ROUTE, routeChange: CHANGE })] })] });
    store.setRoute(1, { route: "whole", destination: "merge" }, "Mine");
    store.routeWritten(2, 1);
    expect(written(dir).repositories[0]!.workItems).toEqual([
      item(1, { ...LATER_FIELDS, route: { route: "whole", destination: "merge", answeredAt: NOW }, routeChange: { grounds: "Mine", at: NOW } }),
      item(2, { ...LATER_FIELDS, route: ROUTE, routeChange: null }),
    ]);
  });

  it("writes a chain and a setup its start read as ended, where the file held them running, with no unknown field of theirs, and a chain an earlier build named otherwise as none (B4)", () => {
    const running = { ...CHAIN, later: 1, state: "running", stages: [{ ...STAGE, later: 1, state: "working", endedAt: null }] };
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { workItems: [item(1, { ...LATER_FIELDS, chain: running, setup: { ...SETUP, state: "running", later: 1 } }), item(2, { chain: { ...CHAIN, state: "sealed", later: 1 } })] })] });
    store.setWorkItem(2, { pinned: true });
    const [first, second] = written(dir).repositories[0]!.workItems;
    expect(first).toEqual(item(1, { ...LATER_FIELDS, chain: expect.objectContaining({ state: "stopped" }) as unknown, setup: expect.objectContaining({ state: "failed" }) as unknown }));
    expect(JSON.stringify([first!.chain, first!.setup])).not.toContain("later");
    expect(second).toEqual(item(2, { pinned: true, chain: null }));
  });

  it("writes a chain with an unknown field without the field an earlier build named the head it rested at in, and one with no unknown field as it holds it", () => {
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { workItems: [item(1, { chain: { ...CHAIN, reviewedAt: null, later: 1 } }), item(2, { chain: { ...CHAIN, reviewedAt: null, atEnd: false } })] })] });
    store.setRepository(1, { name: "Named" });
    expect(written(dir).repositories[0]!.workItems.map(({ chain }) => chain)).toEqual([{ ...CHAIN, later: 1 }, CHAIN]);
  });

  it("writes a chain without the field in which an earlier build named the files that changed before a stage, beside a field it does not know and alone (#2031)", () => {
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { workItems: [item(1, { chain: { ...CHAIN, stages: [{ ...STAGE, runFilesChanged: [".mcp.json"], later: 1 }] } }), item(2, { chain: { ...CHAIN, stages: [{ ...STAGE, runFilesChanged: [".mcp.json"] }] } })] })] });
    store.setRepository(1, { name: "Named" });
    expect(written(dir).repositories[0]!.workItems.map(({ chain }) => chain)).toEqual([{ ...CHAIN, stages: [{ ...STAGE, later: 1 }] }, { ...CHAIN, stages: [STAGE] }]);
  });

  it("writes nothing of an entry it removed, none in one it added, and the other's as they stood (B5)", () => {
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { gone: 1, workItems: [item(1, { gone: 1 })] }), repository(2, { kept: 1, groups: [{ id: 1, name: "G", kept: 1 }], workItems: [item(2, { gone: 1 }), item(3, { kept: 1 })] })] });
    store.removeRepository(1);
    store.removeWorkItem(2);
    store.addGroup(2, "New");
    const { item: added } = store.addWorkItem({ ...PLACE, repo: "/r/2" });
    expect(file(dir)).toEqual([repository(2, { kept: 1, groups: [{ id: 1, name: "G", kept: 1 }, { id: 9, name: "New" }], workItems: [item(3, { kept: 1 }), added] })]);
  });

  it("writes no field it knows and leaves out, beside one it does not know (B6)", () => {
    const { dir, store } = storeOn({ ...COUNTS, repositories: [repository(1, { settlesReleases: true, paneChain: "both", later: 1 })] });
    store.setRepository(1, { settlesReleases: false });
    expect(file(dir)).toEqual([repository(1, { later: 1 })]);
  });

  it("writes back those of the entries of a file that holds the list alone, in the form with the counts (B9)", () => {
    const { dir, store } = storeOn([repository(1, { later: 1, workItems: [item(1, { later: 1 })] })]);
    store.setWorkItem(1, { muted: true });
    expect(whole(dir)).toEqual({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 1, repositories: [repository(1, { later: 1, workItems: [item(1, { later: 1, muted: true })] })] });
  });

  it("writes none of a file it could not read, and leaves them all in the one it keeps aside (B11)", () => {
    const unread = { ...COUNTS, later: 1, repositories: [repository(1, { later: 1, folder: 7 })] };
    const { dir, store } = storeOn(unread);
    expect(store.setAside()?.keptAs).toBe(join(dir, KEPT));
    store.addWorkItem(PLACE);
    expect(readFileSync(join(dir, "repositories.json"), "utf8")).not.toContain("later");
    expect(JSON.parse(readFileSync(join(dir, KEPT), "utf8"))).toEqual(unread);
  });

  it("leaves the file as it stood where a write of it is refused, and writes the fields at the next change (B13)", () => {
    const held = { ...COUNTS, later: 1, repositories: [repository(1, { later: 1 })] };
    const { dir, store } = storeOn(held);
    const partial = partialOf(join(dir, "repositories.json"));
    mkdirSync(partial);
    expect(() => store.setRepository(1, { icon: "A" })).toThrow(/EISDIR/);
    expect(whole(dir)).toEqual(held);
    rmSync(partial, { recursive: true });
    store.setRepository(1, { icon: "B" });
    expect(whole(dir)).toEqual({ ...held, repositories: [repository(1, { later: 1, icon: "B" })] });
  });
});
