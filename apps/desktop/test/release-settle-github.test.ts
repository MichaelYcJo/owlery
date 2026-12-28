// layer: process
// The reach of a release's settle to git and GitHub
// (`src/daemon/release-settle-github.ts`, #239, `frame/design.md` H2, H3, H4,
// A4, A8, A10, A14 and A15, #1107's H2 and A3, and #1633's H4 and A12): the
// settle's commit made from git's objects with an index of its own, on the
// tip or on a settler's judgment's commit, its push as the settle's branch, never by force, a branch of that name taken or left, whether a pull
// request's head is the settle's commit of the tip, and the settle's pull
// request found and opened, against a bare remote, with a stand-in for the person's `gh` of this
// file, and the settle's commit that moves the version files (#1698's
// `frame/design.md` H4, S1 to S4 and S6 to S8). No case reaches GitHub. The names and the words stand in
// `release-settle.test.ts`.
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { GitHubCli } from "../src/daemon/github";
import { type JudgmentShape, findSettlePullRequest, openSettlePullRequest, pushSettle as pushSettleIn, readSettleBranch, readSettleHead, settlePullRequestOf } from "../src/daemon/release-settle-github";
import { SETTLE_SUBJECT, readRemoval } from "../src/daemon/settle-removal";
import type { VersionMove } from "../src/daemon/version-files";
import { versionAt } from "../src/daemon/version-files-git";
import { MARKER } from "../src/shared/protocol-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const T = "agentory/threads";
const BRANCH = "release/v0.8.0";
const F = "```";
/** A record whose one block is an open question, which keeps its directory. */
const OPEN = ["# Decisions and questions", "", `${F}iadd`, "question: 2", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open", F, ""].join("\n");

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/**
 * A repository `project` whose `main` holds a records root and is pushed to a
 * bare remote `origin` beside it, with the branch `release/v0.8.0` pushed one
 * commit later, which adds `1-x`, a work item's directory with no record that
 * the settle removes, `2-x`, one that holds a nested folder and goes too,
 * `4-[x]`, whose name git would read as a pattern of the file `4-x` beside
 * it, which is no directory and stays, and which goes, and `3-y`, one whose
 * record holds an open question and stays. The checkout
 * stands on `main` with a file staged and one not tracked, and the folder
 * `gh` holds a stand-in for the person's `gh` that notes each call and prints
 * what the file `answer` holds, or fails with the words `fail` holds once.
 */
const released = world(() => {
  const { base, repo } = temporaryRepository();
  const remote = join(base, "remote.git");
  git(base, "init", "--quiet", "--bare", remote);
  git(repo, "remote", "add", "origin", remote);
  write(repo, "agentory/README.md", `${MARKER}\n`);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "chore: add the records root");
  git(repo, "push", "--quiet", "origin", "main");
  git(repo, "switch", "--quiet", "-c", BRANCH);
  write(repo, `${T}/1-x/frame/design.md`, "# Design\n");
  write(repo, `${T}/2-x/trail/phases/phase-1.md`, "# Phase 1\n");
  write(repo, `${T}/3-y/decisions.md`, OPEN);
  write(repo, `${T}/4-[x]/frame/design.md`, "# Design\n");
  write(repo, `${T}/4-x`, "a file the settle neither removes nor keeps\n");
  write(repo, "work.txt", "the release's work\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "feat: the release's work");
  git(repo, "push", "--quiet", "origin", BRANCH);
  git(repo, "switch", "--quiet", "main");
  write(repo, "staged.txt", "staged\n");
  git(repo, "add", "staged.txt");
  write(repo, "loose.txt", "not tracked\n");
  const folder = join(base, "gh");
  mkdirSync(folder);
  const gh = standIn(
    join(folder, "gh"),
    [
      `d='${folder}'`,
      'printf \'%s\\n\' "$*" >> "$d/calls"',
      'if [ -e "$d/fail" ]; then cat "$d/fail" >&2; rm -f "$d/fail"; exit 1; fi',
      'cat "$d/answer" 2>/dev/null',
    ].join("\n"),
  );
  return { base, repo, remote, folder, gh };
});

/** A copy of the world, with the person's `gh` and what the case reads of the clone. */
async function settled() {
  const w = await released.copy(cleanups);
  const env = Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
  const cli: GitHubCli = { gh: [w.gh], env, cwd: w.repo, limitMs: 30_000 };
  const read = (name: string): string => (existsSync(join(w.folder, name)) ? readFileSync(join(w.folder, name), "utf8") : "");
  return {
    ...w,
    cli,
    reach: { folder: w.repo, cli },
    tip: git(w.remote, "rev-parse", `refs/heads/${BRANCH}`).trim(),
    answer: (text: string) => writeFileSync(join(w.folder, "answer"), text),
    fail: (words: string) => writeFileSync(join(w.folder, "fail"), `${words}\n`),
    calls: () => read("calls").split("\n").filter((each) => each !== ""),
    /** The clone as the settle may not change it: its head, its branches, its own index's bytes and its status, read with no lock so the read writes no index. */
    clone: () => [git(w.repo, "rev-parse", "HEAD"), git(w.repo, "for-each-ref", "refs/heads"), createHash("sha256").update(readFileSync(join(w.repo, ".git/index"))).digest("hex"), git(w.repo, "--no-optional-locks", "status", "--porcelain=v1", "--untracked-files=all")],
    /** The remote's branch of the name, or the empty text where it holds none. */
    remoteAt: (branch: string): string => git(w.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${branch}`).trim(),
  };
}

const SETTLE = "settle/v0.8.0-tip";

/** The settle pushed where the person's git signs no commit. The cases of one that signs stand in `daemon-release-signature.test.ts`. */
const pushSettle = (reach: Parameters<typeof pushSettleIn>[0], given: Omit<Parameters<typeof pushSettleIn>[1], "signing">) => pushSettleIn(reach, { ...given, signing: (make) => make(null) });
const REMOVES = [`${T}/1-x`, `${T}/2-x`, `${T}/4-[x]`];

describe("the settle's commit and its branch", () => {
  it("pushes a commit whose one parent is the tip and that removes the directories alone, with the settle's subject and trailer, and changes nothing of the clone (H2, H3, A4, A8)", async () => {
    const w = await settled();
    // A branch whose ref ends as the settle's does, which `git ls-remote` lists for the settle's ref, is no branch of the settle's name.
    git(w.repo, "push", "--quiet", "origin", `${w.tip}:refs/heads/old/refs/heads/${SETTLE}`);
    const before = w.clone();
    const end = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: REMOVES });
    expect(end).toEqual({ stands: "pushed", commit: w.remoteAt(SETTLE), judged: null });
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", end.commit).trim()).toBe(`${end.commit} ${w.tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", w.tip, end.commit).trim().split("\n")).toEqual(["D\tagentory/threads/1-x/frame/design.md", "D\tagentory/threads/2-x/trail/phases/phase-1.md", "D\tagentory/threads/4-[x]/frame/design.md"]);
    expect(git(w.remote, "log", "-1", "--format=%s%n%(trailers:key=AICD-Routing,valueonly)", end.commit).trim()).toBe(`${SETTLE_SUBJECT}\nno work item`);
    expect(await readRemoval(w.remote, end.commit, null)).toMatchObject({ removes: [], keeps: [{ directory: `${T}/3-y` }] });
    expect(w.clone()).toEqual(before);
  });

  it("takes a branch of the name whose commit's one parent is the tip and whose tree is the settle's, made at another time or by another daemon, and pushes nothing (A9, A10)", async () => {
    const w = await settled();
    const first = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: REMOVES });
    // Another daemon's commit of the same tree and parent, with words of its own, stands on the branch.
    const theirs = git(w.repo, "commit-tree", `${first.commit}^{tree}`, "-p", w.tip, "-m", "another daemon's settle").trim();
    git(w.repo, "push", "--quiet", "--force", "origin", `${theirs}:refs/heads/${SETTLE}`);
    expect(await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: REMOVES })).toEqual({ stands: "taken", commit: theirs, judged: null });
    expect(w.remoteAt(SETTLE)).toBe(theirs);
  });

  it("pushes nothing over a branch of the name that holds another commit, the tip itself among them, and names it (A10)", async () => {
    const w = await settled();
    // The tip itself, which the settle's commit would move forward from.
    git(w.repo, "push", "--quiet", "origin", `${w.tip}:refs/heads/${SETTLE}`);
    expect(await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: REMOVES })).toEqual({ stands: "other", commit: w.tip, judged: null });
    expect(w.remoteAt(SETTLE)).toBe(w.tip);
    // With no directory to remove the settle's tree is the tip's, and a commit of it is another commit where its parents are not the tip alone; with the directories to remove, a commit of the tip's tree on the tip is another commit too.
    const parent = git(w.repo, "rev-parse", `${w.tip}~1`).trim();
    for (const [name, parents, removes] of [
      ["parent", ["-p", parent], []],
      ["merge", ["-p", w.tip, "-p", parent], []],
      ["tree", ["-p", w.tip], REMOVES],
    ] as const) {
      const commit = git(w.repo, "commit-tree", `${w.tip}^{tree}`, ...parents, "-m", name).trim();
      git(w.repo, "push", "--quiet", "origin", `${commit}:refs/heads/settle/v0.8.0-${name}`);
      expect(await pushSettle(w.reach, { remote: "origin", branch: `settle/v0.8.0-${name}`, tip: w.tip, removes })).toEqual({ stands: "other", commit, judged: null });
      expect(w.remoteAt(`settle/v0.8.0-${name}`)).toBe(commit);
    }
  });

  it("takes the branch another daemon pushed between its read and its push, and throws the push's words where the remote then holds none (A14, A15)", async () => {
    const w = await settled();
    const theirs = git(w.repo, "commit-tree", git(w.repo, "rev-parse", `${w.tip}^{tree}`).trim(), "-p", w.tip, "-m", "another daemon's settle").trim();
    git(w.repo, "push", "--quiet", "origin", `${theirs}:refs/other/settle`);
    // The clone's pre-push hook stands in for the other daemon: it puts its own settle on the remote's branch first, so the push is refused.
    const hook = standIn(join(w.repo, ".git/hooks/pre-push"), `git --git-dir='${w.remote}' update-ref refs/heads/${SETTLE} ${theirs}\n`);
    expect(await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: [] })).toEqual({ stands: "taken", commit: theirs, judged: null });
    writeFileSync(`${hook}.body`, "echo the hook refuses the push >&2\nexit 1\n");
    await expect(pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-next", tip: w.tip, removes: REMOVES })).rejects.toThrow("git push to origin failed: the hook refuses the push");
    expect(w.remoteAt("settle/v0.8.0-next")).toBe("");
  });
});

