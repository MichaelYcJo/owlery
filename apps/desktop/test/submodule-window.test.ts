// layer: app
// A work item whose worktree holds a submodule, in the built app: its delete
// dialog names the submodule that goes with the folder and deletes a clean
// one without the person's force, and names a file changed inside one that
// git's settings hide, which waits for "Force delete". One start of the app
// serves the cases (./menus-app.ts, `startApp`), which run in the order they
// stand in.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app, clone, create, dialogClosed, dialogOpen, line, menuGone, menuShown, pressItem, rightPress, says, second, SIDEBAR, startApp, value } from "./menus-app";
import { git } from "./repositories";
import { SUB, adds, gitDirectory, initializes, library } from "./submodule-worktrees";

describe("a work item whose worktree holds a submodule, in the built app", () => {
  startApp();

  const cleanups: (() => unknown)[] = [];
  beforeAll(() => adds(second.repo, library(cleanups)));
  afterAll(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  /** Creates a work item of the repository that holds the submodule and makes the submodule ready in its worktree, as a person does in a terminal, and gives its id and its worktree. */
  async function made(name: string, slug: string): Promise<{ id: number; worktree: string }> {
    const id = await create(name, second.repo);
    const worktree = join(clone.root, "second", slug);
    initializes(worktree);
    return { id, worktree };
  }
  /** Opens a work item's delete dialog from its menu, and waits for the loss in it. */
  async function opens(id: number): Promise<void> {
    await rightPress(line(SIDEBAR, id));
    await menuShown();
    await pressItem("Delete");
    await menuGone();
    await dialogOpen("delete-dialog");
    await app.until(`document.querySelector("#delete-loss section")`, "the loss in the delete dialog");
  }
  const loss = (): Promise<[string, string[]][]> => value(`[...document.querySelectorAll("#delete-loss section")].map((section) => [section.querySelector("h3").textContent, [...section.querySelectorAll("li")].map((item) => item.textContent)])`);
  /** Whether "Force delete" is hidden, and whether Delete is off. */
  const controls = (): Promise<[boolean, boolean]> => value(`[document.getElementById("delete-force-label").hidden, document.getElementById("delete-submit").disabled]`);

  it("names a clean submodule under a head of its own, asks for no force, and at Delete removes the folder, its git directory and its branch (D5)", async () => {
    const { id, worktree } = await made("Holds a library", "holds-a-library");
    const at = gitDirectory(worktree);
    await opens(id);
    expect(await loss()).toEqual([
      ["The branch and the folder removed from disk", ["owlery/holds-a-library", worktree]],
      ["1 submodule, which goes with the folder", [SUB]],
    ]);
    await says("delete-says", "A delete removes the work item's worktree and its local branch, and takes the work item off Owlery's lists.");
    expect(await controls()).toEqual([true, false]);
    await app.click("#delete-submit");
    await dialogClosed("delete-dialog");
    await app.until(`!document.querySelector('${line(SIDEBAR, id)}')`, "the deleted work item's line gone from the sidebar");
    expect([existsSync(worktree), existsSync(at), git(second.repo, "branch", "--list", "owlery/*")]).toEqual([false, false, ""]);
  });

  it("names a file changed inside a submodule whose changes git's settings hide, and keeps Delete off until Force delete is checked (D1)", async () => {
    const { id, worktree } = await made("Changes a library", "changes-a-library");
    git(worktree, "config", "diff.ignoreSubmodules", "all");
    git(worktree, "config", `submodule.${SUB}.ignore`, "all");
    writeFileSync(join(worktree, SUB, "a.txt"), "changed\n");
    expect(git(worktree, "status", "--porcelain")).toBe("");
    await opens(id);
    expect(await loss()).toEqual([
      ["The branch and the folder removed from disk", ["owlery/changes-a-library", worktree]],
      ["1 file with changes that are not committed", ["sub/a.txt"]],
      ["1 submodule, which goes with the folder", [SUB]],
    ]);
    expect(await controls()).toEqual([false, true]);
    await app.click("#delete-force");
    expect(await controls()).toEqual([false, false]);
    await app.click("#delete-submit");
    await dialogClosed("delete-dialog");
    await app.until(`!document.querySelector('${line(SIDEBAR, id)}')`, "the deleted work item's line gone from the sidebar");
    expect(existsSync(worktree)).toBe(false);
  });
});
