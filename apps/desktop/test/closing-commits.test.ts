// layer: process
// The commits of a branch whose own message closes an issue
// (`src/daemon/closing-commits.ts`, #2063's `frame/design.md` S13 and S14):
// what one git reads of a branch, what a body says of it, and the file the
// chain command's `body` writes.
// What counts as a closing word before a reference stands in
// `quiet-text.test.ts`, the body a sending writes in
// `pull-request-send-head.test.ts`, the release's in
// `release-close.test.ts`, and the check that reads a body that names such a
// commit in `pr-check-body.test.ts`.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { CLOSINGS_NAMED, type ClosingCommit, branchClosings, closingCommits, closingCommitsSays } from "../src/daemon/closing-commits";
import { BACK_OPEN } from "../src/daemon/github";
import { closingsOf } from "../src/daemon/quiet-text";
import { git as gitText } from "../src/daemon/worktree-git";
import { BRANCH, commandOn, commandWorld } from "./chain-command-run";
import { commitInspection } from "./chain-roles";
import { type Cleanups, NAME } from "./chain-work-item";
import { git, temporaryRepository, traced } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository on the branch `work`, with what commits a message on the branch checked out and gives the commit's id. */
function branch() {
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  git(repo, "switch", "--quiet", "-c", "work");
  const commit = (message: string): string => {
    git(repo, "commit", "--quiet", "--allow-empty", "--cleanup=verbatim", "-m", message);
    return git(repo, "rev-parse", "HEAD").trim();
  };
  const read = (from = "main", to = "work"): Promise<ClosingCommit[] | null> => closingCommits((args) => gitText(repo, args), { from, to, repository: "owner/project" });
  return { repo, commit, read };
}

/** A commit of the id given whose message is `message`. */
const said = (commit: string, message: string): ClosingCommit => ({ commit, closings: closingsOf(message, "owner/project") });

describe("the commits of a branch whose message closes an issue", () => {
  it("are read with one git, the oldest first, a merge and a word in another language's message among them, each issue of a message once, and hold no commit of the base and none whose message names an issue with no closing word before it", async () => {
    const { repo, commit, read } = branch();
    const first = commit("feat: 인사말\n\nFixes #12, then closes: other/place#7 and FIXED #12 again.");
    commit("feat: greet (#13)\n\nIt closes the gap that #14 left, and part of #15.");
    git(repo, "switch", "--quiet", "main");
    commit("fix: the base's own\n\nCloses #99");
    git(repo, "switch", "--quiet", "work");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge the base\n\nresolves\n#16", "main");
    const merge = git(repo, "rev-parse", "HEAD").trim();
    let found: ClosingCommit[] | null = null;
    expect(await traced(async () => void (found = await read()))).toHaveLength(1);
    expect(found).toEqual([
      { commit: first, closings: [expect.objectContaining({ words: "Fixes #12", repository: "owner/project", number: 12 }), expect.objectContaining({ words: "closes: other/place#7", repository: "other/place", number: 7 })] },
      { commit: merge, closings: [expect.objectContaining({ words: "resolves\n#16", number: 16 })] },
    ]);
  });

  it("are not read where git fails, where its output ends in the middle of a message, and where no base is known, and are none on a branch where no message closes an issue", async () => {
    const { repo, commit, read } = branch();
    commit("feat: greet (#13)");
    expect(await read()).toEqual([]);
    commit("fix: greet\n\nCloses #12");
    expect(await read("no-such-base")).toBeNull();
    expect(await read("work", "work")).toBeNull();
    const cut = await closingCommits(async (args) => (await gitText(repo, args)).slice(0, -3), { from: "main", to: "work", repository: "owner/project" });
    expect(cut).toBeNull();
    expect(await branchClosings(repo, "no-such-base", "work")).toBe("Owlery did not read the messages of this branch's commits, so it cannot say whether one of them closes an issue.");
  });
});

describe("what a body says of the commits whose message closes an issue", () => {
  const WHEN = "The messages of the commits below hold words by which GitHub can close an issue, finished or not. It does so once the commit, or a squash that repeats its message, reaches the repository's default branch, by the merge of this pull request or by a later one.\n\n";

  it("names each commit with the words of its message in a code span on one line, and says when GitHub closes the issue; it says nothing where no message closes one", () => {
    const commits = [said("a".repeat(40), "Fixes #12 and closes\n  other/place#7"), said("b".repeat(40), "resolve GH-3")];
    expect(closingCommitsSays(commits)).toBe(`${WHEN}- \`aaaaaaa\` says \`Fixes #12\`.\n- \`aaaaaaa\` says \`closes other/place#7\`.\n- \`bbbbbbb\` says \`resolve GH-3\`.`);
    expect(closingCommitsSays([])).toBeNull();
    expect(closingCommitsSays([said("a".repeat(40), "Part of #12")])).toBeNull();
  });

  it("names no more than a bound of them and says how many more there are, and cuts long words in their middle, so a branch of any size leaves the body its room", () => {
    const many = (count: number): ClosingCommit[] => [said("a".repeat(40), Array.from({ length: count }, (_, index) => `fixes #${String(index + 1)}`).join("\n"))];
    const listed = (count: number): string[] => (closingCommitsSays(many(count)) ?? "").split("\n").slice(2);
    expect(listed(CLOSINGS_NAMED)).toHaveLength(CLOSINGS_NAMED);
    expect(listed(CLOSINGS_NAMED + 1).slice(-2)).toEqual([`- \`aaaaaaa\` says \`fixes #${String(CLOSINGS_NAMED)}\`.`, "- 1 more such text is not listed here."]);
    expect(listed(5000).slice(-1)).toEqual([`- ${String(5000 - CLOSINGS_NAMED)} more such texts are not listed here.`]);
    const long = closingCommitsSays([said("a".repeat(40), `fixes ${"o".repeat(300)}/name#12`)]) ?? "";
    expect(long.slice(WHEN.length)).toBe(`- \`aaaaaaa\` says \`fixes ${"o".repeat(74)}…${"o".repeat(72)}/name#12\`.`);
  });
});

describe("the body the chain command writes", () => {
  it("names, in the section of the inspection sheet, each commit after the base whose message closes an issue, and is as it was where none does", async () => {
    const made = commandWorld();
    commitInspection(made.repo, { workItem: NAME, branch: BRANCH, base: made.main });
    const on = await commandOn(cleanups, { world: { copy: () => Promise.resolve(made) } });
    const plain = readFileSync((await on.said<{ body: string }>(["body"])).body, "utf8");
    expect(plain).not.toContain("says `");
    git(on.repo, "commit", "--quiet", "--allow-empty", "-m", "fix: greet the person\n\nfixes #12");
    const at = git(on.repo, "rev-parse", "--short=7", "HEAD").trim();
    const body = readFileSync((await on.said<{ body: string }>(["body"])).body, "utf8");
    const says = await branchClosings(on.repo, "main", BRANCH);
    expect(says).toContain(`- \`${at}\` says \`fixes #12\`.`);
    expect(body).toBe(plain.replace(`${BACK_OPEN}\n## Inspection sheet\n\n`, `${BACK_OPEN}\n## Inspection sheet\n\n${says ?? ""}\n\n`));
  });
});
