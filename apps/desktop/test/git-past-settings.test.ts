// layer: process
// What the daemon reads of a repository under the settings a person's git may
// hold (`src/daemon/git-past-settings.ts`, #583): the options each command of
// git is told, and what the daemon's readers of a log, a commit, a diff and a
// status give over one history of signed commits, read with no such setting
// and again with every one of them. Each setting is shown to change what git
// itself prints of that history, so a reading that stays is one the rule
// keeps. The settings stand in the repository's own config, and never in the
// person's. That git's settings on submodules hide no pointer is
// `submodule-pointers.test.ts`'s, and what a moved file owes is
// `pr-check-moved-files.test.ts`'s. No case starts an agent.
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { renameBranch } from "../src/daemon/branch-rename";
import { roundStage } from "../src/daemon/build-stages";
import { ROUTING_TRAILER } from "../src/daemon/chain/record-names";
import { standingOf } from "../src/daemon/chain/standing";
import { branchChanges, branchCommits, buildCommits, readBranches } from "../src/daemon/branch-since-base";
import {
  carriesTrailer,
  changedOutside,
  commitsOutside,
  diffBetween,
  fileAt,
  fileReadAt,
  lineCommits,
  lineCommitsOutside,
  lineSubjects,
  newestCommitOf,
  pathsBetween,
  pathsDroppedSince,
  pathsOfCommit,
  pathsOfCommits,
  pathsSinceCleared,
  pathsSinceFork,
  sentPaths,
  takenWork,
  trailerValues,
  uncommittedPaths,
} from "../src/daemon/commit-reads";
import { sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import { readFolder } from "../src/daemon/file-reads";
import { pastSettings } from "../src/daemon/git-past-settings";
import { pullRequestTitle } from "../src/daemon/github";
import { mergeDrops } from "../src/daemon/merge-drops";
import { mergeResolution, resolutionDiff } from "../src/daemon/merge-resolution";
import { mergeSides } from "../src/daemon/merge-sides";
import { composeNote } from "../src/daemon/release-note";
import { releaseGit } from "../src/daemon/release-close-github";
import { readJudgmentTip } from "../src/daemon/release-settle-judgment-git";
import { branchBecame, holds, namesBefore, pushedWhile } from "../src/daemon/renamed-branch";
import { UNSIGNED_DECIDED, unsignedDecision } from "../src/daemon/role-signing";
import { brought, mergesAfter, roundChanges } from "../src/daemon/round-commits";
import { readSettle } from "../src/daemon/settle";
import { smallChangeAt } from "../src/daemon/small-change";
import { readLoss } from "../src/daemon/worktree-loss";
import { fetchBase } from "../src/daemon/worktree-bases";
import { MARKER } from "../src/shared/protocol-repository";
import type { Cleanups } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { commitsUnsigned, inheritsNoSigning, signs } from "./signed-repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

inheritsNoSigning();

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item of the branch, by its directory, and the directory of a release before it. */
const OWN = "2-item";
const DIRECTORY = `agentory/threads/${OWN}`;
const OLD = "agentory/threads/1-old";
/** The directory `main` moved a record into. */
const CARRIED = "agentory/threads/0-carried";
/** Where the branch moves a source file to. */
const MOVED = `${DIRECTORY}/moved.ts`;

/** `count` lines, each with its number and `word`, those of `changed` with `new` in its place. */
const lines = (count: number, word: string, changed: readonly number[] = []): string => Array.from({ length: count }, (_, at) => `${String(at + 1)} ${changed.includes(at + 1) ? "new" : word}\n`).join("");

/** Writes a file of the repository, with its folders. */
function write(repo: string, path: string, text: string): void {
  mkdirSync(join(repo, path, ".."), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/** Commits everything in the repository, signed, with the paragraphs given, and gives the commit. */
function commits(repo: string, ...paragraphs: string[]): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", ...paragraphs.flatMap((text) => ["-m", text]));
  return git(repo, "rev-parse", "HEAD").trim();
}

/**
 * A repository whose commits an SSH key of its own signs. Its first commit,
 * the squash of #7, holds a record, a fragment and the source. The branch
 * `work`, checked out, changes a file in two places and copies what it held,
 * changes a file with a text conversion, takes a commit of another work
 * item, moves a source file into its own directory, and merges `main` with a
 * commit that moves another file and changes the copy itself; the last commit
 * of it is not signed. `main` gains the squash of #9, which moves a record of
 * the first commit to where records stand. The tag `noted`, which is no
 * release's, stands on the first commit, and `origin/main` names a remote
 * that is not there.
 */
const signed = world(() => {
  const { base, repo } = temporaryRepository();
  signs(repo);
  writeFileSync(join(base, "allowed"), `test@owlery.invalid ${readFileSync(join(base, "sign.pub"), "utf8")}`);
  git(repo, "config", "gpg.ssh.allowedSignersFile", join(base, "allowed"));
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, `${OLD}/routing.md`, "# Routing: 1-old\n");
  write(repo, "records/routing.md", "# Routing: 0-carried\n\nA record that stood elsewhere before.\n");
  write(repo, `${OLD}/changelog.md`, "# Changelog: 날짜를 보인다\n\nThe dates show.\n");
  write(repo, ".gitattributes", "*.words diff=words\n");
  write(repo, "notes.words", "first\nsecond\n");
  write(repo, "src/a.txt", lines(40, "old"));
  write(repo, "src/moved.ts", lines(12, "moved"));
  write(repo, "src/kept.ts", lines(12, "kept"));
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--amend", "-m", "feat: 날짜를 보인다 (#7)");
  const root = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "tag", "-a", "-m", "noted", "noted");

  git(repo, "checkout", "--quiet", "-b", "work");
  write(repo, "src/a.txt", lines(40, "old", [3, 13]));
  write(repo, "src/copied.txt", lines(40, "old"));
  write(repo, "notes.words", "first\nthird\n");
  write(repo, `${DIRECTORY}/routing.md`, `# Routing: ${OWN}\n`);
  const first = commits(repo, "feat: 시간대를 읽는다", `${ROUTING_TRAILER}: ${OWN}`);
  write(repo, "docs/other.txt", "other\n");
  const taken = commits(repo, "feat: another's work", `${ROUTING_TRAILER}: 3-other`);
  write(repo, MOVED, readFileSync(join(repo, "src/moved.ts"), "utf8"));
  git(repo, "rm", "--quiet", "src/moved.ts");
  const moves = commits(repo, "refactor: 파일을 옮긴다", `${ROUTING_TRAILER}: ${OWN}`);

  git(repo, "checkout", "--quiet", "main");
  write(repo, "README.md", "a repository that moved on\n");
  mkdirSync(join(repo, CARRIED));
  git(repo, "mv", "records/routing.md", `${CARRIED}/routing.md`);
  const gained = commits(repo, "docs: 기준이 움직인다 (#9)");
  git(repo, "update-ref", "refs/remotes/origin/main", gained);
  git(repo, "remote", "add", "origin", join(base, "gone"));

  git(repo, "checkout", "--quiet", "work");
  git(repo, "merge", "--quiet", "--no-ff", "--no-commit", "main");
  mkdirSync(join(repo, "lib"));
  git(repo, "mv", "src/kept.ts", "lib/kept.ts");
  write(repo, "src/copied.txt", lines(40, "old", [20]));
  const merge = commits(repo, "chore: merge main, and move a file");
  commitsUnsigned(repo);
  const head = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "branch", "earlier", head);
  git(repo, "branch", "-m", "earlier", "later");
  return { base, repo, root, first, taken, moves, gained, merge, head };
});
type Signed = Awaited<ReturnType<typeof signed.copy>>;

