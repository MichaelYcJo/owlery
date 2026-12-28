// layer: process
// Where a work item's committed records are read
// (`src/daemon/record-source.ts`; #1922, `frame/design.md` H1 and R6): in the
// worktree, by the store of an archive that removed the folder, or on the
// branch of a folder a person removed by hand, whose directory the record's
// subject holds from its last answered read
// (`src/daemon/daemon-record.ts#RecordSubject.placeOf`). The cases of the
// branch read one repository with git and start no daemon. What the daemon's
// lists and answers say by that place is `daemon-branch-facts.test.ts`'s.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { RECORD_TEXTS, branchRecord } from "../src/daemon/branch-record";
import { RecordSubject, type RecordUses } from "../src/daemon/daemon-record";
import { type RecordPlace, placePath, placeStood, recordPlace, worktreePlace } from "../src/daemon/record-source";
import type { Held, RepositoryStore } from "../src/daemon/repositories";
import type { StoredRecord } from "../src/daemon/worktree-archive";
import { cleanups, logged, withDirectory } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";
import { STATE_MS } from "./waits";

const BRANCH = "owlery/work";
const PATH = "agentory/threads/1-work";
const removed: string[] = [];
afterEach(() => removed.splice(0).forEach((folder) => rmSync(folder, { recursive: true, force: true })));

/** A repository's folder and the path of a work item's worktree beside it, which stands where `git` or `directory` is given: with a `.git`, and with a directory of the work item. */
function standing(given: { git?: true; directory?: string } = {}) {
  const base = mkdtempSync(join(tmpdir(), "owlery-place-"));
  removed.push(base);
  const [folder, worktree] = [join(base, "repository"), join(base, "worktree")];
  if (given.git === true) mkdirSync(join(worktree, ".git"), { recursive: true });
  if (given.directory !== undefined) withDirectory({ worktree, branch: BRANCH }, given.directory);
  return { folder, worktree, held: { repository: { id: 1, folder }, item: { id: 1, worktree, branch: BRANCH, archivedAt: null } } as unknown as Held };
}
const stored = (copy: StoredRecord["copy"]): StoredRecord => ({ issue: null, copy });
const COPY = stored({ path: PATH, folder: "/store" });
const never = (): string => {
  throw new Error("the branch was asked");
};

describe("the place of a work item's records", () => {
  it("is the worktree with the directory found there, also while a store of an archive stands", () => {
    const { worktree, held } = standing({ git: true, directory: "2-own" });
    const place: RecordPlace = { folder: worktree, directory: join(worktree, "agentory/threads/2-own") };
    expect([recordPlace(held, undefined, never), recordPlace(held, COPY, never), worktreePlace(held.item)]).toEqual([place, place, place]);
    expect(placePath(place)).toBe("agentory/threads/2-own");
  });

  it("is none where the worktree stands and names no directory, or its folder holds the directory and no `.git`, and no store stands, whatever the branch gave", () => {
    for (const given of [{ git: true }, { directory: "1-work" }] as const) expect(recordPlace(standing(given).held, undefined, never)).toBeNull();
  });

  it("is the repository's folder with the directory the store names where the folder is gone, and where what stands at the path gives none, and is none for a store that names none", () => {
    for (const given of [{}, { git: true }, { directory: "1-work" }] as const) {
      const { folder, held } = standing(given);
      expect(recordPlace(held, COPY, never)).toEqual({ folder, directory: join(folder, PATH) });
    }
    const { held } = standing();
    expect([recordPlace(held, stored(null), never), recordPlace(held, stored(undefined), never)]).toEqual([null, null]);
  });

  it("is the repository's folder with the directory the branch gave where the folder is gone and no store stands, and none where the branch gave none", () => {
    const { folder, held } = standing();
    expect(recordPlace(held, undefined, () => PATH)).toEqual({ folder, directory: join(folder, PATH) });
    expect(recordPlace(held, undefined, () => null)).toBeNull();
  });

  it("stood through a read in the repository's folder, and in the worktree only while that holds its `.git`", () => {
    const { folder, worktree, held } = standing({ git: true, directory: "1-work" });
    const inWorktree = worktreePlace(held.item)!;
    expect(placeStood(inWorktree, held.item)).toBe(true);
    rmSync(join(worktree, ".git"), { recursive: true });
    expect([placeStood(inWorktree, held.item), placeStood({ folder, directory: join(folder, PATH) }, held.item)]).toEqual([false, true]);
  });
});

