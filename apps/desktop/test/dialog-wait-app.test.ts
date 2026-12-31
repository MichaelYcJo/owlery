// layer: app
// The dialogs of a rename, an archive, a delete and a repository's removal
// while the daemon has not answered them, in the built app
// (`src/renderer/dialog-wait.ts`, #2198's `frame/design.md` S7 and S11): a
// rename pressed while the person's commit is held by a hook of the
// repository says that it waits, and is made once the hook ends. In a window
// shorter than the dialog, the words and a refusal stand in sight over the
// buttons at the top of the dialog's scroll (round 3, finding 2). The other
// cases keep the daemon's answers back in the page (./late-answers.ts), so an
// answer comes when the case hands it over and not at the machine's pace. The
// app starts once, in the background, on a repository of real git with one
// stored work item whose records name its branch. No case reaches GitHub.
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { LEAST_WIDTH, WINDOW_SIZE } from "../src/main/window-size";
import { WAITING_ACTS, WAIT_SAYS_MS, waitSays } from "../src/renderer/dialog-wait";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { LATE, lateAnswers } from "./late-answers";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

const LINE = '#repositories button[data-work-item="1"]';
const OLD = "owlery/stored";
const NEW = "owlery/named-while-it-commits";
const DIRECTORY = "agentory/threads/1798667263-stored";

/** A dialog that says that it waits: the names its elements stand under, its act's words, how the status line names its act, the request it sends, and how it opens with its button ready to press. */
interface Waiting {
  name: string;
  says: string;
  named: string;
  sends: string;
  open: () => Promise<void>;
  /** Makes the button ready to press again after a refusal, where the dialog asks for anything then. */
  again?: () => Promise<void>;
}

