// layer: process
// The `routing.md` a rename of a work item's branch writes, found, checked and
// written (`src/daemon/renamed-routing.ts`): what refuses the rename before git
// is asked, and what is said where the row could not be written once the
// branch has its new name. Each case reads one repository of its own, whose
// main checkout stands for the worktree, and starts no daemon. What the
// running daemon answers a person stands in `daemon-branch-rename.test.ts`.
import { chmodSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type Renamed, routingFound, routingRenamed, routingTried } from "../src/daemon/renamed-routing";
import { MARKER } from "../src/shared/protocol-repository";
import { git, temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";
const THREADS = "agentory/threads";
const routing = (branch: string): string => `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`;
const KEEPS = `The branch ${OLD} keeps its name, since `;

/** A repository on the branch `OLD` whose head holds a directory for each name given, each naming the branch. */
function standing(...names: string[]): Renamed & { base: string; file: (name: string) => string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  git(made.repo, "checkout", "--quiet", "-b", OLD);
  const file = (name: string): string => join(made.repo, THREADS, name, "routing.md");
  mkdirSync(join(made.repo, THREADS), { recursive: true });
  writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
  for (const name of names) {
    mkdirSync(join(made.repo, THREADS, name));
    writeFileSync(file(name), routing(OLD));
  }
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "chore: declare the routing");
  return { repo: made.repo, worktree: made.repo, branch: OLD, archivedAway: false, base: made.base, file };
}

describe("the `routing.md` a rename of the branch writes", () => {
  it("is the one of the directory that names the branch, committed or not, and none where no directory names it in the worktree or at the head, with the worktree standing or gone (#1936, N6)", async () => {
    const of = standing("1-item");
    expect(await routingFound(of, NEW)).toEqual({ file: of.file("1-item") });
    const none = standing();
    expect([await routingFound(none, NEW), await routingFound({ ...none, worktree: join(none.base, "gone") }, NEW)]).toEqual([{ file: null }, { file: null }]);
    mkdirSync(join(none.repo, THREADS, "1-item"));
    writeFileSync(none.file("1-item"), routing(OLD));
    expect(await routingFound(none, NEW)).toEqual({ file: none.file("1-item") });
  });

  it("refuses the rename where the file is a link, where a folder above it is one, and where its row cannot hold the name, and leaves each as it stood (N2)", async () => {
    const file = standing("1-item");
    const outside = join(file.base, "outside.md");
    writeFileSync(outside, routing(OLD));
    rmSync(file.file("1-item"));
    symlinkSync(outside, file.file("1-item"));
    expect(await routingFound(file, NEW)).toEqual({ refused: `${KEEPS}${THREADS}/1-item/routing.md cannot take the new one: a link stands at that path, and a record is a file of its own. It can be renamed once that file takes the name.` });
    const folder = standing("1-item");
    renameSync(join(folder.repo, THREADS, "1-item"), join(folder.base, "moved"));
    symlinkSync(join(folder.base, "moved"), join(folder.repo, THREADS, "1-item"));
    expect(await routingFound(folder, NEW)).toEqual({ refused: `${KEEPS}${THREADS}/1-item/routing.md cannot take the new one: ${THREADS}/1-item is a link, and each folder above a record is a folder of the worktree itself. It can be renamed once that file takes the name.` });
    const row = standing("1-item");
    expect(await routingFound(row, "a|b")).toEqual({ refused: `${KEEPS}${THREADS}/1-item/routing.md cannot take the new one: the routing's \`Branch\` row cannot name the branch a|b. It can be renamed once that file takes the name.` });
    expect([readFileSync(outside, "utf8"), readFileSync(join(folder.base, "moved", "routing.md"), "utf8"), readFileSync(row.file("1-item"), "utf8")]).toEqual([routing(OLD), routing(OLD), routing(OLD)]);
  });

  it("refuses the rename where the head's directory names the branch and the worktree's folder is gone, stands on another branch, or lacks the directory, and says what lets it through (N3, N4)", async () => {
    const of = standing("1-item");
    const records = `${KEEPS}the work item's records in ${THREADS}/1-item name it and cannot take the new one: `;
    const gone = join(of.base, "gone");
    expect(await routingFound({ ...of, worktree: gone }, NEW)).toEqual({ refused: `${records}the worktree's folder ${gone} is gone. The branch can be renamed once its worktree stands there again.` });
    expect(await routingFound({ ...of, worktree: gone, archivedAway: true }, NEW)).toEqual({ refused: `${records}the worktree's folder ${gone} is gone. The branch can be renamed once the work item is restored.` });
    rmSync(join(of.repo, THREADS, "1-item"), { recursive: true });
    expect(await routingFound(of, NEW)).toEqual({ refused: `${records}${THREADS}/1-item/routing.md in the worktree ${of.worktree} is missing or names no branch ${OLD}. The branch can be renamed once that file stands there as the branch's head holds it.` });
    git(of.repo, "checkout", "--quiet", "--", THREADS);
    // The other branch's checkout holds the same directory, and the row written there would not reach the branch.
    git(of.repo, "checkout", "--quiet", "-b", "other");
    expect(await routingFound(of, NEW)).toEqual({ refused: `${records}the worktree ${of.worktree} stands on the branch other. The branch can be renamed once the worktree stands on it again.` });
    git(of.repo, "checkout", "--quiet", OLD);
    expect(await routingFound(of, NEW)).toEqual({ file: of.file("1-item") });
  });

  it("refuses the rename where two directories name the branch, in the worktree or at the head where the worktree has none, and where git cannot read the head, with git's reason (N5)", async () => {
    const of = standing("1-item", "2-item");
    const both = (where: string): { refused: string } => ({ refused: `${KEEPS}${THREADS}/1-item and ${THREADS}/2-item both name it ${where}, and Owlery cannot tell which holds the work item's records. It can be renamed once one of them alone names it.` });
    expect(await routingFound(of, NEW)).toEqual(both("in the worktree"));
    expect(await routingFound({ ...of, worktree: join(of.base, "gone") }, NEW)).toEqual(both("at its head"));
    const unread = await routingFound({ ...standing(), branch: "owlery/none" }, NEW);
    expect(unread).toEqual({ refused: "The branch owlery/none keeps its name, since Owlery could not read the records at its head: fatal: Not a valid object name refs/heads/owlery/none. It can be renamed once git can read them." });
  });

  it("is written once with its own text before the rename, and refuses the rename where the folder takes no write (N1)", () => {
    const of = standing("1-item");
    expect([routingTried(of.worktree, of.file("1-item"), OLD, NEW), readFileSync(of.file("1-item"), "utf8")]).toEqual([null, routing(OLD)]);
    const directory = join(of.repo, THREADS, "1-item");
    chmodSync(directory, 0o555);
    cleanups.push(() => chmodSync(directory, 0o755));
    expect(routingTried(of.worktree, of.file("1-item"), OLD, NEW)).toMatch(/^The branch owlery\/first-name keeps its name, since the new one cannot be written into agentory\/threads\/1-item\/routing\.md: EACCES: .+\. It can be renamed once that file can be written\.$/u);
  });
});

