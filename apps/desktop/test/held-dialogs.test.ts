// layer: app
// A press on a dialog's button while the daemon's answer to that dialog
// arrives, in the built app (#2072): the route dialog, the dialog that
// publishes a draft release, that of the shared workflows, the rename dialog
// and the "New work item" form. The page keeps the daemon's own answers back
// (./late-answers.ts), and a case hands one over between a press of the
// mouse's button and its release. The click must then come, and nothing of
// the answer may stand in the dialog before it. The app starts once, in the
// background, on one repository of real git on the Owl Chain, with a records
// root, one stored work item and a draft release that the stand-in of
// ./github-stand-in.ts answers as GitHub. No case reaches GitHub.
// The last cases hold what a press's hold owes beside the click: a sign-in's
// first words, and a refusal whose dialog closed since.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { MENU_ASK_MS } from "../src/renderer/press";
import { PLAN_AWAITED } from "../src/renderer/view/form";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, formPlanOf, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { draftsText, githubStandIn, releaseNode, tagsText } from "./github-stand-in";
import { LATE, lateAnswers } from "./late-answers";
import { menuInPage } from "./menu-in-page";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { pause } from "./waits";

const HOUR = 3_600_000;
const NAME = "case-owner/project";
const DRAFT = releaseNode("v0.7.0", new Date(Date.now() - HOUR).toISOString(), { name: "Owlery 0.7.0", url: "https://github.com/case-owner/project/releases/tag/untagged-v0.7.0" });
const LINE = '#repositories button[data-work-item="1"]';

/** A dialog of the issue: its element, its button that closes it, the request its opening sends, how it opens, and what holds in it once the answer is drawn. */
interface Dialog {
  id: string;
  cancel: string;
  asks: string;
  open: () => Promise<unknown>;
  drawn: string;
}