/** Leaves in the worktree a file moved and staged, and one a person changed and did not stage. */
function leavesWork({ repo }: Signed): void {
  git(repo, "mv", "docs/other.txt", "docs/renamed.txt");
  write(repo, "src/a.txt", lines(40, "old", [3, 13, 30]));
}

/** Renames a branch made for it while git's lock on the repository's `config` is held, so git moves the branch and fails after, and the daemon reads in the branch's log whether it moved. It gives what the daemon says of it, and leaves neither branch. The new name is outside ASCII, so git's log of the rename prints otherwise in another encoding. */
async function renamesHalf(repo: string, at: string): Promise<string | null> {
  const lock = join(repo, ".git", "config.lock");
  git(repo, "branch", "spare", at);
  writeFileSync(lock, "");
  try {
    return await renameBranch(repo, "spare", "옮긴-가지");
  } finally {
    rmSync(lock);
    git(repo, "branch", "-D", "--quiet", "옮긴-가지");
  }
}

/** Has the log of a remote's branch tell of a push of `at`, as git logs one, and gives the commit the daemon reads there. It leaves no such branch. The branch's name is outside ASCII, so git's log of it prints otherwise in another encoding. */
async function readsPush(repo: string, at: string): Promise<string | null> {
  const ref = "refs/remotes/origin/보낸-가지";
  git(repo, "update-ref", "--create-reflog", "-m", "update by push", ref, at);
  try {
    return await pushedWhile(repo, ref, { name: "보낸-가지", from: 0, until: Infinity });
  } finally {
    git(repo, "update-ref", "-d", ref);
  }
}

