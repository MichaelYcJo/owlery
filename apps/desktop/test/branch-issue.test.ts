// layer: process
// The issue of a work item whose folder is gone, read from its branch at the
// daemon's start (`src/daemon/branch-issue.ts`, read through
// `src/daemon/start-reads.ts`; #1877, `frame/design.md` I3 and I5): the
// directory that names the branch, each branch that does not say, the branch
// another work item holds, and the one limit the branches and the archived
// work items' stores are read under. Every case reads one repository, and
// starts no daemon. The daemon's own cases of such a work item are
// `daemon-archived-issue.test.ts`'s.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { EarlierStore } from "../src/daemon/archived-record";
import { branchToAsk } from "../src/daemon/branch-issue";
import type { Held } from "../src/daemon/repositories";
import { readAtStart } from "../src/daemon/start-reads";
import { issueNamed, issueText } from "./daemon-archive-cases";
import { heldGit, logged } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";

const BRANCH = "owlery/work";
/** The two files of a directory that names a branch and an issue. */
const directory = (name: string, branch: string, issue: number): Record<string, string> => ({
  [`agentory/threads/${name}/routing.md`]: `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`,
  [`agentory/threads/${name}/issue.md`]: issueText(issue),
});
const [ROUTING, ISSUE] = ["agentory/threads/1-work/routing.md", "agentory/threads/1-work/issue.md"];

let made: ReturnType<typeof temporaryRepository>;
beforeAll(() => {
  made = temporaryRepository();
  branched(BRANCH, { ...directory("1-work", BRANCH, 7), ...directory("2-other", "owlery/other", 8) });
});
afterAll(() => made.remove());

/** Makes a branch that holds the files beside the repository's first commit, and gives its name. */
function branched(name: string, files: Record<string, string>): string {
  git(made.repo, "checkout", "--quiet", "-b", name, "main");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), text);
  }
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "records");
  git(made.repo, "checkout", "--quiet", "main");
  return name;
}

/** The issue each branch of the repository names, as the start reads it. */
const issuesOf = async (...branches: string[]) => (await readAtStart([], branches.map((branch) => ({ repo: made.repo, branch })))).issues;

/** An earlier store of the commit the branch stands at, which keeps no file. */
function store(name: string): EarlierStore {
  const folder = join(made.base, name);
  mkdirSync(folder);
  return { store: folder, manifest: { repo: made.repo, head: { branch: BRANCH, commit: git(made.repo, "rev-parse", BRANCH).trim() }, deleted: [] }, branch: BRANCH };
}

describe("the issue a branch names", () => {
  it("is the one of the one directory whose `routing.md` names the branch, beside another work item's", async () => {
    expect(await issuesOf(BRANCH)).toEqual([issueNamed(7)]);
  });

  it("is none where the branch is gone, though a tag bears its name, where no directory or more than one names it, where its `issue.md` is missing or does not read, and where git cannot read the repository, and each other branch is read all the same (I3)", async () => {
    const said = logged();
    const gone = branched("owlery/gone", directory("1-work", "owlery/gone", 7));
    git(made.repo, "tag", gone, gone);
    git(made.repo, "branch", "-D", gone);
    const unnamed = branched("owlery/unnamed", directory("1-work", BRANCH, 7));
    const two = branched("owlery/two", { ...directory("1-work", "owlery/two", 7), ...directory("2-again", "owlery/two", 7) });
    const missing = branched("owlery/missing", { [ROUTING]: directory("1-work", "owlery/missing", 7)[ROUTING]! });
    const unread = branched("owlery/unread", { ...directory("1-work", "owlery/unread", 7), [ISSUE]: "no record\n" });
    expect(await issuesOf(gone, unnamed, two, missing, unread, BRANCH)).toEqual([null, null, null, null, null, issueNamed(7)]);
    expect((await readAtStart([], [{ repo: join(made.base, "nowhere"), branch: BRANCH }, { repo: made.repo, branch: BRANCH }])).issues).toEqual([null, issueNamed(7)]);
    expect(said).toEqual([]);
  });

  it("is asked of no branch where the daemon keeps none with the work item, and where another work item of the repository holds the name, archived or not, and is asked where one of another repository does (I3)", () => {
    const held = (id: number, branch: string | null, repository = 1, archivedAt: number | null = null) => ({ repository: { id: repository, folder: `/repository-${String(repository)}` }, item: { id, branch, archivedAt } }) as unknown as Held;
    const work = held(1, BRANCH);
    const asked = { repo: "/repository-1", branch: BRANCH };
    expect([[work], [work, held(2, "owlery/other")], [work, held(2, BRANCH, 2)], [work, held(2, BRANCH)], [work, held(2, BRANCH, 1, 5)]].map((all) => branchToAsk(work, all))).toEqual([asked, asked, asked, null, null]);
    expect(branchToAsk(held(1, null), [held(1, null), held(2, null)])).toBeNull();
  });
});

describe("the reads of the daemon's start", () => {
  it("read a store and a branch of one repository side by side, so neither takes the other's time (I5)", async () => {
    const said = logged();
    const base = join(made.base, "met");
    mkdirSync(base);
    // Git answers for the store's commit only once it was asked for the branch's, and for the branch's only once it was asked for the store's.
    const held = heldGit(base, `[ "$3" = ls-tree ] && { case "$6" in refs/heads/*) mine=branch other=store ;; *) mine=store other=branch ;; esac; touch '${base}/'$mine; while [ ! -e '${base}/'$other ] && [ -e "$0" ]; do sleep 0.02; done; false; }`);
    try {
      expect(await readAtStart([store("met-store")], [{ repo: made.repo, branch: BRANCH }])).toEqual({ records: [{ record: "agentory/threads/1-work", issue: issueNamed(7) }], issues: [issueNamed(7)] });
    } finally {
      held.release();
    }
    expect(said).toEqual([]);
  });

  it("end at one limit where git answers for neither the stores nor the branches of a repository, with a line of the log for each kind, while the branch of another repository is read (I5)", async () => {
    const said = logged();
    const other = temporaryRepository();
    git(other.repo, "fetch", "--quiet", made.repo, `${BRANCH}:${BRANCH}`);
    const held = heldGit(other.base, `[ "$2" = '${made.repo}' ]`);
    try {
      const branches = [made.repo, made.repo, other.repo].map((repo) => ({ repo, branch: BRANCH }));
      expect(await readAtStart([store("cut-store")], branches, 2_000)).toEqual({ records: [{ record: null, issue: null }], issues: [null, null, issueNamed(7)] });
      expect(held.waiting()).toBe(true);
    } finally {
      held.release();
      other.remove();
    }
    expect(said).toEqual([
      "the records of 1 archived work items were not read in 2000 ms, so those work items have none until a later start of the daemon reads them",
      "the issues of 2 work items whose folders are gone were not read from their branches in 2000 ms, so those work items name none until a later start of the daemon reads them",
    ]);
    // Nothing of the cut read stays, so a later start reads both.
    rmSync(join(made.base, "cut-store"), { recursive: true });
    expect(await readAtStart([store("cut-store")], [{ repo: made.repo, branch: BRANCH }])).toEqual({ records: [{ record: "agentory/threads/1-work", issue: issueNamed(7) }], issues: [issueNamed(7)] });
  });
});
