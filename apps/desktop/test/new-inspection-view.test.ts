// layer: app
// The control of the way back to a cleared inspection at a work item's
// view's foot and in the commit bar's place of the way back in the built app
// (#66). It starts the app once, in the background, on a temporary
// repository whose main branch holds the records root, with a broad gate
// that passes after four seconds. The run folder stores three work items, each on a branch of
// its own. The records of the first two hold a chain's cleared inspection:
// after the first's, one commit by hand, which lapses that inspection, and
// the second's worktree holds a file of twelve lines changed in two hunks
// that no commit holds. The third's records hold a round and the broad
// gate's run and no verdict, and the store holds its pull request as open;
// no `gh` stands on the stand-in shell's `PATH`, so no read of that pull
// request reaches GitHub. The login shell is a script that names a script CLI, so no real
// `claude` runs: it answers the sessions of the second work item's worktree
// as the fake roles do (`role-stand-in.ts`), and fails every other, so a
// chain the press starts on the first stops at its first stage that starts
// an agent.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKER } from "../src/shared/protocol-repository";
import { answered, listDrawnAt } from "./answered-acts";
import { BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { type RoleStandIn, roleStandIn } from "./role-stand-in";
import { standIn } from "./stand-ins";

/** The work item's title and the folder of its records. */
const TITLE = "Greet again";
const RECORDS = "1796490241-greet-again";

/** The second work item's title and the folder of its records. */
const TWICE = "Greet twice";
const TWICE_RECORDS = "1796490242-greet-twice";

/** The third work item's title and the folder of its records. */
const FIRST = "Greet first";
const FIRST_RECORDS = "1796490243-greet-first";

/** Twelve lines, so a change of the second and of the eleventh are two hunks of three lines of context. */
const LINES = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);

/** What the view's foot draws of the control: the words before it, then whether it is shown, its button's words, title and whether it is off, and the sentence under it. */
interface Drawn {
  head: string;
  shown: boolean;
  words: string;
  title: string;
  off: boolean;
  refusal: string;
  after: boolean;
}