/** A commit on `parent` that writes each file `files` names with its text, or removes it where the text is null, made in a worktree of the case's own that it removes after. */
function commitOn(w: { base: string; repo: string }, parent: string, files: Record<string, string | null>): string {
  const folder = join(w.base, `on-${parent.slice(0, 7)}`);
  git(w.repo, "worktree", "add", "--quiet", "--detach", folder, parent);
  for (const [path, text] of Object.entries(files)) {
    if (text === null) git(folder, "rm", "--quiet", "-r", "--", `:(literal)${path}`);
    else write(folder, path, text);
  }
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", "a commit on the tip");
  const commit = git(folder, "rev-parse", "HEAD").trim();
  git(w.repo, "worktree", "remove", "--force", folder);
  return commit;
}

describe("a settle's branch that holds a settler's judgment (#1633's H4, A12)", () => {
  /** What the judgment's commit takes in the world: a path under `docs/` and a `gaps.md` at the top of a work item's directory, and the removal of each commit read with no branch of its own. */
  const shape = (w: { repo: string }): JudgmentShape => ({ takes: (paths) => paths.every((path) => path.startsWith("docs/") || /^agentory\/threads\/[^/]+\/gaps\.md$/u.test(path)), changesAt: async (commit) => ({ removes: (await readRemoval(w.repo, commit, null)).removes, moves: [] }) });
  const MEMO = `${T}/3-y/gaps.md`;

  it("pushes the removal's commit on a judgment's commit, or the judgment's commit itself where the removal removes nothing there, and takes either, and the removal's commit on the tip, as a settle of the tip", async () => {
    const w = await settled();
    const judged = commitOn(w, w.tip, { "docs/a.md": "# A\n", [MEMO]: "a memo\n" });
    const at = await readRemoval(w.repo, judged, null);
    const end = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: at.removes, judged, judgment: shape(w) });
    expect(end).toEqual({ stands: "pushed", commit: w.remoteAt(SETTLE), judged });
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", end.commit).trim()).toBe(`${end.commit} ${judged}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", judged, end.commit).trim().split("\n")).toEqual(["D\tagentory/threads/1-x/frame/design.md", "D\tagentory/threads/2-x/trail/phases/phase-1.md", "D\tagentory/threads/4-[x]/frame/design.md"]);
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, shape: shape(w) })).toEqual({ stands: "taken", commit: end.commit, judged });
    expect(await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: at.removes, judged, judgment: shape(w) })).toEqual({ stands: "taken", commit: end.commit, judged });
    // Where the removal removes nothing at the judgment's commit, the branch holds that commit alone.
    expect(await pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-alone", tip: w.tip, removes: [], judged, judgment: shape(w) })).toEqual({ stands: "pushed", commit: judged, judged });
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: "settle/v0.8.0-alone", tip: w.tip, shape: shape(w) })).toEqual({ stands: "taken", commit: judged, judged });
    // The removal's commit on the tip still reads as the settle, and holds no judgment.
    const plain = await pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-plain", tip: w.tip, removes: REMOVES, judgment: shape(w) });
    expect(plain).toEqual({ stands: "pushed", commit: w.remoteAt("settle/v0.8.0-plain"), judged: null });
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: "settle/v0.8.0-plain", tip: w.tip, shape: shape(w) })).toEqual({ stands: "taken", commit: plain.commit, judged: null });
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: "settle/v0.8.0-none", tip: w.tip, shape: shape(w) })).toBeNull();
  });

  it("reads as another commit one on the tip whose diff holds a path the judgment's commit does not take or none, one that removes other directories than the removal at its parent, and one whose parent is no judgment's commit on the tip, a judgment's commit on another's among them", async () => {
    const w = await settled();
    const judged = commitOn(w, w.tip, { [MEMO]: "a memo\n" });
    const parent = git(w.repo, "rev-parse", `${w.tip}~1`).trim();
    const outside = commitOn(w, w.tip, { "docs/a.md": "# A\n", "work.txt": "changed\n" });
    const cases: [string, string][] = [
      ["outside", outside],
      ["empty", git(w.repo, "commit-tree", `${w.tip}^{tree}`, "-p", w.tip, "-m", "no change").trim()],
      ["fewer", commitOn(w, judged, { [`${T}/1-x`]: null })],
      ["more", commitOn(w, judged, { [`${T}/1-x`]: null, [`${T}/2-x`]: null, [`${T}/4-[x]`]: null, [`${T}/3-y`]: null })],
      ["beside", commitOn(w, parent, { "docs/a.md": "# A\n" })],
      ["after", commitOn(w, outside, { [`${T}/1-x`]: null, [`${T}/2-x`]: null, [`${T}/4-[x]`]: null })],
      ["under", commitOn(w, commitOn(w, judged, { "docs/b.md": "# B\n" }), { [`${T}/1-x`]: null, [`${T}/2-x`]: null, [`${T}/4-[x]`]: null })],
    ];
    for (const [name, commit] of cases) {
      git(w.repo, "push", "--quiet", "origin", `${commit}:refs/heads/settle/v0.8.0-${name}`);
      expect(await readSettleBranch(w.reach, { remote: "origin", branch: `settle/v0.8.0-${name}`, tip: w.tip, shape: shape(w) }), name).toEqual({ stands: "other", commit, judged: null });
    }
  });
});

