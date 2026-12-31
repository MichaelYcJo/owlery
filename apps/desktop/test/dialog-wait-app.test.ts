// layer: app
// The dialogs of a rename, an archive, a delete and a repository's removal
// while the daemon has not answered them, in the built app
// (`src/renderer/dialog-wait.ts`, #2198's `frame/design.md` S7 and S11): a
// rename pressed while the person's commit is held by a hook of the
// repository says that it waits, and is made once the hook ends. The other
// cases keep the daemon's answers back in the page (./late-answers.ts), so an
// answer comes when the case hands it over and not at the machine's pace. The
// app starts once, in the background, on a repository of real git with one
// stored work item whose records name its branch. No case reaches GitHub.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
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

/** A dialog that says that it waits: the names its elements stand under, its act's words, the request it sends, and how it opens with its button ready to press. */
interface Waiting {
  name: string;
  says: string;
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
    await app.click("#delete-force");
  };
  const ofWorkItem = (label: string, name: string) => async (): Promise<void> => {
    await app.click(LINE, { button: "right" });
    await pick(label);
    if (name === "delete") await force();
    await app.until(`${isOpen(name)} && !${button(name)}.disabled`, `the dialog ${name}, with its button on`);
  };
  const DIALOGS: Waiting[] = [
    { name: "rename", says: waitSays(WAITING_ACTS.rename), sends: "renameWorkItem", open: ofWorkItem("Rename", "rename") },
    { name: "sessions", says: waitSays(WAITING_ACTS.archive), sends: "archiveWorkItem", open: ofWorkItem("Archive", "sessions") },
    { name: "delete", says: waitSays(WAITING_ACTS.delete), sends: "deleteWorkItem", open: ofWorkItem("Delete", "delete"), again: force },
    {
      name: "remove",
      says: waitSays(WAITING_ACTS.remove),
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
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories })) });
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
    const { name, sends } = dialog;
    it(`says in the dialog ${name}, in the place of its refusal, that the act waits, with its button off, until the answer (S11)`, async () => {
      await swallow(sends);
      await countAnew();
      await dialog.open();
      expect(await value(text(`${name}-waits`))).toBe("");
      const height = (): Promise<number> => value(`document.getElementById(${JSON.stringify(`${name}-dialog`)}).getBoundingClientRect().height`);
      const before = await height();
      await waits(dialog);
      expect([await value(`${button(name)}.disabled`), await value(isOpen(name)), await height()]).toEqual([true, true, before]);
      // A second press sends no second request.
      await value(`${button(name)}.click()`);
      await value(FRAMES_PAST);
      expect(await sent(sends)).toHaveLength(1);
      await refuse(sends, "Refused by the case.");
      await app.until(`${text(`${name}-error`)} === "Refused by the case."`, "the refusal");
      expect(await value(text(`${name}-waits`))).toBe("");
      await dialog.again?.();
      await app.until(`!${button(name)}.disabled`, "the button on again");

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
      await app.until(`${text("status")} === "Refused once closed."`, "the refusal in the status line");
      expect(await value(isOpen(name))).toBe(false);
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
