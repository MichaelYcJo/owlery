// layer: app
// The archive that removes a work item's folder and its restore, in the
// built app: the archive dialog that opens on "Remove the folder" and names
// what the archive keeps, the ignored folder it leaves out with its size
// and its box "Keep", and what it frees; the archived screen's mark of a
// line whose folder was removed and that line's menu; the delete dialog and the repository's
// removal dialog, which name the folder the archive kept the files in; and
// the restore dialog, which names the folder the worktree comes back to,
// what it puts back and the hook git runs, and puts it back. The archive that keeps the folder
// stands in ./menu-dialogs.test.ts. One start of the app serves the case
// (./menus-app.ts, `startApp`).
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { app, clone, dialogClosed, dialogOpen, INBOX, line, menuGone, menuItems, menuShown, order, pressItem, repository, rightPress, says, SIDEBAR, startApp, value } from "./menus-app";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

describe("the archive that removes a work item's folder, in the built app", () => {
  startApp();

  /** The lines of the screen that lists a repository's archived work items. */
  const ARCHIVED = "#archived-lines";
  /** What a dialog names of a loss under an element: each heading with the rows under it, each row by its parts. */
  const lossIn = (id: string): Promise<[string, string[][]][]> => value(`[...document.querySelectorAll("#${id} section")].map((section) => [section.querySelector("h3").textContent, [...section.querySelectorAll("li")].map((item) => [...item.children].map((part) => part.textContent))])`);
  /** The rows of the ignored folders the archive dialog leaves out: each one's path, its size and whether its box "Keep" is checked. */
  const leftOut = (): Promise<[string, string, boolean][]> => value(`[...document.querySelectorAll("#archive-left-out li")].map((item) => [item.querySelector(".path").textContent, item.querySelector(".size").textContent, item.querySelector("input").checked])`);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);

  it("removes the folder at Archive, keeping the untracked file and leaving out the ignored folder it names with its size, which a check of Keep keeps; marks the archived line Folder removed; names the archive's folder in the delete dialog and the repository's removal dialog; and at Restore puts the worktree back at its folder with the untracked file, and the inbox lists it again", async () => {
    const worktree = join(clone.root, "project", "second-item");
    const store = join(app.userData, "run", "archives", "2");
    // An untracked file the archive keeps, and an ignored folder it leaves out, ignored through the repository's own exclude file, which every worktree of it reads.
    writeFileSync(join(worktree, "notes.txt"), "kept by the archive\n");
    appendFileSync(join(clone.repo, ".git", "info", "exclude"), "cache/\n");
    mkdirSync(join(worktree, "cache"));
    writeFileSync(join(worktree, "cache", "big.bin"), Buffer.alloc(64 * 1024));

    await rightPress(line(SIDEBAR, 2));
    await menuShown();
    await pressItem("Archive");
    await menuGone();
    await dialogOpen("sessions-dialog");
    expect(await text("sessions-head")).toBe("Archive Second item");
    // The dialog opens on "Remove the folder", with the keyboard on the button that ends nothing.
    expect(await value<boolean[]>(`[document.getElementById("archive-remove").checked, document.getElementById("archive-keep").checked]`)).toEqual([true, false]);
    expect(await value<string>(`document.activeElement.id`)).toBe("sessions-cancel");
    await says("sessions-says", "An archive ends the work item's running sessions and keeps its work in Owlery's run folder, then removes its folder to free the disk. Its branch stays, and a restore puts the folder back as it was and runs the setup again.");
    expect(await text("archive-keeps")).toBe("Keeps 1 untracked file.");
    // `du` measures the folder in blocks of the file system, so its size is read as kilobytes of some count.
    expect(await leftOut()).toEqual([["cache/", expect.stringMatching(/^\d+ KB$/), false]]);
    expect(await text("archive-frees")).toMatch(/^Frees about [\d.]+ (KB|MB)\.$/);
    // The running shell of the work item is named among what the archive ends.
    expect(await value<string[]>(`[...document.querySelectorAll("#sessions-list li")].map((item) => item.textContent)`)).toEqual(["Shell"]);
    // A check of Keep counts the folder among the ignored files kept, and its taking back leaves it out again.
    await app.click("#archive-left-out input");
    await says("archive-keeps", "Keeps 1 untracked file and 1 ignored file.");
    await app.click("#archive-left-out input");
    await says("archive-keeps", "Keeps 1 untracked file.");
    await app.click("#sessions-submit");
    await dialogClosed("sessions-dialog");
    await app.until(`!document.querySelector('${line(SIDEBAR, 2)}')`, "the archived work item's line gone from the sidebar");
    expect(await order(INBOX)).toEqual([1]);
    // The folder is gone, its branch stays, and the store holds the untracked file.
    expect([existsSync(worktree), git(clone.repo, "branch", "--list", "owlery/second-item").trim(), existsSync(join(store, "manifest.json"))]).toEqual([false, "owlery/second-item", true]);

    // The archived screen marks the line of a work item whose folder an archive removed.
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    await pressItem("Show archived work items");
    await menuGone();
    await app.until(`document.querySelector('${line(ARCHIVED, 2)} .folder-removed')`, "the mark of the removed folder on the archived line");
    expect(await value<string>(`document.querySelector('${line(ARCHIVED, 2)} .folder-removed').textContent`)).toBe("Folder removed");

    // The delete dialog names the archive's folder in the worktree's place, and the untracked file it keeps, which a delete would lose.
    // The line's menu holds nothing that reaches the folder that is gone, and says that a restore puts it back.
    await rightPress(line(ARCHIVED, 2));
    await menuShown();
    expect(await menuItems()).toEqual(["Restore", "Copy branch name", "Delete"]);
    await pressItem("Delete");
    await menuGone();
    await dialogOpen("delete-dialog");
    await says("delete-says", "A delete would lose the work named below. It runs only with Force delete checked.");
    expect(await lossIn("delete-loss")).toEqual([
      ["The branch and the archive's folder removed from disk", [["owlery/second-item"], [store]]],
      ["1 untracked file", [["notes.txt"]]],
    ]);
    await app.click("#delete-cancel");
    await dialogClosed("delete-dialog");

    // The repository's removal without its delete choice names the archive's folder as staying.
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    await pressItem("Remove");
    await menuGone();
    await dialogOpen("remove-dialog");
    await app.until(`document.getElementById("remove-says").textContent.includes(${JSON.stringify(store)})`, "the archive's folder in the removal's dialog");
    expect(await text("remove-says")).toContain(`The files an archive kept when it removed a work item's folder stay too, in ${store}.`);
    await app.click("#remove-cancel");
    await dialogClosed("remove-dialog");
    expect(existsSync(store)).toBe(true);

    // The archived screen's main button opens the restore dialog, which names the folder, what it puts back and the hook git runs as it makes the folder.
    const hook = join(realpathSync(clone.repo), ".git", "hooks", "post-checkout");
    standIn(hook, `echo "$PWD" > '${join(app.userData, "hooked.txt")}'`);
    await app.click(line(ARCHIVED, 2));
    await app.click("#archived-open-work-item");
    await dialogOpen("restore-dialog");
    expect(await text("restore-head")).toBe("Restore Second item");
    await says("restore-lead", "The worktree comes back at the folder it had:");
    expect(await value<string[]>(`[document.getElementById("restore-folder").textContent, document.getElementById("restore-puts").textContent, String(document.getElementById("restore-moved").hidden)]`)).toEqual([worktree, "Puts back 1 untracked file.", "true"]);
    expect(await value<string[]>(`["restore-hook-says", "restore-hook"].map((id) => document.getElementById(id)).map((element) => element.hidden ? "" : element.textContent)`)).toEqual(["As it makes the folder, git runs your hooks, which can run files of the branch:", hook]);
    expect(existsSync(join(app.userData, "hooked.txt"))).toBe(false);
    expect(await value<string>(`document.activeElement.id`)).toBe("restore-cancel");
    await app.click("#restore-submit");
    await dialogClosed("restore-dialog");
    await app.until(`document.querySelector('${line(SIDEBAR, 2)}')`, "the restored work item's line in the sidebar");
    expect(await order(ARCHIVED)).toEqual([]);
    // The worktree stands at its folder again with the kept file, the folder left out stays out, and the store is gone.
    expect([readFileSync(join(worktree, "notes.txt"), "utf8"), existsSync(join(worktree, "cache")), existsSync(store)]).toEqual(["kept by the archive\n", false, false]);
    expect(git(worktree, "branch", "--show-current").trim()).toBe("owlery/second-item");
    expect(readFileSync(join(app.userData, "hooked.txt"), "utf8").trim()).toBe(realpathSync(worktree));
    // The inbox lists it again.
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelectorAll('${INBOX} button[data-work-item]').length === 2`, "the inbox listing both work items");
    expect(await order(INBOX)).toEqual([1, 2]);
  });
});