describe("a dialog whose act the daemon has not answered, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let worktree: string;
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const { keep, answerKept, sent, countAnew } = lateAnswers(() => app);
  const text = (id: string): string => `document.getElementById(${JSON.stringify(id)}).textContent`;
  const isOpen = (name: string): string => `document.getElementById(${JSON.stringify(`${name}-dialog`)}).open`;
  const button = (name: string): string => `document.getElementById(${JSON.stringify(`${name}-submit`)})`;

  const pick = async (label: string): Promise<void> => {
    await app.until(`document.querySelector('[role="menu"]')`, "the menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === ${JSON.stringify(label)}).click()`);
  };
  /** Ticks "Force delete", which the delete of the stored work item asks for since no other branch has its commit. The dialog reads the loss again and takes the tick away at each refusal. */
  const force = async (): Promise<void> => {
    await app.until(`${isOpen("delete")} && !document.getElementById("delete-force-label").hidden && !document.getElementById("delete-force").checked`, "the dialog delete, with what the delete loses");
    // The end of the scroll, where the box stands whole over the foot.
    await value(`document.getElementById("delete-dialog").scrollTop = 1e6`);
    await app.click("#delete-force");
  };
  const ofWorkItem = (label: string, name: string) => async (): Promise<void> => {
    await app.click(LINE, { button: "right" });
    await pick(label);
    if (name === "delete") await force();
    await app.until(`${isOpen(name)} && !${button(name)}.disabled`, `the dialog ${name}, with its button on`);
  };
  const DIALOGS: Waiting[] = [
    { name: "rename", says: waitSays(WAITING_ACTS.rename), named: 'The rename of "Stored"', sends: "renameWorkItem", open: ofWorkItem("Rename", "rename") },
    { name: "sessions", says: waitSays(WAITING_ACTS.archive), named: 'The archive of "Stored"', sends: "archiveWorkItem", open: ofWorkItem("Archive", "sessions") },
    { name: "delete", says: waitSays(WAITING_ACTS.delete), named: 'The delete of "Stored"', sends: "deleteWorkItem", open: ofWorkItem("Delete", "delete"), again: force },
    {
      name: "remove",
      says: waitSays(WAITING_ACTS.remove),
      named: 'The removal of "project"',
      sends: "removeRepository",
      open: async () => {
        await app.click('#repositories section[data-repository="1"] .repository-menu');
        await pick("Remove");
        await app.until(`${isOpen("remove")} && !${button("remove")}.disabled`, "the dialog remove, with its button on");
      },
    },
  ];
  const RENAME = DIALOGS[0]!;

  /** Has the page keep a request from the daemon, so nothing but the case answers it. */
  const swallow = (type: string): Promise<unknown> => value(`window.__late.swallow = [${JSON.stringify(type)}]`);
  /** Hands the page the daemon's refusal of the last request of the type it sent. */
  const refuse = (type: string, message: string): Promise<unknown> => value(`window.__late.hand(JSON.stringify({ type: "error", message: ${JSON.stringify(message)}, requestId: window.__late.sent.findLast((each) => each.type === ${JSON.stringify(type)}).requestId }))`);
  /** Presses a dialog's button and waits for the words that it waits. */
  const waits = async ({ name, says }: Waiting): Promise<void> => {
    await app.click(`#${name}-submit`);
    await app.until(`${text(`${name}-waits`)} === ${JSON.stringify(says)}`, `the words that the dialog ${name} waits`);
  };

  beforeAll(async () => {
    made = temporaryRepository("project");
    worktree = join(made.root, "stored");
    git(made.repo, "worktree", "add", "--quiet", "-b", OLD, worktree);
    mkdirSync(join(worktree, DIRECTORY), { recursive: true });
    writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(worktree, DIRECTORY, "routing.md"), `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${OLD} |\n`);
    git(worktree, "add", "-A");
    git(worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(made.base, "shell"), "exit 0");
    const stored = { id: 1, title: "Stored", branch: OLD, worktree, createdAt: Date.now() - 3_600_000, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null };
    const repositories = [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 3_600_000, groups: [], workItems: [stored] }];
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { inspectMain: true, writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories })) });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.evaluate(LATE);
    await app.until(`document.querySelector('${LINE}')`, "the stored work item's line");
  }, 120_000);

  afterEach(async () => {
    const errors = await value(`window.__late.errors.splice(0)`);
    await value(`Object.assign(window.__late, { keep: [], kept: [], swallow: [] })`);
    expect(errors, "the errors the page's code threw").toEqual([]);
  });
  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  for (const dialog of DIALOGS) {
    const { name, named, sends } = dialog;
    it(`says in the dialog ${name}, in the place of its refusal, that the act waits, with its button off, until the answer (S11)`, async () => {
      await swallow(sends);
      await countAnew();
      await dialog.open();
      expect(await value(text(`${name}-waits`))).toBe("");
      // Where the dialog and each of its two buttons stand, which the words may not move under the pointer.
      const boxes = (): Promise<number[][]> => value(`["dialog", "cancel", "submit"].map((part) => document.getElementById(${JSON.stringify(name)} + "-" + part).getBoundingClientRect()).map(({ top, bottom, left, right }) => [top, bottom, left, right])`);
      const before = await boxes();
      await waits(dialog);
      expect([await value(`${button(name)}.disabled`), await value(isOpen(name)), await boxes()]).toEqual([true, true, before]);
      // A second press sends no second request.
      await value(`${button(name)}.click()`);
      await value(FRAMES_PAST);
      expect(await sent(sends)).toHaveLength(1);
      await refuse(sends, "Refused by the case.");
      await app.until(`${text(`${name}-error`)} === "Refused by the case."`, "the refusal");
      expect(await value(text(`${name}-waits`))).toBe("");
      await dialog.again?.();
      await app.until(`!${button(name)}.disabled`, "the button on again");
      // A refusal of one line leaves them where they stood too.
      expect(await boxes()).toEqual(before);

      // Pressed again and closed meanwhile, the next opening says nothing of that wait, and the refusal stands in the status line.
      await waits(dialog);
      expect(await value(text(`${name}-error`))).toBe("");
      const closes = async (): Promise<void> => {
        await app.click(`#${name}-cancel`);
        await app.until(`!${isOpen(name)}`, "the dialog closed");
      };
      await closes();
      await dialog.open();
      expect([await value(text(`${name}-waits`)), await value(text(`${name}-error`))]).toEqual(["", ""]);
      await closes();
      await refuse(sends, "Refused once closed.");
      await app.until(`${text("status")} === ${JSON.stringify(`${named}: Refused once closed.`)}`, "the refusal in the status line, with the act and what it was asked of");
      expect(await value(isOpen(name))).toBe(false);
    });
  }

  for (const name of ["delete", "remove"]) {
    it(`keeps the words that the act waits, and its refusal, in sight over the buttons of the dialog ${name} where it is taller than the window and stands at the top of its scroll, and scrolls a refusal of many lines in its own place (#2198, round 3 finding 2)`, async () => {
      const dialog = DIALOGS.find((each) => each.name === name)!;
      const contentSize = async (width: number, height: number): Promise<void> => {
        await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setContentSize(${String(width)}, ${String(height)})`);
        await app.until(`innerWidth === ${String(width)} && innerHeight === ${String(height)}`, `the window ${String(width)} by ${String(height)}`);
      };
      /** Whether the dialog scrolls and stands at its top, and whether the place stands whole between the dialog's upper edge and its button's. */
      const seen = (place: string): Promise<{ scrolls: boolean; top: number; whole: boolean }> => value(`(() => {
        const dialog = document.getElementById(${JSON.stringify(`${name}-dialog`)});
        const box = document.getElementById(${JSON.stringify(`${name}-${place}`)}).getBoundingClientRect();
        return { scrolls: dialog.scrollHeight > dialog.clientHeight, top: dialog.scrollTop, whole: box.height > 0 && box.top >= dialog.getBoundingClientRect().top && box.bottom <= ${button(name)}.getBoundingClientRect().top };
      })()`);
      const loose = join(worktree, "loose");
      mkdirSync(loose);
      for (let at = 0; at < 12; at++) writeFileSync(join(loose, `file-${String(at)}.txt`), "loose\n");
      try {
        await contentSize(LEAST_WIDTH, 600);
        await swallow(dialog.sends);
        if (name === "remove") {
          await dialog.open();
          await app.click("#remove-delete");
          await app.until(`!document.getElementById("remove-force-label").hidden && document.querySelector("#remove-losses .loss")`, "what the deletes would lose");
          await value(`document.getElementById("remove-dialog").scrollTop = 1e6`);
          await app.click("#remove-force");
          await app.until(`!${button(name)}.disabled`, "the button on");
        } else await dialog.open();
        await value(`document.getElementById(${JSON.stringify(`${name}-dialog`)}).scrollTop = 0`);
        // Until then nothing covers what the dialog names down to its buttons, so a list that goes on is seen to.
        const [cancelTop, covered] = await value<[number, boolean]>(`(() => {
          const button = document.getElementById(${JSON.stringify(`${name}-cancel`)});
          const { top, left } = button.getBoundingClientRect();
          return [top, button.parentElement.contains(document.elementFromPoint(left, top - 24))];
        })()`);
        expect(covered).toBe(false);
        await waits(dialog);
        expect(await value(`document.getElementById(${JSON.stringify(`${name}-cancel`)}).getBoundingClientRect().top`)).toBe(cancelTop);
        expect(await seen("waits")).toEqual({ scrolls: true, top: 0, whole: true });
        await refuse(dialog.sends, "Refused by the case.");
        await app.until(`${text(`${name}-error`)} === "Refused by the case."`, "the refusal");
        // The dialog reads the losses again at a refusal, and is tall again once it names them.
        await app.until(`document.querySelector(${JSON.stringify(`#${name}-dialog .loss`)})`, "what is lost, read again");
        await value(FRAMES_PAST);
        expect(await seen("error")).toEqual({ scrolls: true, top: 0, whole: true });
        // A refusal that quotes a git of many lines stays in its place, which scrolls, and the dialog's heading stays in sight.
        const lines = await value<{ stays: boolean; scrolls: boolean; above: boolean; reached: boolean }>(`(async () => {
          const refusal = document.getElementById(${JSON.stringify(`${name}-error`)});
          refusal.textContent = "One word after another. ".repeat(80);
          await ${FRAMES_PAST};
          const place = refusal.parentElement;
          const scrolled = document.getElementById(${JSON.stringify(`${name}-dialog`)});
          // The refusal is in sight where it stands, so it moves no scroll the person made.
          const stays = scrolled.scrollTop === 0;
          // A box that stands behind the place, as tall as the place now is, comes to stand above it as the keyboard's focus reaches it.
          const box = document.getElementById(${JSON.stringify(`${name}-force`)});
          box.disabled = false;
          box.closest("label").hidden = false;
          scrolled.scrollTop += box.getBoundingClientRect().bottom - (place.getBoundingClientRect().top + 40);
          const behind = box.getBoundingClientRect().bottom > place.getBoundingClientRect().top;
          box.focus();
          await ${FRAMES_PAST};
          const reached = behind && box.getBoundingClientRect().bottom <= place.getBoundingClientRect().top;
          scrolled.scrollTop = 0;
          return { stays, reached, scrolls: place.scrollHeight > place.clientHeight, above: place.getBoundingClientRect().top > document.getElementById(${JSON.stringify(`${name}-head`)}).getBoundingClientRect().bottom };
        })()`);
        expect(lines).toEqual({ stays: true, scrolls: true, above: true, reached: true });
      } finally {
        await app.click(`#${name}-cancel`);
        await contentSize(WINDOW_SIZE.width, WINDOW_SIZE.height);
        rmSync(loose, { recursive: true });
      }
    });
  }

  it("says nothing of a wait where the answer comes at once, also once the second is over (S11)", async () => {
    await swallow(RENAME.sends);
    await RENAME.open();
    // The page answers the request in the task after it was sent, so no pace of the machine stands between the two.
    await value(`(() => {
      window.__said = [];
      new MutationObserver(() => window.__said.push(${text("rename-waits")})).observe(document.getElementById("rename-waits"), { childList: true, characterData: true, subtree: true });
      ${button("rename")}.click();
      const { requestId } = window.__late.sent.findLast((message) => message.type === ${JSON.stringify(RENAME.sends)});
      setTimeout(() => window.__late.hand(JSON.stringify({ type: "done", requestId })), 0);
    })()`);
    await app.until(`!${isOpen("rename")}`, "the rename dialog closed by its answer");
    // A wait that measures time on purpose: the words of a wait nothing ended come within it.
    await pause(WAIT_SAYS_MS + 500, "words of a wait that was not ended");
    expect(await value(`window.__said.filter((said) => said !== "")`)).toEqual([]);
  });

  it("waits in the rename dialog for the person's commit a hook holds, and is made once the hook ends: the index holds no record as deleted, and the branch of the new name holds the commit (S7, S11)", async () => {
    const [holds, goes] = [join(made.base, "hook-holds"), join(made.base, "hook-goes")];
    mkdirSync(join(made.repo, ".git", "hooks"), { recursive: true });
    standIn(join(made.repo, ".git", "hooks", "pre-commit"), `touch '${holds}'; while [ ! -e '${goes}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    writeFileSync(join(worktree, "by-hand.txt"), "By hand\n");
    git(worktree, "add", "by-hand.txt");
    // The person's commit, from the commit bar of the work item's Changes tab.
    await app.click(LINE);
    await app.until(`!document.getElementById("work-item-view").hidden`, "the work item's view");
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .commit-bar textarea[data-commit-message]")`, "the commit bar of the Changes tab");
    await value(`document.querySelector("#changes .commit-bar textarea[data-commit-message]").focus()`);
    await app.type("#changes .commit-bar textarea[data-commit-message]", "By hand");
    await app.click('#changes .commit-bar button[data-hand-act="commit"]');
    await until(() => (existsSync(holds) ? true : undefined), "the person's commit, held by its hook");

    await RENAME.open();
    await value(`document.getElementById("rename-title").select()`);
    await app.type("#rename-title", "Named while it commits");
    await app.until(`!document.getElementById("rename-branch").disabled && ${text("rename-plan")}.includes(${JSON.stringify(NEW)})`, "the plan of the branch's rename");
    await app.click("#rename-branch");
    await waits(RENAME);
    expect([await value(isOpen("rename")), git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/owlery").trim()]).toEqual([true, OLD]);
    await keep("done");
    writeFileSync(goes, "");
    await answerKept(RENAME.sends);
    await value(`window.__late.hand(window.__late.take("done"))`);
    await app.until(`!${isOpen("rename")} && ${text("rename-waits")} === ""`, "the rename dialog closed by its answer");
    await app.until(`document.querySelector('${LINE} .title').textContent === "Named while it commits"`, "the new name in the sidebar");
    // The commit of the branch's new name follows the rename.
    await until(() => (git(made.repo, "log", "-1", "--format=%s", NEW).trim() === RENAMED_ROUTING_SUBJECT ? true : undefined), "the commit of the branch's new name");
    expect(git(worktree, "status", "--porcelain", "--untracked-files=all")).toBe("");
    expect(git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/owlery").trim()).toBe(NEW);
    expect(git(made.repo, "log", "--format=%s", NEW, "--not", "main").trim().split("\n").sort()).toEqual(["By hand", "chore: declare the routing", RENAMED_ROUTING_SUBJECT]);
    expect(git(made.repo, "show", `${NEW}:${DIRECTORY}/routing.md`)).toContain(`| Branch | ${NEW} |`);
  });
});
