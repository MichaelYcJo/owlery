// layer: process
// The issue of an archived work item whose store an earlier build wrote
// (`src/daemon/archived-issue.ts`, #1706, `frame/design.md` H2, A6 to A8):
// the kept files before the archived commit, the paths the manifest names as
// deleted, the branch that finds the directory, the directories that name it,
// a repository or a commit that cannot be read, the limit of the read, and
// the places of the reads each repository has. Every case reads one
// repository whose archived commits no branch holds, and starts no daemon.
import { mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type EarlierStore, archivedIssues } from "../src/daemon/archived-issue";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { STORE_FILES } from "../src/daemon/worktree-archive";
import { issueNamed, issueText } from "./daemon-archive-cases";
import { heldGit, logged } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";

const BRANCH = "owlery/work";
/** A `routing.md` that names the branch. */
const routing = (branch: string): string => `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`;
/** A path of a work item's directory, from the worktree's top. */
const at = (directory: string, file: "routing.md" | "issue.md"): string => `agentory/threads/${directory}/${file}`;
/** The two files of a directory that names a branch and an issue. */
const directory = (name: string, branch: string, issue: number): Record<string, string> => ({ [at(name, "routing.md")]: routing(branch), [at(name, "issue.md")]: issueText(issue) });

let made: ReturnType<typeof temporaryRepository>;
let stores = 0;
// The commit whose directory `1-work` names the branch and issue #7, beside another work item's directory.
let whole = "";

beforeAll(() => {
  made = temporaryRepository();
  whole = committed({ ...directory("1-work", BRANCH, 7), ...directory("2-other", "owlery/other", 8) });
});
afterAll(() => made.remove());

/** Commits the files beside the repository's first commit, on no branch, and gives the commit. */
function committed(files: Record<string, string>, more: () => void = () => {}): string {
  git(made.repo, "checkout", "--quiet", "--detach", "main");
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), text);
  }
  more();
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "archived");
  const commit = git(made.repo, "rev-parse", "HEAD").trim();
  git(made.repo, "checkout", "--quiet", "main");
  return commit;
}

/** An earlier store of the commit that keeps the files given, of a work item stored with the branch, on which its worktree stood at the archive, changed as the case says. */
function store(commit: string, kept: Record<string, string> = {}, more: { deleted?: string[]; head?: string | null; branch?: string | null; repo?: string } = {}): EarlierStore {
  const folder = join(made.base, `store-${String((stores += 1))}`);
  mkdirSync(join(folder, STORE_FILES), { recursive: true });
  for (const [path, text] of Object.entries(kept)) {
    mkdirSync(dirname(join(folder, STORE_FILES, path)), { recursive: true });
    writeFileSync(join(folder, STORE_FILES, path), text);
  }
  const { deleted = [], branch = BRANCH, head = branch, repo = made.repo } = more;
  return { store: folder, manifest: { repo, head: { branch: head, commit }, deleted }, branch };
}

/** The number of each store's issue, or null, once each issue is held to be the whole one its `issue.md` names. */
async function numbers(...given: EarlierStore[]): Promise<(number | null)[]> {
  const issues = await archivedIssues(given);
  for (const issue of issues) if (issue !== null) expect(issue).toEqual(issueNamed(issue.number));
  return issues.map((issue) => issue?.number ?? null);
}

