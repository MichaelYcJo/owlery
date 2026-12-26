// layer: process
// The reads of a commit of a release's branch that the settle's judgment
// needs (`src/daemon/release-settle-judgment-git.ts`, #1633's
// `frame/design.md` *Scope* item 3, H2 and A16), from git's objects alone: the
// release's directories in the order their work merged, whether each holds a
// design, how each memo reads, and the policy root. Each case reads a copy of
// one temporary repository, never Owlery's own. What the judgment decides
// from them stands in `release-settle-judgment.test.ts`.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { POLICY_DEFAULT, policyRootOf, readJudgmentTip } from "../src/daemon/release-settle-judgment-git";
import { MARKER } from "../src/shared/protocol-repository";
import { git, temporaryRepository } from "./repositories";
import { METHODS, commitFiles, secondRelease } from "./shipped-release";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const T = "agentory/threads";
const BRANCH = "release/next";
const F = "```";

/** The `routing.md` of a work item on a branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");
const OLD = ["# Closing memo: x", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| The run | the orchestrator |", ""].join("\n");
const NONE = ["# Closing memo: x", "", `${F}aicd`, "unverified: none", "grounds: Every run was taken.", F, ""].join("\n");
const OPEN = ["# Closing memo: x", "", `${F}aicd`, "unverified: 1", "item: The run.", "answerer: the orchestrator", "state: open", F, ""].join("\n");

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return git(repo, "rev-parse", "HEAD").trim();
}

/**
 * A repository whose first commit holds no records root, and whose tag
 * `v0.14.0` holds a records root, `docs/` and `0-old`, a released directory,
 * and no longer holds `6-f`, which a commit before it added. On
 * `release/next` after the tag: `3-c`, with a design and a memo of the form
 * before this one, squashed in; `1-a`, with a memo of `none`, committed on
 * `feat/a` before `3-c` and merged after it by a merge commit; `6-f` added
 * again, while `3-c`'s `routing.md` leaves; then `2-b`, with an open row and
 * a `frame/design.md` that is a folder, with `3-c`'s `routing.md` added
 * again, `4-d`, whose `routing.md` declares the release's branch, and `5-e`,
 * with no `routing.md`. Then `config.json` names `rules`, which nothing
 * holds, then `rules` is a file, then `rules/` stands, and then
 * `config.json` is a folder.
 */
const repository = world(() => {
  const { base, repo } = temporaryRepository();
  const empty = git(repo, "rev-parse", "HEAD").trim();
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, "docs/architecture.md", "# Architecture\n");
  write(repo, `${T}/0-old/routing.md`, routing("feat/old"));
  write(repo, `${T}/0-old/frame/design.md`, "# Design\n");
  write(repo, `${T}/6-f/routing.md`, routing("feat/f"));
  commitAll(repo, "chore: the work of 0.14.0");
  git(repo, "rm", "--quiet", "-r", `${T}/6-f`);
  commitAll(repo, "chore: release 0.14.0");
  git(repo, "tag", "v0.14.0");
  git(repo, "switch", "--quiet", "-c", "feat/a");
  write(repo, `${T}/1-a/routing.md`, routing("feat/a"));
  write(repo, `${T}/1-a/gaps.md`, NONE);
  commitAll(repo, "docs: route a");
  git(repo, "switch", "--quiet", "-c", BRANCH, "v0.14.0");
  write(repo, `${T}/3-c/routing.md`, routing("feat/c"));
  write(repo, `${T}/3-c/frame/design.md`, "# Design\n");
  write(repo, `${T}/3-c/gaps.md`, OLD);
  commitAll(repo, "feat: c (#3)");
  git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge feat/a", "feat/a");
  write(repo, `${T}/6-f/routing.md`, routing("feat/f"));
  write(repo, `${T}/6-f/gaps.md`, NONE);
  git(repo, "rm", "--quiet", `${T}/3-c/routing.md`);
  commitAll(repo, "feat: f (#6)");
  write(repo, `${T}/3-c/routing.md`, routing("feat/c"));
  write(repo, `${T}/2-b/routing.md`, routing("feat/b"));
  write(repo, `${T}/2-b/frame/design.md/notes.md`, "# Not the design\n");
  write(repo, `${T}/2-b/gaps.md`, OPEN);
  write(repo, `${T}/4-d/routing.md`, routing(BRANCH));
  write(repo, `${T}/4-d/frame/design.md`, "# Design\n");
  write(repo, `${T}/5-e/gaps.md`, "# Closing memo\n\nnothing\n");
  const tip = commitAll(repo, "feat: b (#2)");
  write(repo, "agentory/config.json", JSON.stringify({ "Policy root": "./rules/" }));
  const named = commitAll(repo, "chore: name the policy root");
  write(repo, "rules", "a file\n");
  const file = commitAll(repo, "chore: a file at the policy root");
  git(repo, "rm", "--quiet", "rules");
  write(repo, "rules/a.md", "# Rules\n");
  const standing = commitAll(repo, "docs: the rules");
  git(repo, "rm", "--quiet", "agentory/config.json");
  write(repo, "agentory/config.json/x", "no file\n");
  const folder = commitAll(repo, "chore: a folder at config.json");
  return { base, repo, empty, tip, named, file, standing, folder };
});