/**
 * A commit on the world's tip that names `app/package.json` and `VERSION`
 * under the key `Version files`, each naming the marker `0.7.1-next`, the
 * second with the mode of a file that runs, made in a worktree of the case's
 * own that it removes after.
 */
function versionTip(w: { base: string; repo: string; tip: string }): string {
  const folder = join(w.base, "versions");
  git(w.repo, "worktree", "add", "--quiet", "--detach", folder, w.tip);
  write(folder, "agentory/config.json", `${JSON.stringify({ "Version files": ["app/package.json", "VERSION"] }, null, 2)}\n`);
  write(folder, "app/package.json", '{\n  "name": "app",\n  "version": "0.7.1-next",\n  "private": true\n}\n');
  write(folder, "VERSION", "0.7.1-next\n");
  chmodSync(join(folder, "VERSION"), 0o755);
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", "chore: name the version files");
  const commit = git(folder, "rev-parse", "HEAD").trim();
  git(w.repo, "worktree", "remove", "--force", folder);
  return commit;
}

/** The moves the version files owe at `commit` against the number `0.8.0` (`version-files-git.ts#versionAt`), which the case asserts are owed. */
async function movesAt(repo: string, commit: string): Promise<readonly VersionMove[]> {
  const owed = await versionAt(repo, commit, "0.8.0");
  if (owed.is !== "moves") throw new Error(`the version files owe ${owed.is} at ${commit}`);
  return owed.moves;
}

