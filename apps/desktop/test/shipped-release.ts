// The history the cases of a release's bound share (issue #1744,
// `settle.test.ts`, `release-settle-judgment-git.test.ts`): an integration
// branch whose first release was merged into `main` by one of GitHub's three
// methods and tagged there, and which went on with a second release's work
// and never merged `main` back. `daemon-release-settle-judgment.test.ts`
// ships a release of its own world with `ship`.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { git } from "./repositories";

/** How GitHub merges a pull request. */
export type MergeMethod = "merge" | "squash" | "rebase";
export const METHODS: readonly MergeMethod[] = ["merge", "squash", "rebase"];

const T = "agentory/threads";
const F = "```";
/** A record whose one block is an open question, which keeps its directory. */
const KEEPS = ["# Decisions and questions", "", `${F}iadd`, "question: 1", "asks: May the run push?", "grounds: No document grants it.", "state: open", F, ""].join("\n");

/** Writes each file with its text in the checkout, and commits it whole. */
export function commitFiles(repo: string, subject: string, files: Record<string, string>): string {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return git(repo, "rev-parse", "HEAD").trim();
}

/** The `routing.md` of a work item on a branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", `| Branch | ${branch} |`, ""].join("\n");

/**
 * Ships the branch `from` into the branch `into` as GitHub's merge of a pull
 * request does by that method, tags what `into` then stands at as `tag`, and
 * leaves the checkout on `from`.
 */
export function ship(repo: string, how: MergeMethod, from: string, into: string, tag: string): void {
  if (how === "rebase") {
    git(repo, "switch", "--quiet", "-c", `ship/${tag}`, from);
    git(repo, "rebase", "--quiet", into);
    git(repo, "switch", "--quiet", into);
    git(repo, "merge", "--quiet", "--ff-only", `ship/${tag}`);
    git(repo, "branch", "--quiet", "-D", `ship/${tag}`);
  } else {
    git(repo, "switch", "--quiet", into);
    git(repo, "merge", "--quiet", ...(how === "merge" ? ["--no-ff", "-m", `Release ${tag}`] : ["--squash"]), from);
    if (how === "squash") git(repo, "commit", "--quiet", "-m", `Release ${tag}`);
  }
  git(repo, "tag", "-a", tag, "-m", tag);
  git(repo, "switch", "--quiet", from);
}

/**
 * Builds, on a repository whose `main` is checked out and holds a records
 * root, the branch `release/next`: the first release added `1-kept`, with a
 * design and a record that keeps it, and `1-gone`, which its settle removed,
 * and was shipped as `v0.1.0` by the method given into a `main` that had
 * gone on by a commit of its own; since then `2-new` came. Gives the first
 * release's tip and the second's.
 */
export function secondRelease(repo: string, how: MergeMethod): { first: string; tip: string } {
  git(repo, "switch", "--quiet", "-c", "release/next");
  commitFiles(repo, "feat: the first release (#1)", {
    [`${T}/1-kept/routing.md`]: routing("feat/kept"),
    [`${T}/1-kept/frame/design.md`]: "# Design\n",
    [`${T}/1-kept/decisions.md`]: KEEPS,
    [`${T}/1-gone/routing.md`]: routing("feat/gone"),
  });
  git(repo, "rm", "--quiet", "-r", `${T}/1-gone`);
  const first = commitFiles(repo, "chore: settle the first release", {});
  git(repo, "switch", "--quiet", "main");
  commitFiles(repo, "docs: a page of main's own", { "page.md": "# Page\n" });
  ship(repo, how, "release/next", "main", "v0.1.0");
  const tip = commitFiles(repo, "feat: the second release (#2)", { [`${T}/2-new/routing.md`]: routing("feat/new"), [`${T}/2-new/frame/design.md`]: "# Design\n" });
  return { first, tip };
}
