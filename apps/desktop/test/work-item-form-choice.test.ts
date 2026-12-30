// layer: app
// What the "New work item" form does at a pick of one issue, in the built
// app (#539): where no choice is remembered it asks, with "Open" standing on
// "Choose what Create does" and the box "Remember my choice, and don't ask
// again" under it, and refuses Create until "Open" holds a choice; Create
// keeps the choice "Open" holds where the box is checked, and keeps nothing
// where it is not; a choice the app remembers is used with no question and
// said to be the remembered one, which a choice made in "Open" overrides for
// that creation alone; a file that holds no choice, or names a kind of pane
// the daemon does not offer, asks; no question stands for no issue picked;
// and a choice the app cannot keep is said in the status line while the
// creation goes on. A case keeps a remembered choice by writing
// `create-choice.json` in the app's user data folder, as the app does, and
// every creation opens a Shell, so no agent starts. Each case that creates a
// work item takes a temporary clone of its own (`form-creations.ts`), and each
// case starts with no choice kept. The Settings dialog's
// field "Open, with one issue picked" shows that choice, changes it and
// forgets it, and a Save that did not change it keeps what the file holds.
// The stand-in for `gh` lists four invented issues, each read by number with
// its body.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ASK_OPTION, ASK_REFUSAL, KEEP_FAILED, REMEMBER_BOX, REMEMBERED_SAYS, SETTINGS_KEEP_FAILED, SETTINGS_LABEL, SETTINGS_SAYS } from "../src/renderer/view/create-choice";
import { HAND_OVER_OPTION } from "../src/renderer/view/form";
import { slugFor } from "../src/daemon/worktrees";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { answersOwed, commitRecordsPlace, ownRepositories, SCREEN, typeRepository, worktreeMade } from "./form-creations";
import { RECEIVER } from "./korean-pane";
import { removeFolder } from "./remove-folder";
import { commitFile, git, temporaryClone, unansweringOrigin } from "./repositories";
import { standIn } from "./stand-ins";
import { STATE_MS } from "./waits";

/** The four open issues the stand-in lists, in this order. They are invented examples. */
const ISSUES = [
  { number: 41, title: "The login redirect drops the query string" },
  { number: 43, title: "Export the history as CSV" },
  { number: 44, title: "Keep the scroll position of a pane" },
  { number: 45, title: "Sort the inbox by the last event" },
].map((issue) => ({ ...issue, url: `https://github.com/owner/project/issues/${String(issue.number)}`, labels: [], assignees: [], updatedAt: "2026-11-28T09:00:00Z" }));
const READ = { state: "OPEN", body: "A body.", author: { login: "dana" }, createdAt: "2026-11-20T09:00:00Z", comments: [] };