describe("the directory a branch gives for a work item whose folder is gone by hand", () => {
  /** A repository whose branch holds a directory of the work item, with the record's subject over that work item and the others given, each reading the store as it stands. */
  function onBranch() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { repo } = made;
    git(repo, "switch", "--quiet", "-c", BRANCH);
    withDirectory({ worktree: repo, branch: BRANCH }, "1-work");
    const commit = (): string => {
      git(repo, "add", "--all");
      git(repo, "commit", "--quiet", "--allow-empty", "-m", "records");
      return git(repo, "rev-parse", "HEAD").trim();
    };
    const item = { id: 1, worktree: join(made.base, "gone"), branch: BRANCH, archivedAt: null as number | null };
    const held = { repository: { id: 1, folder: repo }, item } as unknown as Held;
    const all = [held];
    const store = { workItem: (id: number) => all.find((each) => each.item.id === id), workItems: () => all } as unknown as RepositoryStore;
    const uses: RecordUses = { store, recordsRead: new Map(), times: { since: () => ({}), flush: () => undefined } as unknown as RecordUses["times"], pullRequestDue: new Map(), broadcastInbox: () => undefined, storedRecord: () => undefined, unruled: { shown: () => null, shownWithoutFiles: () => null } };
    const subject = new RecordSubject({}, uses);
    const read = (head: string, branch = BRANCH) => subject.readAtHead(held, { branch, head });
    return { repo, commit, item, held, all, subject, read, place: { folder: repo, directory: join(repo, PATH) } };
  }

  it("is none before a read answered, the one the read found then, that one still after a read git failed, and another once another names the branch", async () => {
    const { repo, commit, held, subject, read, place } = onBranch();
    expect(subject.placeOf(held)).toBeNull();
    await read(commit());
    expect(subject.placeOf(held)).toEqual(place);
    const log = logged();
    await read("d".repeat(40));
    expect([log.length, subject.placeOf(held)]).toEqual([1, place]);
    git(repo, "mv", PATH, "agentory/threads/9-moved");
    await read(commit());
    expect(subject.placeOf(held)).toEqual({ folder: repo, directory: join(repo, "agentory/threads/9-moved") });
  });

  it("is the one the read at the daemon's start found, before a pass read the branch", async () => {
    const { repo, commit, held, subject, place } = onBranch();
    commit();
    const read = await branchRecord({ repo, branch: BRANCH }, RECORD_TEXTS, AbortSignal.timeout(STATE_MS));
    subject.readFromBranch(held, read!);
    expect(subject.placeOf(held)).toEqual(place);
  });

  it.each([
    ["two directories name the branch", (repo: string) => void withDirectory({ worktree: repo, branch: BRANCH }, "2-work")],
    ["no directory names it", (repo: string) => rmSync(join(repo, PATH), { recursive: true })],
  ])("is none once a read answered at a head where %s (R6)", async (_which, change) => {
    const { repo, commit, held, subject, read } = onBranch();
    await read(commit());
    change(repo);
    await read(commit());
    expect(subject.placeOf(held)).toBeNull();
  });

  it("is none while another work item of the repository holds the branch's name, and while the work item has another branch than the one read (R6)", async () => {
    const { commit, item, held, all, subject, read, place } = onBranch();
    await read(commit());
    all.push({ ...held, item: { ...held.item, id: 2 } });
    expect(subject.placeOf(held)).toBeNull();
    all.pop();
    expect(subject.placeOf(held)).toEqual(place);
    item.branch = "owlery/renamed";
    expect(subject.placeOf(held)).toBeNull();
  });

  it("is not used while a worktree stands at the path again, whose own directory is", async () => {
    const { repo, commit, item, held, subject, read } = onBranch();
    await read(commit());
    git(repo, "switch", "--quiet", "main");
    git(repo, "worktree", "add", "--quiet", item.worktree, BRANCH);
    git(item.worktree, "mv", PATH, "agentory/threads/9-moved");
    expect(subject.placeOf(held)).toEqual({ folder: item.worktree, directory: join(item.worktree, "agentory/threads/9-moved") });
  });
});
