// layer: app
// A work item whose worktree holds a submodule, in the built app: its delete
// dialog names the submodule that goes with the folder and deletes a clean
// one without the person's force, and names a file changed inside one that
// git's settings hide, which waits for "Force delete". Its Changes tab names,
// on the changes not staged, the submodule with the file changed inside it,
// its Files tab marks the submodule changed, and neither runs a program its
// configuration names. One start of the app
// serves the cases (./menus-app.ts, `startApp`), which run in the order they
// stand in.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NOTHING_READ, answered } from "./answered-acts";
import { app, clone, create, dialogClosed, dialogOpen, line, menuGone, menuShown, pressItem, rightPress, says, second, SIDEBAR, startApp, value } from "./menus-app";
import { git } from "./repositories";
import { SUB, adds, gitDirectory, initializes, library, plants } from "./submodule-worktrees";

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

  it("shows on the changes not staged a submodule whose file alone changed, with the file under it and no control to stage it, and runs nothing its configuration names, and marks it changed in the Files tab; once its commit moved it is staged there, the keyboard goes on to the next control, and \"Open file\" of it says that it is a folder (W1, W4, W5, W7)", async () => {
    const { worktree } = await made("Edits a library", "edits-a-library");
    const sub = join(worktree, SUB);
    const ran = plants(cleanups, sub);
    writeFileSync(join(sub, "a.txt"), "changed\n");
    writeFileSync(join(worktree, "a-note.txt"), "note\n");
    const place = `#changes .diff-file[data-path="${SUB}"]`;
    /** Whether a head of the tab holds the control that stages its whole file. */
    const stages = (selector: string): string => `!!document.querySelector('${selector} .file-head button[data-index-act="stage"]')`;
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the work item's Changes tab");
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "unstaged"; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`document.querySelector('${place} .inside li') && ${NOTHING_READ}`, "the submodule's place, drawn");
    /** The place's status, the files under it, whether it holds the control that stages it, a line of a hunk and "Open file". */
    const drawn = (): Promise<unknown> => value(`(() => { const file = document.querySelector('${place}'); return [file.querySelector(".file-head .status").textContent, [...file.querySelectorAll(".inside li")].map((row) => [row.querySelector(".status").textContent, row.querySelector(".path").textContent]), ${stages(place)}, file.querySelector(".cm-line") !== null, [...file.querySelectorAll(".file-head button.quiet")].some((button) => button.textContent === "Open file")]; })()`);
    expect(await drawn()).toEqual(["Modified", [["Modified", "a.txt"]], false, false, false]);
    expect(await value(stages(`#changes .diff-file[data-path="a-note.txt"]`))).toBe(true);
    expect(ran()).toEqual([]);

    /** Waits for the submodule's row in the Files tab with a mark, and gives the mark's letter and the row's words. */
    const row = async (): Promise<unknown> => {
      const at = `document.querySelector('#files .tree-row[data-path="${SUB}"]')`;
      await app.until(`${at}?.querySelector(".mark")`, "the submodule's row in the Files tab with its mark");
      return value(`[${at}.querySelector(".mark").textContent, ${at}.getAttribute("aria-label")]`);
    };
    const MARKED = ["M", "sub, changed, a repository"];
    await app.click("#place-tabs .tab.files .label");
    expect(await row()).toEqual(MARKED);
    expect(ran()).toEqual([]);
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`!document.getElementById("changes").hidden && document.querySelector('${place} .inside li') && ${NOTHING_READ}`, "the submodule's place in the Changes tab again");

    /** Commits a file inside the submodule, so its commit moves while `a.txt` stays changed, and has the tab read that. The git is a person's, and runs what the configuration names. */
    const moves = async (path: string): Promise<void> => {
      writeFileSync(join(sub, path), "moved\n");
      git(sub, "add", path);
      git(sub, "commit", "--quiet", "-m", path);
      ran();
      await app.click("#changes .changes-bar button.quiet");
      await app.until(`${stages(place)} && document.querySelector('${place} .cm-line.diff-added') && ${NOTHING_READ}`, "the submodule's place with the hunk of its commit and its control");
    };
    /** Presses a control of the submodule's place with the keyboard on it, and waits for the place without a control and the keyboard on the control of the file before it. */
    const pressed = async (control: string): Promise<void> => {
      await answered(app, "stage", () => app.evaluate(`(() => { const control = document.querySelector('${place} ${control} button[data-index-act="stage"]'); control.focus(); control.click(); })()`));
      // The index is read for the link, since the settings the case before gave the repository hide a submodule from every diff.
      expect(git(worktree, "ls-files", "--stage", "--", SUB)).toBe(`160000 ${git(sub, "rev-parse", "HEAD").trim()} 0\t${SUB}\n`);
      await app.until(`!(${stages(place)}) && document.querySelector('${place} .inside li') && ${NOTHING_READ} && document.activeElement?.closest(".diff-file")?.dataset.path === "a-note.txt"`, "the submodule's place without the control, and the keyboard on the control of the file before it");
    };
    await moves("b.txt");
    expect(await drawn()).toEqual(["Modified", [["Modified", "a.txt"]], true, true, true]);
    expect(ran()).toEqual([]);
    await pressed(".file-head");
    // The hunk's own control stages the same link, and goes with the hunk.
    await moves("c.txt");
    await pressed(".cm-line.diff-hunk");

    await moves("d.txt");
    await app.evaluate(`[...document.querySelectorAll('${place} .file-head button.quiet')].find((button) => button.textContent === "Open file").click()`);
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "${SUB}" && document.querySelector("#files .file-not-drawn")`, "what the Files tab says of the submodule");
    expect([await value(`document.querySelector("#files .file-not-drawn").textContent`), await row()]).toEqual(["sub is a folder, as a submodule is, so the tab draws no lines of it.", MARKED]);
  });
});