describe("the row of a branch that has its new name", () => {
  it("is written where one directory names the old branch, one declared since the check among them, and nothing is written or said where none does", () => {
    const of = standing("1-item");
    expect([routingRenamed(of.worktree, null, OLD, NEW), readFileSync(of.file("1-item"), "utf8")]).toEqual([{ written: true, said: null }, routing(NEW)]);
    // The file names the new branch by now, and then it is gone, as where the declaration that wrote it was taken back.
    expect(routingRenamed(of.worktree, of.file("1-item"), OLD, NEW)).toEqual({ written: false, said: null });
    rmSync(of.file("1-item"));
    expect([routingRenamed(of.worktree, of.file("1-item"), OLD, NEW), routingRenamed(of.worktree, null, OLD, NEW)]).toEqual([{ written: false, said: null }, { written: false, said: null }]);
  });

  it("says which file still names the old branch, why, and which row to write, where the file takes no write, cannot be read, and where two directories name the old branch (N7)", () => {
    const of = standing("1-item");
    const still = (why: string): RegExp => new RegExp(`^The branch is now ${NEW}, but ${THREADS}/1-item/routing\\.md still names ${OLD}: ${why} Owlery finds the work item's records again once you write the row \`\\| Branch \\| ${NEW} \\|\` there\\.$`, "u");
    const directory = join(of.repo, THREADS, "1-item");
    chmodSync(directory, 0o555);
    cleanups.push(() => chmodSync(directory, 0o755));
    expect(routingRenamed(of.worktree, of.file("1-item"), OLD, NEW)).toEqual({ written: false, said: expect.stringMatching(still("EACCES: .+\\.")) });
    chmodSync(directory, 0o755);
    chmodSync(of.file("1-item"), 0o000);
    expect(routingRenamed(of.worktree, of.file("1-item"), OLD, NEW)).toEqual({ written: false, said: expect.stringMatching(still("EACCES: .+\\.")) });
    chmodSync(of.file("1-item"), 0o644);
    mkdirSync(join(of.repo, THREADS, "2-item"));
    writeFileSync(of.file("2-item"), routing(OLD));
    expect(routingRenamed(of.worktree, of.file("1-item"), OLD, NEW)).toEqual({ written: false, said: `The branch is now ${NEW}, but ${THREADS}/1-item/routing.md and ${THREADS}/2-item/routing.md still name ${OLD}: Owlery cannot tell which is the work item's. Owlery finds the work item's records again once you write the row \`| Branch | ${NEW} |\` there, in the one that is the work item's.` });
    expect(readFileSync(of.file("1-item"), "utf8")).toBe(routing(OLD));
  });
});
