// layer: app
// What a person types is closed or cleared by no answer to something they
// asked before, in the built app (#2117), and a refusal reaches them where
// its dialog closes at that moment (#2196). The app starts once, in the
// background. The cases of the "New work item" form have the app's own
// daemon make each work item in a clone of its own, and a hook of git holds
// the making until the case lets it go, so the answer comes once the case has
// the form open for the next work item. The system's folder dialog is
// answered by the case in the main process. The accounts are two of the run
// folder's `accounts.json`, and the page keeps each request a case is to
// answer itself from the daemon (./late-answers.ts), so no account is
// changed. So does the last case, which adds a session to the
// lists the page is handed, in place of a pane of Claude Code. No agent starts,
// and no case reaches GitHub.
import { mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Channel } from "../src/shared/ipc";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, formPlanOf, SCREEN, STOP_MS } from "./built-app";
import { commitRecordsPlace, ownRepositories, typeRepository, worktreeMade } from "./form-creations";
import { RECEIVER } from "./korean-pane";
import { LATE, lateAnswers } from "./late-answers";
import { pressRefresh } from "./refresh-press";
import { removeFolder } from "./remove-folder";
import { commitFile, git, temporaryClone, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";

const F = "```";
const record = (...lines: string[]): string => ["# Decisions and questions", "", `${F}aicd`, ...lines, F, ""].join("\n");
const SETTLED = "agentory/threads/1-x";
const REVERSED = "agentory/threads/2-y";
const QUESTION = "agentory/threads/3-z";
const LINE = '#repositories button[data-work-item="1"]';

describe("what a person types, and a refusal, over the answers that come late, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let shared = "";
  const repositories = ownRepositories(() => {
    const { base, repo } = temporaryClone();
    git(repo, "checkout", "--quiet", "-b", "feature");
    commitFile(repo, "feature.txt");
    return { base, repo };
  });
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const { sent, countAnew, letGo } = lateAnswers(() => app);
  const open = (id: string): string => `document.getElementById(${JSON.stringify(id)}).open`;
  const text = (id: string): string => `document.getElementById(${JSON.stringify(id)}).textContent`;
  const press = (selector: string): string => `document.querySelector(${JSON.stringify(selector)}).click()`;
  const swallow = (...kinds: string[]): Promise<unknown> => value(`window.__late.swallow = ${JSON.stringify(kinds)}`);
  /** The page's act that hands it an answer to the last request of a type, which the case gives in the daemon's place. */
  const handTo = (type: string, answer: object): string => `window.__late.hand(JSON.stringify({ ...${JSON.stringify(answer)}, requestId: window.__late.sent.findLast((message) => message.type === ${JSON.stringify(type)}).requestId }))`;
  const asked = (type: string): Promise<void> => app.until(`window.__late.sent.some((message) => message.type === ${JSON.stringify(type)})`, `the request ${type} of the page`);
  const says = (sentence: string): Promise<void> => app.until(`${text("status")} === ${JSON.stringify(sentence)}`, `"${sentence}" in the status line`);

  /** Puts the patch of the page's socket into the page, and has it note the daemon's lists, which a refresh is answered after. */
  const noted = async (): Promise<void> => {
    await value(LATE);
    await pressRefresh(app);
    await app.until("window.__late.lists !== null", "the daemon's lists, noted by the page");
  };

  /** Opens the form on a clone with a name typed in it, once it shows that name's plan, and gives the worktree the work item gets. */
  const openForm = async (repo: string, title: string): Promise<string> => {
    await app.click("#new-work-item");
    await app.until(open("work-item-dialog"), "the form");
    await typeRepository(app, repo);
    await app.click("#work-item-title");
    await app.type("#work-item-title", title);
    await app.until(formPlanOf(title), `the plan of ${title}`);
    await value(`document.getElementById("work-item-kind").value = "shell"`);
    return value(text("work-item-worktree"));
  };
  const cancel = async (): Promise<void> => {
    await app.click("#work-item-cancel");
    await app.until(`!${open("work-item-dialog")}`, "the form closed");
  };
  /** The form as it stands: open, the name in it, whether its field has the keyboard, its refusal, and whether Create is off. */
  const form = (): Promise<unknown[]> => value(`[${open("work-item-dialog")}, document.getElementById("work-item-title").value, document.activeElement.id, ${text("work-item-error")}, document.getElementById("work-item-create").disabled]`);
  /** Has the daemon make a work item in a clone of its own, held in git until the case lets it go, and ended by git's hook as `exit` says. It gives the act that lets it go, with the form closed. */
  const heldCreation = async (folder: string, title: string, exit: number): Promise<() => void> => {
    const { base, repo } = await repositories.take(folder);
    const released = join(base, "released");
    // Git runs the hook at the end of the worktree's making, for two minutes at most.
    standIn(join(repo, ".git", "hooks", "post-checkout"), `for each in $(seq 1200); do [ -e '${released}' ] && break; sleep 0.1; done\nexit ${String(exit)}`);
    const worktree = await openForm(repo, title);
    await app.click("#work-item-create");
    await worktreeMade(worktree);
    await cancel();
    return () => writeFileSync(released, "");
  };

  beforeAll(async () => {
    made = temporaryRepository("records");
    commitRecordsPlace(made.repo);
    for (const [directory, file, body] of [
      [SETTLED, "routing.md", "# Routing: x\n"],
      [REVERSED, "decisions.md", record("decision: 1 route", "decided: No framer.", "grounds: The change reaches no protocol.", "state: reversed", "reversal: Frame it first.")],
      [QUESTION, "decisions.md", record("question: 1", "asks: May the run push?", "grounds: No document grants it.", "state: open")],
    ] as const) {
      mkdirSync(join(made.repo, directory), { recursive: true });
      writeFileSync(join(made.repo, directory, file), body);
    }
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records of three released works");
    const worktree = join(made.root, "stored");
    git(made.repo, "worktree", "add", "--quiet", "-b", "owlery/stored", worktree);
    shared = realpathSync(mkdtempSync(join(tmpdir(), "owlery-typed-")));
    // Both accounts keep their conversations in one folder, so a pane's account can change from one to the other.
    mkdirSync(join(shared, "conversations"));
    for (const name of ["work", "home"]) {
      mkdirSync(join(shared, name));
      symlinkSync(join(shared, "conversations"), join(shared, name, "projects"));
    }
    const account = (id: number, name: string) => ({ id, name, adapter: "claude", folder: join(shared, name.toLowerCase()), made: false, signedIn: null, loginEndsAt: null, limits: [], history: [] });
    app = await BuiltApp.start(
      { SHELL: RECEIVER, OWLERY_WORKTREES: join(shared, "worktrees"), OWLERY_RECEIVER_FILE: join(shared, "received") },
      {
        inspectMain: true,
        writeRun: (runDir) => {
          writeStore(runDir, made.repo, [{ id: 1, title: "Stored", createdAt: Date.now(), worktree, baseCommit: null, baseBranch: null, branch: "owlery/stored", ownsBranch: true }]);
          writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 3, defaultId: 0, accounts: [account(1, "Work"), account(2, "Home")], adding: [], systemLimits: [] }), { mode: 0o600 });
        },
      },
    );
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(SCREEN, "a screen in front");
    await noted();
  }, 120_000);

  afterEach(async () => {
    const errors = await value(`window.__late.errors.splice(0)`);
    await letGo();
    await value(`Object.assign(window.__late, { swallow: [], sent: [] })`);
    expect(errors, "the errors the page's code threw").toEqual([]);
  });
  afterEach(...atRestAfterFailure(() => app, noted));

  afterAll(async () => {
    await app?.stop();
    await repositories.remove();
    made?.remove();
    if (shared !== "") removeFolder(shared);
  }, STOP_MS);

  it("leaves the form of the next work item as the person types it where the one before is made meanwhile, which the status line names, and says it again once the next one's view is in front (S1, S3)", async () => {
    const letItGo = await heldCreation("held-made", "First work", 0);
    const next = await repositories.take("next");
    try {
      await openForm(next.repo, "Second work");
      letItGo();
      await says('The work item "First work" was made.');
      expect(await form()).toEqual([true, "Second work", "work-item-title", "", false]);
      expect(await value(`document.getElementById("work-item-view").hidden`)).toBe(true);
      await app.click("#work-item-create");
      await app.until(`!${open("work-item-dialog")} && !document.getElementById("work-item-view").hidden && ${text("view-title")} === "Second work"`, "the view of the second work item");
      await says('The work item "First work" was made.');
    } finally {
      letItGo();
    }
  });

  it("names the work item git refused to make, and why, in the status line and not in the form opened since, whose Create stays on (S2)", async () => {
    const letItGo = await heldCreation("held-refused", "Refused work", 1);
    try {
      await openForm(made.repo, "Third work");
      letItGo();
      await app.until(`${text("status")}.startsWith('The work item "Refused work" was not made: ')`, "the refusal in the status line");
      expect(await form()).toEqual([true, "Third work", "work-item-title", "", false]);
    } finally {
      letItGo();
    }
    // The refusal of this opening's own creation is the form's, and the one of a form that closed since is the status line's, also before the event of its close.
    await swallow("createWorkItem");
    const refusal = { type: "error", message: "No room is left." };
    await app.click("#work-item-create");
    await asked("createWorkItem");
    await value(handTo("createWorkItem", refusal));
    expect((await form()).slice(3)).toEqual(["No room is left.", false]);
    await countAnew();
    await app.click("#work-item-create");
    await asked("createWorkItem");
    await value(`${press("#work-item-cancel")}; ${handTo("createWorkItem", refusal)}`);
    expect(await value(`[${open("work-item-dialog")}, ${text("status")}]`)).toEqual([false, 'The work item "Third work" was not made: No room is left.']);
  });

  it("takes a folder chosen in the system's dialog into the opening whose button asked for it, and into no later one of the form or of the Accounts dialog (S4)", async () => {
    await app.evaluateMain(`(electron.ipcMain.removeHandler(${JSON.stringify(Channel.pickFolder)}), electron.ipcMain.handle(${JSON.stringify(Channel.pickFolder)}, () => new Promise((resolve) => { globalThis.__folder = resolve; })), globalThis.__folder = null)`);
    /** Presses a button that asks for a folder, and waits until the main process was asked. */
    const ask = async (button: string): Promise<void> => {
      await app.click(button);
      // The second request reaches the main process after the button's, over the same channel, so its answer says that the button's came.
      await value(`window.owlery.createChoice().then(() => null)`);
    };
    /** Answers the folder, and waits until the page was told. */
    const choose = async (folder: string): Promise<void> => {
      await app.evaluateMain(`globalThis.__folder(${JSON.stringify(folder)})`);
      await value(`window.owlery.createChoice().then(() => null)`);
    };
    const folder = (): Promise<string> => value(`document.getElementById("work-item-repo").value`);
    await openForm(made.repo, "Fourth work");
    await ask("#work-item-browse");
    await cancel();
    await openForm(made.repo, "Fifth work");
    await choose(shared);
    expect(await folder()).toBe(made.repo);
    await ask("#work-item-browse");
    await choose(shared);
    expect(await folder()).toBe(shared);
    await cancel();

    await swallow("addAccount");
    await app.click("#accounts-button");
    await ask("#accounts-folder");
    await app.click("#accounts-close");
    await app.click("#accounts-button");
    await choose(shared);
    expect(await sent("addAccount")).toEqual([]);
    await ask("#accounts-folder");
    await choose(shared);
    expect((await sent<{ folder: string }>("addAccount")).map((message) => message.folder)).toEqual([shared]);
    await app.click("#accounts-close");
  });

  it("closes an account's name field and the question of its removal at their own answers alone, keeps the keyboard in the field, and says a refusal in the opening that asked or in the status line (S5)", async () => {
    const row = (id: number): string => `#accounts-list li[data-account="${String(id)}"]`;
    const button = (id: number, does: string): string => `${row(id)} button[data-keyboard="${does} ${String(id)}"]`;
    const field = `${row(1)} input`;
    const typed = (): Promise<unknown[]> => value(`(({ value } = {}) => [value, document.activeElement === document.querySelector('${field}'), ${text("accounts-error")}])(document.querySelector('${field}') ?? undefined)`);
    const done = { type: "done" };
    await swallow("renameAccount", "readSignIn", "removeAccount", "signIn");
    await app.click("#accounts-button");
    await app.until(`document.querySelectorAll("#accounts-list li").length === 3`, "the Accounts dialog");

    // The answers of another account's reads, and the pane of its sign-in, which takes the keyboard where nothing is typed.
    await app.click(button(2, "check-sign-in"));
    await app.click(button(2, "sign-in"));
    await app.click(button(1, "rename"));
    await app.type(field, "Workshop");
    await value(handTo("readSignIn", done));
    expect(await typed()).toEqual(["Workshop", true, ""]);
    const session = { id: 990_001, kind: "shell", alive: true, workItemId: null, signsIn: 2, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null };
    await value(handTo("signIn", { type: "started", session }));
    expect(await value(`document.getElementById("accounts-sign-in").hidden`)).toBe(false);
    expect(await typed()).toEqual(["Workshop", true, ""]);

    // A refusal stands over the answer of another request, and the name with it.
    await app.click(button(2, "check-sign-in"));
    await app.click(button(1, "save-name"));
    await value(handTo("renameAccount", { type: "error", message: "An account needs a name." }));
    await value(handTo("readSignIn", done));
    expect((await typed()).toSpliced(1, 1)).toEqual(["Workshop", "An account needs a name."]);

    // A name typed on after the press stands, and so does one typed in the field opened again for the same account.
    await app.click(button(1, "save-name"));
    await app.click(field);
    await app.type(field, "s");
    await value(handTo("renameAccount", done));
    expect((await typed())[0]).toMatch(/s$/u);
    await app.click(button(1, "save-name"));
    await app.click(button(1, "keep-name"));
    await app.click(button(1, "rename"));
    await app.type(field, "Other");
    await value(handTo("renameAccount", done));
    expect(await typed()).toEqual(["Other", true, ""]);
    await app.click(button(1, "save-name"));
    await value(handTo("renameAccount", done));
    expect(await typed()).toEqual([null, false, ""]);

    // The question of a removal stands until its own answer.
    await app.click(button(2, "check-sign-in"));
    await app.click(button(1, "ask-removal"));
    await value(handTo("readSignIn", done));
    expect(await value(`document.querySelector('${button(1, "remove")}') !== null`)).toBe(true);
    await app.click(button(1, "remove"));
    await value(handTo("removeAccount", done));
    expect(await value(`document.querySelector('${button(1, "remove")}')`)).toBeNull();

    // The refusal of an opening that is gone is the status line's, whether the dialog is closed or open again.
    for (const again of [false, true]) {
      const message = `Refused ${again ? "under a later opening" : "with the dialog closed"}.`;
      await app.click(button(2, "check-sign-in"));
      await app.click("#accounts-close");
      if (again) await app.click("#accounts-button");
      await value(handTo("readSignIn", { type: "error", message }));
      expect(await value(`[${text("accounts-error")}, ${text("status")}]`)).toEqual(["", `Refused in Accounts: ${message}`]);
      if (!again) await app.click("#accounts-button");
    }
    // So is the end of an add that named no account, once the dialog is closed.
    const ended = (says: string): Promise<unknown> => value(`window.__late.hand(${JSON.stringify(JSON.stringify({ type: "addEnded", id: 990_003, accountId: null, says }))})`);
    await ended("No login came of it.");
    await ended("Nor of another.");
    expect(await value(text("accounts-error"))).toBe("No login came of it. Nor of another.");
    await app.click("#accounts-close");
    await ended("No login came of the next.");
    expect(await value(text("status"))).toBe("No login came of the next.");
  });

  it("says what the daemon refused of a press whose dialog closes at that moment, whether the refusal comes before the event of the close or after it (S6)", async () => {
    const commit = "a".repeat(40);
    const pick = async (label: string): Promise<void> => {
      await app.until(`document.querySelector('[role="menu"]')`, "the menu");
      await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent.startsWith(${JSON.stringify(label)})).click()`);
    };
    const error = (message: string): object => ({ type: "error", message });
    /** The settle's dialog with its plan read: opened from the repository's menu, or standing where a dialog of a row closed. */
    const settle = async (): Promise<void> => {
      if (!(await value(open("settle-dialog")))) {
        await app.click('#repositories section[data-repository="1"] .repository-menu');
        await pick("Settle the records…");
      }
      await app.until(`${open("settle-dialog")} && !document.getElementById("settle-submit").disabled`, "the settle's dialog with its plan");
    };
    const tab = async (): Promise<void> => {
      if (await value(open("settle-dialog"))) await app.click("#settle-close");
      if ((await value(text("view-title"))) !== "Stored") {
        await app.click(LINE);
        await app.until(`${text("view-title")} === "Stored"`, "the work item's view");
        // The pane the daemon does not hold, in the lists as the daemon sent them last.
        await value(`(() => { window.__late.keep = ["inbox"]; const lists = JSON.parse(window.__late.lists); lists.sessions.push({ id: 990_002, kind: "claude", alive: true, workItemId: 1, accountId: 1, name: null, colour: null, resume: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null }); window.__late.hand(JSON.stringify(lists)); })()`);
        await app.until(`document.querySelector("#tabs .tab .label") !== null`, "the pane's tab");
      }
    };
    /** Opens the carry of the reversed decision on a draft the case gives, and presses the carry. */
    const carry = async (): Promise<void> => {
      await settle();
      await app.click(`#settle-parts button[data-directory="${REVERSED}"][data-decision]`);
      await asked("draftCarry");
      await value(handTo("draftCarry", { type: "carryDraft", id: 1, draft: { directory: REVERSED, decision: 1, commit, title: "Take it in", body: "Frame it first.", repository: "https://github.com/owner/project", blocked: null } }));
      await app.click("#carry-submit");
    };
    const cases = [
      {
        id: "answer-dialog",
        cancel: "#answer-cancel",
        asks: "endSettleRow",
        where: "settle-error",
        answer: error,
        send: async () => {
          await settle();
          await app.click(`#settle-parts button[data-directory="${QUESTION}"][data-answers]`);
          await app.until(open("answer-dialog"), "the dialog of the answer");
          await app.click("#answer-words");
          await app.type("#answer-words", "Yes.");
          await app.click("#answer-submit");
        },
      },
      {
        id: "carry-dialog",
        cancel: "#carry-cancel",
        asks: "carryDecision",
        where: "settle-error",
        answer: error,
        send: carry,
      },
      {
        // An issue stands, and the commit that names it was refused.
        id: "carry-dialog",
        cancel: "#carry-cancel",
        asks: "carryDecision",
        where: "settle-error",
        answer: (unwritten: string): object => ({ type: "carried", issue: 14, title: "Take it in", url: "https://github.com/owner/project/issues/14", unwritten }),
        send: carry,
      },
      {
        id: "settle-dialog",
        cancel: "#settle-close",
        asks: "settleRecords",
        where: "status",
        answer: error,
        send: async () => {
          await settle();
          await app.click("#settle-submit");
        },
      },
      {
        id: "pane-name-dialog",
        cancel: "#pane-name-cancel",
        asks: "setPane",
        where: "status",
        answer: error,
        send: async () => {
          await tab();
          await app.click("#tabs .tab .label", { button: "right" });
          await pick("Rename…");
          await app.type("#pane-name-field", "build");
          await app.click("#pane-name-submit");
        },
      },
      {
        id: "pane-account-dialog",
        cancel: "#pane-account-cancel",
        asks: "changeAccount",
        where: "status",
        answer: error,
        send: async () => {
          await tab();
          await app.click("#stage .xterm", { button: "right" });
          await pick("Change Account…");
          await app.click("#pane-account-submit");
        },
      },
    ];
    await swallow("draftCarry", "attach", "detach", "resize", ...cases.map(({ asks }) => asks));
    for (const { id, cancel: closes, asks, where, answer, send } of cases) {
      for (const order of ["before", "after"]) {
        const said = `The daemon refused ${asks}, ${order} the event of the close.`;
        const refuse = handTo(asks, answer(said));
        await countAnew();
        await send();
        await asked(asks);
        if (order === "before") await value(`${press(closes)}; ${refuse}`);
        else {
          await value(`new Promise((resolve) => { document.getElementById(${JSON.stringify(id)}).addEventListener("close", () => resolve(null), { once: true }); ${press(closes)}; })`);
          await value(refuse);
        }
        await app.until(`!${open(id)} && ${text(where)}.includes(${JSON.stringify(said)})`, `"${said}" in ${where}`);
        expect(await value(open(id))).toBe(false);
      }
    }
  });
});