/** The daemon's readers of the repository, each by its name with what it is asked. */
const readings = (w: Signed): Record<string, () => unknown> => {
  const { repo, root, first, moves, gained, merge, head } = w;
  const place = { worktree: repo, branch: "work", baseCommit: root, baseBranch: "main" };
  const outside = (path: string): boolean => path.startsWith(`${DIRECTORY}/`);
  return {
    newestCommitOf: () => newestCommitOf(repo, "src/a.txt"),
    pathsOfCommit: () => pathsOfCommit(repo, moves),
    pathsOfCommits: () => pathsOfCommits(repo, root, head, gained),
    sentPaths: () => sentPaths(repo, root, head),
    trailerValues: () => trailerValues(repo, [root], head, [ROUTING_TRAILER]),
    carriesTrailer: () => carriesTrailer(repo, first, [ROUTING_TRAILER]),
    takenWork: () => takenWork(repo, [root], head, OWN, [ROUTING_TRAILER]),
    lineCommits: () => lineCommits(repo, root, head),
    lineSubjects: () => lineSubjects(repo, root, head),
    lineCommitsOutside: () => lineCommitsOutside(repo, root, head, outside),
    commitsOutside: () => commitsOutside(repo, root, head, gained, DIRECTORY, { keys: [ROUTING_TRAILER], value: OWN }),
    pathsBetween: () => pathsBetween(repo, root, head),
    pathsSinceFork: () => pathsSinceFork(repo, root, head),
    pathsSinceCleared: () => pathsSinceCleared(repo, first, head, "main", DIRECTORY, root),
    pathsDroppedSince: () => pathsDroppedSince(repo, first, head, "main", DIRECTORY),
    diffBetween: () => diffBetween(repo, root, head, true),
    changedOutside: () => changedOutside(repo, root, head, DIRECTORY),
    fileAt: () => fileAt(repo, head, "notes.words"),
    fileReadAt: () => fileReadAt(repo, head, "notes.words"),
    uncommittedPaths: () => uncommittedPaths(repo),
    branchCommits: () => branchCommits(repo, root, head),
    branchChanges: () => branchChanges(repo, root, head),
    buildCommits: async () => {
      const [read] = await readBranches(repo, [{ branch: "work", baseCommit: root, baseBranch: "main" }]);
      return [read, await buildCommits(repo, root, head, read!, DIRECTORY)];
    },
    mergesAfter: () => mergesAfter(repo, root, head, gained),
    brought: () => brought(repo, root, head, gained),
    roundChanges: async () => roundChanges(repo, root, head, gained, await mergesAfter(repo, root, head, gained)),
    mergeResolution: () => mergeResolution(repo, merge),
    resolutionDiff: () => resolutionDiff(repo, merge),
    mergeDrops: () => mergeDrops(repo, merge),
    mergeSides: () => mergeSides(repo, first, gained, ["README.md"], "agentory/threads"),
    unsignedDecision: () => unsignedDecision(repo, merge, null, "crafter"),
    signedDecision: () => unsignedDecision(repo, root, null, "crafter", merge),
    holds: () => Promise.all([holds(repo, "work", first), holds(repo, "main", first)]),
    branchBecame: () => branchBecame({ repo, worktree: repo, branch: "earlier", createdAt: 0, read: { commit: head, at: 0 } }),
    namesBefore: async () => [...(await namesBefore(repo, [{ branch: "later", createdAt: 0 }]))],
    fetchBase: async () => {
      const { commit, fetch, since } = await fetchBase(repo, "origin/main");
      return { commit, fetch, since };
    },
    readLoss: () => readLoss(repo, "work", repo),
    pullRequestTitle: () => pullRequestTitle(repo, "", root, head),
    readSettle: () => readSettle(repo),
    readJudgmentTip: () => readJudgmentTip(repo, head, "release/next"),
    composeNote: () => composeNote(releaseGit(repo, { cwd: repo, env: process.env, limitMs: 30_000 } as unknown as Parameters<typeof releaseGit>[1]), "noted"),
    smallChangeAt: () => smallChangeAt(repo, head, "agentory/config.json", DIRECTORY, root, gained),
    branchFiles: () => sourceFiles(place, { kind: "branch" }),
    stagedFiles: () => sourceFiles(place, { kind: "staged" }),
    unstagedFiles: () => sourceFiles(place, { kind: "unstaged" }),
    commitFiles: () => sourceFiles(place, { kind: "commit", commit: root }),
    sourceFile: () => sourceFile(place, { kind: "branch" }, "src/a.txt"),
    convertedFile: () => sourceFile(place, { kind: "branch" }, "notes.words"),
    readFolder: () => readFolder(place, "docs"),
    // The prompt of round 1 quotes the message of a merge that dropped lines or whose resolution changed a path.
    roundStage: async () => roundStage({ worktree: repo, branch: "work", directory: join(repo, DIRECTORY) }, await standingOf(repo, join(repo, DIRECTORY), head, "main", "head"), { is: "round", round: 1, target: head, from: null }, { named: "main", commit: null, reads: "main", branch: "main" }),
    renameBranch: () => renamesHalf(repo, head),
    pushedWhile: () => readsPush(repo, head),
  };
};

