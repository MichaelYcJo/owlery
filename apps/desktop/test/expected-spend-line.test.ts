// layer: app
// The words of a spend expected past a budget on a line of the inbox, in the
// built app, on the daemon the app starts (`src/daemon/main.ts`) over a run
// folder that holds three cleared work items of the case's repository in
// `ledger.jsonl` and `model-outcomes.jsonl`, and a budget of each work item
// under what they spent at their median in `budgets.json`. A work item made
// through the "New work item" form says "Likely over budget" on its line
// before any stage of it begins, and the words go once the person raises the
// budget above the median in the Settings dialog. The work item's pane is
// the receiver, so no shell of the person's and no agent starts.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { BUDGETS_FILE } from "../src/daemon/budgets";
import { LEDGER_FILE } from "../src/daemon/ledger";
import { type ModelOutcome, OUTCOMES_FILE } from "../src/daemon/model-outcomes";
import { EXPECTED_WORDS } from "../src/renderer/view/expected-spend";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { atRestAfterFailure, BuiltApp, formPlanOf, STOP_MS } from "./built-app";
import { RECEIVER } from "./korean-pane";
import { temporaryRepository } from "./repositories";

const SETTINGS_OPEN = `document.getElementById("app-settings-dialog")?.open === true`;

/** The cleared work items of the history, with the tokens each one's review round spent: their median is 2,000. Their numbers stand far above the one the daemon gives the case's work item. */
const HISTORY: readonly [number, number][] = [
  [901, 1000],
  [902, 2000],
  [903, 3000],
];

/** The review round's entry of the ledger of a cleared work item of the repository, whose usage was converted at API prices. */
function entry(repo: string, workItemId: number, tokens: number): LedgerEntry {
  return {
    workItemId,
    repo,
    branch: `owl-${workItemId}`,
    stage: { role: "proofer", stage: "round" },
    chain: { kind: "round", round: 1 },
    startedAt: 1,
    endedAt: 2,
    state: "finished",
    stopped: null,
    usage: { costUsd: 1, converted: true, models: [{ model: "owl-1", inputTokens: tokens, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 1 }] },
    account: null,
    model: null,
    head: null,
    session: null,
    given: null,
  };
}

/** The line of the record that says the work item cleared. */
function cleared(repo: string, workItemId: number): ModelOutcome {
  return { workItemId, repo, branch: `owl-${workItemId}`, commit: `c${workItemId}`, at: workItemId, rounds: 1, model: null };
}

/** The values as the lines of a file. */
function lines(values: readonly object[]): string {
  return values.map((value) => `${JSON.stringify(value)}\n`).join("");
}

describe.skipIf(process.platform !== "darwin")("the words of a spend expected past a budget in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;

  /** What the line of the inbox draws of the expected spend: its words, its whole words to a pointer, and its role and its name to a screen reader, with whether it is laid out at all, since an empty part laid out in the row would still take the row's gap. */
  const drawn = (): Promise<{ text: string; title: string; role: string | null; label: string | null; shown: boolean }> =>
    app.evaluate(`(() => { const part = document.querySelector("#inbox-lines button[data-work-item] .expected"); return { text: part.textContent, title: part.title, role: part.getAttribute("role"), label: part.getAttribute("aria-label"), shown: part.getClientRects().length > 0 }; })()`);

  beforeAll(async () => {
    made = temporaryRepository();
    app = await BuiltApp.start(
      { SHELL: RECEIVER, OWLERY_WORKTREES: made.root, OWLERY_RECEIVER_FILE: join(made.base, "received") },
      {
        inspectMain: true,
        writeRun: (runDir) => {
          writeFileSync(join(runDir, LEDGER_FILE), lines(HISTORY.map(([id, tokens]) => entry(made.repo, id, tokens))), { mode: 0o600 });
          writeFileSync(join(runDir, OUTCOMES_FILE), lines(HISTORY.map(([id]) => cleared(made.repo, id))), { mode: 0o600 });
          writeFileSync(join(runDir, BUDGETS_FILE), JSON.stringify({ stages: {}, workItem: { tokens: 1500, usd: null } }), { mode: 0o600 });
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));

  it("says Likely over budget on the line of a work item made through the form, before any stage of it begins, with the budget, the expected spend and the work items it was read from to a pointer and a screen reader (S1)", async () => {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", made.repo);
    await app.click("#work-item-title");
    await app.type("#work-item-title", "Alpha");
    // The kind's menu is the system's own, which the debugging port does not reach, so the choice is set on the field.
    await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
    // Create creates nothing before the form shows the plan of its folder (`built-app.ts#formPlanOf`).
    await app.until(formPlanOf("Alpha"), "the plan of the folder for Alpha");
    await app.click("#work-item-create");
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha"`, "the view of Alpha");

    await app.click("#nav-inbox");
    await app.until(`document.querySelector("#inbox-lines button[data-work-item] .expected")?.textContent === ${JSON.stringify(EXPECTED_WORDS)}`, "Likely over budget on Alpha's line");
    const says = "Likely over budget. Each work item: expected 2,000 tokens, budget 1,500 tokens. Expected from the 3 cleared work items of this repository.";
    expect(await drawn()).toEqual({ text: "Likely over budget", title: says, role: "img", label: says, shown: true });
    // The page's accessibility tree holds the words whole.
    const tree = await app.cdp<{ nodes: { ignored: boolean; name?: { value: string } }[] }>("Accessibility.getFullAXTree");
    expect(tree.nodes.filter((node) => !node.ignored && node.name?.value === says).length).toBeGreaterThan(0);
    // No stage of the work item has begun: the ledger holds the history alone.
    const id = Number(await app.evaluate<string>(`document.querySelector("#inbox-lines button[data-work-item]").dataset.workItem`));
    const ledger = readFileSync(join(app.userData, "run", LEDGER_FILE), "utf8").trim().split("\n").map((line) => (JSON.parse(line) as LedgerEntry).workItemId);
    expect(ledger).toEqual(HISTORY.map(([historyId]) => historyId));
    expect(ledger).not.toContain(id);
  });

  it("takes the words away once the person raises the budget of each work item above the median in the Settings dialog (S8)", async () => {
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await app.until(`${SETTINGS_OPEN} && document.getElementById("app-settings-budget-workItem-tokens")?.value === "1,500"`, "the Settings dialog with the budget of each work item");
    const field = "#app-settings-budget-workItem-tokens";
    await app.evaluate(`document.querySelector(${JSON.stringify(field)}).scrollIntoView({ block: "center" })`);
    await app.click(field);
    await app.evaluate(`document.querySelector(${JSON.stringify(field)}).select()`);
    await app.type(field, "2,500");
    await app.click("#app-settings-submit");
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    await app.until(`document.querySelector("#inbox-lines button[data-work-item] .expected")?.textContent === ""`, "no words of the expected spend on Alpha's line");
    expect(await drawn()).toEqual({ text: "", title: "", role: null, label: null, shown: false });
  });
});
