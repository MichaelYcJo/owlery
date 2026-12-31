// layer: app
// The inspection sheet in the built app. It starts the app once, in the
// background, on a temporary repository that holds the place for work
// records. The login shell is a script that names a script CLI, so no real
// `claude` runs and no chain starts: a pane it starts ends at once, and its
// tab stays. A second client of the daemon makes three work items. In the
// first one's worktree the file commits, with git, the records of a chain
// that cleared it after one fix: round 1 with a finding whose symptom holds a
// word in backticks, the commit that fixed it, the fix pass's close, round 2
// that confirms it, the broad gate's run and the inspection. It then appends the
// entries of that chain's stages to the daemon's ledger, which the daemon
// reads at each `readLedger`. While that work item's back is in front, the
// case commits there once more, with a subject that holds a word in
// backticks, which lapses the inspection. In the
// second one's worktree it commits the records of an inspection and one commit
// after them, which lapses the inspection. The third has no inspection, no round and no
// chain. The page's socket's `send` is wrapped, so the case counts the
// messages the daemon receives from the page. A second case presses a work
// item's line of the sidebar and holds the button while the window takes an
// `inbox`, which the second client asks for by pinning another work item,
// and then releases at the same point. Another gives the page a refusal of the
// sheet's records and of one record under a line, and then moves the cleared
// work item's worktree away and back. The last
// commits the lapsed work item's way back, a batch that hands a failed check
// and a comment, the fix, the pass that closes the batch, round 2, the gate's
// run and a second run that clears, and reads the earlier inspection on its
// sheet with what came back on that way back. Round 1's entry keeps how far
// the account's weekly window rose while it ran, and the other entries keep
// none, so the sheet shows the limit used on that line alone.
import { appendFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { APPEARANCES, THEMES } from "../src/shared/appearance";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LEAST_WIDTH, WINDOW_SIZE } from "../src/main/window-size";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { gateText } from "../src/daemon/inspection-records";
import { type HandedCheck, type HandedComment, batchRecordText } from "../src/daemon/comment-batch";
import { withCloses } from "./batch-closes";
import { chainEntry, commitInspection, commitClearedAfterAFix, inspectionWith, roundRecord } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** The work items of the case, and the folder of each one's records. */
const CLEARED = { title: "Export the history", records: "1795400731-export-the-history" };
const LAPSED = { title: "Cache the avatars", records: "1795400732-cache-the-avatars" };
const PLAIN = { title: "Rename the settings" };
/** A work item made while the cleared one's back is in front, so the daemon sends a list. */
const LATER = { title: "Tidy the changelog" };
/** The symptom of the cleared work item's finding, and the subject of the commit that lapses its inspection, each with a word in backticks. */
const SYMPTOM = "The greeting in `feature.txt` misses its full stop";
const LAPSING = "feat: add `later`";
/** The model each agent's stage of the cleared work item names in the ledger. */
const MODEL = "claude-opus-4-1";
/** How far the weekly window rose while round 1 of the cleared work item ran, as its entry keeps it, and the sentence the sheet then says under the sums. */
const ROUND_1_WINDOWS: LedgerEntry["windows"] = [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: 1_797_775_200_000 }];
const LIMIT_USED = "The limit used is how far each usage window of the stage's account rose while the stage ran, and every session under that account in that time adds to it.";