describe("the control of a new inspection at the view's foot in the built app", { timeout: 120_000 }, () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let worktree = "";
  let twice = "";
  let twiceCleared = "";
  let roles: RoleStandIn;

  const drawn = (): Promise<Drawn> =>
    app.evaluate(`(() => {
      const control = document.querySelector("#view-inspection .new-inspection");
      const button = control.querySelector("button");
      return {
        head: document.getElementById("view-inspection-head").textContent,
        shown: !control.hidden && getComputedStyle(control).display !== "none",
        words: button.textContent,
        title: button.title,
        off: button.disabled,
        refusal: control.querySelector(".refusal").textContent,
        after: Boolean(document.getElementById("view-inspection-head").compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    })()`);

  /** Presses the element `selector` finds with the pointer, once it is drawn. */
  const press = async (selector: string): Promise<void> => {
    await app.until(`document.querySelector(${JSON.stringify(selector)}) !== null`, `${selector} drawn`, 30_000);
    await app.click(selector);
  };

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "sleep 4" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    const at = await branchedWorktree({ folder: made.repo, title: TITLE, root: made.root });
    worktree = at.worktree;
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    commitInspection(worktree, { workItem: RECORDS, branch: at.branch, base: at.baseCommit ?? "" });
    // The commit by hand after the cleared inspection.
    write(worktree, "feature.txt", "A greeting.\n");
    commitAll(worktree, "fix: end the greeting");
    // The second work item, cleared, with two hunks of one file in its worktree that no commit holds.
    const second = await branchedWorktree({ folder: made.repo, title: TWICE, root: made.root });
    twice = second.worktree;
    write(twice, "lines.txt", `${LINES.join("\n")}\n`);
    commitAll(twice, "feat: twelve lines");
    twiceCleared = commitInspection(twice, { workItem: TWICE_RECORDS, branch: second.branch, base: second.baseCommit ?? "" });
    writeFileSync(join(twice, "lines.txt"), `${LINES.map((line, at) => (at === 1 || at === 10 ? `${line}, changed` : line)).join("\n")}\n`);
    // The third work item, with no verdict, whose pull request the store holds as open.
    const third = await branchedWorktree({ folder: made.repo, title: FIRST, root: made.root });
    write(third.worktree, "first.txt", "A first greeting\n");
    commitAll(third.worktree, "feat: greet first");
    const firstHead = commitInspection(third.worktree, { workItem: FIRST_RECORDS, branch: third.branch, base: third.baseCommit ?? "", inspection: false });
    // The daemon runs the CLI at its start, to read its version; it answers the second work item's sessions as the fake roles do, and every other call of it fails.
    roles = roleStandIn(made.base, twice);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${roles.cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const place = { id: 1, title: TITLE, createdAt: Date.now() - 60 * 60_000, worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true };
    const placeTwice = { id: 2, title: TWICE, createdAt: Date.now() - 30 * 60_000, worktree: twice, baseCommit: second.baseCommit, baseBranch: second.baseBranch, branch: second.branch, ownsBranch: true };
    const placeFirst = { id: 3, title: FIRST, createdAt: Date.now() - 20 * 60_000, worktree: third.worktree, baseCommit: third.baseCommit, baseBranch: third.baseBranch, branch: third.branch, ownsBranch: true };
    const pullRequest = { number: 3, url: "https://github.com/owner/project/pull/3", state: "open", head: firstHead, pushed: firstHead, checks: "none", list: [], listCount: 0, readAt: Date.now(), failure: null };
    const writeRun = (runDir: string): void => {
      writeStore(runDir, made.repo, [place, placeTwice, placeFirst]);
      const file = join(runDir, "repositories.json");
      const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: unknown }[] }[] };
      for (const item of stored.repositories[0]?.workItems ?? []) if (item.id === 3) item.pullRequest = pullRequest;
      writeFileSync(file, JSON.stringify(stored), { mode: 0o600 });
    };
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await press(`#repositories button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TITLE)}`, `the view of ${TITLE}`);
  }, 120_000);

  afterAll(async () => {
    roles?.stop();
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("shows New inspection after the lapsed inspection's words, keeps the sentence of a refused press under the button with no chain started, and starts the chain at the next press, which takes the sentence away (acceptance rows 1 and 9)", async () => {
    await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Inspection lapsed") && !document.querySelector("#view-inspection .new-inspection").hidden`, "the lapsed inspection and its control at the view's foot", 30_000);
    const lapsed = await drawn();
    expect(lapsed).toMatchObject({ shown: true, words: "New inspection", off: false, refusal: "", after: true });
    expect(lapsed.title).toBe("Start the work item's chain for a new inspection of its branch's head: a review round over what changed where one is owed, the broad gate and the inspector");

    // A change no commit holds: the start refuses, and the sentence stands under the button.
    write(worktree, "notes.txt", "A note\n");
    await press("#view-inspection .new-inspection button");
    const refused = "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.";
    await app.until(`document.querySelector("#view-inspection .new-inspection .refusal").textContent === ${JSON.stringify(refused)}`, "the refusal under the button", 30_000);
    expect(await drawn()).toMatchObject({ shown: true, words: "New inspection", off: false, refusal: refused });
    expect(await app.evaluate<string>(`document.getElementById("inspection-says").textContent`)).toBe("");
    expect(await app.evaluate(`getComputedStyle(document.querySelector("#view-inspection .new-inspection .refusal")).display`)).not.toBe("none");

    // With the change gone, the press starts the chain, which stops at its first stage that starts an agent. The stopped chain leaves the inspection lapsed, so the button stands again, on, with no sentence under it.
    rmSync(join(worktree, "notes.txt"));
    await press("#view-inspection .new-inspection button");
    await app.until(`document.getElementById("inspection-says").textContent !== "" && !document.querySelector("#view-inspection .new-inspection").hidden`, "the stopped chain's sentence and the control at the view's foot", 60_000);
    expect(await drawn()).toMatchObject({ shown: true, words: "New inspection", off: false, refusal: "" });
  });

  it("offers New inspection in the commit bar's place of the way back and at the view's foot once one hunk of two is committed from the Changes tab, says the refusal of a press while the other hunk stands under both, and brings the inspection back to cleared at the press after that hunk is committed too, which the inbox line reads (acceptance row 13)", async () => {
    const BAR = "#changes .commit-bar [data-way-back]";
    const HUNK = '#changes [data-path="lines.txt"] .cm-line.diff-hunk button[data-index-act="stage"]';
    await press(`#repositories button[data-work-item="2"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TWICE)} && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ")`, `the view of ${TWICE}, cleared`, 30_000);
    await press("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the Changes tab", 30_000);
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "unstaged"; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`document.querySelectorAll(${JSON.stringify(HUNK)}).length === 2`, "the two hunks of lines.txt, each with its staging control", 30_000);
    // While the inspection is cleared, the place of the way back stands empty and hidden.
    expect(await app.evaluate(`document.querySelector(${JSON.stringify(BAR)}).hidden`)).toBe(true);

    // The first hunk is staged by its control and committed from the bar: the commit lapses the inspection.
    await answered(app, "stage", () => press(HUNK));
    expect(git(twice, "diff", "--cached", "--unified=0")).toContain("+line 2, changed");
    expect(git(twice, "diff", "--cached", "--unified=0")).not.toContain("line 11, changed");
    // Each press of the bar waits for the tab drawn from the list read after the act before it, since that drawing moves the bar (./answered-acts.ts).
    await app.until(listDrawnAt(git(twice, "rev-parse", "HEAD").trim()), "the tab drawn from the list read after the stage");
    await app.evaluate(`document.querySelector("#changes .commit-bar textarea").value = "Change the second line"`);
    await press('#changes .commit-bar button[data-hand-act="commit"]');
    await answered(app, "commit");
    await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Inspection lapsed") && document.querySelector(${JSON.stringify(BAR)})?.hidden === false && !document.querySelector("${BAR} .new-inspection").hidden && !document.querySelector("#view-inspection .new-inspection").hidden`, "the lapse, and New inspection in the bar's place and at the foot", 60_000);
    expect(git(twice, "show", "--unified=0", "--format=", "HEAD")).not.toContain("line 11, changed");
    const firstHand = git(twice, "rev-parse", "HEAD").trim();
    const offered = (where: string): Promise<{ words: string; offered: string; shown: boolean; says: string }> =>
      app.evaluate(`(() => { const control = document.querySelector("${where} .new-inspection"); const button = control.querySelector("button"); return { words: button.textContent, offered: button.dataset.offered, shown: getComputedStyle(control).display !== "none", says: control.closest("[data-way-back]")?.querySelector(".way-back-says")?.textContent ?? "" }; })()`);
    expect(await offered(BAR)).toEqual({ words: "New inspection", offered: "new", shown: true, says: `A commit after the cleared commit ${twiceCleared.slice(0, 7)} lapsed the inspection.` });
    expect(await offered("#view-inspection")).toMatchObject({ words: "New inspection", offered: "new", shown: true });

    // A press while the other hunk stands is refused, and the sentence stands under the control in both places.
    await app.until(listDrawnAt(firstHand), "the tab drawn from the list read at the first commit by hand");
    await press(`${BAR} .new-inspection button`);
    await app.until(`document.querySelector("${BAR} .new-inspection .refusal").textContent.includes("at lines.txt") && document.querySelector("#view-inspection .new-inspection .refusal").textContent.includes("at lines.txt")`, "the refusal under the control in the bar and at the foot", 30_000);
    expect(roles.prompts).toEqual([]);

    // The other hunk is staged and committed from the bar too, and the next press brings the inspection back to cleared.
    await app.until(`document.querySelectorAll(${JSON.stringify(HUNK)}).length === 1`, "the other hunk of lines.txt, with its staging control", 30_000);
    await answered(app, "stage", () => press(HUNK));
    expect(git(twice, "diff", "--cached", "--unified=0")).toContain("+line 11, changed");
    await app.until(listDrawnAt(firstHand), "the tab drawn from the list read after the second stage");
    await app.evaluate(`document.querySelector("#changes .commit-bar textarea").value = "Change the eleventh line"`);
    await press('#changes .commit-bar button[data-hand-act="commit"]');
    // The bar said the first commit until the daemon answered this one, and git is read once it has.
    await answered(app, "commit");
    expect(git(twice, "status", "--porcelain")).toBe("");
    const handHead = git(twice, "rev-parse", "HEAD").trim();
    expect(handHead).not.toBe(firstHand);
    expect(await app.evaluate(`document.querySelector("#changes .commit-bar .hand-said")?.textContent`)).toBe(`Committed ${handHead.slice(0, 7)}.`);
    await app.until(`${listDrawnAt(handHead)} && document.querySelector(${JSON.stringify(BAR)})?.hidden === false && document.querySelector("${BAR} .new-inspection button")?.disabled === false`, "the tab drawn from the list read at the second commit by hand, and New inspection in the bar's place again", 30_000);
    // The two commits by hand are small, so the chain runs the gate first. While the gate runs, no session runs and the head has not moved, so nothing reads the tab's list again: the control stands in neither place, and the bar's place still says the lapse.
    await press(`${BAR} .new-inspection button`);
    await app.until(`document.querySelector("${BAR} .new-inspection").hidden && document.querySelector("#view-inspection .new-inspection").hidden && document.querySelector(${JSON.stringify(BAR)}).hidden === false`, "no control in the bar's place or at the foot while the chain runs, and the place still saying the lapse", 30_000);
    expect({ head: git(twice, "rev-parse", "HEAD").trim(), sessions: roles.prompts.length }).toEqual({ head: handHead, sessions: 0 });
    await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.querySelector(${JSON.stringify(BAR)}).hidden && document.querySelector("#view-inspection .new-inspection").hidden`, "the inspection cleared again, and no control in the bar or at the foot", 90_000);
    // The inspector's session alone ran, and its verdict clears the head the two commits by hand left.
    expect(roles.prompts.length).toBe(1);
    expect(git(twice, "show", `HEAD:agentory/threads/${TWICE_RECORDS}/inspection.md`)).toContain(`target: ${handHead} against`);
    await press("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('#inbox-lines button[data-work-item="2"] .mark[data-inspection="cleared"]')`, "the inbox line of the second work item, cleared", 30_000);
  });

  it("stands the commit bar's place of the way back with First inspection alone where the work item offers a first inspection and no lapse is said (acceptance row 13, H2)", async () => {
    const BAR = "#changes .commit-bar [data-way-back]";
    await press(`#repositories button[data-work-item="3"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FIRST)} && !document.querySelector("#view-inspection .new-inspection").hidden`, `the view of ${FIRST}, with its control at the foot`, 30_000);
    await press("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector(${JSON.stringify(BAR)})?.hidden === false`, "the bar's place of the way back", 30_000);
    expect(
      await app.evaluate(`(() => { const place = document.querySelector(${JSON.stringify(BAR)}); const button = place.querySelector(".new-inspection button"); return { says: place.querySelector(".way-back-says").hidden, words: button.textContent, offered: button.dataset.offered, shown: getComputedStyle(place.querySelector(".new-inspection")).display !== "none" }; })()`),
    ).toEqual({ says: true, words: "First inspection", offered: "first", shown: true });
  });
});