describe("the settle's commit that moves the version (#1698's H4)", () => {
  const MOVED = "chore: settle the released work records and move the version to 0.8.0";

  it("pushes a commit on the tip that removes the directories and writes the number into each version file at its mode, with the subject given, or moves alone, and changes nothing of the clone (S1, S2)", async () => {
    const w = await settled();
    const tip = versionTip(w);
    const moves = await movesAt(w.repo, tip);
    const before = w.clone();
    const end = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: REMOVES, moves, subject: MOVED });
    expect(end).toEqual({ stands: "pushed", commit: w.remoteAt(SETTLE), judged: null });
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", end.commit).trim()).toBe(`${end.commit} ${tip}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, end.commit).trim().split("\n")).toEqual(["M\tVERSION", "D\tagentory/threads/1-x/frame/design.md", "D\tagentory/threads/2-x/trail/phases/phase-1.md", "D\tagentory/threads/4-[x]/frame/design.md", "M\tapp/package.json"]);
    expect(git(w.remote, "show", `${end.commit}:app/package.json`)).toBe('{\n  "name": "app",\n  "version": "0.8.0",\n  "private": true\n}\n');
    expect(git(w.remote, "show", `${end.commit}:VERSION`)).toBe("0.8.0\n");
    expect(git(w.remote, "ls-tree", end.commit, "--", "VERSION", "app/package.json").trim().split("\n").map((line) => line.split(" ")[0])).toEqual(["100755", "100644"]);
    expect(git(w.remote, "log", "-1", "--format=%s%n%(trailers:key=AICD-Routing,valueonly)", end.commit).trim()).toBe(`${MOVED}\nno work item`);
    expect(await versionAt(w.remote, end.commit, "0.8.0")).toEqual({ is: "holds" });
    // A move alone stands on the tip and changes the version files alone.
    const alone = await pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-alone", tip, removes: [], moves, subject: "chore: move the version to 0.8.0" });
    expect(git(w.remote, "diff", "--name-status", "--no-renames", tip, alone.commit).trim().split("\n")).toEqual(["M\tVERSION", "M\tapp/package.json"]);
    expect(w.clone()).toEqual(before);
  });

  it("writes the moved text as it is, with the line end the file had, where the clone's git converts line ends, as `core.autocrlf` asks (H2)", async () => {
    const w = await settled();
    const tip = commitOn(w, w.tip, { "agentory/config.json": `${JSON.stringify({ "Version files": ["VERSION"] })}\n`, VERSION: "0.7.1-next\r\n" });
    const moves = await movesAt(w.repo, tip);
    git(w.repo, "config", "core.autocrlf", "true");
    const end = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: [], moves, subject: "chore: move the version to 0.8.0" });
    expect(git(w.remote, "cat-file", "blob", `${end.commit}:VERSION`)).toBe("0.8.0\r\n");
  });

  it("takes a branch of the name that holds the removal and the move, and reads as another commit one that removes and does not move, as an earlier build pushes it (S7, S8)", async () => {
    const w = await settled();
    const tip = versionTip(w);
    const moves = await movesAt(w.repo, tip);
    const pushed = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: REMOVES, moves, subject: MOVED });
    expect(await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: REMOVES, moves, subject: MOVED })).toEqual({ stands: "taken", commit: pushed.commit, judged: null });
    // The removal alone, which a build before #1698 pushes, is no settle of a tip that owes a move, and reads as the settle where the move is not given.
    const earlier = await pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-earlier", tip, removes: REMOVES });
    expect(await pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-earlier", tip, removes: REMOVES, moves })).toEqual({ stands: "other", commit: earlier.commit, judged: null });
    expect(await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: REMOVES })).toEqual({ stands: "other", commit: pushed.commit, judged: null });
  });

  it("reads a head as the settle's commit only where it holds the move the tip owes, and not one that removes alone (S6)", async () => {
    const w = await settled();
    const tip = versionTip(w);
    const moves = await movesAt(w.repo, tip);
    const { commit } = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: REMOVES, moves, subject: MOVED });
    const head = (given: string, owed: readonly VersionMove[] = moves) => readSettleHead(w.reach, { remote: "origin", branch: SETTLE, tip, removes: REMOVES, moves: owed, head: given });
    expect(await head(commit)).toBe(true);
    expect(await head(commit, [])).toBe(false);
    const removal = await pushSettle(w.reach, { remote: "origin", branch: "settle/v0.8.0-removal", tip, removes: REMOVES });
    git(w.remote, "update-ref", `refs/heads/${SETTLE}`, removal.commit);
    expect(await head(removal.commit)).toBe(false);
    expect(await head(removal.commit, [])).toBe(true);
  });

  it("puts the move on a judgment's commit that removes nothing, and reads as another commit a branch on a commit where no settle's tree stands (#1633's H4, S3, S4)", async () => {
    const w = await settled();
    const tip = versionTip(w);
    const moves = await movesAt(w.repo, tip);
    const judged = commitOn(w, tip, { "docs/a.md": "# A\n" });
    const takes = (paths: readonly string[]) => paths.every((path) => path.startsWith("docs/"));
    const shape: JudgmentShape = { takes, changesAt: async (at) => ({ removes: [], moves: await movesAt(w.repo, at) }) };
    const end = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip, removes: [], moves, subject: "chore: move the version to 0.8.0", judged, judgment: shape });
    expect(end).toEqual({ stands: "pushed", commit: w.remoteAt(SETTLE), judged });
    expect(git(w.remote, "rev-list", "--parents", "-n", "1", end.commit).trim()).toBe(`${end.commit} ${judged}`);
    expect(git(w.remote, "diff", "--name-status", "--no-renames", judged, end.commit).trim().split("\n")).toEqual(["M\tVERSION", "M\tapp/package.json"]);
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: SETTLE, tip, shape })).toEqual({ stands: "taken", commit: end.commit, judged });
    // Where the version files refuse at the judgment's commit, no settle's tree stands on it, so the branch reads as another commit.
    const refused: JudgmentShape = { takes, changesAt: (at) => Promise.resolve(at === judged ? null : { removes: [], moves }) };
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: SETTLE, tip, shape: refused })).toEqual({ stands: "other", commit: end.commit, judged: null });
    // Where they refuse at the tip, a commit on the tip that changes nothing is no settle of it, though it holds the tip's tree with nothing removed and nothing moved.
    const empty = git(w.repo, "commit-tree", `${tip}^{tree}`, "-p", tip, "-m", "no change").trim();
    git(w.repo, "push", "--quiet", "origin", `${empty}:refs/heads/settle/v0.8.0-empty`);
    const none: JudgmentShape = { takes, changesAt: () => Promise.resolve(null) };
    expect(await readSettleBranch(w.reach, { remote: "origin", branch: "settle/v0.8.0-empty", tip, shape: none })).toEqual({ stands: "other", commit: empty, judged: null });
  });
});