/** What each reader gives now, by its name, one after another. */
async function read(w: Signed): Promise<Record<string, unknown>> {
  const given: Record<string, unknown> = {};
  for (const [name, reads] of Object.entries(readings(w))) given[name] = await reads();
  return given;
}

/** A setting, its value, and the git of `folder` below the repository, its top where none is given, that prints something else under it. */
type Setting = { name: string; value: string; asks: string[]; folder?: string };

/**
 * The settings the rule stands against, in two groups that each stand
 * together, since a few of the second take the place of one of the first.
 * Each is set after those before it in its group, and `diff.external`, under
 * which git prints a program's words alone, is the last of its group.
 * `program` prints one line of its own, and `order` is a file of patterns.
 */
function settings({ root, head, moves }: Signed, program: string, order: string): Setting[][] {
  const names = `--format=%(trailers:key=${ROUTING_TRAILER},valueonly)`;
  return [
    [
      { name: "log.showSignature", value: "true", asks: ["log", "-1", "--format=%H", root] },
      { name: "log.follow", value: "true", asks: ["log", "--format=%H", head, "--", MOVED] },
      { name: "log.showRoot", value: "false", asks: ["log", "--format=", "--name-only", root] },
      { name: "i18n.logOutputEncoding", value: "EUC-KR", asks: ["log", "-1", "--format=%s", root] },
      { name: "trailer.separators", value: "=", asks: ["log", names, moves] },
      { name: "color.ui", value: "always", asks: ["diff", root, head] },
      { name: "diff.words.textconv", value: program, asks: ["diff", root, head, "--", "notes.words"] },
      { name: "diff.noprefix", value: "true", asks: ["diff", root, head] },
      { name: "diff.context", value: "1", asks: ["diff", root, head] },
      { name: "diff.interHunkContext", value: "9", asks: ["diff", root, head] },
      { name: "diff.orderFile", value: order, asks: ["diff", "--name-only", root, head] },
      { name: "status.renames", value: "false", asks: ["status", "--porcelain"] },
      { name: "diff.renames", value: "false", asks: ["diff", root, head] },
      { name: "diff.relative", value: "true", asks: ["diff", "--name-only", root, head], folder: "src" },
      { name: "diff.external", value: program, asks: ["diff", root, head] },
    ],
    [
      { name: "i18n.commitEncoding", value: "EUC-KR", asks: ["log", "-1", "--format=%s", root] },
      { name: "diff.mnemonicPrefix", value: "true", asks: ["diff"] },
      { name: "diff.renames", value: "copies", asks: ["diff", root, head] },
    ],
  ];
}

