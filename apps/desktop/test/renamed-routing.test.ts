// layer: process
// The `routing.md` a rename of a work item's branch writes, found, checked and
// written (`src/daemon/renamed-routing.ts`): what refuses the rename before git
// is asked, and what is said where the row could not be written once the
// branch has its new name; and the same file for a branch that a person
// renamed outside Owlery, whose new name stands before the row does. Each case
// reads one repository of its own, whose main checkout stands for the
// worktree, and starts no daemon. What the running daemon answers a person
// stands in `daemon-branch-rename.test.ts`, and when it follows a rename in
// `daemon-branch-follow.test.ts`.
import { chmodSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { changedInView } from "../src/daemon/chain/routing";
import { type Followed, type Renamed, recordsTell, routingFound, routingRenamed, routingTakes, routingToFollow, routingTried } from "../src/daemon/renamed-routing";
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

  it("refuses the rename where another directory names the new branch, in the worktree with the work item's own beside it or with none, or at the head where the worktree's folder is gone (#1937, S8)", async () => {
    const taken = `${KEEPS}${THREADS}/2-item already names ${NEW}, and Owlery would take the records there for the work item's. It can be renamed to another name.`;
    const own = standing("1-item");
    mkdirSync(join(own.repo, THREADS, "2-item"));
    writeFileSync(own.file("2-item"), routing(NEW));
    expect(await routingFound(own, NEW)).toEqual({ refused: taken });
    expect(await routingFound(own, "owlery/third")).toEqual({ file: own.file("1-item") });
    const none = standing();
    mkdirSync(join(none.repo, THREADS, "2-item"));
    writeFileSync(none.file("2-item"), routing(NEW));
    expect(await routingFound(none, NEW)).toEqual({ refused: taken });
    git(none.repo, "add", "--all");
    git(none.repo, "commit", "--quiet", "-m", "another work item's records");
    expect(await routingFound({ ...none, worktree: join(none.base, "gone") }, NEW)).toEqual({ refused: taken });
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

describe("the `routing.md` of a branch that a person renamed outside Owlery (#1937)", () => {
  /** `standing` with the branch renamed to `NEW` as a person types it, the base the commit before the records. */
  const renamed = (...names: string[]) => {
    const of = standing(...names);
    const baseCommit = git(of.repo, "rev-parse", "main").trim();
    git(of.repo, "branch", "-m", NEW);
    const followed: Followed = { repo: of.repo, worktree: of.worktree, branch: OLD, archivedAway: false, baseCommit, baseBranch: "main", viewed: false };
    return { of, look: (over: Partial<Followed> = {}) => routingToFollow({ ...followed, ...over }, NEW), add: (name: string, branch: string): void => (mkdirSync(join(of.repo, THREADS, name)), writeFileSync(of.file(name), routing(branch))) };
  };
  const commit = (repo: string): void => (git(repo, "add", "--all"), void git(repo, "commit", "--quiet", "-m", "more"));

  it("is the one that names the old branch, committed or not, or the new one already, and none where the work item has no records, with its worktree standing or gone (S1, S7)", async () => {
    const one = renamed("1-item");
    expect(await one.look()).toEqual({ file: one.of.file("1-item") });
    writeFileSync(one.of.file("1-item"), routing(NEW));
    expect(await one.look()).toEqual({ file: one.of.file("1-item") });
    commit(one.of.repo);
    expect(await one.look()).toEqual({ file: one.of.file("1-item") });
    // The records name the new branch at its head, so nothing is left to write in a worktree that is gone.
    expect(await one.look({ worktree: join(one.of.base, "gone") })).toEqual({ file: null });
    const none = renamed();
    expect([await none.look(), await none.look({ worktree: join(none.of.base, "gone") })]).toEqual([{ file: null }, { file: null }]);
    none.add("1-item", OLD);
    expect(await none.look()).toEqual({ file: none.of.file("1-item") });
  });

  it("is not told where another directory names the new branch beside the work item's, where two name the old one or the new one, and where the one that names the new one came with the base (S8)", async () => {
    const beside = renamed("1-item");
    beside.add("2-item", NEW);
    expect(await beside.look()).toEqual({ why: `${THREADS}/2-item already names the branch ${NEW}, beside the work item's records in ${THREADS}/1-item`, once: `${THREADS}/2-item names another branch` });
    const both = (branch: string) => ({ why: `${THREADS}/1-item and ${THREADS}/2-item both name the branch ${branch}, and Owlery cannot tell which holds the work item's records`, once: "one of them alone names that branch" });
    expect(await renamed("1-item", "2-item").look()).toEqual(both(OLD));
    writeFileSync(beside.of.file("1-item"), routing(NEW));
    expect(await beside.look()).toEqual(both(NEW));
    const past = renamed();
    past.add("1-item", NEW);
    commit(past.of.repo);
    const holds = { why: `${THREADS}/1-item already names the branch ${NEW}, and it holds the records of another work item`, once: "the branch has another name" };
    expect(await past.look()).toEqual({ file: past.of.file("1-item") });
    // The base holds the directory by now, so the branch brought no records of its own.
    git(past.of.repo, "branch", "--force", "main", NEW);
    expect([await past.look(), await past.look({ worktree: join(past.of.base, "gone") })]).toEqual([holds, holds]);
  });

  it("is waited for where the records name the old branch and the worktree's folder is gone, stands on another branch or on none, or lacks the file (S8)", async () => {
    const { of, look } = renamed("1-item");
    const records = `the work item's records in ${THREADS}/1-item name the branch ${OLD}, and `;
    const gone = join(of.base, "gone");
    expect(await look({ worktree: gone })).toEqual({ why: `${records}the worktree's folder ${gone} is gone`, once: "the worktree stands there again" });
    expect(await look({ worktree: gone, archivedAway: true })).toEqual({ why: `${records}the worktree's folder ${gone} is gone`, once: "the work item is restored" });
    git(of.repo, "checkout", "--quiet", "--detach");
    expect(await look()).toEqual({ why: `${records}the worktree ${of.worktree} stands on no branch`, once: `the worktree stands on ${NEW}` });
    git(of.repo, "checkout", "--quiet", "-b", "other");
    expect(await look()).toEqual({ why: `${records}the worktree ${of.worktree} stands on the branch other`, once: `the worktree stands on ${NEW}` });
    git(of.repo, "checkout", "--quiet", NEW);
    rmSync(of.file("1-item"));
    expect(await look()).toEqual({ why: `${records}${THREADS}/1-item/routing.md in the worktree ${of.worktree} is missing or names no branch ${OLD}`, once: "that file stands there as the branch's head holds it" });
    git(of.repo, "checkout", "--quiet", "--", THREADS);
    expect(await look()).toEqual({ file: of.file("1-item") });
    // The records of the second work item stand in no commit, so its branch's head does not tell of them.
    const loose = renamed();
    loose.add("1-item", OLD);
    git(loose.of.repo, "checkout", "--quiet", "--detach");
    expect(await loose.look()).toEqual({ why: `${records}the worktree ${loose.of.worktree} stands on no branch`, once: `the worktree stands on ${NEW}` });
  });

  it("is waited for while git's own act is under way in the worktree, where the file is a link, and where git cannot read the branch (S8)", async () => {
    const { of, look } = renamed("1-item");
    const at = git(of.repo, "rev-parse", "HEAD").trim();
    for (const [head, says] of [["MERGE_HEAD", "a merge"], ["CHERRY_PICK_HEAD", "a cherry-pick"], ["REVERT_HEAD", "a revert"]] as const) {
      writeFileSync(join(of.repo, ".git", head), `${at}\n`);
      expect(await look()).toEqual({ why: `${says} is under way in the worktree`, once: "that has ended" });
      rmSync(join(of.repo, ".git", head));
    }
    const outside = join(of.base, "outside.md");
    renameSync(of.file("1-item"), outside);
    symlinkSync(outside, of.file("1-item"));
    expect(await look()).toEqual({ why: `${THREADS}/1-item/routing.md cannot take the new name: a link stands at that path, and a record is a file of its own`, once: "that file takes the name" });
    const unread = await routingToFollow({ repo: of.repo, worktree: join(of.base, "gone"), branch: OLD, archivedAway: false, baseCommit: null, baseBranch: null, viewed: false }, "owlery/none");
    expect(unread).toEqual({ why: "Owlery could not read the work item's records: fatal: Not a valid object name refs/heads/owlery/none", once: "git can read them" });
  });

  it("is waited for where the person changed the file beside the row and no commit holds it, and not where the change is Owlery's own, a change of the route in the view (S18), or the row's alone", async () => {
    const { of, look } = renamed("1-item");
    writeFileSync(of.file("1-item"), `${routing(OLD)}\nA line of a person's.\n`);
    expect(await look()).toEqual({ why: `${THREADS}/1-item/routing.md holds a change beside the branch's name that no commit holds`, once: "that change is committed" });
    const changed = changedInView(routing(OLD), { route: "whole", destination: "stop" }, "One file.", "2026-12-30");
    writeFileSync(of.file("1-item"), changed);
    expect(await look({ viewed: true })).toEqual({ file: of.file("1-item") });
    // The same bytes where the store holds no change made in the view are somebody else's.
    expect(await look()).toMatchObject({ once: "that change is committed" });
    writeFileSync(of.file("1-item"), `${changed}\nA line of a person's.\n`);
    expect(await look({ viewed: true })).toMatchObject({ once: "that change is committed" });
    commit(of.repo);
    expect(await look()).toEqual({ file: of.file("1-item") });
  });

  it("is waited for where the person's change stands in the index alone, the file put back, or taken out of it, so the commit of the name writes over neither (#1937)", async () => {
    const { of, look } = renamed("1-item");
    writeFileSync(of.file("1-item"), `${routing(OLD)}\nA line of a person's.\n`);
    git(of.repo, "add", "--all");
    writeFileSync(of.file("1-item"), routing(OLD));
    const waits = { why: `${THREADS}/1-item/routing.md holds a change beside the branch's name that no commit holds`, once: "that change is committed" };
    expect(await look()).toEqual(waits);
    git(of.repo, "rm", "--quiet", "--cached", "--force", `${THREADS}/1-item/routing.md`);
    expect(await look()).toEqual(waits);
    git(of.repo, "reset", "--quiet");
    expect(await look()).toEqual({ file: of.file("1-item") });
  });

  it.each([["`core.autocrlf`", "autocrlf"], ["an `eol=crlf` attribute", "eol"]])("is found where %s has git check it out with other line endings than it commits, and waited for where it holds a change beside them (#1937)", async (_of, by) => {
    const { of, look } = renamed("1-item");
    if (by === "eol") writeFileSync(join(of.repo, ".git", "info", "attributes"), "*.md text eol=crlf\n");
    else git(of.repo, "config", "core.autocrlf", "true");
    rmSync(of.file("1-item"));
    git(of.repo, "checkout", "--quiet", "--", THREADS);
    expect([readFileSync(of.file("1-item"), "utf8").includes("\r\n"), git(of.repo, "status", "--porcelain")]).toEqual([true, ""]);
    expect(await look()).toEqual({ file: of.file("1-item") });
    writeFileSync(of.file("1-item"), `${readFileSync(of.file("1-item"), "utf8")}A line of a person's.\r\n`);
    expect(await look()).toMatchObject({ once: "that change is committed" });
  });

  it("tells whose the branch is by a directory at its head that names the old branch, and not by one its base names it in, by one that names another, or by none (S6)", async () => {
    const one = renamed("1-item");
    const base = git(one.of.repo, "rev-parse", "main").trim();
    const tells = (repo: string, over: { baseCommit?: string | null } = {}) => recordsTell({ repo, branch: OLD, baseCommit: base, baseBranch: "main", ...over }, NEW);
    expect([await tells(one.of.repo), await tells(one.of.repo, { baseCommit: null })]).toEqual([true, true]);
    git(one.of.repo, "branch", "--force", "main", NEW);
    expect(await tells(one.of.repo)).toBe(false);
    const other = renamed("1-item");
    writeFileSync(other.of.file("1-item"), routing("theirs"));
    commit(other.of.repo);
    expect([await tells(other.of.repo, { baseCommit: null }), await tells(renamed().of.repo, { baseCommit: null })]).toEqual([false, false]);
  });

  it("is written with the new name in its row alone, not written where the name stands there, and not written where the records changed since they were read", () => {
    const { of, add } = renamed("1-item");
    const file = of.file("1-item");
    expect([routingTakes(of.worktree, null, OLD, NEW), readFileSync(file, "utf8")]).toEqual([null, routing(OLD)]);
    expect([routingTakes(of.worktree, file, OLD, NEW), readFileSync(file, "utf8")]).toEqual([null, routing(NEW)]);
    const written = statSync(file).mtimeMs;
    expect([routingTakes(of.worktree, file, OLD, NEW), statSync(file).mtimeMs]).toEqual([null, written]);
    rmSync(file);
    expect(routingTakes(of.worktree, file, OLD, NEW)).toEqual({ why: `${THREADS}/1-item/routing.md changed while Owlery read it`, once: "Owlery has read it again" });
    writeFileSync(file, routing(OLD));
    add("2-item", NEW);
    expect([routingTakes(of.worktree, file, OLD, NEW), readFileSync(file, "utf8")]).toEqual([{ why: `${THREADS}/2-item already names the branch ${NEW}, beside the work item's records in ${THREADS}/1-item`, once: `${THREADS}/2-item names another branch` }, routing(OLD)]);
    rmSync(of.file("2-item"));
    chmodSync(join(file, ".."), 0o555);
    cleanups.push(() => chmodSync(join(file, ".."), 0o755));
    expect(routingTakes(of.worktree, file, OLD, NEW)).toEqual({ why: expect.stringMatching(/^the new name cannot be written into agentory\/threads\/1-item\/routing\.md: EACCES: .+[^.]$/u) as string, once: "that file can be written" });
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