describe("what a commit of the release's branch holds for the judgment", () => {
  it.each(METHODS)("leaves out the directory an earlier release of the branch shipped and kept, where that release was shipped by a %s and its tag's merge never came back, and places the release's own by their merges (#1744's S1, S2)", async (how) => {
    const { repo, remove } = temporaryRepository();
    cleanups.push(remove);
    commitFiles(repo, "chore: add the records root", { "agentory/README.md": `${MARKER}\n` });
    secondRelease(repo, how);
    commitFiles(repo, "feat: more of the second release (#3)", { [`${T}/0-more/routing.md`]: routing("feat/more") });
    expect((await readJudgmentTip(repo, BRANCH, BRANCH)).directories.map(({ directory, design }) => [directory, design])).toEqual([
      [`${T}/2-new`, true],
      [`${T}/0-more`, false],
    ]);
  });

  it("places a directory a release removed and that came again since by the commit that brought it again, where a merge commit shipped that release (#1744)", async () => {
    const { repo, remove } = temporaryRepository();
    cleanups.push(remove);
    commitFiles(repo, "chore: add the records root", { "agentory/README.md": `${MARKER}\n` });
    secondRelease(repo, "merge");
    commitFiles(repo, "feat: the first release's work again (#3)", { [`${T}/1-gone/routing.md`]: routing("feat/gone") });
    expect((await readJudgmentTip(repo, BRANCH, BRANCH)).directories.map(({ directory }) => directory)).toEqual([`${T}/2-new`, `${T}/1-gone`]);
  });

  it("lists the release's directories in the order their work merged since the tag, by squash or by merge and by the first add of a routing.md added twice, those of no adding commit last, and leaves out the released ones and the branch's own work (H2)", async () => {
    const w = await repository.copy(cleanups);
    const read = await readJudgmentTip(w.repo, BRANCH, BRANCH);
    expect(read.commit).toBe(git(w.repo, "rev-parse", BRANCH).trim());
    expect(read.directories.map(({ directory, design, memo, unread }) => [directory, design, memo?.is ?? null, unread])).toEqual([
      [`${T}/3-c`, true, "old form", null],
      [`${T}/1-a`, false, "none", null],
      [`${T}/6-f`, false, "none", null],
      [`${T}/2-b`, false, "rows", null],
      [`${T}/5-e`, false, "no block", null],
    ]);
    expect(read.directories[3]?.memo).toEqual({ is: "rows", rows: [{ id: 1, item: "The run.", answerer: "the orchestrator", state: "open", closure: null, line: 3 }] });
    // Read for another branch, the release's branch's own work is the release's too.
    expect((await readJudgmentTip(w.repo, w.tip, "feat/z")).directories.map(({ directory }) => directory)).toEqual([`${T}/3-c`, `${T}/1-a`, `${T}/6-f`, `${T}/2-b`, `${T}/4-d`, `${T}/5-e`]);
  });

  it("reads the policy root `config.json` names where the commit holds it as a directory, `docs` where it names none or is no file, and none where nothing or a file stands there (A16)", async () => {
    const w = await repository.copy(cleanups);
    expect((await readJudgmentTip(w.repo, w.tip, BRANCH)).policyRoot).toBe("docs");
    expect((await readJudgmentTip(w.repo, w.named, BRANCH)).policyRoot).toBeNull();
    expect((await readJudgmentTip(w.repo, w.file, BRANCH)).policyRoot).toBeNull();
    expect((await readJudgmentTip(w.repo, w.standing, BRANCH)).policyRoot).toBe("rules");
    expect((await readJudgmentTip(w.repo, w.folder, BRANCH)).policyRoot).toBe("docs");
  });

  it("holds no policy root and no directory at a commit with no records root, and throws with git's words for a commit git cannot read", async () => {
    const w = await repository.copy(cleanups);
    expect(await readJudgmentTip(w.repo, w.empty, BRANCH)).toEqual({ commit: w.empty, policyRoot: null, directories: [] });
    await expect(readJudgmentTip(w.repo, "no-such-commit", BRANCH)).rejects.toThrow(/no-such-commit/u);
  });
});

describe("the policy root a records root's config.json names", () => {
  it("reads the key without a leading `./` or a trailing `/`, and `docs` for no file, no JSON object, no string, an empty value, an absolute path or a part `..` or `.`", () => {
    expect(policyRootOf(JSON.stringify({ "Policy root": " ./rules/policy/ " }))).toBe("rules/policy");
    for (const text of [null, "not json", "[]", "3", JSON.stringify({}), JSON.stringify({ "Policy root": 3 }), JSON.stringify({ "Policy root": "" }), JSON.stringify({ "Policy root": "/etc" }), JSON.stringify({ "Policy root": "../out" }), JSON.stringify({ "Policy root": "a/../../b" }), JSON.stringify({ "Policy root": "." })]) {
      expect(policyRootOf(text), String(text)).toBe(POLICY_DEFAULT);
    }
  });
});