describe("what git is told", () => {
  const PATCH = ["--no-color", "--no-ext-diff", "--no-textconv", "-O/dev/null", "--src-prefix=a/", "--dst-prefix=b/", "--inter-hunk-context=0", "--no-relative"];
  const LOG = ["--no-show-signature", "--encoding=UTF-8", "--root", "--no-follow", ...PATCH];

  it("stands directly after the command's name, by the command: a log and a show, a diff, a list of paths with no renames and a text with them, a status, a rev-list and a blame", () => {
    for (const [asked, told] of [
      [["log", "--format=%H", "a..b", "--"], ["log", ...LOG, "--find-renames", "--format=%H", "a..b", "--"]],
      [["show", "HEAD:a.txt"], ["show", ...LOG, "--find-renames", "HEAD:a.txt"]],
      [["log", "--name-only", "a"], ["log", ...LOG, "--no-renames", "--name-only", "a"]],
      [["diff", "-U3", "a", "b"], ["diff", ...PATCH, "--find-renames", "-U3", "a", "b"]],
      ...["--name-only", "--name-status", "--numstat", "--raw"].map((list) => [["diff", list, "a"], ["diff", ...PATCH, "--no-renames", list, "a"]]),
      [["--no-optional-locks", "-c", "a.b=c", "status", "-z"], ["--no-optional-locks", "-c", "a.b=c", "status", "--no-renames", "-z"]],
      [["rev-list", "--count", "a"], ["rev-list", "--encoding=UTF-8", "--count", "a"]],
      [["blame", "a.txt"], ["blame", "--encoding=UTF-8", "--no-textconv", "a.txt"]],
    ] as [string[], string[]][]) expect(pastSettings(asked), asked.join(" ")).toEqual(told);
  });

  it("is nothing for another command, and none reads a path after `--` as an option", () => {
    for (const asked of [["diff-tree", "-r", "a"], ["ls-files", "-z"], ["commit", "-m", "log"], ["-C", "log", "merge-base", "a", "b"], []]) expect(pastSettings(asked)).toEqual(asked);
    expect(pastSettings(["diff", "a", "--", "--name-only"])).toEqual(["diff", ...PATCH, "--find-renames", "a", "--", "--name-only"]);
  });

  it("holds the colon as what parts a trailer's key from its value, before the name of a log that prints trailers", () => {
    const format = "--format=%(trailers:key=A,valueonly)";
    expect(pastSettings(["-c", "a.b=c", "log", format])).toEqual(["-c", "a.b=c", "-c", "trailer.separators=:", "log", ...LOG, "--find-renames", format]);
  });
});

