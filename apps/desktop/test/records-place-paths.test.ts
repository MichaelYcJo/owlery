// layer: process
// The plans of the place for work records (`src/daemon/records-place.ts`)
// that a path blocks: a project's own `agentory/`, a path git ignores, and
// something other than a folder or a file where the setup writes, on disk,
// in the commit, or under other letters on a disk that takes them as one.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { planRecords, readRecordsPlace, setUpRecords } from "../src/daemon/records-place";
import { MARKER } from "../src/shared/protocol-repository";
import { git, temporaryRepository } from "./repositories";
import { cleanups, commitAll, head, OWN, repository, status, tree, VERSION, WORKFLOW, write } from "./records-place-cases";

describe("the records place", () => {
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  it("blocks a plan where the project keeps an agentory/ of its own, whose README.md is no root's, and a setup of it writes nothing: the root has no second name to move to", async () => {
    const repo = repository();
    write(repo, "agentory/README.md", "# The adds of the harbour\n");
    commitAll(repo, "docs: the adds");
    expect(readRecordsPlace(repo)).toEqual({ root: null, check: null, broadGate: null, olderCheck: null, inspectors: null, hotfix: null });
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.blocked).toBe(OWN);
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(plan.blocked ?? "blocked");
    expect([head(repo), tree(repo)]).toEqual(before);
    expect(readFileSync(join(repo, "agentory/README.md"), "utf8")).toBe("# The adds of the harbour\n");
    // A file of the project's own of another name under agentory/ blocks the plan too, and so does a file at the name.
    const small = repository();
    write(small, "agentory/readme.md", "# The adds of the harbour\n");
    commitAll(small, "docs: the adds");
    expect((await planRecords(small, "pnpm test", VERSION)).blocked).toBe(plan.blocked);
    const filed = repository();
    write(filed, "agentory", "a file of the project's\n");
    commitAll(filed, "chore: a file at the name");
    expect((await planRecords(filed, "pnpm test", VERSION)).blocked).toBe(plan.blocked);
  });

  it("blocks a plan where git ignores a path the setup would write, names the path, and a setup of it writes nothing", async () => {
    const repo = repository();
    write(repo, ".gitignore", "agentory/\n");
    commitAll(repo, "chore: ignore agentory/");
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.blocked).toBe("Git ignores agentory/README.md and agentory/config.json in this repository, so it cannot keep work records in its tree. A repository that cannot is out of scope for Owlery.");
    expect(plan.branch).toBe("main");
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("Git ignores agentory/README.md");
    expect([head(repo), tree(repo)]).toEqual(before);
    expect(status(repo)).toBe("");
  });

  it("blocks a plan where a root stands in the checkout and git ignores it, names the files of the root, and a setup of it writes nothing", async () => {
    const repo = repository();
    write(repo, ".gitignore", "agentory/\n");
    commitAll(repo, "chore: ignore agentory/");
    write(repo, "agentory/README.md", `${MARKER}\n`);
    write(repo, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    const before = [head(repo), tree(repo)];
    const plan = await planRecords(repo, "pnpm test", VERSION);
    // No commit holds the root, so the plan is of a new one, and what stands there is not kept.
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([
      ["agentory/README.md", false],
      ["agentory/config.json", false],
      [WORKFLOW, false],
    ]);
    expect(plan.blocked).toBe("Git ignores agentory/README.md and agentory/config.json in this repository, so it cannot keep work records in its tree. A repository that cannot is out of scope for Owlery.");
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("Git ignores agentory/README.md and agentory/config.json in this repository");
    expect([head(repo), tree(repo)]).toEqual(before);
  });

  it("blocks a plan where git ignores where a work item's records go, in a new root and in a kept one: the folder threads/ of the root, or a record by its name, and a setup of it writes nothing", async () => {
    /** The refusal where git ignores `count` of the 14 paths asked below a root, `first` the first of them. */
    const says = (root: string, count: number, first: string): string =>
      `Git ignores ${count} of the 14 paths Owlery asked about where a work item's records go in this repository, ${first} among them, so it cannot keep work records in its tree. The paths asked are ${root}/threads/ and a sample of the names a work item's records bear, so a rule that ignores another record is not found here. A repository that cannot keep work records in its tree is out of scope for Owlery.`;
    // A new root: none of the three files is ignored, and every record below the root would be.
    const repo = repository();
    write(repo, ".gitignore", "agentory/threads/\n");
    commitAll(repo, "chore: ignore the records");
    const before = [head(repo), tree(repo)];
    let plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([
      ["agentory/README.md", false],
      ["agentory/config.json", false],
      [WORKFLOW, false],
    ]);
    expect(plan.blocked).toBe(says("agentory", 14, "agentory/threads/"));
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says("agentory", 14, "agentory/threads/"));
    expect([head(repo), tree(repo), status(repo)]).toEqual([...before, ""]);

    // A kept root with every part committed: nothing is left to write, and the plan is blocked all the same.
    const kept = repository();
    write(kept, "agentory/README.md", `${MARKER}\n`);
    write(kept, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(kept, WORKFLOW, "name: inspection\n");
    commitAll(kept, "chore: the place");
    expect((await planRecords(kept, "pnpm test", VERSION)).blocked).toBeNull();
    write(kept, ".gitignore", "agentory/threads/\n");
    commitAll(kept, "chore: ignore the records");
    plan = await planRecords(kept, "pnpm test", VERSION);
    expect(plan.files.map((file) => file.text)).toEqual([null, null, null]);
    expect(plan.blocked).toBe(says("agentory", 14, "agentory/threads/"));

    // A rule on one record's name, anywhere in the tree: the folder is not ignored, and that record is.
    const one = repository();
    write(one, ".gitignore", "inspection.md\n");
    commitAll(one, "chore: ignore a name");
    expect((await planRecords(one, "pnpm test", VERSION)).blocked).toBe(says("agentory", 1, "agentory/threads/0-work-item/inspection.md"));

    // The record of the issue a work item was picked from is one of them.
    const issue = repository();
    write(issue, ".gitignore", "issue.md\n");
    commitAll(issue, "chore: ignore the issue's record");
    expect((await planRecords(issue, "pnpm test", VERSION)).blocked).toBe(says("agentory", 1, "agentory/threads/0-work-item/issue.md"));
  });

  it("blocks a plan where something other than a folder stands where a kept root's records go: a link, the link beside a rule that ignores a record, and a file, in the commit, in the index alone or in the checkout alone; and the plan fails with git's words where git cannot say whether it ignores a record", async () => {
    const says = "Each work item's records go in a folder at agentory/threads/, and something other than a folder stands there in this repository. Rename or remove it, commit that where git holds it, and open this again.";
    /** A repository whose commit holds every part of the place at `agentory/`, so a plan of it writes nothing. */
    const whole = async (): Promise<string> => {
      const repo = repository();
      write(repo, "agentory/README.md", `${MARKER}\n`);
      write(repo, "agentory/config.json", '{ "Broad gate": "make check" }\n');
      write(repo, WORKFLOW, "name: inspection\n");
      commitAll(repo, "chore: the place");
      expect((await planRecords(repo, "pnpm test", VERSION)).blocked).toBeNull();
      return repo;
    };

    // The commit holds `agentory/threads` as a link to a folder of the project's own: a record written there lands outside the place, and git refuses to say whether it ignores a path behind the link.
    const linked = await whole();
    write(linked, "notes/keep.txt", "notes\n");
    symlinkSync("../notes", join(linked, "agentory/threads"));
    commitAll(linked, "chore: a link where the records go");
    const before = [head(linked), tree(linked), status(linked)];
    let plan = await planRecords(linked, "pnpm test", VERSION);
    expect(plan.files.map((file) => file.text)).toEqual([null, null, null]);
    expect(plan.blocked).toBe(says);
    await expect(setUpRecords(linked, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says);
    expect([head(linked), tree(linked), status(linked)]).toEqual(before);
    // Beside a rule that ignores a record by its name: the link does not hide the plan's refusal.
    write(linked, ".gitignore", "inspection.md\n");
    commitAll(linked, "chore: ignore a name");
    expect((await planRecords(linked, "pnpm test", VERSION)).blocked).toBe(says);

    // The commit holds `agentory/threads` as a file, where no work item's directory can be made.
    const filed = await whole();
    write(filed, "agentory/threads", "not a folder\n");
    commitAll(filed, "chore: a file where the records go");
    expect((await planRecords(filed, "pnpm test", VERSION)).blocked).toBe(says);
    // Removed from the checkout and the index, the file is still the commit's, which is what a clone gets.
    git(filed, "rm", "--quiet", "agentory/threads");
    expect(status(filed)).toBe("D  agentory/threads\n");
    expect((await planRecords(filed, "pnpm test", VERSION)).blocked).toBe(says);

    // The file stands in the checkout alone, where git's status is not asked below a kept root.
    const untracked = await whole();
    write(untracked, "agentory/threads", "not a folder\n");
    expect((await planRecords(untracked, "pnpm test", VERSION)).blocked).toBe(says);
    // Staged and then removed from the checkout, it is the index's alone, and the person's next commit takes it.
    git(untracked, "add", "agentory/threads");
    rmSync(join(untracked, "agentory/threads"));
    expect(status(untracked)).toBe("AD agentory/threads\n");
    expect((await planRecords(untracked, "pnpm test", VERSION)).blocked).toBe(says);

    // A folder stands at `agentory/threads`, and a link below it at the path of the sample's work item: no arm refuses that, git cannot answer for a record behind the link, and the plan fails with git's words rather than as one that ignores nothing.
    const behind = await whole();
    write(behind, "notes/keep.txt", "notes\n");
    mkdirSync(join(behind, "agentory/threads"));
    symlinkSync("../../notes", join(behind, "agentory/threads/0-work-item"));
    commitAll(behind, "chore: a link below where the records go");
    await expect(planRecords(behind, "pnpm test", VERSION)).rejects.toThrow("beyond a symbolic link");

    // A new root whose name is a link in the checkout alone: git cannot answer for a record behind it either, and the plan is refused by the arm that says what stands there, not with git's words.
    const rootLinked = repository();
    write(rootLinked, "notes/keep.txt", "notes\n");
    commitAll(rootLinked, "chore: notes");
    symlinkSync("notes", join(rootLinked, "agentory"));
    expect((await planRecords(rootLinked, "pnpm test", VERSION)).blocked).toBe("The setup needs a folder at agentory, and something else stands there in this repository. Rename or remove it, and open this again.");
  });

  it("blocks a plan where the commit holds something other than a file at a path the setup writes, though the checkout holds it as the commit does: a link, and a folder; a setup of it writes nothing", async () => {
    const says = (path: string): string => `The commit this checkout stands at holds something other than a file at ${path}, where the setup writes one. Rename it in a commit, and open this again.`;
    // A link at the workflow's path, committed, and the checkout holds the same link: git's status reports nothing.
    const linked = repository();
    mkdirSync(join(linked, ".github/workflows"), { recursive: true });
    symlinkSync("ci.yml", join(linked, WORKFLOW));
    commitAll(linked, "ci: a link at the workflow's path");
    expect(status(linked)).toBe("");
    const before = [head(linked), tree(linked)];
    let plan = await planRecords(linked, "pnpm test", VERSION);
    expect(plan.files.at(-1)?.text).not.toBeNull();
    expect(plan.blocked).toBe(says(WORKFLOW));
    await expect(setUpRecords(linked, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says(WORKFLOW));
    expect([head(linked), tree(linked), status(linked)]).toEqual([...before, ""]);

    // A kept root whose `config.json` is a folder in the commit.
    const folder = repository();
    write(folder, "agentory/README.md", `${MARKER}\n`);
    write(folder, "agentory/config.json/notes.txt", "x\n");
    write(folder, WORKFLOW, "name: inspection\n");
    commitAll(folder, "chore: a folder named config.json");
    plan = await planRecords(folder, "pnpm test", VERSION);
    expect(plan.files.map((file) => file.text === null)).toEqual([true, false, true]);
    expect(plan.blocked).toBe(says("agentory/config.json"));
  });

  it("blocks a plan where something other than a folder is at a folder the setup writes below, on disk or in the commit, and a setup of it writes nothing", async () => {
    const says = "The setup needs a folder at .github, and something else stands there in this repository. Rename or remove it, and open this again.";
    const repo = repository();
    write(repo, ".github", "a file of the project's\n");
    commitAll(repo, "chore: a file named .github");
    const before = [head(repo), tree(repo), status(repo)];
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.blocked).toBe(says);
    await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says);
    expect([head(repo), tree(repo), status(repo)]).toEqual(before);
    // Its removal is staged, so the checkout and the index hold nothing there, and the commit still holds the file.
    git(repo, "rm", "--quiet", ".github");
    expect((await planRecords(repo, "pnpm test", VERSION)).blocked).toBe(says);
    // A file that was staged there and then deleted: the index alone holds it.
    const staged = repository();
    write(staged, ".github", "a file of the project's\n");
    git(staged, "add", ".github");
    rmSync(join(staged, ".github"));
    expect((await planRecords(staged, "pnpm test", VERSION)).blocked).toBe(says);
    // A link stands there, which the setup does not write through.
    const linked = temporaryRepository();
    cleanups.push(linked.remove);
    mkdirSync(join(linked.base, "elsewhere"));
    symlinkSync(join(linked.base, "elsewhere"), join(linked.repo, ".github"));
    expect((await planRecords(linked.repo, "pnpm test", VERSION)).blocked).toBe(says);
    expect(readdirSync(join(linked.base, "elsewhere"))).toEqual([]);
  });

  it("blocks a plan, on a disk that takes two names for one where they differ only in the case of their letters, where a path the setup needs stands under other letters: the root's folder, the folder .github, and a file of a kept root", async () => {
    const says = (names: string): string =>
      `The setup needs ${names}, and this disk finds something of the repository there under the same name in other letters, which git and GitHub take for another name. Rename it, and open this again.`;
    const repo = repository();
    // On a disk that tells the two names apart nothing stands at the setup's paths, and no plan below is blocked.
    const folds = existsSync(join(repo, "readme.md"));
    write(repo, "Agentory/notes.txt", "the project's\n");
    commitAll(repo, "docs: notes in Agentory/");
    const before = [head(repo), tree(repo), status(repo)];
    let plan = await planRecords(repo, "pnpm test", VERSION);
    // The plan is the commit's, which holds nothing at `agentory`.
    expect(plan.files.map((file) => file.path)).toEqual(["agentory/README.md", "agentory/config.json", WORKFLOW]);
    expect(plan.blocked).toBe(folds ? says("agentory") : null);
    if (folds) {
      await expect(setUpRecords(repo, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says("agentory"));
      expect([head(repo), tree(repo), status(repo)]).toEqual(before);
    }

    // The folder above the workflow: the one that stands under other letters is named, and no folder below it.
    const workflows = repository();
    write(workflows, ".GitHub/workflows/ci.yml", "name: ci\n");
    commitAll(workflows, "ci: theirs, in .GitHub/");
    expect((await planRecords(workflows, "pnpm test", VERSION)).blocked).toBe(folds ? says(".github") : null);

    // A kept root that holds `Config.json`: the setup writes `config.json`, where the disk finds the other.
    const file = repository();
    write(file, "agentory/README.md", `${MARKER}\n`);
    write(file, "agentory/Config.json", "{}\n");
    write(file, WORKFLOW, "name: inspection\n");
    commitAll(file, "chore: a root with Config.json");
    plan = await planRecords(file, "pnpm test", VERSION);
    expect(plan.files[1]?.text).not.toBeNull();
    expect(plan.blocked).toBe(folds ? says("agentory/config.json") : null);
  });
});