describe("the issue of an earlier build's store", () => {
  it("is the one the archived commit names under the work item's stored branch, whatever branch the manifest's head names or whether it names one, and none where the daemon keeps no branch with the work item", async () => {
    // The second's worktree stood at a commit and on no branch, the third's on a branch `git branch -m` had renamed, and the fourth's on another work item's branch.
    expect(await numbers(store(whole), store(whole, {}, { head: null }), store(whole, {}, { head: "owlery/moved" }), store(whole, {}, { head: "owlery/other" }), store(whole, {}, { branch: null, head: BRANCH }))).toEqual([7, 7, 7, 7, null]);
  });

  it("is the one under the branch the manifest's head names where no directory names the stored branch and git says that no branch has that name, as after a rename of the archived work item, and none where that branch stands, as another work item's that the worktree stood on, or where git cannot say", async () => {
    const renamed = { branch: "owlery/renamed", head: BRANCH };
    // The commit of another work item's branch, which a person had checked out in the worktree.
    const other = committed(directory("2-other", "owlery/other", 8));
    const elsewhere = { branch: BRANCH, head: "owlery/other" };
    git(made.repo, "branch", "owlery/other", other);
    expect(await numbers(store(whole, {}, renamed), store(other, {}, elsewhere), store(whole, directory("1-work", BRANCH, 7), { ...renamed, repo: join(made.base, "nowhere") }))).toEqual([7, null, null]);
    git(made.repo, "branch", BRANCH, whole);
    expect(await numbers(store(whole, {}, renamed))).toEqual([null]);
    git(made.repo, "branch", "-D", BRANCH, "owlery/other");
    // Two states the store does not tell apart from the ones above, in which the issue is another work item's: the worktree stood on that one's branch, deleted since, and the archived work item was renamed to the name that one's directory in the commit bears.
    expect(await numbers(store(other, {}, elsewhere), store(whole, {}, { branch: "owlery/other", head: BRANCH }))).toEqual([8, 8]);
  });

  it("takes each file the store keeps before the commit's, and a file the manifest names as deleted as none, unless the store keeps another at its path (A6)", async () => {
    const [ROUTING, ISSUE] = [at("1-work", "routing.md"), at("1-work", "issue.md")];
    const none = committed({});
    expect(
      await numbers(
        store(whole, { [ISSUE]: issueText(9) }),
        store(whole, { [ROUTING]: routing("owlery/renamed") }),
        store(whole, { [ROUTING]: routing("owlery/renamed") }, { branch: "owlery/renamed" }),
        store(none, directory("3-new", BRANCH, 10)),
        store(whole, {}, { deleted: [ISSUE] }),
        store(whole, {}, { deleted: [ROUTING] }),
        store(whole, { [ISSUE]: issueText(9) }, { deleted: [ISSUE] }),
        store(whole, { [ISSUE]: "no record\n" }),
      ),
    ).toEqual([9, null, 7, 10, null, null, 9, null]);
    // A link the store keeps is no file the daemon reads, and the commit's file does not answer for it.
    const linked = store(whole);
    mkdirSync(dirname(join(linked.store, STORE_FILES, ISSUE)), { recursive: true });
    symlinkSync(join(linked.store, "elsewhere"), join(linked.store, STORE_FILES, ISSUE));
    expect(await numbers(linked)).toEqual([null]);
  });

  it("is none where no directory or more than one names the branch, in the commit or beside it in the store, and where the `issue.md` there is missing, does not read, is a link or holds more than the daemon reads of a file (A7)", async () => {
    const [ROUTING, ISSUE] = [at("1-work", "routing.md"), at("1-work", "issue.md")];
    const two = committed({ ...directory("1-work", BRANCH, 7), ...directory("2-again", BRANCH, 7) });
    const missing = committed({ [ROUTING]: routing(BRANCH) });
    const unread = committed({ [ROUTING]: routing(BRANCH), [ISSUE]: "no record\n" });
    const large = committed({ [ROUTING]: routing(BRANCH), [ISSUE]: `${issueText(7)}${"\n".repeat(REPOSITORY_FILE_BYTES)}` });
    // The commit holds a link's target as its text, so a target that reads as a record shows that no link is read.
    const linked = committed({ [ROUTING]: routing(BRANCH) }, () => symlinkSync(issueText(7), join(made.repo, ISSUE)));
    expect(await numbers(store(whole, {}, { branch: "owlery/none" }), store(two), store(whole, directory("2-again", BRANCH, 7)), store(missing), store(unread), store(large), store(linked))).toEqual([null, null, null, null, null, null, null]);
  });

  it("is none where git reads no repository at the folder or no longer holds the commit, unless the store keeps both files, and each other store is read all the same, in its place (A8)", async () => {
    const gone = "0".repeat(39) + "1";
    const nowhere = join(made.base, "nowhere");
    const kept = directory("1-work", BRANCH, 9);
    const others = Array.from({ length: 9 }, (_, number) => store(whole, { [at("1-work", "issue.md")]: issueText(20 + number) }));
    expect(await numbers(store(gone), store(whole, {}, { repo: nowhere }), store(whole, {}, { repo: made.base }), store(gone, kept), store(whole, kept, { repo: nowhere }), ...others)).toEqual([null, null, null, 9, 9, ...others.map((_, number) => 20 + number)]);
    expect(await archivedIssues([])).toEqual([]);
    // Git lacks the text of another work item's routing alone, as a clone that fetched only a part of the files does.
    const partly = committed({ ...directory("1-other", "owlery/lost", 8), ...directory("2-work", BRANCH, 7) });
    const lost = git(made.repo, "rev-parse", `${partly}:${at("1-other", "routing.md")}`).trim();
    rmSync(join(made.repo, ".git", "objects", lost.slice(0, 2), lost.slice(2)));
    expect(await numbers(store(partly), store(partly, {}, { branch: "owlery/lost" }))).toEqual([7, null]);
  });

  it("is none for each store whose read the limit cut, which ends a git that does not answer, at the read of the commit, of its files and at the question whether a branch stands, and the log says how many", async () => {
    const said = logged();
    const renamed = { branch: "owlery/renamed", head: BRANCH };
    const given = [store(whole, {}, renamed), store(whole, directory("1-work", BRANCH, 9), renamed)];
    for (const command of ["ls-tree", "cat-file", "show-ref"]) {
      const base = join(made.base, `held-${command}`);
      mkdirSync(base);
      // Git does not answer until the release, which the case makes only once the read ended.
      const held = heldGit(base, `[ "$3" = ${command} ]`);
      try {
        expect(await archivedIssues(given, 2_000)).toEqual([null, null]);
        expect(held.waiting()).toBe(true);
      } finally {
        held.release();
      }
    }
    expect(said).toEqual(Array.from({ length: 3 }, () => "the issues of 2 archived work items were not read in 2000 ms, so those work items name none until a later start of the daemon reads them"));
    expect(await numbers(...given)).toEqual([7, 9]);
  });

  it("is read for each repository beside one whose git does not answer, however many stores that one has, for each of more repositories than are read at once, and for every store of one beside more that hang than are read at once", async () => {
    const said = logged();
    const other = temporaryRepository();
    // The git that reads the first repository says where it was started, and does not answer.
    const held = heldGit(other.base, `case "$2" in '${made.repo}'|*/hanging-*) pwd -P >> '${join(other.base, "started-in")}' ;; *) false ;; esac`);
    try {
      const nowhere = Array.from({ length: 20 }, (_, number) => store(whole, directory("1-work", BRANCH, 20 + number), { repo: join(made.base, `nowhere-${String(number)}`) }));
      const hanging = Array.from({ length: 20 }, () => store(whole));
      const kept = store(whole, directory("1-work", BRANCH, 9), { repo: other.repo });
      expect((await archivedIssues([...hanging, kept], 3_000)).map((issue) => issue?.number ?? null)).toEqual([...hanging.map(() => null), 9]);
      expect((await archivedIssues([...hanging, ...nowhere], 3_000)).map((issue) => issue?.number ?? null)).toEqual([...hanging.map(() => null), ...nowhere.map((_, number) => 20 + number)]);
      const apart = Array.from({ length: 17 }, (_, number) => store(whole, {}, { repo: join(other.base, `hanging-${String(number)}`) }));
      expect((await archivedIssues([...apart, kept, kept, kept], 3_000)).map((issue) => issue?.number ?? null)).toEqual([...apart.map(() => null), 9, 9, 9]);
      // The daemon's thread waits while a process enters the folder it is started in, so none is started in the repository's.
      const startedIn = readFileSync(join(other.base, "started-in"), "utf8").trim().split("\n");
      expect(new Set(startedIn)).toEqual(new Set([realpathSync(process.cwd())]));
      // The first read had two repositories, whose shares are eight each, and the others more than are read at once, whose shares are one each.
      expect(startedIn.length).toBeLessThanOrEqual(8 + 1 + apart.length);
    } finally {
      held.release();
      other.remove();
    }
    expect(said.length).toBe(3);
  });

  it("is read for the many stores of one repository in the places the others leave free, once it answered, while one that answered nothing keeps its share alone", async () => {
    logged();
    const base = join(made.base, "places");
    mkdirSync(base);
    const [hanging, begun] = [join(base, "hanging"), join(base, "begun")];
    const kept = directory("1-work", BRANCH, 9);
    const [first, rest] = [committed({}), committed({ "rest.txt": "rest\n" })];
    // Git answers for the first of the many stores and for the repositories of one store, and says which repository each other read is of and holds it.
    const held = heldGit(base, `case "$*" in *' ${hanging} '*|*'${rest}'*) echo "$2" >> '${begun}' ;; *) false ;; esac`);
    const single = Array.from({ length: 4 }, (_, number) => store(first, kept, { repo: join(base, `single-${String(number)}`) }));
    const given = [...Array.from({ length: 20 }, () => store(first, kept, { repo: hanging })), store(first, kept), ...Array.from({ length: 30 }, () => store(rest, kept)), ...single];
    try {
      expect((await archivedIssues(given, 4_000)).map((issue) => issue?.number ?? null)).toEqual([...Array.from({ length: 20 }, () => null), 9, ...Array.from({ length: 30 }, () => null), ...single.map(() => 9)]);
    } finally {
      held.release();
    }
    const reads = readFileSync(begun, "utf8").trim().split("\n");
    // Six repositories share the sixteen places, two each.
    expect([reads.filter((repo) => repo === hanging).length, reads.filter((repo) => repo === made.repo).length]).toEqual([2, 14]);
  });

  it("is none for a store whose files git fails to give, which the log does not count as cut, and each other store is read", async () => {
    const said = logged();
    const base = join(made.base, "failing");
    mkdirSync(base);
    const held = heldGit(base, '[ "$3" = cat-file ] && exit 3');
    try {
      expect(await numbers(store(whole), store(committed({}), directory("1-work", BRANCH, 9)))).toEqual([null, 9]);
    } finally {
      held.release();
    }
    expect(said).toEqual([]);
  });
});
