// layer: process
// A commit whose id sorts as a case asks (`commit-ids.ts`), against ids so
// near either end that about one text in 65,536 sorts past them: what the
// search leaves as it stood, and how many gits it starts.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { headSorts } from "./commit-ids";
import { dated } from "./dated-commits";
import { commitFile, git, temporaryRepository, traced } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The last id that opens with four zeros, and the first that opens with four of `f`. */
const [LOW, HIGH] = [`0000${"f".repeat(36)}`, `ffff${"0".repeat(36)}`];

/** A repository whose branch `main` ends in a merge of `side`, with a trailer in its message and a change that is staged. Every commit carries one date, so each run's commits have the same ids. */
const merged = (): string =>
  dated("2026-01-02T03:04:05Z", () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { repo } = made;
    git(repo, "checkout", "--quiet", "-b", "side");
    commitFile(repo, "side.txt");
    git(repo, "checkout", "--quiet", "main");
    commitFile(repo, "main.txt");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "feat: take the side", "-m", "AICD-Routing: 1-x", "side");
    appendFileSync(join(repo, "main.txt"), "staged\n");
    git(repo, "add", "main.txt");
    return repo;
  });

/** What a commit holds beside its subject: its tree, its parents, its author and its committer with their dates, and the rest of its message. */
const holds = (repo: string): string => git(repo, "log", "-1", "--format=%T%n%P%n%an <%ae> %ad%n%cn <%ce> %cd%n%b", "--date=raw");
const head = (repo: string): string => git(repo, "rev-parse", "HEAD").trim();

describe("a commit whose id sorts as a case asks", () => {
  it.each([
    ["before", LOW, "0".repeat(40)],
    ["after", HIGH, "f".repeat(40)],
  ] as const)("is found where it has to sort %s %s, and holds the tree, the parents, the author, the dates and the trailer of the one it takes the place of on the branch", (order, other, end) => {
    const repo = merged();
    const [stood, was, status] = [holds(repo), head(repo), git(repo, "status", "--porcelain", "--branch")];
    const id = headSorts(repo, order, other);
    expect([id, other, end].sort()).toEqual(order === "before" ? [end, id, other] : [other, id, end]);
    expect(id).not.toBe(was);
    expect([head(repo), holds(repo), git(repo, "status", "--porcelain", "--branch")]).toEqual([id, stood, status]);
    expect(git(repo, "log", "-1", "--format=%s")).toMatch(/^feat: take the side, try \d+\n$/u);
    expect(git(repo, "fsck", "--strict")).toBe("");
  });

  it("starts as many gits where one text in 65,536 gives such an id as where every second one does", async () => {
    const started: number[] = [];
    for (const other of [LOW, `8${"0".repeat(39)}`]) {
      const repo = merged();
      // A commit that sorts so already would start fewer, so the easy search begins at one that does not.
      if (other !== LOW) headSorts(repo, "after", other);
      started.push((await traced(async () => void headSorts(repo, "before", other))).length);
    }
    expect(started).toEqual([3, 3]);
  });

  it("stays as it is where it sorts so already", () => {
    const repo = merged();
    const was = head(repo);
    expect([headSorts(repo, "before", "f".repeat(40)), headSorts(repo, "after", "0".repeat(40)), head(repo)]).toEqual([was, was, was]);
  });
});