describe("whether a settle's pull request's head is the settle's commit of the tip", () => {
  it("reads the settle's commit the settle pushed as the settle's, and a commit with one more change on it or beside it, a head the clone does not hold and a head that is no commit's id as not, with no stand-in for git (#1107's H2, A3)", async () => {
    const w = await settled();
    const { commit } = await pushSettle(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes: REMOVES });
    const head = (given: string, removes: readonly string[] = REMOVES) => readSettleHead(w.reach, { remote: "origin", branch: SETTLE, tip: w.tip, removes, head: given });
    expect(await head(commit)).toBe(true);
    // GitHub names a head by its full id, so a shorter name of the same commit is none.
    expect(await head(commit.slice(0, 12))).toBe(false);
    // Another daemon's settle of the tip, made on the remote alone, reads as the settle's once the branch is fetched.
    const theirs = git(w.remote, "commit-tree", `${commit}^{tree}`, "-p", w.tip, "-m", "another daemon's settle").trim();
    git(w.remote, "update-ref", `refs/heads/${SETTLE}`, theirs);
    expect(await head(theirs)).toBe(true);
    // Read against a removal of `1-x` alone, the settle's commit, which removes more, is no settle of the tip.
    expect(await head(commit, [`${T}/1-x`])).toBe(false);
    // A person pushes one more change onto the settle's branch, which brings `1-x` back: GitHub names that commit as the head.
    git(w.repo, "fetch", "--quiet", "origin", SETTLE);
    const more = git(w.repo, "commit-tree", `${w.tip}^{tree}`, "-p", commit, "-m", "one more change").trim();
    git(w.repo, "push", "--quiet", "--force", "origin", `${more}:refs/heads/${SETTLE}`);
    expect(await head(more)).toBe(false);
    // The same change in a commit whose one parent is the tip, with no settle under it.
    const beside = git(w.repo, "commit-tree", `${more}^{tree}`, "-p", w.tip, "-m", "the tip's tree again").trim();
    git(w.repo, "push", "--quiet", "--force", "origin", `${beside}:refs/heads/${SETTLE}`);
    expect(await head(beside)).toBe(false);
    expect(await head("9".repeat(40))).toBe(false);
    expect(await head("--all")).toBe(false);
    await expect(readSettleHead(w.reach, { remote: "origin", branch: "settle/v0.8.0-none", tip: w.tip, removes: REMOVES, head: commit })).rejects.toThrow("git fetch exited with code");
  });
});