describe("the new work item form's question and remembered choice in the built app", () => {
  let app: BuiltApp;
  /** The clone each case starts from, on the branch `feature`, which holds the records place, so an issue's record can be written at it. */
  const repositories = ownRepositories(() => {
    const { base, origin, repo } = temporaryClone();
    git(repo, "checkout", "--quiet", "-b", "feature");
    commitRecordsPlace(repo);
    commitFile(repo, "feature.txt");
    return { base, origin, repo };
  });
  /** The clone of the cases that create nothing. */
  let quiet = "";
  /** The folder of what the clones share: the worktrees' root and the stand-in for `gh`. */
  let shared = "";
  /** Ends the remotes that never answer, which cases made of their clones' own. */
  const unansweringEnds: (() => void)[] = [];
  const creations = answersOwed(() => app);
  const CHOICE_FILE = (): string => join(app.userData, "create-choice.json");
  const ROWS = `[...document.querySelectorAll('#work-item-issues li[role="option"]')]`;
  const kind = (id: string): string => `document.getElementById(${JSON.stringify(id)})`;

  /** A key pressed in the form's field "Issue", as a person's arrives. */
  const press = async (key: "ArrowDown" | "Enter"): Promise<void> => {
    await app.key("#work-item-issue", KEYS[key]);
  };
  const choose = (id: string, value: string): Promise<unknown> => app.evaluate(`(() => { const menu = document.getElementById(${JSON.stringify(id)}); menu.value = ${JSON.stringify(value)}; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  /** Opens the form on the clone `repo`, starting from its branch `feature`. */
  const openForm = async (repo: string): Promise<void> => {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    await typeRepository(app, repo);
    await app.until(`document.getElementById("work-item-base").value !== "" && !document.getElementById("work-item-base").disabled`, "the plan's bases");
    await choose("work-item-base", "feature");
  };
  /** Picks the issue of row `row` of the field's list, by the keyboard, and waits for the form to show the creation's plan: the branch its record makes, which carries a number where a work item of the issue already took the name. */
  const pickIssue = async (row: number): Promise<void> => {
    await app.click("#work-item-issue");
    await app.until(`${ROWS}.length === ${String(ISSUES.length)}`, "the open issues");
    for (let at = 0; at <= row; at += 1) await press("ArrowDown");
    await press("Enter");
    const issue = ISSUES[row];
    await app.until(`document.querySelectorAll("#work-item-issue-picks li").length === 1 && document.getElementById("work-item-branch").textContent.startsWith("Makes owlery/${slugFor(issue?.title ?? "")}")`, `issue ${String(issue?.number)} picked, with the branch its record makes`);
  };
  /** What "Open" and what stands under it show: its value, the options in order, whether the question's option is disabled, Name's and Branch's hiding, the two sentences, and whether the box stands and is checked. */
  const shown = (): Promise<{ value: string; options: string[]; questionDisabled: boolean; hidden: boolean[]; hint: string; remembered: string; box: boolean; checked: boolean; boxWords: string }> =>
    app.evaluate(`(() => {
      const field = document.getElementById("work-item-kind");
      const text = (id) => (document.getElementById(id).hidden ? "" : document.getElementById(id).textContent);
      const question = [...field.options].find((option) => option.value === ${JSON.stringify(ASK_OPTION.value)});
      return {
        value: field.value,
        options: [...field.options].map((option) => option.value),
        questionDisabled: question?.disabled ?? false,
        hidden: ["work-item-title-field", "work-item-branch-field", "work-item-kind-field"].map((id) => document.getElementById(id).hidden),
        hint: text("work-item-kind-hint"),
        remembered: text("work-item-kind-remembered"),
        box: !document.getElementById("work-item-remember-field").hidden,
        checked: document.getElementById("work-item-remember").checked,
        boxWords: document.getElementById("work-item-remember-field").textContent,
      };
    })()`);
  /** Presses Create and waits for the worktree the form names, `heldMs` longer than for any state where the case itself holds the creation back so long, and then for the view of the work item the issue's title names. */
  const created = async (title: string, heldMs = 0): Promise<void> => {
    const worktree = await app.evaluate<string>(`document.getElementById("work-item-worktree").textContent`);
    await creations.owed(async () => {
      await app.click("#work-item-create");
      await worktreeMade(worktree, STATE_MS + heldMs);
      await app.until(`!document.getElementById("work-item-dialog").open && !document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of the work item ${title}, once its worktree stood`);
    });
  };
  const cancel = async (): Promise<void> => {
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  };

  beforeAll(async () => {
    quiet = (await repositories.take("quiet")).repo;
    shared = realpathSync(mkdtempSync(join(tmpdir(), "owlery-form-")));
    const ghFolder = join(shared, "gh-bin");
    mkdirSync(ghFolder);
    writeFileSync(join(ghFolder, "list.json"), JSON.stringify(ISSUES));
    writeFileSync(join(ghFolder, "list-mine.json"), "[]");
    for (const issue of ISSUES) writeFileSync(join(ghFolder, `view-${String(issue.number)}.json`), JSON.stringify({ ...issue, ...READ }));
    standIn(
      join(ghFolder, "gh"),
      [
        `d='${ghFolder}'`,
        'case "$1 $2" in',
        '  "issue list") case "$*" in *"--assignee @me"*) cat "$d/list-mine.json" ;; *) cat "$d/list.json" ;; esac ;;',
        '  "issue view") if [ -e "$d/view-$3.json" ]; then cat "$d/view-$3.json"; else echo "no such issue" >&2; exit 1; fi ;;',
        "  *) exit 97 ;;",
        "esac",
      ].join("\n"),
    );
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: join(shared, "worktrees"), OWLERY_RECEIVER_FILE: join(shared, "received"), OWLERY_RECEIVER_PATH: `${ghFolder}:/usr/bin:/bin` }, { inspectMain: true, gh: join(ghFolder, "gh") });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(SCREEN, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    for (const end of unansweringEnds) end();
    await repositories.remove();
    if (shared !== "") removeFolder(shared);
  }, STOP_MS);

  // A case that failed can have left a choice kept, or the folder that keeps one from being written.
  beforeEach(() => rmSync(CHOICE_FILE(), { recursive: true, force: true }));
  afterEach(...atRestAfterFailure(() => app));
  // The answer of a creation a failed case still waited for may not come under a later case.
  afterEach(...creations.hook);

  it("asks at a pick of one issue where no choice is remembered: Open stands on the question, its sentence and the unchecked box under it, Name and Branch stand; Create is refused, naming Open, and creates nothing; a choice made in Open keeps the box, and the question cannot be chosen back (scenarios S1 and S2)", async () => {
    await openForm(quiet);
    expect(existsSync(CHOICE_FILE())).toBe(false);
    await pickIssue(0);
    expect(await shown()).toEqual({ value: ASK_OPTION.value, options: [ASK_OPTION.value, "shell", "claude", HAND_OVER_OPTION.value], questionDisabled: false, hidden: [false, false, false], hint: ASK_OPTION.hint, remembered: "", box: true, checked: false, boxWords: REMEMBER_BOX });
    const before = git(quiet, "for-each-ref", "refs/heads");
    await app.click("#work-item-create");
    await app.until(`${kind("work-item-error")}.textContent === ${JSON.stringify(ASK_REFUSAL)}`, "the refusal naming Open");
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-dialog").open`)).toBe(true);
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-create").disabled`)).toBe(false);
    expect(git(quiet, "for-each-ref", "refs/heads")).toBe(before);
    await choose("work-item-kind", HAND_OVER_OPTION.value);
    // The refusal is answered once Open holds a choice, so it goes.
    expect(await app.evaluate<string>(`document.getElementById("work-item-error").textContent`)).toBe("");
    expect(await shown()).toMatchObject({ value: HAND_OVER_OPTION.value, questionDisabled: true, hidden: [true, true, false], hint: HAND_OVER_OPTION.hint, remembered: "", box: true });
    await choose("work-item-kind", "shell");
    expect(await shown()).toMatchObject({ value: "shell", questionDisabled: true, hidden: [false, false, false], hint: "", remembered: "", box: true });
    // A box checked is not carried to the next pick: taking the issue out and picking it again asks afresh, on the question and the unchecked box.
    await app.click("#work-item-remember");
    expect(await shown()).toMatchObject({ checked: true });
    await app.click('#work-item-issue-picks button[aria-label="Remove #41"]');
    await app.until(`document.querySelectorAll("#work-item-issue-picks li").length === 0`, "the pick taken out");
    expect(await shown()).toMatchObject({ box: false });
    await pickIssue(0);
    expect(await shown()).toMatchObject({ value: ASK_OPTION.value, box: true, checked: false });
    await cancel();
  });

  it("keeps nothing where Create is pressed with the box unchecked: the next pick asks again (scenario S5)", async () => {
    const { repo } = await repositories.take("unkept");
    await openForm(repo);
    await pickIssue(0);
    await choose("work-item-kind", "shell");
    await created(ISSUES[0]?.title ?? "");
    expect(existsSync(CHOICE_FILE())).toBe(false);
    await openForm(repo);
    await pickIssue(1);
    expect(await shown()).toMatchObject({ value: ASK_OPTION.value, box: true, checked: false });
    await cancel();
  });

  it("keeps the choice Open holds where the box is checked at Create, and the next opening's pick stands on it with the remembered sentence, no box, and Name and Branch (scenarios S5 and S4)", async () => {
    const { repo } = await repositories.take("kept");
    await openForm(repo);
    await pickIssue(1);
    await choose("work-item-kind", "shell");
    await app.click("#work-item-remember");
    expect(await shown()).toMatchObject({ value: "shell", box: true, checked: true });
    await created(ISSUES[1]?.title ?? "");
    expect(JSON.parse(readFileSync(CHOICE_FILE(), "utf8"))).toEqual({ create: "shell" });
    await openForm(repo);
    await pickIssue(2);
    expect(await shown()).toEqual({ value: "shell", options: ["shell", "claude", HAND_OVER_OPTION.value], questionDisabled: false, hidden: [false, false, false], hint: "", remembered: REMEMBERED_SAYS, box: false, checked: false, boxWords: REMEMBER_BOX });
    // A choice made in Open holds for this creation alone: the sentence goes, no box comes, and the file keeps the choice.
    await choose("work-item-kind", "claude");
    expect(await shown()).toMatchObject({ value: "claude", remembered: "", box: false });
    expect(JSON.parse(readFileSync(CHOICE_FILE(), "utf8"))).toEqual({ create: "shell" });
    await choose("work-item-kind", "shell");
    expect(await shown()).toMatchObject({ value: "shell", remembered: "", box: false });
    // Create opens that pane with no question.
    await created(ISSUES[2]?.title ?? "");
    expect(await app.evaluate<string>(`document.getElementById("work-item-error").textContent`)).toBe("");
  });

  it("stands on a remembered hand-over with its sentence and the remembered sentence after it, hides Name and Branch, and shows no box (scenario S3); a file that holds no choice, or names a kind of pane the daemon does not offer, asks (scenario S7)", async () => {
    writeFileSync(CHOICE_FILE(), JSON.stringify({ create: "hand-over" }));
    await openForm(quiet);
    await pickIssue(0);
    expect(await shown()).toEqual({ value: HAND_OVER_OPTION.value, options: ["shell", "claude", HAND_OVER_OPTION.value], questionDisabled: false, hidden: [true, true, false], hint: HAND_OVER_OPTION.hint, remembered: REMEMBERED_SAYS, box: false, checked: false, boxWords: REMEMBER_BOX });
    await cancel();
    for (const text of [JSON.stringify({ create: "gone" }), JSON.stringify({ create: null }), JSON.stringify({}), "{ not json"]) {
      writeFileSync(CHOICE_FILE(), text);
      await openForm(quiet);
      await pickIssue(0);
      expect([text, (await shown()).value]).toEqual([text, ASK_OPTION.value]);
      await cancel();
    }
    rmSync(CHOICE_FILE());
  });

  it("stands no question, no box and no remembered sentence for no issue picked, and once the pick is taken out; two issues hide Open (scenario S8, and the case of two issues in test/work-item-form.test.ts)", async () => {
    writeFileSync(CHOICE_FILE(), JSON.stringify({ create: "hand-over" }));
    await openForm(quiet);
    expect(await shown()).toMatchObject({ options: ["shell", "claude"], hint: "", remembered: "", box: false });
    await pickIssue(0);
    expect(await shown()).toMatchObject({ remembered: REMEMBERED_SAYS });
    await app.click('#work-item-issue-picks button[aria-label="Remove #41"]');
    await app.until(`document.querySelectorAll("#work-item-issue-picks li").length === 0`, "the pick taken out");
    expect(await shown()).toMatchObject({ options: ["shell", "claude"], hint: "", remembered: "", box: false });
    rmSync(CHOICE_FILE());
    await cancel();
  });

  it("creates the work item and says in the status line that the choice could not be kept, where the box is checked and the app cannot write its file; the next pick asks (scenario S9)", async () => {
    const { repo } = await repositories.take("refused");
    // A folder stands where the file is written, so the read finds no choice and the write is refused.
    mkdirSync(CHOICE_FILE());
    try {
      await openForm(repo);
      await pickIssue(3);
      expect(await shown()).toMatchObject({ value: ASK_OPTION.value });
      await choose("work-item-kind", "shell");
      await app.click("#work-item-remember");
      await created(ISSUES[3]?.title ?? "");
      await app.until(`document.getElementById("status").textContent === ${JSON.stringify(KEEP_FAILED)}`, "the status line saying the choice could not be kept");
      await openForm(repo);
      await pickIssue(0);
      expect(await shown()).toMatchObject({ value: ASK_OPTION.value });
      await cancel();
    } finally {
      rmSync(CHOICE_FILE(), { recursive: true, force: true });
    }
  });

  /** Opens the Settings dialog from the application menu, as a person does, and waits until its field of what Create does stands drawn. */
  const openSettings = async (): Promise<void> => {
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await app.until(`document.getElementById("app-settings-dialog").open && document.getElementById("app-settings-create").options.length > 0`, "the Settings dialog with its field of what Create does");
  };
  /** The field of what Create does: its value, its options as value and words, its label's and sentence's words, and whether it stands after the editor's field and before the stages' rows. */
  const settingsField = (): Promise<{ value: string; options: string[][]; label: string; says: string; inPlace: boolean }> =>
    app.evaluate(`(() => {
      const field = document.getElementById("app-settings-create");
      const before = document.getElementById("app-settings-editor");
      const after = document.getElementById("app-settings-stages");
      const follows = (first, second) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
      return {
        value: field.value,
        options: [...field.options].map((option) => [option.value, option.textContent]),
        label: field.closest("label").firstChild.textContent.trim(),
        says: field.closest("label").nextElementSibling.textContent,
        inPlace: follows(before, field) && follows(field, after),
      };
    })()`);
  const saveSettings = async (): Promise<void> => {
    await app.click("#app-settings-submit");
    await app.until(`!document.getElementById("app-settings-dialog").open`, "the Settings dialog closed");
  };

  it("shows the remembered choice in Settings between the editor and the stages, changes it with a Save, and forgets it with \"Ask each time\", and the form's next pick follows each (scenario S6)", async () => {
    writeFileSync(CHOICE_FILE(), JSON.stringify({ create: "shell" }));
    await openSettings();
    expect(await settingsField()).toEqual({
      value: "shell",
      options: [[ASK_OPTION.value, "Ask each time"], ["shell", "Shell"], ["claude", "Claude Code"], [HAND_OVER_OPTION.value, HAND_OVER_OPTION.label]],
      label: SETTINGS_LABEL,
      says: SETTINGS_SAYS,
      inPlace: true,
    });
    // A Cancel after a change keeps nothing.
    await choose("app-settings-create", "claude");
    await app.click("#app-settings-cancel");
    await app.until(`!document.getElementById("app-settings-dialog").open`, "the Settings dialog closed");
    expect(JSON.parse(readFileSync(CHOICE_FILE(), "utf8"))).toEqual({ create: "shell" });
    // A Save of "Nothing: Owlery builds it" keeps the hand-over, and a pick of one issue stands on it.
    await openSettings();
    expect((await settingsField()).value).toBe("shell");
    await choose("app-settings-create", HAND_OVER_OPTION.value);
    await saveSettings();
    expect(JSON.parse(readFileSync(CHOICE_FILE(), "utf8"))).toEqual({ create: "hand-over" });
    await openForm(quiet);
    await pickIssue(0);
    expect(await shown()).toMatchObject({ value: HAND_OVER_OPTION.value, remembered: REMEMBERED_SAYS, box: false });
    // The form is cancelled, so no hand-over starts an agent.
    await cancel();
    // "Ask each time" saved forgets the choice, and the next pick asks.
    await openSettings();
    expect((await settingsField()).value).toBe(HAND_OVER_OPTION.value);
    await choose("app-settings-create", ASK_OPTION.value);
    await saveSettings();
    expect(JSON.parse(readFileSync(CHOICE_FILE(), "utf8"))).toEqual({ create: null });
    await openForm(quiet);
    await pickIssue(0);
    expect(await shown()).toMatchObject({ value: ASK_OPTION.value, box: true });
    await cancel();
    rmSync(CHOICE_FILE());
  });

  it("stands on \"Ask each time\" for a choice that is no option, and a Save that did not change the field keeps the file as it is (scenarios S6 and S7)", async () => {
    writeFileSync(CHOICE_FILE(), JSON.stringify({ create: "gone" }));
    await openSettings();
    expect((await settingsField()).value).toBe(ASK_OPTION.value);
    await saveSettings();
    expect(JSON.parse(readFileSync(CHOICE_FILE(), "utf8"))).toEqual({ create: "gone" });
    rmSync(CHOICE_FILE());
    // With no file at all a Save writes none.
    await openSettings();
    expect((await settingsField()).value).toBe(ASK_OPTION.value);
    await saveSettings();
    expect(existsSync(CHOICE_FILE())).toBe(false);
  });

  it("says in the dialog's refusal line that the choice could not be kept, and the dialog stays open (scenario S6)", async () => {
    mkdirSync(CHOICE_FILE());
    try {
      await openSettings();
      await choose("app-settings-create", "shell");
      await app.click("#app-settings-submit");
      await app.until(`document.getElementById("app-settings-error").textContent === ${JSON.stringify(SETTINGS_KEEP_FAILED)}`, "the refusal line saying the choice could not be kept");
      expect(await app.evaluate<boolean>(`document.getElementById("app-settings-dialog").open && !document.getElementById("app-settings-submit").disabled`)).toBe(true);
      await app.click("#app-settings-cancel");
      await app.until(`!document.getElementById("app-settings-dialog").open`, "the Settings dialog closed");
    } finally {
      rmSync(CHOICE_FILE(), { recursive: true, force: true });
    }
  });

  /** A clone of the case's own whose `origin` holds `feature`, the records place on it, and answers no more. */
  const unansweredBase = async (name: string): Promise<{ repo: string; unanswering: ReturnType<typeof unansweringOrigin> }> => {
    const own = await repositories.take(name);
    git(own.repo, "push", "--quiet", "origin", "feature");
    const unanswering = unansweringOrigin(own);
    unansweringEnds.push(unanswering.stop);
    return { repo: own.repo, unanswering };
  };

  it("says that the choice could not be kept where the base's fetch is under way at Create and answers after the keep, and the work item is still made (scenario S9)", async () => {
    // `origin` never answers, so the form's fetch of `origin/feature` is under way at Create: the daemon gives the remote ten seconds, and the creation joins that fetch. The answers come in the order the keep, the fetch, the creation.
    const { unanswering, repo } = await unansweredBase("fetch-last");
    mkdirSync(CHOICE_FILE());
    try {
      await openForm(repo);
      await pickIssue(2);
      await choose("work-item-kind", "shell");
      await app.click("#work-item-remember");
      // The base is chosen last, since the daemon ends its fetch after ten seconds and Create is to come before that.
      await choose("work-item-base", "origin/feature");
      expect(await app.evaluate<string>(`document.getElementById("work-item-base-state").textContent`)).toBe("Fetching origin/feature…");
      await created(ISSUES[2]?.title ?? "", 10_000);
      const status = await app.evaluate<string>(`document.getElementById("status").textContent`);
      expect(status).toContain(KEEP_FAILED);
      expect(status).toContain("could not be fetched (origin did not answer in 10 seconds)");
      expect(unanswering.started().length).toBeGreaterThan(0);
    } finally {
      rmSync(CHOICE_FILE(), { recursive: true, force: true });
    }
  });

  it("says that the choice could not be kept where the base's fetch is under way at Create and answers before the keep, and the work item is still made (scenario S9)", async () => {
    // `origin` never answers, so the form's fetch of `origin/feature` is under way at Create: the daemon gives the remote ten seconds, and the creation joins that fetch. The keep's answer is held back past the ten seconds, so the answers come in the order the fetch, the keep, the creation. This is the last case, which leaves the handler as it is.
    const { unanswering, repo } = await unansweredBase("fetch-first");
    mkdirSync(CHOICE_FILE());
    await app.evaluateMain(`(electron.ipcMain.removeHandler("owlery:save-create-choice"), electron.ipcMain.handle("owlery:save-create-choice", () => new Promise((resolve) => setTimeout(() => resolve(false), 13000))), true)`);
    try {
      await openForm(repo);
      await pickIssue(2);
      await choose("work-item-kind", "shell");
      await app.click("#work-item-remember");
      // The base is chosen last, since the daemon ends its fetch after ten seconds and Create is to come before that.
      await choose("work-item-base", "origin/feature");
      expect(await app.evaluate<string>(`document.getElementById("work-item-base-state").textContent`)).toBe("Fetching origin/feature…");
      await created(ISSUES[2]?.title ?? "", 13_000);
      const status = await app.evaluate<string>(`document.getElementById("status").textContent`);
      expect(status).toContain(KEEP_FAILED);
      expect(status).toContain("could not be fetched (origin did not answer in 10 seconds)");
      expect(unanswering.started().length).toBeGreaterThan(0);
    } finally {
      rmSync(CHOICE_FILE(), { recursive: true, force: true });
    }
  });
});