describe("a reading of a repository", () => {
  it("is the same under each setting of the person's git that changes what git prints: every reader of a log or a show, and readers of a diff and of a status, over commits an SSH key signed (A1 to A7)", async () => {
    const w = await signed.copy(cleanups);
    leavesWork(w);
    const program = standIn(join(w.base, "shows"), "echo 'the words of a program'");
    const order = join(w.base, "order");
    writeFileSync(order, "src/*\nnotes.words\n");
    const before = await read(w);

    // A2, A3, A4, A6 and A7, written out: the readings are right, and not only alike.
    const own = (given: unknown): Record<string, unknown> => given as Record<string, unknown>;
    expect(before.takenWork).toEqual({ at: w.taken, commit: w.taken, workItem: "3-other" });
    expect(before.pullRequestTitle).toBe("feat: 시간대를 읽는다");
    expect(own(before.readSettle).release).toMatchObject([{ id: "0-carried", pullRequest: 9 }, { id: "1-old", pullRequest: 7 }, { id: OWN, pullRequest: null }]);
    expect(own(before.composeNote).note).toBe("#7\n## 날짜를 보인다\n\nThe dates show.");
    expect((before.lineSubjects as { subject: string }[]).map(({ subject }) => subject)).toEqual(["chore: the person's own", "chore: merge main, and move a file", "refactor: 파일을 옮긴다", "feat: another's work", "feat: 시간대를 읽는다"]);
    expect(before.trailerValues).toEqual([OWN, "3-other"]);
    expect(before.commitsOutside).toEqual([w.first, w.moves]);
    expect([before.signedDecision, own(before.unsignedDecision).decided]).toEqual([null, UNSIGNED_DECIDED]);
    expect(own(before.fetchBase)).toMatchObject({ commit: w.gained, fetch: "kept", since: expect.any(Number) });
    // The prompt quotes the merge's message from its first line, and the rename is told from the line git logged of it, which holds the new name.
    expect((before.roundStage as { shown: string }).shown).toMatch(/^[>\s`-]*chore: merge main, and move a file$/mu);
    expect(before.renameBranch).toContain("The branch is now 옮긴-가지, but git did not say that it moved the branch's settings");
    expect(before.pushedWhile).toBe(w.head);
    // A5: a list holds both paths of a moved file, and the text of a round or an inspection shows one move.
    const round = before.roundChanges as { paths: string[]; text: string };
    expect(round.paths).toEqual(expect.arrayContaining(["src/moved.ts", MOVED, "src/kept.ts", "lib/kept.ts"]));
    const fork = before.diffBetween as { paths: string[]; text: string };
    expect(fork.paths).toEqual(expect.arrayContaining(["src/moved.ts", MOVED, "src/kept.ts", "lib/kept.ts"]));
    const outside = before.changedOutside as { paths: { path: string }[] };
    expect(outside.paths.map(({ path }) => path)).toEqual(expect.arrayContaining(["src/moved.ts", "src/kept.ts", "lib/kept.ts"]));
    for (const { text } of [round, fork]) for (const [from, to] of [["src/moved.ts", MOVED], ["src/kept.ts", "lib/kept.ts"]] as const) expect(text).toContain(`\nrename from ${from}\nrename to ${to}\n`);

    const config = join(w.repo, ".git", "config");
    const without = readFileSync(config, "utf8");
    for (const group of settings(w, program, order)) {
      writeFileSync(config, without);
      for (const { name, value, asks, folder } of group) {
        const prints = (): string => execFileSync("git", asks, { cwd: join(w.repo, folder ?? ""), encoding: "latin1" });
        const printed = prints();
        git(w.repo, "config", name, value);
        // Git alone prints something else under the setting.
        expect(prints() === printed, `${name} changes nothing git prints`).toBe(false);
      }
      expect(await read(w)).toEqual(before);
    }
    // Each reading above runs three times, in one to a few processes of git.
  }, 180_000);

  it("follows a setting that says what git does: a pattern of `core.excludesFile` is ignored in the list of what no commit holds (A9)", async () => {
    const w = await signed.copy(cleanups);
    write(w.repo, "kept.log", "a log\n");
    write(w.repo, "new.txt", "new\n");
    expect(await uncommittedPaths(w.repo)).toEqual(["kept.log", "new.txt"]);
    const excludes = join(w.base, "excludes");
    appendFileSync(excludes, "*.log\n");
    git(w.repo, "config", "core.excludesFile", excludes);
    expect(await uncommittedPaths(w.repo)).toEqual(["new.txt"]);
  });
});
