// layer: process
// The plans of the place for work records (`src/daemon/records-place.ts`)
// where the checkout and the commit differ: a file of the place that one
// holds and the other does not, or holds with other text, a staged edit of
// the project's, and a root a sparse checkout leaves out. The plan reads the
// commit. And whether a commit holds a records root (`rootlessAt`).
import { existsSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { planRecords, readRecordsPlace, rootlessAt, setUpRecords, workflowText } from "../src/daemon/records-place";
import { MARKER } from "../src/shared/protocol-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, commitAll, differs, head, OWN, repository, status, tree, VERSION, WORKFLOW, write } from "./records-place-cases";

describe("the records place", () => {
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  it("blocks a plan where the checkout holds a file of the place the commit does not: a root left untracked, the files of a setup whose commit never landed, and a root behind a link; a setup of each writes nothing, and the plan is free once the files are committed", async () => {
    const untracked = repository();
    write(untracked, "agentory/README.md", `${MARKER}\n`);
    let before = [head(untracked), tree(untracked), status(untracked)];
    let plan = await planRecords(untracked, "pnpm test", VERSION);
    expect(plan.blocked).toBe(differs("agentory/README.md"));
    await expect(setUpRecords(untracked, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(differs("agentory/README.md"));
    expect([head(untracked), tree(untracked), status(untracked)]).toEqual(before);
    commitAll(untracked, "chore: the root");
    expect((await planRecords(untracked, "pnpm test", VERSION)).blocked).toBeNull();

    // The three files stand as a setup wrote them, one of them staged, and no commit holds them: the plan is of the commit, which holds none, and names each.
    const cut = repository();
    for (const { path, text } of (await planRecords(cut, "pnpm test", VERSION)).files) write(cut, path, text ?? "");
    git(cut, "add", "agentory/README.md");
    before = [head(cut), tree(cut), status(cut)];
    plan = await planRecords(cut, "pnpm test", VERSION);
    expect(plan.files.map((file) => file.text === null)).toEqual([false, false, false]);
    expect(plan.blocked).toBe(differs(`agentory/README.md, agentory/config.json and ${WORKFLOW}`));
    await expect(setUpRecords(cut, "pnpm test", VERSION, plan.stamp)).rejects.toThrow("This checkout does not hold agentory/README.md");
    expect([head(cut), tree(cut), status(cut)]).toEqual(before);
    commitAll(cut, "chore: the place");
    expect((await planRecords(cut, "pnpm test", VERSION)).blocked).toBeNull();

    // The commit holds a link named `agentory`, which is the project's own there, and the checkout shows a root through it, in a folder outside the repository.
    const linked = temporaryRepository();
    cleanups.push(linked.remove);
    write(linked.base, "elsewhere/README.md", `${MARKER}\n`);
    write(linked.base, "elsewhere/config.json", '{ "Broad gate": "make check" }\n');
    symlinkSync(join(linked.base, "elsewhere"), join(linked.repo, "agentory"));
    write(linked.repo, WORKFLOW, "name: inspection\n");
    commitAll(linked.repo, "chore: a link and the workflow");
    expect(readRecordsPlace(linked.repo).root).toBe("agentory");
    plan = await planRecords(linked.repo, "pnpm test", VERSION);
    expect(plan.files.map((file) => file.path)).toEqual([WORKFLOW]);
    expect(plan.blocked).toBe(OWN);

    // The commit holds `agentory/README.md` itself as a link to a file outside the repository, which a clone does not get.
    const file = temporaryRepository();
    cleanups.push(file.remove);
    mkdirSync(join(file.repo, "agentory"));
    symlinkSync(join(linked.base, "elsewhere", "README.md"), join(file.repo, "agentory", "README.md"));
    write(file.repo, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(file.repo, WORKFLOW, "name: inspection\n");
    commitAll(file.repo, "chore: a link for the root's file");
    expect(readRecordsPlace(file.repo).root).toBe("agentory");
    expect((await planRecords(file.repo, "pnpm test", VERSION)).blocked).toBe(OWN);
  });

  it("blocks a plan where git holds a file of the place and the checkout does not: one staged and then deleted, one committed and then deleted, and one staged for removal; a setup of each leaves the index and the commit as they were", async () => {
    const staged = repository();
    write(staged, WORKFLOW, "name: theirs\n");
    git(staged, "add", WORKFLOW);
    rmSync(join(staged, WORKFLOW));
    // A hook that refuses: were the setup to reach its commit, its cleanup would take the person's staged file out of the index.
    standIn(join(staged, ".git/hooks/pre-commit"), "exit 1");
    const index = git(staged, "ls-files", "--stage");
    expect(index).toContain(WORKFLOW);
    let plan = await planRecords(staged, "pnpm test", VERSION);
    expect(plan.blocked).toBe(differs(WORKFLOW));
    await expect(setUpRecords(staged, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(differs(WORKFLOW));
    expect(git(staged, "ls-files", "--stage")).toBe(index);
    expect(status(staged)).toBe(`AD ${WORKFLOW}\n`);

    const gone = repository();
    write(gone, "agentory/README.md", `${MARKER}\n`);
    write(gone, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(gone, WORKFLOW, "name: inspection\n");
    commitAll(gone, "chore: the place");
    rmSync(join(gone, "agentory/config.json"));
    const before = head(gone);
    plan = await planRecords(gone, "pnpm test", VERSION);
    // The commit holds it, so it is kept and not written again.
    expect(plan.files[1]).toEqual({ path: "agentory/config.json", text: null });
    expect(plan.blocked).toBe(differs("agentory/config.json"));
    await expect(setUpRecords(gone, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(differs("agentory/config.json"));
    expect([head(gone), git(gone, "show", "HEAD:agentory/config.json"), status(gone)]).toEqual([before, '{ "Broad gate": "make check" }\n', " D agentory/config.json\n"]);

    const removed = repository();
    write(removed, WORKFLOW, "name: theirs\n");
    commitAll(removed, "ci: theirs");
    git(removed, "rm", "--quiet", WORKFLOW);
    plan = await planRecords(removed, "pnpm test", VERSION);
    expect(plan.blocked).toBe(differs(WORKFLOW));
    await expect(setUpRecords(removed, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(differs(WORKFLOW));
    expect(status(removed)).toBe(`D  ${WORKFLOW}\n`);
  });

  it("takes the root's name for the project's own where the commit holds a file below it that the checkout does not show, and blocks a plan of a new root below which a file stands or is staged that the commit does not hold", async () => {
    const repo = repository();
    write(repo, "agentory/notes.txt", "the project's\n");
    commitAll(repo, "docs: notes");
    rmSync(join(repo, "agentory"), { recursive: true });
    expect((await planRecords(repo, "pnpm test", VERSION)).blocked).toBe(OWN);
    // A file of the project's stands below the name, untracked: the commit holds nothing there, and the setup does not write a root around it.
    const untracked = repository();
    write(untracked, "agentory/notes.txt", "the project's\n");
    expect((await planRecords(untracked, "pnpm test", VERSION)).blocked).toBe(differs("agentory/notes.txt"));
    // A file git ignores below the name is named too.
    const cached = repository();
    write(cached, ".gitignore", "agentory/cache/\n");
    commitAll(cached, "chore: ignore the cache");
    write(cached, "agentory/cache/built.bin", "x\n");
    expect((await planRecords(cached, "pnpm test", VERSION)).blocked).toBe(differs("agentory/cache/built.bin"));
    // Staged alone and gone from the checkout, it is named the same.
    git(untracked, "add", "agentory/notes.txt");
    rmSync(join(untracked, "agentory"), { recursive: true });
    expect((await planRecords(untracked, "pnpm test", VERSION)).blocked).toBe(differs("agentory/notes.txt"));
    // Committed, the name is the project's own.
    git(untracked, "commit", "--quiet", "-m", "docs: more notes");
    expect((await planRecords(untracked, "pnpm test", VERSION)).blocked).toBe(OWN);
  });

  it("judges the root and the check by what the commit holds, and blocks a plan where the checkout holds a file of the place with other text: a marker, a check step and a config.json written in the checkout alone", async () => {
    // The commit's `agentory/README.md` is the project's own, and the checkout's copy opens with the marker, uncommitted.
    const marked = repository();
    write(marked, "agentory/README.md", "# Our agentory package\n");
    commitAll(marked, "docs: the agentory package");
    write(marked, "agentory/README.md", `${MARKER}\n`);
    let before = [head(marked), tree(marked), status(marked)];
    let plan = await planRecords(marked, "pnpm test", VERSION);
    // The plan is the commit's: `agentory/` is the project's own there, so the plan has no folder for the records.
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([[WORKFLOW, false]]);
    expect(plan.blocked).toBe(OWN);
    await expect(setUpRecords(marked, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(OWN);
    expect([head(marked), tree(marked), status(marked)]).toEqual(before);

    // Every part is committed, and the checkout's `config.json` holds another command than the commit's: nothing is left to write, and the plan is blocked all the same.
    const edited = repository();
    write(edited, "agentory/README.md", `${MARKER}\n`);
    write(edited, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    write(edited, WORKFLOW, "name: inspection\n");
    commitAll(edited, "chore: the place");
    expect((await planRecords(edited, "pnpm test", VERSION)).blocked).toBeNull();
    write(edited, "agentory/config.json", '{ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "make check" }\n');
    plan = await planRecords(edited, "pnpm test", VERSION);
    expect(plan.files.map((file) => file.text)).toEqual([null, null, null]);
    expect(plan.blocked).toBe(differs("agentory/config.json"));
    // The same text staged and the checkout put back: the index alone differs, and the plan names the file.
    git(edited, "add", "agentory/config.json");
    write(edited, "agentory/config.json", '{ "Broad gate": "make check" }\n');
    expect((await planRecords(edited, "pnpm test", VERSION)).blocked).toBe(differs("agentory/config.json"));

    // Git is told not to compare the file with the checkout, by either flag of its index entry, so its status reports no change: the checkout's text is another than the commit's all the same, and the plan names the file.
    for (const flag of ["skip-worktree", "assume-unchanged"]) {
      const flagged = repository();
      write(flagged, "agentory/README.md", `${MARKER}\n`);
      write(flagged, "agentory/config.json", '{ "Broad gate": "make check" }\n');
      write(flagged, WORKFLOW, "name: inspection\n");
      commitAll(flagged, "chore: the place");
      git(flagged, "update-index", `--${flag}`, "agentory/config.json");
      // The flag alone, over the commit's own text, blocks nothing.
      expect((await planRecords(flagged, "pnpm test", VERSION)).blocked).toBeNull();
      write(flagged, "agentory/config.json", '{ "Broad gate": "make all" }\n');
      expect(status(flagged)).toBe("");
      plan = await planRecords(flagged, "pnpm test", VERSION);
      expect(plan.files.map((file) => file.text)).toEqual([null, null, null]);
      expect(plan.blocked).toBe(differs("agentory/config.json"));
      // A link stands in the file's place, to a file outside the repository that holds the commit's text: a clone gets a file there, and the plan names the path.
      rmSync(join(flagged, "agentory/config.json"));
      write(flagged, "../elsewhere.json", '{ "Broad gate": "make check" }\n');
      symlinkSync(join(flagged, "../elsewhere.json"), join(flagged, "agentory/config.json"));
      expect(status(flagged)).toBe("");
      expect((await planRecords(flagged, "pnpm test", VERSION)).blocked).toBe(differs("agentory/config.json"));
    }
  });

  it("commits its own files alone, so a staged edit of a file of the project's stays staged, and reads the project's own agentory/README.md for whether it opens with the marker alone: edited, or with a marker staged alone, it blocks the plan", async () => {
    const repo = repository();
    write(repo, ".github/workflows/hygiene.yml", "name: hygiene\njobs:\n  lint:\n    steps:\n      - run: npm run lint\n");
    commitAll(repo, "chore: the project's own lint");
    // It is edited in the checkout and staged.
    write(repo, ".github/workflows/hygiene.yml", "name: hygiene\njobs:\n  lint:\n    steps:\n      - run: npm run lint -- --fix\n");
    git(repo, "add", ".github/workflows/hygiene.yml");
    const plan = await planRecords(repo, "pnpm test", VERSION);
    expect(plan.files.map((file) => [file.path, file.text === null])).toEqual([
      ["agentory/README.md", false],
      ["agentory/config.json", false],
      [WORKFLOW, false],
    ]);
    expect(plan.blocked).toBeNull();
    await setUpRecords(repo, "pnpm test", VERSION, plan.stamp);
    // The setup's commit holds its three files, and the person's edit stays staged.
    expect(git(repo, "show", "--name-only", "--format=", "HEAD").trim().split("\n")).toEqual([WORKFLOW, "agentory/README.md", "agentory/config.json"]);
    expect(status(repo)).toBe("M  .github/workflows/hygiene.yml\n");

    // The project's own README.md at the root's name: edited, and with the marker staged and the checkout put back.
    const edited = repository();
    write(edited, "agentory/README.md", "# Our agentory package\n");
    commitAll(edited, "docs: the agentory package");
    write(edited, "agentory/README.md", "# Our agentory package\n\nIt adds.\n");
    expect((await planRecords(edited, "pnpm test", VERSION)).blocked).toBe(OWN);
    const staged = repository();
    write(staged, "agentory/README.md", "# Our agentory package\n");
    commitAll(staged, "docs: the agentory package");
    write(staged, "agentory/README.md", `${MARKER}\n`);
    git(staged, "add", "agentory/README.md");
    write(staged, "agentory/README.md", "# Our agentory package\n");
    expect(readRecordsPlace(staged).root).toBeNull();
    expect((await planRecords(staged, "pnpm test", VERSION)).blocked).toBe(OWN);
  });

  it("keeps a root the commit holds and the checkout does not show, and blocks the plan in place of a second root: one removed and not staged, and one a sparse checkout leaves out", async () => {
    /** A repository whose commit holds a root at `agentory/` and Owlery's workflow of this version. */
    const rooted = (): string => {
      const repo = repository();
      write(repo, "agentory/README.md", `${MARKER}\n`);
      write(repo, "agentory/config.json", '{ "Broad gate": "make check" }\n');
      write(repo, WORKFLOW, workflowText(VERSION));
      commitAll(repo, "chore: the root and the workflow");
      return repo;
    };
    const kept = [
      { path: "agentory/README.md", text: null },
      { path: "agentory/config.json", text: null },
      { path: WORKFLOW, text: null },
    ];
    const says = differs("agentory/README.md and agentory/config.json");

    const removed = rooted();
    rmSync(join(removed, "agentory"), { recursive: true });
    let before = [head(removed), tree(removed), status(removed)];
    let plan = await planRecords(removed, "pnpm test", VERSION);
    expect(plan.files).toEqual(kept);
    expect(plan.blocked).toBe(says);
    await expect(setUpRecords(removed, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says);
    expect([head(removed), tree(removed), status(removed)]).toEqual(before);
    // Restored, the repository holds every part again.
    git(removed, "checkout", "--quiet", "--", "agentory");
    expect((await planRecords(removed, "pnpm test", VERSION)).blocked).toBeNull();

    // A sparse checkout of everything but `agentory/`: git reports no change, and the checkout shows no root.
    const sparse = rooted();
    git(sparse, "sparse-checkout", "set", "--no-cone", "/*", "!/agentory/");
    expect([existsSync(join(sparse, "agentory")), status(sparse)]).toEqual([false, ""]);
    before = [head(sparse), tree(sparse)];
    plan = await planRecords(sparse, "pnpm test", VERSION);
    expect(plan.files).toEqual(kept);
    expect(plan.blocked).toBe(says);
    await expect(setUpRecords(sparse, "pnpm test", VERSION, plan.stamp)).rejects.toThrow(says);
    expect([head(sparse), tree(sparse), status(sparse)]).toEqual([...before, ""]);

    // A cone of `.github` alone, which leaves the root out the same way.
    const cone = rooted();
    git(cone, "sparse-checkout", "set", "--cone", ".github");
    expect(existsSync(join(cone, "agentory"))).toBe(false);
    plan = await planRecords(cone, "pnpm test", VERSION);
    expect(plan.files).toEqual(kept);
    expect(plan.blocked).toBe(says);
  });
});

describe("whether a commit holds no records root", () => {
  it("reads the commit and not the checkout: none where no `README.md` stands there or it opens with no marker, one where it opens with one, and never none where git cannot read the commit (H3 of #927)", async () => {
    const repo = repository();
    const bare = head(repo);
    write(repo, "agentory/README.md", "# A project's own folder\n");
    commitAll(repo, "add a folder");
    const own = head(repo);
    write(repo, "agentory/README.md", `${MARKER}\n`);
    expect(await rootlessAt(repo, own)).toBe(true);
    commitAll(repo, "add the place");
    const rooted = head(repo);
    expect([await rootlessAt(repo, bare), await rootlessAt(repo, rooted), await rootlessAt(repo, "0".repeat(40))]).toEqual([true, false, false]);
  });
});