describe("a press in a dialog while the daemon's answer to it arrives, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let gh: ReturnType<typeof githubStandIn>;
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const { keep, answerKept, handAnswerTo, sent, countAnew } = lateAnswers(() => app);
  const open = (id: string): string => `document.getElementById(${JSON.stringify(id)}).open`;
  const text = (id: string): string => `document.getElementById(${JSON.stringify(id)}).textContent`;
  const inside = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).innerHTML`);

  const pick = async (label: string): Promise<void> => {
    await app.until(`document.querySelector('[role="menu"]')`, "the menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === ${JSON.stringify(label)}).click()`);
  };
  const ofWorkItem = (label: string) => async (): Promise<void> => {
    await app.click(LINE, { button: "right" });
    await pick(label);
  };
  /** Opens the form and names a folder in it, which the form asks the plan of. */
  const openForm = async (folder: string): Promise<void> => {
    await app.click("#new-work-item");
    await app.until(open("work-item-dialog"), "the form");
    await countAnew();
    await value(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(folder)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  };
  const DIALOGS: Record<"route" | "publish" | "adoptions" | "rename" | "form", Dialog> = {
    route: { id: "route-dialog", cancel: "#route-cancel", asks: "planWorkItem", open: ofWorkItem("Route…"), drawn: `!document.getElementById("route-fields").hidden` },
    publish: { id: "publish-draft-dialog", cancel: "#publish-draft-cancel", asks: "composeReleaseNote", open: () => app.click("#inbox-lines .draft-item > button.publish"), drawn: `!document.getElementById("publish-draft-note-field").hidden` },
    adoptions: {
      id: "adoptions-dialog",
      cancel: "#adoptions-close",
      asks: "readAdoptions",
      open: async () => {
        await app.click('#repositories section[data-repository="1"] .repository-menu');
        await pick("Shared workflows…");
      },
      drawn: `!${text("adoptions-copies-says")}.startsWith("Reading")`,
    },
    rename: { id: "rename-dialog", cancel: "#rename-cancel", asks: "planRename", open: ofWorkItem("Rename"), drawn: `${text("rename-plan")} !== ""` },
    form: { id: "work-item-dialog", cancel: "#work-item-cancel", asks: "planWorkItem", open: () => openForm(made.repo), drawn: `${text("work-item-worktree")} !== ""` },
  };
  /** Every kind the dialogs of the issue wait for, a refusal among them. */
  const ANSWERS = ["workItemPlan", "releaseNoteComposed", "adoptions", "sourceListing", "publishMark", "renamePlan", "baseFetched", "error"];

  /** Opens a dialog with its answers kept back, once the one to the request of its opening came. It gives that answer's kind. */
  const waitingOn = async (dialog: Dialog): Promise<string> => {
    await keep(...ANSWERS);
    await countAnew();
    await dialog.open();
    await app.until(open(dialog.id), `the dialog ${dialog.id}`);
    return answerKept(dialog.asks);
  };
  /** Presses a button of the dialog, hands over the kept answer to a request, sees that the dialog draws nothing of it, and lets go. */
  const pressUnder = async (dialog: Dialog, button: string, asks = dialog.asks): Promise<void> => {
    const before = await inside(dialog.id);
    const held = await app.press(button);
    await handAnswerTo(asks);
    await value(FRAMES_PAST);
    expect(await inside(dialog.id), `${dialog.id} while the button is down`).toBe(before);
    await held.release();
  };
  /** Presses the dialog's "Cancel" under the kept answer, and sees the dialog closed with nothing drawn in it or opened after. */
  const cancelsUnder = async (dialog: Dialog, asks = dialog.asks): Promise<void> => {
    const before = await inside(dialog.id);
    await pressUnder(dialog, dialog.cancel, asks);
    await app.until(`!${open(dialog.id)}`, `the dialog ${dialog.id} closed by the press`);
    // The answer the press kept is taken in a task after the click, which these frames are past.
    await value(FRAMES_PAST);
    expect(await inside(dialog.id), `${dialog.id} after the press`).toBe(before);
    expect(await value(`document.querySelector("dialog[open]")?.id ?? null`)).toBeNull();
  };
  const closed = async (dialog: Dialog): Promise<void> => {
    await app.click(dialog.cancel);
    await app.until(`!${open(dialog.id)}`, `the dialog ${dialog.id} closed`);
  };

  beforeAll(async () => {
    made = temporaryRepository("project");
    mkdirSync(join(made.repo, "agentory/threads/1797000007-seven"), { recursive: true });
    writeFileSync(join(made.repo, "agentory/threads/1797000007-seven/changelog.md"), "# Changelog: seven\n\nSeven's body.\n");
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    mkdirSync(join(made.repo, ".github/workflows"), { recursive: true });
    writeFileSync(join(made.repo, ".github/workflows/owlery-inspection.yml"), "name: inspection\n");
    git(made.repo, "add", "-A");
    git(made.repo, "commit", "--quiet", "-m", "feat: seven (#7)");
    git(made.repo, "tag", "v0.7.0");
    git(made.repo, "remote", "add", "origin", `https://github.com/${NAME}`);
    gh = githubStandIn(made.base, made.repo);
    gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT], NAME) });
    gh.answer("api graphql tags", { out: tagsText(["v0.7.0"], []) });
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(made.base, "shell"), "exit 0");
    const worktree = join(made.root, "stored");
    git(made.repo, "worktree", "add", "--quiet", "-b", "owlery/stored", worktree);
    const stored = { id: 1, title: "Stored", branch: "owlery/stored", worktree, createdAt: Date.now() - HOUR, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null };
    const repositories = [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - HOUR, groups: [], workItems: [stored] }];
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      { gh: gh.gh[0], inspectMain: true, writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories })) },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.evaluate(LATE);
    await app.click("#nav-inbox");
    await app.until(`document.querySelector("#inbox-lines .draft-item > button.publish")`, "the inbox with the draft's row");
    // The refresh is answered after an `inbox`, which the page then keeps as the last lists the daemon sent.
    await pressRefresh(app);
    await app.until("window.__late.lists !== null", "the daemon's lists, noted by the page");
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

  for (const [name, dialog] of Object.entries(DIALOGS)) {
    it(`closes the ${name} dialog at a press of its button that closes it where the daemon's answer arrives during the press, and draws nothing of the answer (#2072, S1)`, async () => {
      expect(await waitingOn(dialog)).not.toBe("error");
      await cancelsUnder(dialog);
      // The same answer with no press held is one the dialog draws.
      await waitingOn(dialog);
      expect(await value(dialog.drawn)).toBe(false);
      await handAnswerTo(dialog.asks);
      await app.until(dialog.drawn, "the answer in the dialog");
      await keep();
      await closed(dialog);
      // The event of a dialog's close comes in a later task, and an answer taken before it finds the dialog closed.
      await waitingOn(dialog);
      const before = await inside(dialog.id);
      await handAnswerTo(dialog.asks, `document.querySelector(${JSON.stringify(dialog.cancel)}).click()`);
      expect(await value(open(dialog.id))).toBe(false);
      expect(await inside(dialog.id), `${dialog.id} at an answer before the event of its close`).toBe(before);
    });
  }

  it("closes the dialog where the daemon refuses its request during the press, that of the note of a release, of the form's plan and of a source's listing (#2072, S3)", async () => {
    gh.answer("api graphql", { out: draftsText("ADMIN", [{ ...DRAFT, isDraft: false }], NAME) });
    try {
      expect(await waitingOn(DIALOGS.publish)).toBe("error");
      await cancelsUnder(DIALOGS.publish);
    } finally {
      gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT], NAME) });
    }

    expect(await waitingOn({ ...DIALOGS.form, open: () => openForm(made.base) })).toBe("error");
    await cancelsUnder(DIALOGS.form);

    await waitingOn(DIALOGS.adoptions);
    await handAnswerTo("readAdoptions");
    await app.until(DIALOGS.adoptions.drawn, "the repository's files in the dialog");
    await answerKept("readMark");
    await handAnswerTo("readMark");
    await value(`(() => { const field = document.getElementById("adoptions-address"); field.value = ${JSON.stringify(join(made.base, "no-such-source"))}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await app.click("#adoptions-list");
    expect(await answerKept("listSource")).toBe("error");
    await cancelsUnder(DIALOGS.adoptions, "listSource");
  });

  it("asks the daemon nothing more for a closed dialog, where an answer an open one asks on comes before the event of its close (#2072, S1)", async () => {
    // The daemon gets neither request, since GitHub's stand-in holds no such answer, and the page is handed one in the daemon's form.
    const handTo = (type: string, answer: object, first = ""): Promise<unknown> =>
      value(`${first}; window.__late.hand(JSON.stringify({ ...${JSON.stringify(answer)}, requestId: window.__late.sent.findLast((message) => message.type === ${JSON.stringify(type)}).requestId }))`);
    const cases = [
      {
        dialog: DIALOGS.form,
        asks: "listIssues",
        more: "readIssue",
        answer: { type: "issues", issues: [], assigned: [], cut: false },
        // A number typed before the list of the issues came is read once it came.
        type: () => value(`(() => { const field = document.getElementById("work-item-issue"); field.focus(); field.value = "7"; field.dispatchEvent(new Event("input", { bubbles: true })); field.blur(); })()`),
      },
      {
        dialog: DIALOGS.adoptions,
        asks: "listSource",
        more: "countUsers",
        answer: { type: "sourceListing", listing: { address: "https://github.com/other/shared", owner: "other", commit: "a".repeat(40), listed: [{ kind: "module", name: "one", file: "one.yaml", read: null, refused: "Not read." }] } },
        type: async () => {
          await handAnswerTo("readAdoptions");
          await app.until(DIALOGS.adoptions.drawn, "the repository's files in the dialog");
          await value(`(() => { const field = document.getElementById("adoptions-address"); field.value = ${JSON.stringify(join(made.base, "no-such-source"))}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
          await app.click("#adoptions-list");
        },
      },
    ];
    await value(`window.__late.swallow = ${JSON.stringify(cases.flatMap(({ asks, more }) => [asks, more]))}`);
    for (const { dialog, asks, more, answer, type } of cases) {
      const asked = async (): Promise<void> => {
        await waitingOn(dialog);
        await type();
        await app.until(`window.__late.sent.some(({ type }) => type === ${JSON.stringify(asks)})`, `the request ${asks} of the page`);
      };
      await asked();
      await handTo(asks, answer, `document.querySelector(${JSON.stringify(dialog.cancel)}).click()`);
      expect(await value(open(dialog.id))).toBe(false);
      expect(await sent(more), more).toEqual([]);
      await value(FRAMES_PAST);
      // The same answer in the open dialog is one it asks on.
      await asked();
      await handTo(asks, answer);
      expect(await sent(more), more).toHaveLength(1);
      await keep();
      await closed(dialog);
    }
  });

  it("does at a press of a dialog's main button what the person saw under it where the answer arrives during the press, and draws the answer after the click where the dialog still waits on it (#2072, S2)", async () => {
    // The form's plan is what "Create" sends the setup command of, so a press before it was drawn says that it is awaited.
    await waitingOn(DIALOGS.form);
    await pressUnder(DIALOGS.form, "#work-item-create");
    await app.until(DIALOGS.form.drawn, "the plan in the form, after the click");
    expect(await value(text("work-item-error"))).toBe(PLAN_AWAITED);
    expect(await sent("createWorkItem")).toEqual([]);
    await keep();
    await closed(DIALOGS.form);

    // The rename goes out as the dialog showed it, with the branch left as it is, and its plan is drawn in the dialog that waits for its own answer.
    await waitingOn(DIALOGS.rename);
    await value(`window.__late.swallow = ["renameWorkItem"]`);
    await pressUnder(DIALOGS.rename, "#rename-submit");
    await app.until(DIALOGS.rename.drawn, "the plan in the rename dialog, after the click");
    expect((await sent<{ title: string; branch: boolean }>("renameWorkItem")).map(({ title, branch }) => [title, branch])).toEqual([["Stored", false]]);
    expect(await value(open("rename-dialog"))).toBe(true);
    await closed(DIALOGS.rename);
  });

  it("opens no dialog again and draws nothing where the lists that arrive after the answer, during the same press, hold its repository no longer (#2072, S7)", async () => {
    await waitingOn(DIALOGS.publish);
    await value(`window.__late.keep.push("inbox")`);
    const before = await inside("publish-draft-dialog");
    const held = await app.press("#publish-draft-head");
    await handAnswerTo("composeReleaseNote");
    await value(`(() => { const lists = JSON.parse(window.__late.lists); Object.assign(lists, { repositories: [], workItems: [] }); window.__late.hand(JSON.stringify(lists)); })()`);
    expect(await value(open("publish-draft-dialog"))).toBe(true);
    await held.release();
    await app.until(`!${open("publish-draft-dialog")}`, "the dialog closed by the lists");
    await value(FRAMES_PAST);
    expect(await inside("publish-draft-dialog")).toBe(before);
    expect(await value(`document.querySelector("dialog[open]")?.id ?? null`)).toBeNull();
    await value(`window.__late.hand(window.__late.lists)`);
    await app.until(`document.querySelector(${JSON.stringify(LINE)})`, "the lists as the daemon has them");
  });

  it("keeps an open menu of the form open where the plan arrives, and draws the plan once the menu closed (#2072, S12)", async () => {
    await waitingOn(DIALOGS.form);
    await handAnswerTo("planWorkItem");
    await app.until(DIALOGS.form.drawn, "the plan of the folder");
    await countAnew();
    await value(`(() => { const field = document.getElementById("work-item-title"); field.value = "Another name"; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await answerKept("planWorkItem");
    const before = await value<string>(text("work-item-worktree"));
    const systems = await menuInPage(app, "#work-item-kind");
    await app.cdp("Runtime.evaluate", { expression: `document.getElementById("work-item-kind").showPicker()`, userGesture: true });
    await app.until(`document.querySelector("#work-item-kind:open")`, "the menu of the kind of pane open");
    await handAnswerTo("planWorkItem");
    // A wait that measures time on purpose: an answer that did not wait for the menu is drawn within it.
    await pause(3 * MENU_ASK_MS, "the span in which the hold asks more than once whether the menu stands open");
    expect(await value(`[document.querySelector("#work-item-kind:open") !== null, ${text("work-item-worktree")}]`)).toEqual([true, before]);
    // The open menu holds the keyboard, and Escape closes it and not the dialog under it.
    await app.key(":focus", KEYS.Escape);
    await app.until(formPlanOf("Another name"), "the plan of the name, once the menu closed");
    expect(await value(open("work-item-dialog"))).toBe(true);
    await systems();
    await keep();
    await closed(DIALOGS.form);
  });

  it("writes what a sign-in's pane printed during a press once the press ended (#2072, S11)", async () => {
    await countAnew();
    // No sign-in starts: the case answers the request itself, as the daemon would.
    await value(`window.__late.swallow = ["addAccount"]`);
    await app.click("#accounts-button");
    await app.until(open("accounts-dialog"), "the Accounts dialog");
    await app.click("#accounts-add");
    await app.until(`window.__late.sent.some(({ type }) => type === "addAccount")`, "the request of an account");
    const held = await app.press("#accounts-close");
    await value(`(() => {
      const { requestId } = window.__late.sent.findLast(({ type }) => type === "addAccount");
      const session = { id: 990_001, kind: "claude", alive: true, workItemId: null, signsIn: 990_001, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null };
      window.__late.hand(JSON.stringify({ type: "started", requestId, session }));
      window.__late.hand(JSON.stringify({ type: "output", id: 990_001, data: "Open this link to sign in" }));
    })()`);
    await held.release();
    await app.until(`!${open("accounts-dialog")}`, "the dialog closed by the press");
    await app.click("#accounts-button");
    await app.until(`document.querySelector("#accounts-terminal .xterm-rows")?.textContent.includes("Open this link to sign in")`, "the pane's first words in the terminal");
    await app.click("#accounts-close");
  });

  it("says in the status line what the daemon refused of a press whose dialog closed since, whether the refusal comes before the event of the close or after it (#2072)", async () => {
    const press = (selector: string): string => `document.querySelector(${JSON.stringify(selector)}).click()`;
    const handTo = (type: string, answer: object): string => `window.__late.hand(JSON.stringify({ ...${JSON.stringify(answer)}, requestId: window.__late.sent.findLast((message) => message.type === ${JSON.stringify(type)}).requestId }))`;
    // Each dialog up to its press: no request of a press goes to the daemon, and the case refuses it in the daemon's place.
    const cases = [
      {
        id: "publish-draft-dialog",
        cancel: "#publish-draft-cancel",
        asks: "publishDraftRelease",
        send: async () => {
          await DIALOGS.publish.open();
          await app.until(DIALOGS.publish.drawn, "the note in the dialog");
          await app.click("#publish-draft-submit");
        },
      },
      {
        id: "adoptions-dialog",
        cancel: "#adoptions-close",
        asks: "setMark",
        send: async () => {
          await DIALOGS.adoptions.open();
          await app.until(DIALOGS.adoptions.drawn, "the repository's files in the dialog");
          await value(handTo("readMark", { type: "publishMark", id: 1, mark: { repository: NAME, topic: "a-topic", marked: false } }));
          await app.click("#adoptions-mark-offer");
          await app.click("#adoptions-mark-submit");
        },
      },
      {
        id: "app-settings-dialog",
        cancel: "#app-settings-cancel",
        asks: "setBudgets",
        send: async () => {
          await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
          await app.until(`${open("app-settings-dialog")} && document.querySelector("#app-settings-budget-rows input")`, "the Settings dialog with its budgets");
          await value(`(() => { const field = document.querySelector("#app-settings-budget-rows input"); field.value = "123456"; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
          await app.click("#app-settings-submit");
        },
      },
    ];
    await value(`window.__late.swallow = ["readMark", ...${JSON.stringify(cases.map(({ asks }) => asks))}]`);
    for (const { id, cancel, asks, send } of cases) {
      for (const order of ["before", "after"]) {
        const said = `The daemon refused ${asks}, ${order} the event of the close.`;
        const refuse = handTo(asks, { type: "error", message: said });
        await countAnew();
        await send();
        await app.until(`window.__late.sent.some(({ type }) => type === ${JSON.stringify(asks)})`, `the request ${asks} of the page`);
        if (order === "before") await value(`${press(cancel)}; ${refuse}`);
        else {
          await value(`new Promise((resolve) => { document.getElementById(${JSON.stringify(id)}).addEventListener("close", () => resolve(null), { once: true }); ${press(cancel)}; })`);
          await value(refuse);
        }
        expect(await value(`[${open(id)}, ${text("status")}]`)).toEqual([false, said]);
      }
    }
  });
});
