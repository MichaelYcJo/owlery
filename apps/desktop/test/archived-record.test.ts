// layer: process
// The records of an archived work item whose store holds no copy of them
// (`src/daemon/archived-record.ts`, `src/daemon/record-at-commit.ts`, read
// through `src/daemon/start-reads.ts`; #1878,
// `frame/design.md` H1, H2, R5 and R6, and #1706, A6 to A8): the copy the read
// makes and what it holds, a store it was made in before, what makes none,
// the kept files before the archived commit, the paths the manifest names as
// deleted, the branch that finds the directory, the directories that name it,
// a repository or a commit that cannot be read, the limit of the read, and
// the places of the reads each repository has. Every case reads one
// repository whose archived commits no branch holds, and starts no daemon.
import { chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { EarlierRecord, EarlierStore } from "../src/daemon/archived-record";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { readAtStart } from "../src/daemon/start-reads";
import { type Manifest, STORE_FILES, STORE_RECORD } from "../src/daemon/worktree-archive";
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
function store(commit: string, kept: Record<string, string> = {}, more: { deleted?: string[]; head?: string | null; branch?: string | null; repo?: string; issue?: Manifest["issue"] } = {}): EarlierStore {
  const folder = join(made.base, `store-${String((stores += 1))}`);
  mkdirSync(join(folder, STORE_FILES), { recursive: true });
  for (const [path, text] of Object.entries(kept)) {
    mkdirSync(dirname(join(folder, STORE_FILES, path)), { recursive: true });
    writeFileSync(join(folder, STORE_FILES, path), text);
  }
  const { deleted = [], branch = BRANCH, head = branch, repo = made.repo, issue } = more;
  return { store: folder, manifest: { repo, head: { branch: head, commit }, deleted, ...(issue === undefined ? {} : { issue }) }, branch };
}

/** What the start's reads give of the stores, with no branch asked beside them. */
const archivedRecords = async (given: readonly EarlierStore[], limitMs?: number): Promise<EarlierRecord[]> => (await readAtStart(given, [], limitMs)).records;

/** The number of each store's issue, or null, once each issue is held to be the whole one its `issue.md` names. */
async function numbers(...given: EarlierStore[]): Promise<(number | null)[]> {
  const issues = (await archivedRecords(given)).map(({ issue }) => issue);
  for (const issue of issues) if (issue !== null) expect(issue).toEqual(issueNamed(issue.number));
  return issues.map((issue) => issue?.number ?? null);
}

/** What the read gives of a store that gives nothing. */
const NONE = { record: null, issue: null };

/** Each path of the store's copy below the work item's directory, with its text or its link's target. */
function copyOf(folder: string, name = "1-work"): Record<string, string> {
  const top = join(folder, STORE_RECORD, "agentory", "threads");
  expect(readdirSync(top)).toEqual([name]);
  return Object.fromEntries(
    readdirSync(join(top, name), { recursive: true, encoding: "utf8" })
      .sort()
      .map((path) => [path, lstatSync(join(top, name, path))] as const)
      .filter(([, stats]) => !stats.isDirectory())
      .map(([path, stats]) => [path, stats.isSymbolicLink() ? `-> ${readlinkSync(join(top, name, path))}` : readFileSync(join(top, name, path), "latin1")]),
  );
}

describe("the copy made in a store that holds none", () => {
  const ROUTING = routing(BRANCH);
  /** The commit whose directory `1-work` holds a file below another folder, bytes that are no text, a file the archive deleted, one changed since, a link, a file past the daemon's bound and a screenshot. */
  const full = (): string =>
    committed(
      {
        ...directory("1-work", BRANCH, 7),
        ...directory("2-other", "owlery/other", 8),
        "agentory/threads/1-work/trail/rounds/round-1.md": "round\n",
        "agentory/threads/1-work/gone.md": "deleted at the archive\n",
        "agentory/threads/1-work/decisions.md": "as committed\n",
        "agentory/threads/1-work/large.log": "x".repeat(REPOSITORY_FILE_BYTES + 1),
        "agentory/threads/1-work/screenshots/view.png": "shot\n",
      },
      () => {
        writeFileSync(join(made.repo, "agentory/threads/1-work/bytes.bin"), Buffer.from([0xff, 0x00, 0xfe]));
        symlinkSync("routing.md", join(made.repo, "agentory/threads/1-work/link.md"));
      },
    );

  it("holds the directory the commit holds with the kept files over it, each byte of it, and without a deleted file, a link of the commit, a file past the daemon's bound and the screenshots, and is read again with the repository gone (H1, R5)", async () => {
    const given = store(full(), { "agentory/threads/1-work/decisions.md": "as the worktree held it\n", "agentory/threads/1-work/new/kept.md": "in no commit\n", "agentory/threads/1-work/screenshots/kept.png": "shot\n" }, { deleted: ["agentory/threads/1-work/gone.md"] });
    symlinkSync("decisions.md", join(given.store, STORE_FILES, "agentory/threads/1-work/kept-link.md"));
    const read = [{ record: "agentory/threads/1-work", issue: issueNamed(7) }];
    expect(await archivedRecords([given])).toEqual(read);
    const copy = { "bytes.bin": "\u00ff\u0000\u00fe", "decisions.md": "as the worktree held it\n", "issue.md": issueText(7), "kept-link.md": "-> decisions.md", "new/kept.md": "in no commit\n", "routing.md": ROUTING, "trail/rounds/round-1.md": "round\n" };
    expect(copyOf(given.store)).toEqual(copy);
    expect(readdirSync(given.store).sort()).toEqual([STORE_FILES, STORE_RECORD]);
    // A later start, once git dropped the commit and the repository's folder went.
    expect(await archivedRecords([{ ...given, manifest: { ...given.manifest, repo: join(made.base, "nowhere") } }])).toEqual(read);
    expect(copyOf(given.store)).toEqual(copy);
  });

  it("holds what the store keeps at a path where the commit holds something else: a link, dangling or not, a file or a folder in place of a file, and a file in place of a link or of a folder (R5)", async () => {
    const mine = "agentory/threads/1-work";
    const commit = committed({ ...directory("1-work", BRANCH, 7), [`${mine}/to-link.md`]: "a file\n", [`${mine}/to-dangling.md`]: "a file\n", [`${mine}/to-folder`]: "a file\n", [`${mine}/to-file/inner.md`]: "in a folder\n" }, () => symlinkSync("routing.md", join(made.repo, mine, "from-link.md")));
    // As the archive writes it: git gives a file a folder took the place of, and a file of a folder a file took the place of, as deleted.
    const given = store(commit, { [`${mine}/to-folder/kept.md`]: "kept\n", [`${mine}/to-file`]: "kept\n", [`${mine}/from-link.md`]: "kept\n" }, { deleted: [`${mine}/to-folder`, `${mine}/to-file/inner.md`] });
    symlinkSync("routing.md", join(given.store, STORE_FILES, mine, "to-link.md"));
    symlinkSync("nowhere.md", join(given.store, STORE_FILES, mine, "to-dangling.md"));
    const said = logged();
    expect(await archivedRecords([given])).toEqual([{ record: mine, issue: issueNamed(7) }]);
    expect(copyOf(given.store)).toEqual({ "from-link.md": "kept\n", "issue.md": issueText(7), "routing.md": ROUTING, "to-dangling.md": "-> nowhere.md", "to-file": "kept\n", "to-folder/kept.md": "kept\n", "to-link.md": "-> routing.md" });
    expect(said).toEqual([]);
  });

  it("is made beside what a start left that ended in the middle of one, and takes nothing from it", async () => {
    const given = store(whole);
    mkdirSync(join(given.store, `${STORE_RECORD}.new`, "agentory/threads/1-work"), { recursive: true });
    writeFileSync(join(given.store, `${STORE_RECORD}.new`, "agentory/threads/1-work/part.md"), "part\n");
    expect(await archivedRecords([given])).toEqual([{ record: "agentory/threads/1-work", issue: issueNamed(7) }]);
    expect([Object.keys(copyOf(given.store)), readdirSync(given.store).sort()]).toEqual([["issue.md", "routing.md"], [STORE_FILES, STORE_RECORD]]);
  });

  it("is not made where git no longer holds the commit or a file of the directory, where no directory or more than one names the branch, and where the directory names another issue than the manifest, one where the manifest says none, or none where the manifest names one (R6)", async () => {
    const said = logged();
    const two = committed({ ...directory("1-work", BRANCH, 7), ...directory("2-again", BRANCH, 7) });
    const silent = committed({ [at("1-work", "routing.md")]: ROUTING });
    const lacking = committed({ ...directory("1-work", BRANCH, 7), "agentory/threads/1-work/decisions.md": "lost to git\n" });
    const object = git(made.repo, "rev-parse", `${lacking}:agentory/threads/1-work/decisions.md`).trim();
    rmSync(join(made.repo, ".git", "objects", object.slice(0, 2), object.slice(2)));
    const none = [store("0".repeat(39) + "1"), store(two), store(whole, {}, { branch: "owlery/none" }), store(whole, {}, { issue: issueNamed(8) }), store(whole, {}, { issue: null }), store(silent, {}, { issue: issueNamed(7) })];
    expect(await archivedRecords(none)).toEqual(none.map(() => NONE));
    expect(said).toEqual([]);
    const short = store(lacking);
    // The issue is read all the same, there and where the store keeps both files that name it.
    const kept = store("0".repeat(39) + "1", directory("1-work", BRANCH, 9));
    expect(await archivedRecords([short, kept])).toEqual([{ record: null, issue: issueNamed(7) }, { record: null, issue: issueNamed(9) }]);
    expect(said).toEqual([expect.stringContaining(`git holds no agentory/threads/1-work/decisions.md of the commit ${lacking}`)]);
    for (const { store: folder } of [...none, short, kept]) expect(readdirSync(folder)).toEqual([STORE_FILES]);
    // The issue the manifest says is the directory's, and so is none where neither gives one.
    const agreed = [store(whole, {}, { issue: issueNamed(7) }), store(silent, {}, { issue: null })];
    expect(await archivedRecords(agreed)).toEqual([{ record: "agentory/threads/1-work", issue: issueNamed(7) }, { record: "agentory/threads/1-work", issue: null }]);
  });

  it("is not made where the store cannot be written, which the log says, and is made by a later read once it can (R6)", async () => {
    const said = logged();
    const given = store(whole);
    chmodSync(given.store, 0o500);
    try {
      expect(await archivedRecords([given])).toEqual([{ record: null, issue: issueNamed(7) }]);
    } finally {
      chmodSync(given.store, 0o700);
    }
    expect([said, existsSync(join(given.store, STORE_RECORD))]).toEqual([[expect.stringMatching(/^the records of the archived work item in .* were not copied there, .*EACCES/u)], false]);
    expect(await archivedRecords([given])).toEqual([{ record: "agentory/threads/1-work", issue: issueNamed(7) }]);
  });
});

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
    expect(await archivedRecords([])).toEqual([]);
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
      const held = heldGit(base, `[ "$1" = ${command} ]`);
      try {
        expect(await archivedRecords(given, 2_000)).toEqual([NONE, NONE]);
        expect(given.map(({ store: folder }) => readdirSync(folder))).toEqual([[STORE_FILES], [STORE_FILES]]);
        expect(held.waiting()).toBe(true);
      } finally {
        held.release();
      }
    }
    expect(said).toEqual(Array.from({ length: 3 }, () => "the records of 2 archived work items were not read in 2000 ms, so those work items have none until a later start of the daemon reads them"));
    expect(await numbers(...given)).toEqual([7, 9]);
  });

  it("is read for each repository beside one whose git does not answer, however many stores that one has, for each of more repositories than are read at once, and for every store of one beside more that hang than are read at once", async () => {
    const said = logged();
    const other = temporaryRepository();
    // The git that reads the first repository says where it was started, which its stand-in left for the folder git works in, and does not answer.
    const held = heldGit(other.base, `case "$(pwd -P)" in '${made.repo}'|*/hanging-*) echo "$OLDPWD" >> '${join(other.base, "started-in")}' ;; *) false ;; esac`);
    try {
      const nowhere = Array.from({ length: 20 }, (_, number) => store(whole, directory("1-work", BRANCH, 20 + number), { repo: join(made.base, `nowhere-${String(number)}`) }));
      const hanging = Array.from({ length: 20 }, () => store(whole));
      const kept = () => store(whole, directory("1-work", BRANCH, 9), { repo: other.repo });
      expect((await archivedRecords([...hanging, kept()], 3_000)).map(({ issue }) => issue?.number ?? null)).toEqual([...hanging.map(() => null), 9]);
      expect((await archivedRecords([...hanging, ...nowhere], 3_000)).map(({ issue }) => issue?.number ?? null)).toEqual([...hanging.map(() => null), ...nowhere.map((_, number) => 20 + number)]);
      const apart = Array.from({ length: 17 }, (_, number) => {
        const repo = join(other.base, `hanging-${String(number)}`);
        mkdirSync(repo);
        return store(whole, {}, { repo });
      });
      expect((await archivedRecords([...apart, kept(), kept(), kept()], 3_000)).map(({ issue }) => issue?.number ?? null)).toEqual([...apart.map(() => null), 9, 9, 9]);
      // The daemon's thread waits while a process enters the folder it is started in, so none is started in the repository's.
      const startedIn = readFileSync(join(other.base, "started-in"), "utf8").trim().split("\n");
      expect(new Set(startedIn)).toEqual(new Set(["/"]));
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
    mkdirSync(hanging);
    const kept = directory("1-work", BRANCH, 9);
    const [first, rest] = [committed({}), committed({ "rest.txt": "rest\n" })];
    // Git answers for the first of the many stores and for the repositories of one store, and says which repository each other read is of and holds it.
    const held = heldGit(base, `case "$(pwd -P) $*" in '${hanging} '*|*'${rest}'*) pwd -P >> '${begun}' ;; *) false ;; esac`);
    const single = Array.from({ length: 4 }, (_, number) => store(first, kept, { repo: join(base, `single-${String(number)}`) }));
    const given = [...Array.from({ length: 20 }, () => store(first, kept, { repo: hanging })), store(first, kept), ...Array.from({ length: 30 }, () => store(rest, kept)), ...single];
    try {
      expect((await archivedRecords(given, 4_000)).map(({ issue }) => issue?.number ?? null)).toEqual([...Array.from({ length: 20 }, () => null), 9, ...Array.from({ length: 30 }, () => null), ...single.map(() => 9)]);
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
    const held = heldGit(base, '[ "$1" = cat-file ] && exit 3');
    try {
      expect(await numbers(store(whole), store(committed({}), directory("1-work", BRANCH, 9)))).toEqual([null, 9]);
    } finally {
      held.release();
    }
    expect(said).toEqual([]);
  });
});