describe("the inspection sheet in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let cleared: WorkItem;
  let lapsed: WorkItem;
  let plain: WorkItem;
  /** The commit that fixed the cleared work item's finding, and the one that lapsed the other's inspection. */
  let fixedIn = "";
  let lapsedBy = "";
  /** The commit the lapsed work item's first inspection cleared. */
  let lapsedCleared = "";
  let socket: WebSocket | undefined;

  function script(name: string, body: string): string {
    const path = join(made.base, name);
    return standIn(path, body);
  }

  /** The expression that is true while the view of the work item named `title` is in front. */
  const viewOf = (title: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`;

  /** Opens a work item's view by one click on its line of the sidebar. */
  const openView = async ({ id, title }: WorkItem): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${id}"]`);
    await app.until(viewOf(title), `the view of ${title}`);
  };

  /** How many of each message the page sent the daemon since its socket's `send` was wrapped. */
  const sent = (): Promise<{ readBackRecords: number; readLedger: number }> => app.evaluate(`({ readBackRecords: window.sentOfBack.filter((type) => type === "readBackRecords").length, readLedger: window.sentOfBack.filter((type) => type === "readLedger").length })`);

  /** The back's place as the page draws it: whether it shows, its text, and how many parts it holds. */
  const backShown = (): Promise<{ shown: boolean; text: string; parts: number }> => app.evaluate(`(() => { const back = document.getElementById("back"); return { shown: !back.hidden, text: back.textContent, parts: back.childElementCount }; })()`);

  /** The tabs of the places' strip and of the panes' strip, in their order: each one's label, whether it is in front, and whether it has a close mark. */
  const tabs = (): Promise<{ label: string; active: boolean; closes: boolean }[]> =>
    app.evaluate(`[...document.querySelectorAll("#place-tabs .tab, #tabs .tab")].map((tab) => ({ label: tab.querySelector(".label").textContent, active: tab.classList.contains("active"), closes: tab.querySelector(".close") !== null }))`);

  beforeAll(async () => {
    made = temporaryRepository();
    // The place for work records stands on the branch the work items are cut from.
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: add the place for work records");
    // The daemon runs the CLI at its start, to read its version, and starts no session of it here.
    const cli = script("cli", `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    // The login shell: it names the stand-in, and a pane it starts ends at once.
    const shell = script("shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { inspectMain: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");

    // A second client of the daemon makes the three work items, one after the other.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const opened = new WebSocket(`ws://127.0.0.1:${port}`);
    socket = opened;
    const titles = [CLEARED.title, LAPSED.title, PLAIN.title];
    const create = (requestId: number): void => opened.send(JSON.stringify({ type: "createWorkItem", requestId, repo: made.repo, title: titles[requestId - 1], kind: "shell", cols: 80, rows: 24 }));
    [cleared, lapsed, plain] = (await new Promise<WorkItem[]>((resolve) => {
      const created: WorkItem[] = [];
      opened.addEventListener("open", () => opened.send(JSON.stringify({ type: "hello", token })));
      opened.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") create(1);
        if (message.type !== "workItemCreated") return;
        created.push(message.workItem);
        if (created.length < titles.length) create(created.length + 1);
        else resolve(created);
      });
    })) as [WorkItem, WorkItem, WorkItem];
    // A rename gives each work item its branch, on which the records below are committed, as a person gives a work item with no branch yet its branch.
    const branched = (item: WorkItem, requestId: number): Promise<WorkItem> =>
      new Promise((resolve) => {
        const listen = (event: MessageEvent): void => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          const found = message.type === "inbox" ? message.workItems.find((each) => each.id === item.id && each.branch !== null) : undefined;
          if (found === undefined) return;
          opened.removeEventListener("message", listen);
          resolve(found);
        };
        opened.addEventListener("message", listen);
        opened.send(JSON.stringify({ type: "renameWorkItem", requestId, id: item.id, title: item.title, branch: true }));
      });
    cleared = await branched(cleared, 11);
    lapsed = await branched(lapsed, 12);
    plain = await branched(plain, 13);

    const base = git(made.repo, "rev-parse", "HEAD").trim();
    fixedIn = commitClearedAfterAFix(cleared.worktree, { workItem: CLEARED.records, branch: branchOf(cleared), base, symptom: SYMPTOM });
    // The ledger's lines of the cleared work item's chain, in the order its stages ended, each after the work item was made.
    const at = Date.now();
    const stages = [["round", 1], ["fix-pass", 1], ["round", 2], ["gate", 2], ["inspection", 2]] as const;
    // Each headless agent's stage names its session, its account, its model and what its launch was given, as a headless session's entry does, and round 1's also how far its account's weekly window rose; the gate's names none of them, and the fix pass's is the entry of a stage a pane ran, as `daemon/pane-stage-entries.ts` writes it: a model and no usage, account, session or thing given.
    const agentOf = { round: "agents/proofer.md", "fix-pass": "agents/crafter.md", inspection: "agents/inspector.md" } as const;
    const ranAs = (kind: (typeof stages)[number][0], round: number): Partial<LedgerEntry> => (kind === "gate" ? {} : kind === "fix-pass" ? { model: MODEL, usage: null } : { account: { id: 1, name: "Work" }, model: MODEL, session: `s-${kind}-${String(round)}`, given: { agent: agentOf[kind], documents: kind === "round" ? ["skills/code-review/SKILL.md"] : [] }, ...(kind === "round" && round === 1 ? { windows: ROUND_1_WINDOWS } : {}) });
    appendFileSync(join(app.userData, "run", "ledger.jsonl"), stages.map(([kind, round], place) => `${JSON.stringify({ ...chainEntry(cleared, kind, round, at + place * 5 * 60_000), ...ranAs(kind, round) })}\n`).join(""), { mode: 0o600 });
    lapsedCleared = commitInspection(lapsed.worktree, { workItem: LAPSED.records, branch: branchOf(lapsed), base });
    lapsedBy = commitFile(lapsed.worktree, "avatars.ts");

    // Each message the page sends from here on is counted by its type.
    await app.evaluate(`(() => { window.sentOfBack = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { try { window.sentOfBack.push(JSON.parse(data).type); } catch {} send.call(this, data); }; })()`);
  }, 120_000);

  afterAll(async () => {
    socket?.close();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("puts the cleared, the lapsed and the plain work item's lines each in its state's group with its state's mark, named by its heading, ends the cleared and the lapsed item of the sidebar in the inspection's place, as their lines end, and counts the lapsed line on the bell", async () => {
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="${cleared.id}"] .mark[data-inspection="cleared"]') && document.querySelector('#inbox-lines button[data-work-item="${lapsed.id}"] .mark[data-inspection="lapsed"]')`, "the cleared and the lapsed inspection on their lines");
    // The lapsed line draws the mark of a work item that needs the person, and the cleared one the finished mark; the inspection's place tells each from the state whose mark it shares.
    const drawn = await app.evaluate<unknown[]>(`[${String(cleared.id)}, ${String(lapsed.id)}, ${String(plain.id)}].map((id) => {
      const line = document.querySelector('#inbox-lines button[data-work-item="' + id + '"]');
      const icon = line.querySelector(".state-icon");
      const side = document.querySelector('#repositories button[data-work-item="' + id + '"]');
      return [line.closest("ul").previousElementSibling?.querySelector(".word")?.textContent ?? null, icon.className, icon.getAttribute("aria-label").split(",")[0], side.querySelector(".mark")?.dataset.inspection ?? null];
    })`);
    expect(drawn).toEqual([
      ["Cleared", "state-icon state finished", "Cleared", "cleared"],
      ["Inspection lapsed", "state-icon state waiting", "Inspection lapsed", "lapsed"],
      ["Asleep", "state-icon state no-agent", "Asleep", null],
    ]);
    // The bell counts the lines that need the person and those whose inspection lapsed: here the lapsed one alone.
    expect(await app.evaluate<[string | null, string]>(`[document.getElementById("bell-count").textContent, document.getElementById("bell").title]`)).toEqual(["1", "1 inspection lapsed. Show them alone."]);
  });

  it("opens a cleared work item to its back, with the inspection's record, a finding at its file and line with the commit that fixed it and each stage's converted cost, draws the code of a finding's symptom and of the subject of a commit that lapsed an inspection in the fixed-width face, draws it again for no list that leaves its inspection, records and chain as they were, lets the back's answers go while a pane is in front and asks again when the back comes back, asks again when a commit lapses the inspection while the back is in front, names the commit that lapsed a lapsed inspection, and gives no back to a work item with no inspection, no round and no chain", async () => {
    // Each view is opened once its line shows the inspection the daemon read at the branch's head.
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="${cleared.id}"] .mark[data-inspection="cleared"]') && document.querySelector('#inbox-lines button[data-work-item="${lapsed.id}"] .mark[data-inspection="lapsed"]')`, "the cleared and the lapsed inspection on their lines");

    await openView(cleared);
    await app.until(`document.querySelector("#back .round")`, "the inspection sheeted work item drawn");
    expect(await tabs()).toEqual([
      { label: "Inspection sheet", active: true, closes: false },
      { label: "Changes", active: false, closes: false },
      { label: "Files", active: false, closes: false },
      { label: "Shell", active: false, closes: true },
    ]);
    expect(await app.evaluate<boolean>(`document.getElementById("stage").hidden`)).toBe(true);
    const back = await backShown();
    expect(back.shown).toBe(true);
    expect(back.text).toContain("Cleared at");
    expect(back.text).toContain(`Tree${git(cleared.worktree, "rev-parse", "--short=7", "HEAD~2").trim()} on ${cleared.branch}`);
    expect(back.text).toContain("The review rounds caught 1 defect that was fixed before the inspection.");
    expect(back.text).toContain("feature.txt:1");
    expect(back.text).toContain(`Fixed in ${fixedIn.slice(0, 7)}`);
    expect(back.text).toContain("$0.28 converted");
    expect(back.text).toContain("The chain's stages cost $0.84 converted.");
    // A pane's stage reports no cost: its line says so, names its model and no session, and the sheet counts it among the stages that reported none.
    expect(await app.evaluate(`(() => { const line = [...document.querySelectorAll("#back .stage")].find((each) => each.querySelector(".name").textContent === "Fix pass on round 1"); return [line.querySelector(".cost").textContent, line.querySelector(".model").textContent, line.querySelector(".second .facts")?.textContent.includes("Session") ?? false]; })()`)).toEqual(["No cost reported", MODEL, false]);
    expect(back.text).toContain("1 stage reported no cost.");
    // The finding's symptom is drawn with its code in the fixed-width face, and no text of the back shows a backtick.
    expect(await app.evaluate<string | undefined>(`document.querySelector("#back .finding .says code")?.textContent`)).toBe("feature.txt");
    expect(back.text).not.toContain("`");
    expect(await sent()).toEqual({ readBackRecords: 1, readLedger: 1 });

    // A list the daemon sends while the back is in front, which changes none of the cleared work item's inspection, records or chain, leaves the back as it was drawn, so a selection in it stays, and asks nothing.
    await app.evaluate(`document.querySelector("#back .round").dataset.kept = "yes"`);
    socket?.send(JSON.stringify({ type: "createWorkItem", requestId: 4, repo: made.repo, title: LATER.title, kind: "shell", cols: 80, rows: 24 }));
    await app.until(`[...document.querySelectorAll("#repositories button[data-work-item]")].some((line) => line.textContent.includes(${JSON.stringify(LATER.title)}))`, "the later work item's line in the sidebar");
    expect(await app.evaluate<string | undefined>(`document.querySelector("#back .round")?.dataset.kept`)).toBe("yes");
    expect(await sent()).toEqual({ readBackRecords: 1, readLedger: 1 });

    // A pane's tab comes in front: the back's place is emptied, and nothing more is asked.
    await app.click("#tabs .tab .label");
    await app.until(`!document.getElementById("stage").hidden`, "the stage with the pane in front");
    expect(await tabs()).toEqual([
      { label: "Inspection sheet", active: false, closes: false },
      { label: "Changes", active: false, closes: false },
      { label: "Files", active: false, closes: false },
      { label: "Shell", active: true, closes: true },
    ]);
    expect(await backShown()).toEqual({ shown: false, text: "", parts: 0 });
    expect(await sent()).toEqual({ readBackRecords: 1, readLedger: 1 });
    // The back's tab comes in front again, and the back is asked for again.
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#back .round")`, "the back drawn again");
    expect(await sent()).toEqual({ readBackRecords: 2, readLedger: 2 });
    // A commit after the inspection lapses it while the back is in front: the inspection the next list carries differs from the one the window asked at, so the back is asked for again and drawn as lapsed, the commit's subject with its code in the fixed-width face.
    writeFileSync(join(cleared.worktree, "later.ts"), "later.ts\n");
    git(cleared.worktree, "add", "later.ts");
    git(cleared.worktree, "commit", "--quiet", "-m", LAPSING);
    const later = git(cleared.worktree, "rev-parse", "HEAD").trim();
    await app.until(`document.querySelector("#back .lapsed-by")`, "the cleared work item's back drawn again as lapsed");
    expect(await sent()).toEqual({ readBackRecords: 3, readLedger: 3 });
    const laterBack = await backShown();
    expect(laterBack.text).toContain(`Lapsed by ${later.slice(0, 7)}`);
    expect(await app.evaluate<string | undefined>(`document.querySelector("#back .lapsed-by .subject code")?.textContent`)).toBe("later");
    expect(laterBack.text).not.toContain("`");

    await openView(lapsed);
    await app.until(`document.querySelector("#back .lapsed-by")`, "the back of the lapsed work item drawn");
    expect((await tabs())[0]).toEqual({ label: "Inspection sheet", active: true, closes: false });
    const lapsedBack = await backShown();
    expect(lapsedBack.text).toContain(`Lapsed by ${lapsedBy.slice(0, 7)}`);
    expect(lapsedBack.text).toContain("add avatars.ts");
    expect(lapsedBack.text).toContain("The review rounds caught nothing.");

    await openView(plain);
    expect(await tabs()).toEqual([{ label: "Changes", active: false, closes: false }, { label: "Files", active: false, closes: false }, { label: "Shell", active: true, closes: true }]);
    expect((await backShown()).shown).toBe(false);
  });

  /** A person's choice in one of the two controls of the sidebar's foot. */
  const choose = (control: "theme" | "appearance", choice: string): Promise<void> =>
    app.evaluate(`(() => { const choices = document.getElementById(${JSON.stringify(control)}); choices.value = ${JSON.stringify(choice)}; choices.dispatchEvent(new Event("change", { bubbles: true })); })()`);

  it('shows in the column "Limit used", after each stage\'s cost and in the face of the cost, how far the weekly window rose while round 1 ran, leaves that cell empty on every line whose entry keeps no window, and says under the sums what the limit used is (#1101, H2)', async () => {
    // The view is opened once the sidebar's line shows the inspection the daemon read, so the view has its sheet's tab.
    await app.until(`document.querySelector('#repositories button[data-work-item="${cleared.id}"] .mark[data-inspection]')`, "the cleared work item's inspection on its sidebar line");
    await openView(cleared);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#back .round .stage")`, "the cleared work item's stages drawn");
    expect(
      await app.evaluate(`(() => {
        const captions = [...document.querySelector("#back .stages .columns").children];
        const lines = [...document.querySelectorAll("#back .stage")];
        const round = lines.find((line) => line.querySelector(".name").textContent === "Round 1");
        const cell = round.querySelector(".limit-used");
        const caption = captions.at(-1);
        return {
          captions: captions.slice(-2).map((each) => each.textContent),
          shown: lines.map((line) => [line.querySelector(".name").textContent, line.querySelector(".limit-used")?.textContent ?? null]).filter(([, used]) => used !== ""),
          empty: ["Round 2", "Fix pass on round 1", "Broad gate", "Inspector"].map((name) => lines.find((line) => line.querySelector(".name").textContent === name)?.querySelector(".limit-used")?.textContent ?? null),
          last: cell === round.querySelector(".cost").nextElementSibling && cell.getBoundingClientRect().left >= round.querySelector(".cost").getBoundingClientRect().right && Math.abs(cell.getBoundingClientRect().right - caption.getBoundingClientRect().right) < 1,
          says: document.querySelector("#back .back-foot .limit-used-says")?.textContent ?? null,
        };
      })()`),
    ).toEqual({ captions: ["Cost", "Limit used"], shown: [["Round 1", "Weekly limit 2%"]], empty: ["", "", "", ""], last: true, says: LIMIT_USED });
    // Register sets the facts in the fixed-width face, apart from a stage's name, so there the cell's face is the cost's and not the name's.
    const theme = await app.evaluate<string>(`document.documentElement.dataset.theme`);
    await choose("theme", "register");
    await app.until(`document.documentElement.dataset.theme === "register"`, "the window in Register");
    const faces = await app.evaluate<string[]>(`(() => { const round = [...document.querySelectorAll("#back .stage")].find((line) => line.querySelector(".name").textContent === "Round 1"); return [".limit-used", ".cost", ".name"].map((part) => getComputedStyle(round.querySelector(part)).fontFamily); })()`);
    await choose("theme", theme);
    await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(theme)}`, "the window in its theme again");
    expect([faces[0] === faces[1], faces[1] === faces[2]]).toEqual([true, false]);
  });

  /** The marked line of round 1 on the sheet, its own and not its fix pass's. */
  const ROUND_LINE = `[...document.querySelectorAll("#back .round .stage.marked")].find((line) => line.querySelector(".name").textContent === "Round 1")`;

  it('draws under each stage line a second row of what it read, its session under its account, what it was given and its record, and in its own column its model, and on a press of "Show the record" the record\'s text under the row in the fixed-width face, whole, selectable and within the sheet\'s width in every theme and appearance, which a second press hides, and says nowhere the refusal of a record the person hid or whose view the person left while its read waited (#425)', async () => {
    await openView(cleared);
    await app.until(`document.querySelector('#view-detail section.approval .place[data-role="proofer"] .note')?.textContent === "2 rounds"`, "the cleared work item's proofer's place as its records give it");
    await app.click('#view-detail section.approval .place[data-role="proofer"] button.press');
    await app.until(`${ROUND_LINE}?.querySelector(".second .show")`, "round 1's line marked, with its button");
    // The round's own line names no commit read, which its part's title names; the gate's names no session and nothing given, and the commit its record names is the one it read.
    expect(await app.evaluate(`${ROUND_LINE}.querySelector(".second .facts").textContent`)).toBe(`Session s-round-1 under Work. Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written. Given agents/proofer.md and skills/code-review/SKILL.md. Record trail/rounds/round-1.md.`);
    expect(await app.evaluate(`[...document.querySelectorAll("#back .stage")].map((line) => [line.querySelector(".name").textContent, line.querySelector(".model").textContent]).filter(([name]) => name === "Round 1" || name === "Broad gate")`)).toEqual([["Round 1", MODEL], ["Broad gate", ""]]);
    expect(await app.evaluate(`[...document.querySelectorAll("#back .stage")].find((line) => line.querySelector(".name").textContent === "Broad gate").querySelector(".second .facts").textContent`)).toBe(`Read ${git(cleared.worktree, "log", "-1", "--format=%H", "--grep=record review round 2").trim().slice(0, 7)}. Record trail/gate.md.`);
    await app.evaluate(`window.sentOfBack = []`);
    await app.click(`#back .round .stage.marked .second .show`);
    await app.until(`${ROUND_LINE}.querySelector(".record-text")`, "round 1's record under its line");
    expect(await app.evaluate(`window.sentOfBack.filter((type) => type === "readRecordFile").length`)).toBe(1);
    // The button now hides the record, and the keyboard stays on it though the sheet was drawn again.
    expect(await app.evaluate(`[${ROUND_LINE}.querySelector(".second .show").textContent, document.activeElement === ${ROUND_LINE}.querySelector(".second .show")]`)).toEqual(["Hide the record", true]);
    const record = await app.evaluate<{ text: string; font: string; code: string; select: string }>(`(() => { const text = ${ROUND_LINE}.querySelector(".record-text"); return { text: text.textContent, font: getComputedStyle(text).fontFamily, code: getComputedStyle(document.querySelector("#back code")).fontFamily, select: getComputedStyle(text).userSelect }; })()`);
    expect(record.text).toContain(`# Review round 1: ${CLEARED.records}`);
    expect(record.text).toContain(SYMPTOM);
    expect(record.font).toBe(record.code);
    expect(record.select).toBe("text");
    // The text keeps within the sheet in every theme and appearance: it wraps, and nothing of the sheet scrolls sideways.
    const found: string[] = [];
    for (const theme of THEMES) {
      for (const appearance of APPEARANCES) {
        await choose("theme", theme);
        await choose("appearance", appearance);
        await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(theme)} && document.documentElement.dataset.appearance === ${JSON.stringify(appearance)}`, `the window in ${theme}, ${appearance}`);
        const over = await app.evaluate<string[]>(`(() => {
          const back = document.getElementById("back");
          const text = ${ROUND_LINE}.querySelector(".record-text");
          const edge = back.getBoundingClientRect().right;
          return [...(back.scrollWidth > back.clientWidth ? ["the sheet " + back.scrollWidth + " in " + back.clientWidth] : []), ...(text.scrollWidth > text.clientWidth ? ["the record " + text.scrollWidth + " in " + text.clientWidth] : []), ...(text.getBoundingClientRect().right > edge + 0.5 ? ["the record past the sheet"] : [])];
        })()`);
        found.push(...over.map((line) => `${theme} ${appearance}: ${line}`));
      }
    }
    expect(found).toEqual([]);
    // With the record shown the sheet is taller than its place, and a press of the inspector's place scrolls it to the gate's line, the first it marks: to the sheet's top, or as far as the sheet scrolls.
    await app.evaluate(`document.getElementById("back").scrollTop = 0`);
    await app.click('#view-detail section.approval .place[data-role="inspector"] button.press');
    await app.until(`document.querySelector("#back .after .stage.marked")`, "the inspector's stages marked");
    expect(
      await app.evaluate(`(() => {
        const back = document.getElementById("back");
        const first = back.querySelector(".marked");
        const top = first.getBoundingClientRect().top - back.getBoundingClientRect().top;
        return [first.querySelector(".name").textContent, back.scrollTop > 0, Math.abs(top) < 1 || (back.scrollTop >= back.scrollHeight - back.clientHeight - 1 && top >= 0 && top < back.clientHeight)];
      })()`),
    ).toEqual(["Broad gate", true, true]);
    await app.click('#view-detail section.approval .place[data-role="proofer"] button.press');
    await app.until(`${ROUND_LINE}?.querySelector(".record-text")`, "round 1's line marked again, its record still shown");
    await app.evaluate(`${ROUND_LINE}.querySelector(".second .show").scrollIntoView({ block: "center" })`);
    await app.click(`#back .round .stage.marked .second .show`);
    await app.until(`${ROUND_LINE}.querySelector(".record-text") === null`, "round 1's record hidden by a second press");
    expect(await app.evaluate(`${ROUND_LINE}.querySelector(".second .show").textContent`)).toBe("Show the record");
    // A refusal of a record the person let go while its read waited is let go too, and the status line does not say it: the page holds each read back from the daemon, and gives the refusal once the person hid the record, and once the person left the view.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { const message = JSON.parse(data); if (message.type === "readRecordFile" && window.heldRecords !== undefined) { window.heldRecords.push({ socket: this, requestId: message.requestId }); return; } send.call(this, data); }; })()`);
    const refuse = (said: string): Promise<string> =>
      app.evaluate(`(() => { const { socket, requestId } = window.heldRecords.shift(); socket.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type: "error", requestId, message: ${JSON.stringify(said)} }) })); return document.getElementById("status").textContent; })()`);
    for (const [letGo, said] of [["hid", "A refusal of a record the person hid."], ["left", "A refusal of a record whose view the person left."]] as const) {
      await app.evaluate(`window.heldRecords = []`);
      await app.click(`#back .round .stage.marked .second .show`);
      await app.until(`window.heldRecords.length === 1 && ${ROUND_LINE}.querySelector(".second .show").textContent === "Hide the record"`, "round 1's record asked for and held back from the daemon");
      if (letGo === "hid") {
        await app.click(`#back .round .stage.marked .second .show`);
        await app.until(`${ROUND_LINE}.querySelector(".second .show").textContent === "Show the record"`, "round 1's record hidden while its read waits");
        expect(await refuse(said)).not.toContain(said);
      } else {
        // The next case opens the cleared work item's view from another's.
        await openView(plain);
        expect(await refuse(said)).not.toContain(said);
      }
    }
    await app.evaluate(`delete window.heldRecords`);
  });

  it("asks again for its records, and for a record shown under a line, that were refused as the worktree is gone, once the lists say that the folder went and is back, with no press (#1225)", async () => {
    const gone = `The worktree ${cleared.worktree} is gone, so Owlery cannot read the records of its stages.`;
    // The daemon refuses these reads only until it found the records on the branch, so the page gives the refusal to the first reads of the type the case names, as many as it names.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { const message = JSON.parse(data); const refused = window.refusedReads; if (message.type !== refused?.type) return send.call(this, data); refused.asked += 1; if (refused.asked > refused.first) return send.call(this, data); setTimeout(() => { this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type: "error", requestId: message.requestId, message: ${JSON.stringify(gone)} }) })); refused.given += 1; }); }; })()`);
    const refuses = (type: string, first: number): Promise<unknown> => app.evaluate(`window.refusedReads = ${JSON.stringify({ type, first, asked: 0, given: 0 })}`);
    /** Moves the worktree away or back, and waits until a list to this case's client told so. */
    const moves = async (which: "away" | "back"): Promise<void> => {
      const [from, to] = which === "away" ? [cleared.worktree, `${cleared.worktree}-away`] : [`${cleared.worktree}-away`, cleared.worktree];
      const told = new Promise<void>((resolve) => {
        const listen = (event: MessageEvent): void => {
          const message = JSON.parse(String(event.data)) as ServerMessage;
          if (message.type !== "inbox" || (message.workItems.find(({ id }) => id === cleared.id)?.handHeld === null) !== (which === "back")) return;
          socket?.removeEventListener("message", listen);
          resolve();
        };
        socket?.addEventListener("message", listen);
      });
      renameSync(from, to);
      socket?.send(JSON.stringify({ type: "readLists", requestId: 6 }));
      await told;
    };
    const line = `document.querySelector('#back .round .stage[data-line="round 1"]')`;
    await openView(plain);
    await refuses("readBackRecords", 1);
    await openView(cleared);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#back .back-waits")?.textContent === ${JSON.stringify(gone)}`, "the refusal in the sheet's place");
    await moves("away");
    await moves("back");
    await app.until(`${line}?.querySelector(".show")`, "the sheet once the folder is back");

    await refuses("readRecordFile", 2);
    await app.click('#back .round .stage[data-line="round 1"] .show');
    await app.until(`${line}?.querySelector(".record-refused")?.textContent === ${JSON.stringify(gone)}`, "the refusal under round 1's line");
    await moves("away");
    await app.until(`window.refusedReads.given === 2`, "the record refused again, as the folder is gone");
    // The second refusal waits for the next change.
    expect(await app.evaluate(`window.refusedReads.asked`)).toBe(2);
    await moves("back");
    await app.until(`${line}?.querySelector(".record-text") && !${line}.querySelector(".record-refused")`, "round 1's record once the folder is back");
    // A record read while nothing held the work item stands in the page as the folder goes and comes back, and a selection in it with it.
    await app.click('#back .round .stage[data-line="round 1"] .show');
    await app.until(`${line}.querySelector(".show").textContent === "Show the record"`, "round 1's record hidden");
    await app.click('#back .round .stage[data-line="round 1"] .show');
    await app.until(`${line}.querySelector(".record-text")`, "round 1's record shown again");
    await app.evaluate(`window.recordStood = ${line}.querySelector(".record-text")`);
    await moves("away");
    await moves("back");
    expect(await app.evaluate(`window.recordStood.isConnected`)).toBe(true);
    await app.click('#back .round .stage[data-line="round 1"] .show');
    await openView(plain);
  });

  it("holds the sheet within its box at the window's least width in every theme and appearance, with a full model id, a limit used of two windows, a stage stopped with the daemon, a time of hours and minutes, a time under a minute, a converted cost, one that is a guess, no cost reported, counts in the millions and a line of an older entry, each stage's line in the six columns under their words, and wraps a model only after a hyphen, a time only between its hours and its minutes and an amount never (#1408), with the words of the guess in the muted ink after the word of the converted cost, how much of the sum is one and the sentence that says what a guess is (S4 of #141)", async () => {
    // Four more stages of the cleared work item's chain, written to the ledger as its other stages are: the widest cells the sheet draws, and a time of under a minute.
    const at = Date.now();
    const wide = (kind: "fix-pass" | "round", round: number, fields: Partial<LedgerEntry>, minutes: number, costUsd: number | null): LedgerEntry => {
      const entry = chainEntry(cleared, kind, round, at + 60 * 60_000);
      return { ...entry, endedAt: entry.startedAt + minutes * 60_000, usage: { costUsd, converted: true, models: [{ model: "stand-in", inputTokens: 31_412_330, outputTokens: 1_312_004, cacheReadTokens: 48_000_000, cacheWriteTokens: 9_200_000, costUsd }] }, ...fields };
    };
    const windows = [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: 1_797_775_200_000 }, { window: "five_hour", from: 0.1, to: 0.34, resetsAt: 1_797_775_200_000 }];
    const guess: LedgerEntry["usage"] = { costUsd: 12.34, converted: true, guessed: true, models: [{ model: "stand-in", inputTokens: 31_412_330, outputTokens: 1_312_004, cacheReadTokens: 48_000_000, cacheWriteTokens: 9_200_000, costUsd: 12.34 }] };
    const entries = [
      wide("fix-pass", 2, { usage: guess, model: "claude-sonnet-4-5-20250929", stopped: "daemon", account: { id: 1, name: "Work" }, session: "s-wide-1", windows }, 72, 12.34),
      wide("round", 3, { model: "claude-opus-4-1-20250805", stopped: "limit", account: { id: 1, name: "Work" }, session: "s-wide-2", windows }, 130, null),
      wide("round", 4, {}, 4, 0.28),
      wide("round", 5, {}, 0.5, 0.28),
    ];
    appendFileSync(join(app.userData, "run", "ledger.jsonl"), entries.map((entry) => `${JSON.stringify(entry)}\n`).join(""), { mode: 0o600 });
    // The view is left and entered again, so the sheet asks the daemon for the ledger anew.
    await openView(plain);
    await openView(cleared);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`[...document.querySelectorAll("#back .stage .model")].some((model) => model.textContent === "claude-opus-4-1-20250805")`, "the wide stages on the sheet");
    expect(
      await app.evaluate(`(() => {
        const marked = [...document.querySelectorAll("#back .stage .cost .guessed")];
        const cell = marked[0]?.parentElement;
        const ink = (element) => element && getComputedStyle(element).color;
        return {
          cells: marked.map((words) => words.parentElement.textContent),
          muted: ink(marked[0]) === ink(cell?.querySelector(".converted")) && ink(marked[0]) !== ink(cell),
          sum: document.querySelector("#back .back-foot .sum")?.textContent ?? null,
          says: [...document.querySelectorAll("#back .back-foot :is(.guessed-says, .stopped-says)")].map((each) => [each.textContent, ink(each) === ink(marked[0])]),
        };
      })()`),
    ).toEqual({
      cells: ["$12.34 converted (a guess)"],
      muted: true,
      sum: "The chain's stages cost $13.74 converted ($12.34 of it a guess).",
      says: [
        ["A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.", true],
        ["A stopped stage's cost holds the model calls that ended before the stop, and not one the stop cut off.", true],
      ],
    });
    await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setContentSize(${String(LEAST_WIDTH)}, ${String(WINDOW_SIZE.height)})`);
    await app.until(`innerWidth === ${String(LEAST_WIDTH)}`, `the window ${String(LEAST_WIDTH)} points wide`);
    // The two characters a cell's text breaks its line after, read from where each character stands.
    const measure = `(() => {
      const breaks = (cell) => {
        const after = [];
        let top = null;
        let before = "";
        const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
          for (let at = 0; at < node.data.length; at++) {
            const range = document.createRange();
            range.setStart(node, at);
            range.setEnd(node, at + 1);
            const rects = range.getClientRects();
            before += node.data[at];
            if (rects.length === 0) continue;
            if (top !== null && Math.abs(rects[0].top - top) > 2) after.push(before.slice(-3, -1));
            top = rects[0].top;
          }
        }
        return after;
      };
      const back = document.getElementById("back");
      const edge = back.getBoundingClientRect().right;
      const lines = [...back.querySelectorAll(".stage")];
      const captions = [...back.querySelectorAll(".stages .columns")].map((columns) => [...columns.children].map((caption) => caption.textContent).join("|"));
      const cells = lines.map((line) => [...line.children].filter((cell) => !cell.classList.contains("second")).map((cell) => cell.className));
      const past = [...back.querySelectorAll(".stage > :not(.second), .stages .columns > *")].filter((cell) => cell.getBoundingClientRect().right > edge + 0.5).map((cell) => cell.className + " " + cell.textContent);
      return {
        sheet: back.scrollWidth > back.clientWidth ? "the sheet " + back.scrollWidth + " in " + back.clientWidth : null,
        captions: [...new Set(captions)],
        cells: [...new Set(cells.map((names) => names.join(" ")))],
        past,
        models: lines.flatMap((line) => breaks(line.querySelector(".model"))),
        times: lines.flatMap((line) => breaks(line.querySelector(".time"))),
        amounts: lines.flatMap((line) => breaks(line.querySelector(".cost")).filter((after) => !after.endsWith(" "))),
        count: lines.length,
      };
    })()`;
    type Measured = { sheet: string | null; captions: string[]; cells: string[]; past: string[]; models: string[]; times: string[]; amounts: string[]; count: number };
    const found: unknown[] = [];
    for (const theme of THEMES) {
      for (const appearance of APPEARANCES) {
        await choose("theme", theme);
        await choose("appearance", appearance);
        await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(theme)} && document.documentElement.dataset.appearance === ${JSON.stringify(appearance)}`, `the window in ${theme}, ${appearance}`);
        const read = await app.evaluate<Measured>(measure);
        expect(read.count).toBeGreaterThanOrEqual(8);
        found.push({ theme, appearance, sheet: read.sheet, past: read.past, captions: read.captions, cells: read.cells, models: read.models.filter((after) => !after.endsWith("-")), times: read.times.filter((after) => after !== "h "), amounts: read.amounts });
      }
    }
    expect(found).toEqual(
      THEMES.flatMap((theme) =>
        APPEARANCES.map((appearance) => ({ theme, appearance, sheet: null, past: [], captions: ["Stage|Model|Ended|Time|Cost|Limit used"], cells: ["name model ended time cost limit-used"], models: [], times: [], amounts: [] })),
      ),
    );
    // Back to the window's own size, and to the view the next case expects not to be in front.
    await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
    await app.until(`innerWidth === ${String(WINDOW_SIZE.width)}`, "the window at its own size");
    await openView(plain);
  });

  it("opens the view of a work item whose sidebar line is pressed, while the button is held the window takes an `inbox` that pins another work item, and the release falls on the same point, and then draws the pin with no message after it", async () => {
    // The window's own socket to the daemon is found from outside, and the case adds a listener of its own to it, which notes an `inbox` that lists the lapsed work item pinned. The page's listener was added first and runs first, so the window has taken that `inbox` when the note is made.
    const { port } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number };
    const prototype = await app.cdp<{ result: { objectId: string } }>("Runtime.evaluate", { expression: "WebSocket.prototype" });
    const found = await app.cdp<{ objects: { objectId: string } }>("Runtime.queryObjects", { prototypeObjectId: prototype.result.objectId });
    const listened = await app.cdp<{ result: { value: number } }>("Runtime.callFunctionOn", {
      objectId: found.objects.objectId,
      functionDeclaration: `function () {
        const daemon = this.filter((socket) => socket.readyState === WebSocket.OPEN && socket.url === ${JSON.stringify(`ws://127.0.0.1:${String(port)}/`)});
        window.tookPin = false;
        for (const socket of daemon) socket.addEventListener("message", (event) => { const message = JSON.parse(event.data); if (message.type === "inbox" && message.workItems.some((workItem) => workItem.id === ${String(lapsed.id)} && workItem.pinned)) window.tookPin = true; });
        return daemon.length;
      }`,
      returnByValue: true,
    });
    expect(listened.result.value).toBe(1);
    const pinDrawn = `document.querySelector('#repositories button[data-work-item="${String(lapsed.id)}"] .line-mark.pinned') !== null`;
    // The cleared work item's view is not in front, so its line's click opens it, and the lapsed work item has no pin yet.
    expect(await app.evaluate<boolean>(viewOf(CLEARED.title))).toBe(false);
    expect(await app.evaluate<boolean>(pinDrawn)).toBe(false);

    // The press and its release are sent apart through the held press, which presses the line once it stands and holds still, and notes where the press and the release land: the case's fact is what the window draws while the button is down.
    const held = await app.press(`#repositories button[data-work-item="${String(cleared.id)}"]`);
    socket?.send(JSON.stringify({ type: "setWorkItem", requestId: 5, id: lapsed.id, pinned: true }));
    await app.until("window.tookPin", "the window's socket taking the inbox that pins the lapsed work item");
    // The window took the lists, and holds their drawing while the button is down.
    const drawnWhilePressed = await app.evaluate<boolean>(pinDrawn);
    await held.release();

    await app.until(viewOf(CLEARED.title), "the view of the work item whose line was pressed");
    expect(drawnWhilePressed).toBe(false);
    // The release drew what the `inbox` carried, and no message came after it.
    await app.until(pinDrawn, "the pin on the lapsed work item's sidebar line");
  });

  it("shows above the record of an inspection that cleared after a lapse the earlier inspection, as a row of a list of records: its run and its commit, the commit that lapsed it with its subject and, in the muted ink, that it was made outside the chain, that its way back ran outside the daemon, and each failed check and comment that came back on that way back with its fix, the crafter's answer to a rejected one in the muted ink (#66, acceptance rows 11 and 15; #72, W9)", async () => {
    // The lapsed work item's way back, as a pane's chain commits it: a batch that hands a failed check and a comment, the fix, the pass that closes the batch, round 2 on the fix, the gate's run on round 2's commit and the second run, which clears that commit.
    const directory = `agentory/threads/${LAPSED.records}`;
    const batch = `${directory}/trail/comments/batch-1.md`;
    const records: HandedCheck = { check: { name: "records", head: lapsedBy, link: "https://github.com/o/p/actions/runs/7/job/21" } };
    const lee: HandedComment = { event: { kind: "review", author: "lee", bot: false, review: "changes-requested", place: null, url: "https://github.com/o/p/pull/1#pullrequestreview-9" }, text: "Rename it.", hunk: null };
    write(lapsed.worktree, batch, batchRecordText({ workItem: LAPSED.records, batch: 1, sent: "2026-12-16", head: lapsedBy, comments: [records, lee] }));
    commitAll(lapsed.worktree, "chore: record the person's line comments, batch 1");
    const fix = commitFile(lapsed.worktree, "records.ts");
    write(lapsed.worktree, batch, withCloses(readFileSync(join(lapsed.worktree, batch), "utf8"), [`verdict: fixed ${fix}`, "verdict: rejected\nanswer: The name `later` stands."]));
    commitAll(lapsed.worktree, "chore: record the pass of batch 1");
    write(lapsed.worktree, `${directory}/trail/rounds/round-2.md`, roundRecord(`# Review round 2: ${LAPSED.records}`, `${fix} against main`));
    const again = commitAll(lapsed.worktree, "chore: record review round 2");
    write(lapsed.worktree, `${directory}/trail/gate.md`, gateText(readFileSync(join(lapsed.worktree, directory, "trail", "gate.md"), "utf8"), LAPSED.records, { head: again, base: lapsed.baseCommit ?? "" }));
    commitAll(lapsed.worktree, "chore: record the broad gate's run");
    write(lapsed.worktree, `${directory}/inspection.md`, inspectionWith(readFileSync(join(lapsed.worktree, directory, "inspection.md"), "utf8"), LAPSED.records, 2, `${again} against main`));
    commitAll(lapsed.worktree, "chore: record the inspector's verdict");
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('#inbox-lines button[data-work-item="${lapsed.id}"] .mark[data-inspection="cleared"]')`, "the inspection cleared again on the line");
    await openView(lapsed);
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#back .earlier")`, "the earlier inspection on the sheet");
    expect(
      await app.evaluate(`(() => {
        const list = document.querySelector("#back .earlier");
        const outside = list.querySelector(".made-outside");
        const muted = getComputedStyle(document.querySelector("#back .back-record dt")).color;
        return {
          rows: [...list.children].map((row) => [row.tagName, ...[".run", ".lapse", ".cost"].map((part) => row.querySelector(part)?.textContent ?? null)]),
          cameBack: [...list.querySelectorAll(".earlier-run > .came-back > li")].map((event) => [event.querySelector(".event-says")?.textContent ?? null, event.querySelector(".answer")?.textContent ?? null]),
          code: [...list.querySelectorAll("code")].map((code) => [code.textContent, getComputedStyle(code).fontFamily === getComputedStyle(document.querySelector("#back .back-record dd code") ?? code).fontFamily]),
          muted: [outside, list.querySelector(".came-back .answer")].map((element) => (element === null ? null : getComputedStyle(element).color === muted)),
          above: list.nextElementSibling?.className ?? null,
        };
      })()`),
    ).toEqual({
      rows: [["LI", `Run 1 cleared ${lapsedCleared.slice(0, 7)}`, `Lapsed by ${lapsedBy.slice(0, 7)} add avatars.ts Made outside the chain`, `The stages from ${lapsedBy.slice(0, 7)} on ran outside Owlery's daemon, and Owlery read no cost of them.`]],
      cameBack: [
        [`The check records came back in batch 1 and was fixed in ${fix.slice(0, 7)}.`, null],
        ["lee's comment came back in batch 1 and was rejected.", "The name later stands."],
      ],
      code: [[lapsedCleared.slice(0, 7), true], [lapsedBy.slice(0, 7), true], [lapsedBy.slice(0, 7), true], ["records", true], [fix.slice(0, 7), true], ["lee", true], ["later", true]],
      muted: [true, true],
      above: "back-record",
    });
  });
});