describe("the settle's pull request", () => {
  const of = (number: number, state: string, isCrossRepository = false) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state, isCrossRepository });
  const read = (...listed: ReturnType<typeof of>[]) => settlePullRequestOf(JSON.stringify(listed))?.number ?? null;

  it("takes an open one first, the lowest number, then the newest merged, then the newest closed, and none from a fork (H4, A11)", () => {
    expect(settlePullRequestOf(JSON.stringify([of(5, "MERGED"), of(9, "OPEN"), of(8, "OPEN"), of(4, "OPEN", true)]))).toEqual({ number: 8, url: "https://github.com/owner/project/pull/8", state: "open" });
    expect(read(of(5, "MERGED"), of(6, "MERGED"), of(7, "CLOSED"))).toBe(6);
    expect(settlePullRequestOf(JSON.stringify([of(3, "CLOSED"), of(7, "CLOSED"), of(9, "MERGED", true)]))).toEqual({ number: 7, url: "https://github.com/owner/project/pull/7", state: "closed" });
    expect(read(of(4, "OPEN", true))).toBeNull();
    for (const text of ["[{\"number\":1}]", JSON.stringify([of(1, "DRAFT")]), JSON.stringify([of(1, "toString")]), "{}"]) expect(() => settlePullRequestOf(text)).toThrow("gh pr list printed no list of pull requests Owlery reads");
  });

  it("is looked for from the settle's branch into the release's branch, with whether each stands in a fork", async () => {
    const w = await settled();
    w.answer("[]");
    expect(await findSettlePullRequest(w.cli, SETTLE, BRANCH)).toBeNull();
    expect(w.calls()).toEqual([`pr list --head ${SETTLE} --base ${BRANCH} --state all --json number,url,state,isCrossRepository --limit 100`]);
  });

  it("is opened ready into the release's branch, and where gh refuses it, the one another daemon opened is taken, and otherwise the refusal's words are thrown (A4, A15)", async () => {
    const w = await settled();
    const given = { branch: SETTLE, base: BRANCH, title: "chore: settle the records of release 0.8.0", body: "the body\n" };
    w.answer("https://github.com/owner/project/pull/91\n");
    expect(await openSettlePullRequest(w.cli, given)).toEqual({ number: 91, url: "https://github.com/owner/project/pull/91" });
    expect(w.calls()[0]).toMatch(/^pr create --head settle\/v0\.8\.0-tip --title chore: settle the records of release 0\.8\.0 --body-file \S+body\.md --base release\/v0\.8\.0$/u);
    w.answer(JSON.stringify([of(92, "OPEN")]));
    w.fail("a pull request for branch \"settle/v0.8.0-tip\" into branch \"release/v0.8.0\" already exists");
    expect(await openSettlePullRequest(w.cli, given)).toEqual({ number: 92, url: "https://github.com/owner/project/pull/92" });
    // One closed without a merge is none, and a find that fails too leaves the opening's words.
    for (const found of [JSON.stringify([of(93, "CLOSED")]), "not json"]) {
      w.answer(found);
      w.fail("HTTP 422: Validation Failed");
      await expect(openSettlePullRequest(w.cli, given)).rejects.toThrow("gh pr create exited with code 1: HTTP 422: Validation Failed");
    }
  });
});
