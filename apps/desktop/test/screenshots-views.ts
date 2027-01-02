// The views of the screenshot run: how ./screenshots.test.ts brings each
// view of ./screenshots.ts's list to the front of the app ./screenshots-app.ts
// started, as a person does, waits until it is drawn, and closes what it
// opened over the window.
import { readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stoppedSays } from "../src/daemon/chain/says";
import { modelText } from "../src/shared/inspection-sheet";
import { workflowText } from "../src/daemon/records-place";
import { stageFor } from "../src/daemon/workflow";
import { slugFor } from "../src/daemon/worktrees";
import { JUDGED_LABEL } from "../src/shared/protocol-route";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { SYSTEM_DEFAULT_NAME } from "../src/shared/protocol-accounts";
import { TAB_COLOURS } from "../src/shared/protocol-sessions";
import { answered } from "./answered-acts";
import { pressRefresh } from "./refresh-press";
import { KEYS } from "./built-app-presses";
import { commitFile, git } from "./repositories";
import type { View } from "./screenshots";
import { ASK_OPTION, REMEMBERED_SAYS } from "../src/renderer/view/create-choice";
import { HAND_OVER_OPTION } from "../src/renderer/view/form";
import { DIRECT_ROUTE_LINE } from "../src/renderer/view/inspection";
import { DIRECT_LINE, REVIEWED_LINE } from "../src/renderer/view/inspection-words";
import { paneOffer } from "../src/renderer/view/pane";
import { RUN_FILES_WORDS } from "../src/renderer/view/line";
import { spanSays } from "../src/renderer/view/line-comments";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { RETRYABLE_ID, STOPPED_ID, UNREWRITTEN_ID, unrewrittenBranch, againClearedAt, againLapsedBy, ALONE_ID, app, BUILDING_ID, MERGED_ID, chooseRoute, FRAMING_ID, lapsedBy, lapsedClearedAt, lapsedRoundAt, listed, made, openForm, place, QUEUED_ID, SHOWN_ID, TOOK_ID, tookSays, UPLOADS_ID, uploadsNotCopied, WAITS_ID, lineInSight, openLine } from "./screenshots-app";
import { MISTYPED, FINISHED_SAYS, WAITED_ISSUES, WAITS, OFFERED, UNREWRITTEN, UNREWRITTEN_PULL_REQUEST_NUMBER, RETRYABLE, RETRYABLE_FAILURE, STOPPED, STOPPED_FAILURE, STOPPED_PULL_REQUEST_NUMBER, HOTFIXED, HOTFIX_BRANCH, ALONE, ALONE_SAYS, CLEARED_AGAIN, RESIZED, COMPOSED, FINISHED_COMMENTS, UPLOADS_SAYS, WORK_ITEMS, SETUP_ENDS_WITH, SHOWN, PARKED, HANDED, HOME, ADDED, HOLD_LOGIN, GATE, GATE_FAILURE, GATE_FAILED_PRINTED, FINISHED, QUEUED, UPLOADS, DECIDED_FOR_UPLOADS, UPLOADS_MARK, UPLOADS_BADGE, FRAMING, FRAME_FAILURE, BUILDING, BUILD_FAILURE, BUILDING_WROTE, BUILDING_STEP, BUILDING_HEAVY, BUILDING_MARK, HANDED_OVER, TOOK, PULL_REQUEST, CHECKS, FINISHED_RECORDS, FINISHED_FILES, FINISHED_SESSIONS, PANE_MODEL, WORKFLOW_OF_THE_BUNDLE, LAPSED, AFTER_THE_INSPECTION, REVIEWED, INSPECTED, DIRECT, JUDGED_DIRECT, JUDGED_DIRECT_LOOK, AT_REVIEW, MARKED_NAME, FOUND_WORD, FOUND_ISSUE, SHOWN_ISSUE, SHOWN_ISSUE_FACT, ASKED_OF_PARKED, PARKED_MARK, PARKED_OWED, QUEUED_COMMITS, queuedHeads, QUEUED_SESSIONS, ARCHIVED, BY_HAND, BY_HAND_MESSAGE, MERGED, MERGED_PULL_REQUEST_NUMBER, PULL_REQUEST_NUMBER, FAILING } from "./screenshots-scene";
import { bodyStaleSays, STAGE_STOPPED_SAYS } from "../src/shared/merge-offer";
import { rewriteFailureSays } from "../src/daemon/pull-request-watch";
import { editViews } from "./screenshots-edit";
import { releaseViews } from "./screenshots-release";
import { sayingWhatStood } from "./screenshots-rest";
import { settleViews } from "./screenshots-settle";
import { publishDraftViews } from "./screenshots-publish-draft";
import { recordsViews } from "./screenshots-records";
import { idleMergeSettings, keepNoneReady, noMerges, ownNone, ownSettings, readySettings } from "./screenshots-ready";
import { TAKEN_READY_SAYS } from "../src/renderer/view/facts";
import type { DaemonView } from "./screenshots-daemon";
import type { FilterView } from "./screenshots-filter";
import type { UnseenView } from "./screenshots-unseen";
import type { HeldView } from "./screenshots-held";
import type { MergeLeftView } from "./screenshots-merge-left";
import type { BoardView } from "./screenshots-board";
import type { PathView } from "./screenshots-path";
import type { SubmoduleView } from "./screenshots-submodule";
import type { RenameWaitsView } from "./screenshots-rename-waits";
import type { WaitView } from "./screenshots-wait";
import type { UpdateView } from "./screenshots-update";
import { checkViews } from "./screenshots-check";
import { commentViews } from "./screenshots-comments";
import { wayBackViews } from "./screenshots-way-back";
import { paneAtWorkViews } from "./screenshots-pane-at-work";
import { adoptionViews } from "./screenshots-adoptions";
import type { UsageView } from "./screenshots-usage";
import { hotfixCountSays } from "../src/renderer/view/open-pull-request";

/** The finished work item's agent stages and the cell of the sheet's model column each holds, which the broad gate's line leaves empty: the bundle's workflow gives a round and the inspection their models, and the pane that ran the fix pass was handed `PANE_MODEL`. */
const MODEL_CELLS = [["Round 1", modelText(String(stageFor(WORKFLOW_OF_THE_BUNDLE, { role: "proofer", stage: "round" }).model))], ["Fix pass on round 1", modelText(PANE_MODEL)], ["Round 2", modelText(String(stageFor(WORKFLOW_OF_THE_BUNDLE, { role: "proofer", stage: "round" }).model))], ["Broad gate", ""], ["Inspector", modelText(String(stageFor(WORKFLOW_OF_THE_BUNDLE, { role: "inspector", stage: "inspection" }).model))]];
/** The finished work item's stages and the cell of the sheet's column "Limit used" each holds, from `FINISHED_RISES`: a rise that rounds to 0% reads "under 1%", and the fix pass's and the gate's cells stay empty. */
const LIMIT_CELLS = [["Round 1", "Weekly limit 3%"], ["Fix pass on round 1", ""], ["Round 2", "Weekly limit under 1%"], ["Broad gate", ""], ["Inspector", "Weekly limit 2%"]];
const FINISHED_ID = WORK_ITEMS.findIndex(({ title }) => title === FINISHED) + 1;
/** The merge button of the view's pull request, as its act, its label, whether it is disabled and its sentence, with bars between them, and what the finished work item's view draws there while its inspection is cleared and GitHub reads its pull request clean (`src/renderer/view/merge-pull-request.ts`). */
const MERGE_DRAWN = `(() => { const act = document.getElementById("pull-request-act"); return act.hidden || document.getElementById("pull-request-offer").hidden ? "" : [act.dataset.pullRequestAct, act.textContent, act.disabled, document.querySelector("#pull-request-offer [data-pull-request-says]").textContent].join("|"); })()`;
const MERGE_SAYS = `merge|Merge|false|Merges pull request #${String(PULL_REQUEST_NUMBER)} into main through your gh, at the head where the inspection is cleared.`;
/** What the head of the inspection sheet says: the sheet's records and the merge button's sentence come in different answers of the daemon, so a view that changes the inspection waits for both. */
const SHEET_HEAD = `document.querySelector("#back .back-head .head")?.textContent`;
/** Whether the column and the sheet of the finished work item's view read its inspection lapsed by the commit. */
const lapseDrawn = (commit: string): string => `document.getElementById("view-inspection-head").textContent.startsWith("Inspection lapsed, cleared at ") && ${SHEET_HEAD}?.startsWith("Inspection lapsed, cleared at ") && document.querySelector("#back .lapsed-by")?.textContent.startsWith(${JSON.stringify(`Lapsed by ${commit.slice(0, 7)}`)})`;
/** Whether the merge button, the column and the sheet of that view read the inspection cleared at the head again. */
const CLEARED_DRAWN = `${MERGE_DRAWN} === ${JSON.stringify(MERGE_SAYS)} && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && ${SHEET_HEAD}?.startsWith("Cleared at ") && !document.querySelector("#back .lapsed-by")`;
/** The file whose presence has the stand-in for gh read the finished work item's pull request as conflicting (`fixtures/sample-gh/gh`). */
const CONFLICT_FILE = (): string => join(app.userData, "run", "sample-gh.conflict");
/** The hook of the scene's repository that the view `restore` plants and its leave removes, by the path git gives it. */
const restoreHook = (): string => join(realpathSync(made.repo), ".git", "hooks", "post-checkout");
/** The finished work item's worktree and its cleared head, as the daemon lists them, which the view `merge-lapsed` moves and puts back. */
async function finishedHead(): Promise<{ worktree: string; head: string }> {
  const finished = (await listed()).workItems.find((item) => item.title === FINISHED);
  if (!finished) throw new Error(`the daemon lists no work item ${FINISHED}`);
  return { worktree: finished.worktree, head: git(finished.worktree, "rev-parse", "HEAD").trim() };
}
/** The finished work item's cleared head, while the view `merge-lapsed` holds a commit after it. */
let finishedCleared: { worktree: string; head: string } | null = null;
/** The finished work item's file of Korean lines, and its lines as the tab draws them, one under another. */
const [KOREAN_PATH, KOREAN_TEXT] = Object.entries(FINISHED_FILES).find(([path]) => path.endsWith(".md")) ?? ["", ""];
const KOREAN_LINES = KOREAN_TEXT.trimEnd();
const LAPSED_ID = WORK_ITEMS.findIndex(({ title }) => title === LAPSED) + 1;
const CLEARED_AGAIN_ID = WORK_ITEMS.findIndex(({ title }) => title === CLEARED_AGAIN) + 1;
const REVIEWED_ID = WORK_ITEMS.findIndex(({ title }) => title === REVIEWED) + 1;
const OFFERED_ID = WORK_ITEMS.findIndex(({ title }) => title === OFFERED) + 1;
const HOTFIXED_ID = WORK_ITEMS.findIndex(({ title }) => title === HOTFIXED) + 1;
/** The dialog's line of the scene's hotfix prefix: the default, as the scene's `config.json` names none, and no pull request opened under it, as no view presses the button. */
const HOTFIX_LINE = "Hotfix prefix: `hotfix/`, since `agentory/config.json` holds no `Hotfix prefix` key. No pull request has opened from Owlery on a hotfix branch without a cleared inspection.";
/** The dialog's line after it, which counts the merge the run stores under the hotfix exception (`HOTFIX_MERGE`). */
const HOTFIX_MERGED_LINE = "1 pull request has merged from Owlery on a hotfix branch without a cleared inspection.";
/** The sentence of the hotfix work item's control: the prefix, and that no pull request has opened that way in the scene's repository. */
const HOTFIX_SAYS = `The branch's name starts with the hotfix prefix \`hotfix/\`, so the pull request opens without a cleared inspection, and its check \`inspection\` concludes neutral until one is cleared. ${hotfixCountSays(0)}`;
const INSPECTED_ID = WORK_ITEMS.findIndex(({ title }) => title === INSPECTED) + 1;
const DIRECT_ID = WORK_ITEMS.findIndex(({ title }) => title === DIRECT) + 1;
const JUDGED_DIRECT_ID = WORK_ITEMS.findIndex(({ title }) => title === JUDGED_DIRECT) + 1;
/** The ids of the request's two work items, in `HANDED_OVER`'s order. */
const HANDED_IDS = HANDED_OVER.map(({ issue }) => WORK_ITEMS.findIndex(({ title }) => title === issue.title) + 1);
/** The questions of the request, every one of its work items' together. */
const HANDED_QUESTIONS = HANDED_OVER.reduce((count, { grounds, questions, recommends }) => count + questions.length + (grounds === null ? 0 : 1 + recommends.length), 0);
/** The summary's lines, in the order it draws them. */
const SUMMARY_LINES = `[...document.querySelectorAll("#summary-lines button[data-work-item]")]`;
/** The names of the Accounts dialog's rows, in the order it draws them, joined with commas. */
const ACCOUNT_NAMES = `[...document.querySelectorAll("#accounts-list li")].map((row) => row.querySelector(".account-name > span")?.textContent).join()`;
/** Round 1's own line on the sheet, in its round's part, and the expression that reads it. */
const ROUND_ONE_SELECTOR = `#back .round .stage[data-line="round 1"]`;
const ROUND_ONE = `document.querySelector(${JSON.stringify(ROUND_ONE_SELECTOR)})`;
/** The strip of the path stands in the view: its answer comes after the view does, and makes the column longer. */
const PATH_DRAWN = `document.querySelector("#view-detail .approval .path-strip .path-node") !== null`;
/** The roles of the places the view's approval line holds, in its order, with commas between them. */
const ROLES_DRAWN = `[...document.querySelectorAll("#view-detail section.approval .place")].map((place) => place.dataset.role).join()`;
/** The roles of the places of the view's approval line drawn skipped, in its order, with commas between them: each carries the state `skipped` on its place and on its mark, notes "Skipped", says "<Role>: Skipped" in its mark's words and is no button (H1 of #1223). */
const SKIPPED_DRAWN = `[...document.querySelectorAll("#view-detail section.approval .place.skipped")].filter((place) => place.querySelector(".note")?.textContent === "Skipped" && place.querySelector(".state-icon.skipped")?.getAttribute("aria-label") === place.querySelector(".name")?.textContent + ": Skipped" && !place.querySelector("button.press")).map((place) => place.dataset.role).join()`;
/** Every role's place, in the approval line's order, which every drawn approval line holds (#1223). */
const FOUR_PLACES = `${ROLES_DRAWN} === "framer,crafter,proofer,inspector"`;
/** The note of the crafter's place of the view's approval line, which counts the branch's own commits outside its records and says "Not started" or "Your session" where no build stands (`approval-line.ts#buildReached`). */
const CRAFTER_NOTE = `document.querySelector('${place("crafter")} .note')?.textContent`;
/** The route's words after the heading of the view's approval line. */
const ROUTE_WORDS = "#view-detail section.approval h3 .route";
const MENU = `[role="menu"]`;
const dialogOpen = (id: string): Promise<void> => app.until(`document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id}`);
const dialogClosed = (id: string): Promise<void> => app.until(`!document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id} closed`);
/** The rows of the inbox's group of draft releases as the window draws them, in their order, the failed tags' and the drafts', each as its title, its tag and its repository, with bars between the three and commas between the rows. */
const DRAFT_ROWS = `[...document.querySelectorAll("#inbox-lines .failed-tag, #inbox-lines .draft")].map((row) => [row.querySelector(".title").textContent, row.querySelector(".tag").textContent, row.querySelector(".repo").textContent].join("|")).join()`;
/** What the scene's stand-in for gh gives the group (`fixtures/sample-gh/gh`): the tag v0.3.1, whose run of `package` failed and that no release names, first, then the three drafts, the newest first, the second with no title, so its tag stands as its title. */
const DRAFTS_SHOWN = "The run of package failed, and no draft stands|v0.3.1|project,Release 0.3.0|v0.3.0|project,v0.2.1|v0.2.1|project,Release 0.2.0|v0.2.0|project";
/** The rows of the inbox's group "Failing on this machine" as the window draws them, each as its name, its file, its repository, its count of branches and its buttons' words, with bars between them and commas between the rows. */
const FAILING_ROWS = `[...document.querySelectorAll("#inbox-lines .failing-case")].map((row) => [row.querySelector(".title").textContent, row.querySelector(".file").textContent, row.querySelector(".repo").textContent, String(row.querySelectorAll(".branch").length), [...row.querySelectorAll("button")].map((button) => button.textContent).join("+")].join("|")).join()`;
/** What the scene's kept runs give the group (`FAILING`): one case, failed on two branches, with "Copy issue" alone. */
const FAILING_SHOWN = `${FAILING.name}|${FAILING.file}|project|2|Copy issue`;
/** The count of the panes' tabs the view draws. */
const TAB_COUNT = `document.querySelectorAll("#tabs .tab").length`;
const AT_REVIEW_ID = WORK_ITEMS.findIndex(({ title }) => title === AT_REVIEW) + 1;
/** What the queued work item's pane, listed again from its record with its turn cut, says over its screen. */
const RESUME_SAYS = paneOffer({ id: 1, kind: "claude", alive: false, workItemId: QUEUED_ID, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null, resume: { can: true, cut: true } }, PANE_KINDS)?.says;
/** The marks of the panes' tabs of the view on screen, in the tabs' order: each tab's colour, or nothing for a tab with none, with commas between them. */
const TAB_COLOURS_DRAWN = `[...document.querySelectorAll("#tabs .tab")].map((tab) => tab.dataset.colour ?? "").join()`;
/** What the narrowed view types into the sidebar's search field: a word only the titles of work items that hold no decision made without asking hold. */
const NARROWED_QUERY = "history";
/** What the sidebar says once "Decided without asking" and that search leave the scene's one repository unlisted. */
const NARROWED_SAYS = `No work item under "Decided without asking" matches "${NARROWED_QUERY}", so the sidebar does not list its repository.`;
/** Types into the sidebar's search field, as a person's typing arrives there. */
const searchSidebar = (query: string): Promise<void> =>
  app.evaluate(`(() => { const field = document.getElementById("search-field"); field.value = ${JSON.stringify(query)}; field.dispatchEvent(new Event("input")); })()`);
/** Owlery's workflow, and the older version the view of the move commits it at. */
const WORKFLOW = ".github/workflows/owlery-inspection.yml";
const OLDER_CHECK = "0.0.4";
/** The button of the older check on the scene's repository's row. */
const CHECK_BUTTON = `#repositories section[data-repository="1"] .repository-check`;
/** The scene's records root's `config.json`, and the list of accepted inspectors the views `records` and `check-move` write into it. */
const CONFIG = "agentory/config.json";
const ACCEPTED = ["owl-chain", "strict-review"];
/** The line the dialog "Records and check" shows of that list. */
const ACCEPTED_LINE = "Accepted inspectors: `owl-chain`, `strict-review`, kept in `agentory/config.json` under `Accepted inspectors`";
/** Writes that list into the scene's `config.json`, beside the keys it holds, and stages it. */
const writeAccepted = (): void => {
  const file = join(made.repo, CONFIG);
  writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), "Accepted inspectors": ACCEPTED }, null, 2)}\n`);
  git(made.repo, "add", CONFIG);
};
/**
 * A press of the right button on the element a selector finds, as a person's press arrives: in its middle, or at the bottom left of
 * its box, 4 pixels from its left edge and 1 from its bottom edge. A press there that the page would give to another element would
 * open that element's menu or none, and the wait for the menu would then fail naming neither. So the press waits until the point is
 * the element's, and names what stands there where it never is (`BuiltApp#click`). On 2026-12-02 the point read for the blue tab's
 * label stood past the end of the tab strip, which scrolls, on "Side by side", and right after the strip scrolled, each point read in
 * the lower half of the label was the strip's own (#560).
 */
const rightPress = async (selector: string, at: "middle" | "bottom left"): Promise<void> => {
  await app.click(selector, { button: "right", ...(at === "bottom left" ? { at: { x: 4, y: -1 } } : {}) });
};

/** Presses the item of the open menu that says `label`. */
export const pressMenuItem = async (label: string): Promise<void> => {
  await app.evaluate(`(() => { for (const item of document.querySelectorAll('${MENU} [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === ${JSON.stringify(label)}); })()`);
  await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
};
/** Opens the menu of the sidebar's line a selector finds, by a press of the right button in its middle. */
export const openMenu = async (id: number): Promise<void> => {
  await rightPress(await lineInSight(id), "middle");
  await app.until(`document.querySelector('${MENU}')`, "the work item's menu");
};

/** Opens the settings of the run's one repository from its menu in the sidebar. */
const openSettings = async (): Promise<void> => {
  // The list of work items is scrolled to its top, since a row that stands under the repository's menu takes its press.
  await app.evaluate(`document.getElementById("repositories").scrollTop = 0`);
  await app.click("#sidebar section[data-repository] .repository-menu");
  await app.until(`document.querySelector('${MENU} [role="menuitem"]')`, "the repository's menu");
  await app.evaluate(`(() => { for (const item of document.querySelectorAll('${MENU} [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Settings"); })()`);
  await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
  await dialogOpen("settings-dialog");
};

/** Chooses a state in the sidebar's filter, as a person picks it from the filter's list. */
const filterSidebar = (choice: "all" | "decided"): Promise<void> =>
  app.evaluate(`(() => { const filter = document.getElementById("sidebar-filter"); filter.value = ${JSON.stringify(choice)}; filter.dispatchEvent(new Event("change", { bubbles: true })); })()`);

/** The title of the second open issue the stand-in for gh lists (`fixtures/sample-gh/gh`), which no work item carries. */
const PICKED_TITLE = "Export the history as CSV";
/** From the inbox, opens the form and picks the second listed issue alone, which no work item carries: ↓ twice highlights it and Return picks it and closes the list. What "Open" then stands on is the app's, by the choice it remembers. */
async function pickOneIssue(): Promise<void> {
  await show.inbox();
  await openForm("");
  await app.click("#work-item-issue");
  await app.until(`document.querySelectorAll('#work-item-issues li[role="option"]').length === 2`, "the form's list of the two open issues");
  for (const row of [0, 1]) {
    await app.key("#work-item-issue", KEYS.ArrowDown);
    await app.until(`document.querySelectorAll('#work-item-issues li[role="option"]')[${String(row)}]?.getAttribute("aria-selected") === "true"`, `issue ${String(row + 1)} of the list highlighted`);
  }
  await app.key("#work-item-issue", KEYS.Enter);
  // The pick gives the form the issue's title as its name, and the daemon then plans that name.
  await app.until(`document.getElementById("work-item-issue-list").hidden && document.querySelectorAll("#work-item-issue-picks li").length === 1 && document.getElementById("work-item-branch").textContent.includes(${JSON.stringify(slugFor(PICKED_TITLE))})`, "the form with one issue picked, and the plan of the issue's name");
}

/** Brings a view to the front, as a person does, and waits until it is drawn. */
/** The finished work item's Changes tab as the view `changes` shows it. A press of the line of the view that is open keeps the tab in front, so where the tab is already in front, as after the view `changes`, it stays as it is. */
async function toChanges(): Promise<void> {
  if (await app.evaluate<boolean>(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && Boolean(document.querySelector("#place-tabs .tab.changes.active")) && Boolean(document.querySelector('#changes [data-path="${KOREAN_PATH}"] .cm-line'))`)) return;
  await show.changes();
}

const edit = editViews(() => show.files());
const release = releaseViews(() => show.inbox());
const settle = settleViews(() => show.inbox());
const publishDraft = publishDraftViews(() => show.drafts());
const recordsEarlier = recordsViews(() => show.inbox());
const adoptions = adoptionViews(() => show.inbox(), writeAccepted);

export const show: Record<Exclude<View, UsageView | UpdateView | DaemonView | HeldView | MergeLeftView | WaitView | SubmoduleView | FilterView | UnseenView | PathView | BoardView | RenameWaitsView>, () => Promise<void>> = {
  summary: async () => {
    await app.click("#nav-summary");
    // The window chooses the summary's work items once, after a load, so a wrong choice stays, and the failure says what it chose.
    await sayingWhatStood(
      app.until(`!document.getElementById("summary-screen").hidden && document.getElementById("summary-sentence").textContent.startsWith("1 cleared, 1 inspection lapsed") && ${SUMMARY_LINES}.slice(0, 2).map((line) => line.dataset.workItem + " " + line.querySelector(".mark").dataset.inspection).join() === "${FINISHED_ID} cleared,${LAPSED_ID} lapsed"`, `the summary, leading with the inspection given on ${FINISHED} and the inspection lapsed on ${LAPSED}`),
      () => app.evaluate<string>(`document.getElementById("summary-sentence").textContent + " / " + ${SUMMARY_LINES}.map((line) => line.dataset.workItem + " " + line.querySelector(".mark")?.dataset.inspection).join()`),
    );
  },
  inbox: async () => {
    // The inbox selects the work item whose view was open last, so the shown one's view opens first and the preview shows its question in each appearance.
    await show.view();
    await app.click("#nav-inbox");
    // The request's two lines each wait for answers, and the sidebar's "Questions" counts the request.
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelectorAll("#inbox-lines button[data-work-item]").length === ${WORK_ITEMS.length} && ${JSON.stringify(HANDED_IDS)}.every((id) => document.querySelector('#inbox-lines button[data-work-item="' + String(id) + '"] .second .says')?.textContent.startsWith("Waiting for answers (")) && document.getElementById("nav-questions-count")?.textContent === "1" && document.querySelector('#inbox-screen [data-part="preview-title"]').textContent === ${JSON.stringify(SHOWN)} && document.querySelector('#inbox-lines button[data-work-item="${FINISHED_ID}"] .says')?.textContent === ${JSON.stringify(FINISHED_SAYS)} && document.querySelector('#inbox-lines button[data-work-item="${FINISHED_ID}"] .mark[data-inspection="cleared"]') && document.querySelector('#inbox-lines button[data-work-item="${LAPSED_ID}"] .says')?.textContent === "Inspection lapsed" && document.querySelector('#inbox-lines button[data-work-item="${LAPSED_ID}"] .mark[data-inspection="lapsed"]') && document.querySelector('#inbox-lines button[data-work-item="1"] .account')?.textContent === ${JSON.stringify(HANDED)} && document.querySelector('#inbox-lines button[data-work-item="1"] .second .decided')?.textContent === ${JSON.stringify(PARKED_MARK)} && document.querySelector('#inbox-lines button[data-work-item="${QUEUED_ID}"] .says')?.textContent === "Waiting for the machine" && document.querySelector('#inbox-lines button[data-work-item="${SHOWN_ID}"] .says')?.textContent === ${JSON.stringify(stoppedSays("gate", 1, GATE_FAILURE))} && (() => { const line = document.querySelector('#inbox-lines button[data-work-item="${UPLOADS_ID}"] .second'); return line?.querySelector(".says")?.textContent === ${JSON.stringify(UPLOADS_SAYS)} && line.querySelector(".decided")?.textContent === ${JSON.stringify(UPLOADS_MARK)} && line.querySelector(".setup.failed")?.textContent === "Setup failed" && line.querySelector(".badge")?.textContent === ${JSON.stringify(UPLOADS_BADGE)}; })() && document.querySelector('#inbox-lines button[data-work-item="${REVIEWED_ID}"] .says')?.textContent === ${JSON.stringify(REVIEWED_LINE)} && document.querySelector('#inbox-lines button[data-work-item="${DIRECT_ID}"] .mark[data-inspection="untaken"]')?.getAttribute("aria-label") === ${JSON.stringify(DIRECT_ROUTE_LINE)} && document.querySelector('#inbox-lines button[data-work-item="${TOOK_ID}"] .state-icon.waiting') && document.querySelector('#inbox-lines button[data-work-item="${TOOK_ID}"] .says')?.textContent === ${JSON.stringify(tookSays)} && document.querySelector('#inbox-lines button[data-work-item="${WAITS_ID}"] .state-icon.waiting') && document.querySelector('#inbox-lines button[data-work-item="${WAITS_ID}"] .says')?.textContent === ${JSON.stringify(`Build waits for ${WAITED_ISSUES.map((issue) => `#${String(issue)}`).join(" and ")}`)} && document.querySelector('#inbox-lines button[data-work-item="${SHOWN_ID}"] .issue')?.textContent === "#${String(SHOWN_ISSUE.number)}" && document.querySelector('#inbox-lines button[data-work-item="${BUILDING_ID}"] .second .decided')?.textContent === ${JSON.stringify(BUILDING_MARK)} && document.querySelector('#inbox-lines button[data-work-item="${BUILDING_ID}"] .second .runs')?.textContent === ${JSON.stringify(RUN_FILES_WORDS)} && document.querySelector('#inbox-lines button[data-work-item="${BUILDING_ID}"] .second .runs')?.title.includes(${JSON.stringify(BUILDING_WROTE)}) && document.querySelector('#inbox-preview-detail section.approval .place[data-role="crafter"] .note')?.textContent === "2 commits"`, `the inbox with its lines, the issue's number on the line of ${SHOWN}, the wait of its delegated merge for the changes lee requested, over its pull request whose checks passed, and the lit inspection on the line of ${FINISHED}, the lapsed inspection on the line of ${LAPSED}, the account and the word not committed on the line of ${PARKED}, the wait for the machine on the line of ${QUEUED}, the failed gate's sentence on the line of ${SHOWN}, the agent's words, the count of the decisions, the failed setup and the badge on the line of ${UPLOADS}, the line of ${REVIEWED} that says its route took no inspection, the line of ${DIRECT}, whose inspection's place draws nothing and says that its route takes no inspection, the line of ${TOOK} that waits and says the commit its branch took, the line of ${WAITS} that waits and names the issues its build waits for, the heavy decision and the step counted on the line of ${BUILDING}, and the preview of ${SHOWN}, whose crafter's place counts its two commits of code and not the two of its records`);
  },
  drafts: async () => {
    // The scene's stand-in for gh answers the daemon's read of the repository's draft releases with three drafts and one published release, and its read of the runs at the tags with one tag whose run failed and that no release names, and the inbox draws the failed tag and the drafts in a group after its states' groups, which the list is scrolled to. The scene's shared git folder keeps the broad gate's failed runs on two branches, which failed one case, so the group "Failing on this machine" stands above it, whole in the same shot.
    await show.inbox();
    await app.until(`${DRAFT_ROWS} === ${JSON.stringify(DRAFTS_SHOWN)} && ${FAILING_ROWS} === ${JSON.stringify(FAILING_SHOWN)}`, `the inbox's group of draft releases with ${DRAFTS_SHOWN}, under the group of the cases failing on this machine with ${FAILING_SHOWN}`);
    await app.evaluate(`document.getElementById("inbox-lines").scrollTop = document.getElementById("inbox-lines").scrollHeight`);
    await app.until(`document.querySelector("#inbox-lines .failing-case").closest("ul").previousElementSibling.getBoundingClientRect().top >= document.getElementById("inbox-lines").getBoundingClientRect().top && document.querySelector("#inbox-lines .failed-tag").getBoundingClientRect().bottom <= document.getElementById("inbox-lines").getBoundingClientRect().bottom`, "the head of the group of the cases failing on this machine and the drafts' group's first row in sight");
  },
  questions: async () => {
    // The sidebar's "Questions" opens the screen at the request, with every question's default chosen. Each work item's head is its title, then its issue's number.
    await app.click("#nav-questions");
    await app.until(`!document.getElementById("questions-screen").hidden && document.getElementById("questions-sentence").textContent === ${JSON.stringify(`${String(HANDED_QUESTIONS)} questions for ${String(HANDED_OVER.length)} work items`)} && [...document.querySelectorAll("#questions-screen .work-item-title")].map((title) => title.textContent).join("|") === ${JSON.stringify(HANDED_OVER.map(({ issue }) => `${issue.title}#${String(issue.number)}`).join("|"))} && document.querySelectorAll('#questions-screen fieldset.question input[type="radio"]:checked').length === ${String(HANDED_QUESTIONS)}`, "the question screen at the request, with each question's default chosen");
  },
  view: async () => {
    await openLine(SHOWN_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(SHOWN)} && document.querySelector("#stage .pane .xterm-scrollable-element") && document.querySelector("#view-detail section.setup .setup-says")?.textContent.startsWith(${JSON.stringify(TAKEN_READY_SAYS)}) && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "framer" && document.querySelector('${place("proofer")} .note')?.textContent === "1 round" && document.querySelector('${place("crafter")} .state-icon.finished') && ${CRAFTER_NOTE} === "2 commits" && document.querySelector('${place("inspector")} .note')?.textContent === "Gate failed" && !document.getElementById("view-chain").hidden && document.querySelector("#view-chain li.gate .state.failed") && document.querySelector("#view-chain li.gate .answer")?.textContent === ${JSON.stringify(`${GATE_FAILURE.replace(/^[a-z]/u, (letter) => letter.toUpperCase())}.`)} && document.querySelector("#view-fact-list .fact-link")?.textContent === ${JSON.stringify(SHOWN_ISSUE_FACT)}`, "the work item's view with its terminal, its setup taken ready, its issue among its facts, its approval line, whose framer's place is skipped, whose crafter's place counts the two commits of code and not the two of its records and whose inspector's place says that the gate failed, and the line of its broad gate, which failed");
    // What the failed gate printed, as a press of "Show output" draws it under the gate's line.
    await app.click(`#view-chain li.gate button[data-answer="gate:output"]`);
    await app.until(`document.querySelector("#view-chain li.gate .error-output")?.textContent === ${JSON.stringify(GATE_FAILED_PRINTED)}`, "what the failed gate printed, under its line");
    // The approval line stands under what the agent says, past the column's first screen, so the column is scrolled until the line is the last thing in it.
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  find: async () => {
    await show.view();
    // Command+F, as a person's key arrives: the bar opens over the pane in front, the Claude Code pane, whose lines name the login's files three times.
    // The key is the window's, wherever the page holds the keyboard.
    await app.key("body", { modifiers: 4, windowsVirtualKeyCode: 70, code: "KeyF", key: "f" });
    await app.until(`document.getElementById("find-bar").hidden === false && document.activeElement === document.getElementById("find-field")`, "the find bar with the keyboard in its field");
    await app.type("#find-field", "login");
    await app.until(`document.getElementById("find-count").textContent === "1 of 3" && document.querySelectorAll("#stage .pane:not([hidden]) .xterm-find-result-decoration").length === 4`, 'the find bar over the pane, with the three matches of "login" marked and the newest in front');
  },
  parked: async () => {
    await openLine(1);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(PARKED)} && !document.getElementById("questions").hidden && document.querySelectorAll("#questions fieldset[data-question]").length === ${ASKED_OF_PARKED.length} && ${CRAFTER_NOTE} === "1 commit" && document.querySelector('${place("proofer")} .note')?.textContent === "1 round" && document.querySelector('${place("inspector")} .state-icon.waiting') && !document.getElementById("view-chain").hidden && document.querySelector("#view-chain li.gate .state.finished") && document.querySelector("#view-chain li.gate .command")?.textContent === ${JSON.stringify(GATE)} && [...document.querySelectorAll("#view-chain li.gate button")].map((button) => button.textContent).join() === "Show output" && document.querySelector("#view-detail .word-owed.failed")?.textContent === ${JSON.stringify(PARKED_OWED)}`, "the parked work item's view with its questions, its approval line, whose crafter's place counts its one commit of code and none of its records, the line of its broad gate, which passed, and the sentence of the reversal whose commit the program that signs it refused");
    // The sentence of the word not committed stands above the decisions, past the column's first screen, which the questions fill, so the column is scrolled until the decisions are the last thing in it.
    await app.evaluate(`document.querySelector("#view-detail section.decisions").scrollIntoView({ block: "end" })`);
  },
  batch: async () => {
    // The request's first work item, whose route question and question of a model wait: its view lists the batch without fields, under the head that says it waits, with the button that opens the screen. Its routing names the framer and its frame has not started, so its approval line holds the framer's place first, not started and no button (#558). Its branch holds the hand-over's commit and the judgment's, each of its records alone, so the crafter's place has not started either (#570).
    const [first] = HANDED_OVER;
    await openLine(HANDED_IDS[0]!);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(first?.issue.title)} && !document.getElementById("batch").hidden && document.getElementById("batch-head").textContent === "Waiting for your answers" && document.querySelectorAll("#batch-list .asks").length === ${String(1 + (first?.recommends.length ?? 0))} && !document.getElementById("batch-open").hidden && [...document.querySelectorAll("#view-detail section.approval .place")].map((each) => each.dataset.role).join() === "framer,crafter,proofer,inspector" && document.querySelector('${place("framer")} .note')?.textContent === "Not started" && !document.querySelector('${place("framer")} button') && ${CRAFTER_NOTE} === "Not started" && !document.querySelector('${place("crafter")} button')`, "the view of the request's first work item, with its batch waiting and its approval line, whose framer's place stands first, not started, and whose crafter's place has not started either");
    // The right column keeps the scroll the view before left it at. The batch stands first in it, under the work item's head, so asking for the batch's end at the column's foot scrolls the column back to its top, and the head shows above the batch.
    await app.evaluate(`document.getElementById("batch").scrollIntoView({ block: "end" })`);
  },
  finished: async () => {
    await openLine(FINISHED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && !document.getElementById("view-pull-request").hidden && ${MERGE_DRAWN} === ${JSON.stringify(MERGE_SAYS)} && document.getElementById("pull-request-number").textContent === ${JSON.stringify(PULL_REQUEST)} && document.getElementById("pull-request-checks").textContent === "Checks passed" && [...document.querySelectorAll("#pull-request-list .name")].map((name) => name.textContent).join() === ${JSON.stringify(CHECKS.join())} && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "framer" && ${CRAFTER_NOTE} === "2 commits" && document.querySelector('${place("inspector")} .note')?.textContent === "Cleared" && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.querySelector("#place-tabs .tab.back.active") && document.querySelectorAll("#back .round").length === 2 && document.querySelector("#back .finding .close")?.textContent.startsWith("Fixed in ") && [...document.querySelectorAll("#back .stage .cost")].filter((cost) => cost.querySelector(".converted")).length === 3 && [...document.querySelectorAll("#back .stage .cost .guessed")].map((words) => words.closest(".stage").querySelector(".name").textContent).join() === "Round 2" && document.querySelector("#back .back-foot .guessed-says") && [...document.querySelectorAll("#back .stage")].find((line) => line.querySelector(".name").textContent === "Fix pass on round 1").querySelector(".cost").textContent === "No cost reported" && [...document.querySelectorAll("#back .stages .columns")].every((columns) => [...columns.children].slice(0, 3).map((caption) => caption.textContent).join() === "Stage,Model,Ended") && ${JSON.stringify(MODEL_CELLS)}.every(([name, model]) => [...document.querySelectorAll("#back .stage")].some((line) => line.querySelector(".name").textContent === name && line.querySelector(".model").textContent === model)) && ${JSON.stringify(LIMIT_CELLS)}.every(([name, used]) => [...document.querySelectorAll("#back .stage")].some((line) => line.querySelector(".name").textContent === name && line.querySelector(".limit-used").textContent === used)) && document.querySelector("#back .back-foot .limit-used-says") && ![...document.querySelectorAll("#back .stage")].find((line) => line.querySelector(".name").textContent === "Fix pass on round 1").querySelector(".second .facts")?.textContent.includes("Session")`, "the finished work item's view with the inspection sheet in front, a column of models after the stage's name that holds the agents' models and leaves the gate's cell empty, a column of the limit used after the cost with one rise under 1%, the fix pass's and the gate's cells empty and the sentence on the limit used, the fix pass that ran in a pane with its model, no cost reported and no session's sentence, its finding fixed and its three headless turns' converted costs, round 2's a guess with the sentence that says what one is, its pull request with its number, its state and each check under the lit inspection's place, its framer's place skipped, its crafter's place counting its commit of code and the commit that fixed the finding, and its inspector's place cleared");
    // The approval line stands under what the agent says, so the column is scrolled until the line is the last thing in it, as in the view's shot.
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  picked: async () => {
    // The finished work item's view, with its proofer's place pressed: the sheet marks the two rounds and scrolls to the first, each line's second row names the session, the account, what its models used and what the stage was given, and the view's commits light the rounds' marks.
    await show.finished();
    await app.click(`${place("proofer")} button.press`);
    const round = stageFor(WORKFLOW_OF_THE_BUNDLE, { role: "proofer", stage: "round" });
    await app.until(`document.querySelector('${place("proofer")}.picked > button.press[aria-current="true"]') && document.querySelectorAll("#back .round.marked").length === 2 && ${ROUND_ONE}?.querySelector(".second .facts")?.textContent.startsWith(${JSON.stringify(`Session ${FINISHED_SESSIONS[0]} under ${HANDED}. Tokens `)}) && ${ROUND_ONE}.querySelector(".second .facts").textContent.includes(${JSON.stringify(` Given ${round.agent} and `)}) && ${ROUND_ONE}.querySelector(".model")?.textContent === ${JSON.stringify(modelText(String(round.model)))} && [...document.querySelectorAll("#view-detail section.commits .commit-mark.lit")].map((mark) => mark.textContent).sort().join() === "Round 1,Round 2"`, "the finished work item's proofer's place picked, its two rounds marked on the sheet, round 1's session under the account with what it was given and its model in the column, and the rounds' marks of its commits lit");
    // "Show the record" on round 1's own line draws the round's record under its second row, once the daemon answers.
    await app.click(`${ROUND_ONE_SELECTOR} .second .show`);
    await app.until(`${ROUND_ONE}?.querySelector(".record-text")?.textContent.includes("# Review round 1: ${FINISHED_RECORDS}") && ${ROUND_ONE}.querySelector(".second .show").textContent === "Hide the record"`, "round 1's record under its line, and its button hiding it");
    // The picked place stands at the right column's top, with the commits and their lit marks under it.
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "start" })`);
  },
  changes: async () => {
    // The finished work item's view with its Changes tab in front on the branch: the list holds the chain's records before the file of Korean lines, so the tab is scrolled until that file's head stands under the bar, as a person scrolls to it.
    await show.finished();
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector('#changes [data-path="${KOREAN_PATH}"]') && document.querySelector("#changes .changes-bar select")?.value === "branch"`, "the finished work item's Changes tab on its branch, with its file of Korean lines listed");
    const toKorean = `(() => { const changes = document.getElementById("changes"); const file = changes.querySelector('[data-path="${KOREAN_PATH}"]'); changes.scrollTop += file.getBoundingClientRect().top - changes.querySelector(".changes-bar").getBoundingClientRect().bottom; return Math.abs(file.getBoundingClientRect().top - changes.querySelector(".changes-bar").getBoundingClientRect().bottom) < 2 || changes.scrollTop + changes.clientHeight >= changes.scrollHeight - 1; })()`;
    await app.evaluate(toKorean);
    await app.until(`[...document.querySelectorAll('#changes [data-path="${KOREAN_PATH}"] .cm-line.diff-added')].map((line) => line.textContent).join("\\n") === ${JSON.stringify(KOREAN_LINES)} && document.querySelector('#changes [data-path="export.ts"] .cm-line.diff-added')`, "the file of Korean lines drawn as written, and the file after it");
    // The files drawn above it after the scroll are taller than the room their counts kept, so the tab is scrolled again until the file's head stays under the bar, or as far as the tab scrolls: the two files after it fill less than the screen.
    await app.until(toKorean, "the file of Korean lines at the top of the tab, under its bar");
  },
  comment: async () => {
    // The Changes tab as the view `changes` shows it, with a press of the control of the Korean file's line 3 and then, with the Shift key held, of its line 4: the composer opens under line 4 over the span of the two, each set apart, and the person's words are typed into it.
    await toChanges();
    const lineControl = (line: number): string => `#changes [data-path="${KOREAN_PATH}"] .line-comment-add[data-new="${String(line)}"]`;
    await app.click(lineControl(3));
    await app.until(`document.activeElement === document.querySelector("#changes .line-comment-composer textarea")`, "the composer under the Korean file's line 3");
    // The editor moves a line's gutter under the composer at its next measure, after the composer is drawn, so the press waits until the control of line 4 stands below the composer.
    await app.until(`document.querySelector(${JSON.stringify(lineControl(4))}).getBoundingClientRect().top >= document.querySelector("#changes .line-comment-composer").getBoundingClientRect().bottom - 1`, "the control of the Korean file's line 4 under the composer");
    await app.click(lineControl(4), { modifiers: 8 });
    await app.until(`document.querySelector("#changes .line-comment-composer .line-comment-span")?.textContent === ${JSON.stringify(spanSays(2))} && document.querySelectorAll('#changes [data-path="${KOREAN_PATH}"] .cm-line.comment-span').length === 2`, "the composer over the Korean file's lines 3 and 4, each set apart");
    await app.evaluate(`document.querySelector("#changes .line-comment-composer textarea").focus()`);
    await app.type("#changes .line-comment-composer textarea", COMPOSED);
    await app.until(`document.querySelector("#changes .line-comment-composer textarea")?.value === ${JSON.stringify(COMPOSED)}`, "the person's words in the composer");
  },
  comments: async () => {
    // The Changes tab as the view `changes` shows it, with the list of the pending comments opened from the count at the bar's end: the three comments on two files in the order they were left, the Korean one among them, beside the send, and the card of the Korean one under its line.
    await toChanges();
    await app.click("#changes .line-comments-count");
    await app.until(`[...document.querySelectorAll("#changes .line-comments-list .line-comment-row .line-comment-text")].map((text) => text.textContent).join("\\n") === ${JSON.stringify(FINISHED_COMMENTS.map(({ text }) => text).join("\n"))} && document.querySelector('#changes [data-path="${KOREAN_PATH}"] .line-comment .line-comment-text')?.textContent === ${JSON.stringify(FINISHED_COMMENTS[1].text)} && document.querySelector("#changes .line-comments-send")?.disabled === false`, "the list of the three pending comments beside the send, and the Korean one's card under its line");
  },
  finding: async () => {
    // The finished work item's view with the place of round 1's finding pressed on its sheet: the file as the round read it, at the finding's line, over the diff of the commit that fixed it. A press of the line of the view that is open keeps the tab in front, so the sheet comes back through its own tab where the Changes tab is in front, as after the view `changes`.
    if (!(await app.evaluate<boolean>(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)}`))) await show.finished();
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .finding .places .open")`, "the finished work item's sheet with its finding's place");
    await app.click("#back .finding .places .open");
    await app.until(`[...document.querySelectorAll("#changes .finding-text .cm-line.diff-marked")].map((line) => line.textContent).join() === "A greeting" && document.querySelector("#changes .finding-diff .cm-line.diff-added")?.textContent === "A greeting." && document.querySelector("#place-tabs .tab.changes.active")`, "the finding's file at its line, over the fix's diff, in the Changes tab");
  },
  files: async () => {
    // The finished work item's view with its Files tab in front: the folder of the Korean file open and the file drawn as the worktree holds it, under its head.
    if (!(await app.evaluate<boolean>(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)}`))) await show.finished();
    await app.click("#place-tabs .tab.files .label");
    const folder = KOREAN_PATH.slice(0, KOREAN_PATH.lastIndexOf("/"));
    await app.until(`document.querySelector('#files .tree-row[data-path="${folder}"]')`, "the finished work item's Files tab with its top folder listed");
    await app.click(`#files .tree-row[data-path="${folder}"]`);
    await app.until(`document.querySelector('#files .tree-row[data-path="${KOREAN_PATH}"] .mark')?.textContent === "A"`, "the folder of the Korean file open, the file marked added");
    await app.click(`#files .tree-row[data-path="${KOREAN_PATH}"]`);
    await app.until(`[...document.querySelectorAll("#files .file-text .cm-line")].map((line) => line.textContent).join("\\n") === ${JSON.stringify(KOREAN_LINES)}`, "the Korean file drawn as the worktree holds it, in the Files tab");
  },
  "files-finding": async () => {
    // The finished work item's view with the finding's file opened in the Files tab from "Open file" on its sentence in the Changes tab: the worktree's file at the finding's line, marked, with the sentence that says it differs from the commit round 1 read. The sheet is reached through its own tab, as in the view `finding`.
    if (!(await app.evaluate<boolean>(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)}`))) await show.finished();
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .finding .places .open")`, "the finished work item's sheet with its finding's place");
    await app.click("#back .finding .places .open");
    await app.until(`document.querySelector("#changes .finding-head button") && document.querySelector("#place-tabs .tab.changes.active")`, "the finding's file with \"Open file\" on its sentence");
    await app.click("#changes .finding-head button");
    await app.until(`document.querySelector("#place-tabs .tab.files.active") && document.querySelector("#files .file-head .path")?.textContent === "feature.txt" && [...document.querySelectorAll("#files .file-text .cm-line.diff-marked")].map((line) => line.textContent).join() === "A greeting." && document.querySelector("#files .file-differs")`, "the worktree's file at the finding's line, marked, with the sentence that it differs from the round's commit");
  },
  ...edit.show,
  ...release.show,
  ...settle.show,
  ...publishDraft.show,
  ...recordsEarlier.show,
  ...checkViews.show,
  ...commentViews.show,
  ...wayBackViews.show,
  ...paneAtWorkViews.show,
  ...adoptions.show,
  lapsed: async () => {
    await openLine(LAPSED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(LAPSED)} && document.getElementById("view-inspection-head").textContent === ${JSON.stringify(`Inspection lapsed, cleared at ${lapsedClearedAt.slice(0, 7)}`)} && document.getElementById("view-inspection-why").textContent === ${JSON.stringify(`\`${AFTER_THE_INSPECTION}\` changed after the cleared commit \`${lapsedClearedAt.slice(0, 7)}\`.`)} && [...document.querySelectorAll("#view-inspection button")].filter((button) => button.closest("[hidden]") === null).map((button) => button.textContent).join() === "New inspection" && [...document.querySelectorAll("#back .stage")].length > 0 && [...document.querySelectorAll("#back .stage")].every((line) => line.querySelector(".model")?.textContent === "") && ${CRAFTER_NOTE} === "1 commit" && document.querySelector('${place("inspector")} .note')?.textContent === "Inspection lapsed" && document.querySelector("#place-tabs .tab.back.active") && document.querySelector("#back .lapsed-by")?.textContent.startsWith(${JSON.stringify(`Lapsed by ${lapsedBy.slice(0, 7)}`)}) && [...document.querySelectorAll("#back .sum")].some((sum) => sum.textContent.includes("ran outside Owlery's daemon")) && !document.getElementById("pull-request-offer").hidden && document.querySelector("[data-pull-request-says]")?.textContent.startsWith(${JSON.stringify(`The inspection cleared at \`${lapsedClearedAt.slice(0, 7)}\` lapsed at \`${lapsedBy.slice(0, 7)}\``)}) && document.querySelector("#pull-request-offer [data-way-back] .new-inspection:not([hidden]) button")?.textContent === "New inspection"`, "the lapsed work item's view with the inspection sheet in front, naming the commit that lapsed it and saying that its stages ran outside the daemon, each line's cell of the model column empty, its crafter's place counting that commit alone, the lapsed inspection and its sentence at its foot, with the control New inspection after them, and its pull request section's refusal with New inspection beside it");
    // The approval line stands under what the work item says, so the column is scrolled until the line is the last thing in it, as in the view's shot.
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  commits: async () => {
    // The inbox selects the work item whose view was open last, so the lapsed work item's view opens first and the inbox's preview then shows that work item, whose commits carry their marks. No other view shows the preview of that work item, so the shot differs from the lapsed view's by construction, whether or not that view's right column overflows.
    await show.lapsed();
    await app.click("#nav-inbox");
    // Each commit's row as its hash and its marks' words, with bars between the words: round 1's commit says "Round 1", the cleared commit, which the gate's run and the inspection name, says "Gate passed" and "Cleared" with the parted inspection's place, and the commit that changes `avatars.ts` says "Lapsed it". No other row holds a mark.
    const ROWS = `[...document.querySelectorAll("#inbox-preview-detail section.commits .commit")].map((row) => ({ hash: row.querySelector(".hash")?.textContent ?? "", marks: [...row.querySelectorAll(".commit-mark")].map((mark) => mark.textContent).join("|") }))`;
    const marksOf = (commit: string): string => `${ROWS}.find(({ hash }) => hash !== "" && ${JSON.stringify(commit)}.startsWith(hash))?.marks`;
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('#inbox-screen [data-part="preview-title"]')?.textContent === ${JSON.stringify(LAPSED)} && ${marksOf(lapsedRoundAt)} === "Round 1" && ${marksOf(lapsedClearedAt)} === "Gate passed|Cleared" && ${marksOf(lapsedBy)} === "Lapsed it" && ${ROWS}.filter(({ marks }) => marks !== "").length === 3 && document.querySelector('#inbox-preview-detail section.commits .commit-mark.verdict .mark[data-inspection="lapsed"]')`, `the inbox's preview of ${LAPSED}, its commits with round 1's mark on the commit it read, "Gate passed" and "Cleared" with the parted inspection's place on the cleared commit, and "Lapsed it" on the commit that changes ${AFTER_THE_INSPECTION}`);
    // The preview's body is scrolled until the commits are the last thing in it, which moves nothing where it holds all of them.
    await app.evaluate(`document.querySelector("#inbox-preview-detail section.commits").scrollIntoView({ block: "end" })`);
  },
  staging: async () => {
    // The lapsed work item's view with its Changes tab in front on the changes not staged: the run changes the file whose commit lapsed the inspection and writes an untracked file in its worktree, and the view `staged` takes both away again, so each appearance starts from the worktree as the scene made it.
    const lapsedAt = (await listed()).workItems.find((workItem) => workItem.id === LAPSED_ID);
    if (!lapsedAt) throw new Error(`the daemon lists no work item ${LAPSED}`);
    for (const [path, text] of Object.entries(BY_HAND)) writeFileSync(join(lapsedAt.worktree, path), text);
    await show.lapsed();
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector("#changes .changes-bar select")`, "the lapsed work item's Changes tab");
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "unstaged"; chooser.dispatchEvent(new Event("change")); document.querySelector("#changes .commit-bar textarea").value = ""; })()`);
    await app.until(`document.querySelector("#changes .changes-bar select")?.value === "unstaged" && document.querySelectorAll('#changes .diff-file .file-head button[data-index-act="stage"]').length === 2 && document.querySelector('#changes [data-path="${AFTER_THE_INSPECTION}"] .cm-line.diff-hunk button[data-index-act="stage"]') && document.querySelector("#changes .commit-bar [data-way-back]:not([hidden]) .way-back-says")?.textContent === ${JSON.stringify(`The inspection that cleared ${lapsedClearedAt.slice(0, 7)} lapsed.`)} && document.querySelector("#changes .commit-bar [data-way-back] .new-inspection:not([hidden]) button")?.textContent === "New inspection"`, "the changes not staged, each file with its staging controls, and the commit bar with the place of the way back and its control");
  },
  staged: async () => {
    // The same tab once the changed file's one hunk was staged by its control, on the staged changes, picked with the chooser holding the keyboard as a person picks them, with a message typed in the commit bar. The worktree and the index are then put back as the scene made them, and the field emptied.
    const lapsedAt = (await listed()).workItems.find((workItem) => workItem.id === LAPSED_ID);
    if (!lapsedAt) throw new Error(`the daemon lists no work item ${LAPSED}`);
    if (!(await app.evaluate<boolean>(`document.querySelector("#changes .changes-bar select")?.value === "unstaged" && !!document.querySelector('#changes [data-path="${AFTER_THE_INSPECTION}"]')`))) await show.staging();
    // Git is read once the daemon has answered the stage.
    await answered(app, "stage", () => app.click(`#changes [data-path="${AFTER_THE_INSPECTION}"] .cm-line.diff-hunk button[data-index-act="stage"]`));
    const staged = git(lapsedAt.worktree, "diff", "--cached", "--name-only").trim();
    if (staged !== AFTER_THE_INSPECTION) throw new Error(`the index holds ${JSON.stringify(staged)} after the stage of the hunk of ${AFTER_THE_INSPECTION}`);
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.focus(); chooser.value = "staged"; chooser.dispatchEvent(new Event("change")); const field = document.querySelector("#changes .commit-bar textarea"); field.value = ${JSON.stringify(BY_HAND_MESSAGE)}; })()`);
    await app.until(`document.querySelector("#changes .changes-bar select")?.value === "staged" && document.querySelectorAll("#changes .diff-file").length === 1 && document.querySelector('#changes [data-path="${AFTER_THE_INSPECTION}"] .cm-line.diff-hunk button[data-index-act="unstage"]') && document.querySelector('#changes [data-path="${AFTER_THE_INSPECTION}"] .cm-line.diff-added')`, "the staged changes with the one hunk staged");
  },
  "cleared-again": async () => {
    await openLine(CLEARED_AGAIN_ID);
    const earlier = `document.querySelector("#back .earlier-run")`;
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(CLEARED_AGAIN)} && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.querySelector("#place-tabs .tab.back.active") && ${earlier}?.querySelector(".run").textContent === ${JSON.stringify(`Run 1 cleared ${againClearedAt.slice(0, 7)}`)} && ${earlier}.querySelector(".lapse").textContent === ${JSON.stringify(`Lapsed by ${againLapsedBy.slice(0, 7)} add ${RESIZED} Made outside the chain`)} && ${earlier}.querySelector(".cost").textContent === ${JSON.stringify(`The stages from ${againLapsedBy.slice(0, 7)} on cost $0.56 converted.`)} && document.querySelector("#back .back-record")`, `the view of ${CLEARED_AGAIN} with its sheet in front, the earlier inspection above the record, its commit by hand made outside the chain and what its way back cost`);
  },
  "pull-request-offered": async () => {
    await openLine(OFFERED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(OFFERED)} && !document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-offer").hidden && document.getElementById("pull-request-open").hidden && document.querySelector('[data-pull-request-act="open"]')?.textContent === "Open pull request" && !document.querySelector('[data-pull-request-act="open"]').disabled && /^The head commit \`[0-9a-f]{7}\` holds a cleared inspection, so the pull request opens with the inspection in its body\.$/u.test(document.querySelector("[data-pull-request-says]")?.textContent ?? "") && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.querySelector("#place-tabs .tab.back.active") && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${OFFERED}, whose head holds a cleared inspection and which stores no pull request, with the inspection sheet read in front, its pull request section offering "Open pull request" with the sentence that names the cleared commit`);
  },
  "pull-request-retry": async () => {
    await openLine(RETRYABLE_ID);
    const says = `The pull request stage stopped where it failed (${RETRYABLE_FAILURE}), and a press runs it again at the cleared commit`;
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(RETRYABLE)} && !document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-retry").hidden && document.getElementById("pull-request-offer").hidden && document.getElementById("pull-request-retry-act").textContent === "Retry pull request" && !document.getElementById("pull-request-retry-act").disabled && document.querySelector("[data-retry-says]")?.textContent.startsWith(${JSON.stringify(says)}) && document.querySelector("[data-retry-refused]")?.textContent === "" && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.querySelector("#place-tabs .tab.back.active") && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${RETRYABLE}, whose chain stopped where its pull request stage failed, its pull request section offering "Retry pull request" with the sentence that names the failure and the cleared commit, and no "Open pull request"`);
  },
  "pull-request-hotfix": async () => {
    await openLine(HOTFIXED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(HOTFIXED)} && !document.getElementById("pull-request-offer").hidden && document.querySelector('[data-pull-request-act="open"]')?.textContent === "Open pull request" && document.querySelector("[data-pull-request-says]")?.textContent === ${JSON.stringify(HOTFIX_SAYS)}`, `the view of ${HOTFIXED}, on the branch ${HOTFIX_BRANCH}, its pull request section offering "Open pull request" with the sentence that names the hotfix prefix and how many pull requests opened that way`);
  },
  reviewed: async () => {
    await openLine(REVIEWED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(REVIEWED)} && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "framer,inspector" && ${CRAFTER_NOTE} === "Your session" && document.querySelector('${place("proofer")} .note')?.textContent === "1 round" && document.querySelector(${JSON.stringify(ROUTE_WORDS)})?.textContent === "Review only" && document.getElementById("view-inspection-head").textContent === ${JSON.stringify(REVIEWED_LINE)}`, `the view of ${REVIEWED}, its approval line holding the four places after the words "Review only", the framer's and the inspector's skipped, the crafter's place saying "Your session" over a branch of its records alone, and its foot saying that its route took no inspection`);
    // The approval line stands above the commits and the changes, and the column is scrolled to the line's end, which moves nothing while the column holds all of it.
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  "inspection-only": async () => {
    await openLine(INSPECTED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(INSPECTED)} && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "framer,proofer" && ${CRAFTER_NOTE} === "Your session" && document.querySelector('${place("inspector")} .mark') && document.querySelector(${JSON.stringify(ROUTE_WORDS)})?.textContent === "Inspection only"`, `the view of ${INSPECTED}, its approval line holding the four places after the words "Inspection only", the framer's and the proofer's skipped, the crafter's place saying "Your session" over a branch of its routing's commit alone`);
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  "inspection-alone": async () => {
    await openLine(ALONE_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(ALONE)} && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "framer,proofer" && ${CRAFTER_NOTE} === "1 commit" && document.querySelector(${JSON.stringify(ROUTE_WORDS)})?.textContent === "Whole Owl Chain" && document.body.textContent.includes(${JSON.stringify(ALONE_SAYS)})`, `the view of ${ALONE}, whose workflow runs the skeleton inspection-alone and whose routing names the whole Owl Chain: its approval line holding the four places after the words "Whole Owl Chain", the framer's and the proofer's skipped, the crafter's place counting the one commit of its workflow's file and routing, and the sentence of its stopped chain`);
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  direct: async () => {
    await openLine(DIRECT_ID);
    // The commits stand in the column the approval line would stand in, so the column is drawn for the work item when the section is looked for.
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(DIRECT)} && document.querySelectorAll("#view-detail section.commits .commit").length === 1 && !document.querySelector("#view-detail section.approval") && document.getElementById("view-inspection-head").textContent === ${JSON.stringify(DIRECT_ROUTE_LINE)}`, `the view of ${DIRECT}, with its one commit, no approval line, and its foot saying that its route takes no inspection`);
  },
  "judged-direct": async () => {
    await openLine(JUDGED_DIRECT_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(JUDGED_DIRECT)} && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "framer,proofer,inspector" && ${CRAFTER_NOTE} === "1 commit" && document.querySelector(${JSON.stringify(ROUTE_WORDS)})?.textContent === ${JSON.stringify(JUDGED_LABEL.direct)} && document.getElementById("view-inspection-head").textContent === ${JSON.stringify(DIRECT_LINE)} && document.querySelector("#view-detail section.steps li.step .how")?.textContent === ${JSON.stringify(JUDGED_DIRECT_LOOK)} && document.querySelector("#view-detail section.steps li.step button")?.textContent === "Mark taken"`, `the view of ${JUDGED_DIRECT}, its approval line holding the four places after the words "${JUDGED_LABEL.direct}", the framer's, the proofer's and the inspector's skipped and the crafter's counting the commit of its build and not the judgment's, its foot saying that the person's look decides it is done, and its step left with "Mark taken"`);
    // The steps stand under the approval line, so the column is scrolled until the steps stand in it whole; at the window's size they already do, so the column stays at its top with the commits and the changes under the steps.
    await app.evaluate(`document.querySelector("#view-detail section.steps").scrollIntoView({ block: "end" })`);
  },
  frame: async () => {
    await openLine(FRAMING_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FRAMING)} && ${FOUR_PLACES} && ${SKIPPED_DRAWN} === "" && document.querySelector('${place("framer")} .note')?.textContent === "Failed" && ${CRAFTER_NOTE} === "Your session" && [...document.querySelectorAll("#view-detail section.approval .under")].some((line) => line.textContent === ${JSON.stringify(`Framer: ${FRAME_FAILURE.charAt(0).toUpperCase()}${FRAME_FAILURE.slice(1)}.`)})`, `the view of ${FRAMING}, its approval line skipping no place and marking the framer's place failed with the frame stage's failure under it, and its crafter's place saying "Your session" over a branch of its routing's commit alone`);
    await app.evaluate(`document.querySelector("#view-detail section.approval").scrollIntoView({ block: "end" })`);
  },
  build: async () => {
    await openLine(BUILDING_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(BUILDING)} && ${ROLES_DRAWN} === "framer,crafter,proofer,inspector" && document.querySelector('${place("crafter")} .note')?.textContent === "Failed" && [...document.querySelectorAll("#view-detail section.approval .under")].some((line) => line.textContent === ${JSON.stringify(`Crafter: ${BUILD_FAILURE.charAt(0).toUpperCase()}${BUILD_FAILURE.slice(1)}.`)}) && document.querySelector("#view-detail section.steps li.step .how")?.textContent === ${JSON.stringify(BUILDING_STEP.how)} && document.querySelector("#view-detail section.decisions li.decision")?.matches(".heavy") && document.querySelector("#view-detail section.decisions li.decision .kind")?.textContent === "Chosen, easiest to undo" && document.querySelector("#view-detail section.decisions li.decision .heavy")?.textContent === ${JSON.stringify(`Heavy: ${BUILDING_HEAVY.heavy}`)}`, `the view of ${BUILDING}, its approval line marking the crafter's place failed with the build's failure under it, its step left with its command, and its heavy decision first under the decisions with "Heavy:" and its reason`);
    // The opening brings the heavy decision into sight, once for the page, so the column is scrolled for each theme until the closed list of the kept findings under the decisions is the last thing in it, with the decision, the step and the approval line above it.
    await app.until(`document.querySelector("#view-detail section.kept h3 .sum")?.textContent === "2" && document.querySelector("#view-detail section.kept li") === null && ${PATH_DRAWN}`, "the list of the two kept findings, closed, and the strip of the path");
    await app.evaluate(`document.querySelector("#view-detail section.kept").scrollIntoView({ block: "end" })`);
  },
  "kept-findings": async () => {
    await openLine(BUILDING_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(BUILDING)} && document.querySelector("#view-detail section.kept h3 button") !== null && ${PATH_DRAWN}`, `the view of ${BUILDING} with its kept findings and the strip of its path`);
    await app.evaluate(`document.querySelector("#view-detail section.kept").scrollIntoView({ block: "end" })`);
    await app.click("#view-detail section.kept h3 button");
    await app.until(`document.querySelectorAll("#view-detail section.kept li .copy-issue").length === 2`, "the two kept findings, each with its press");
    await app.evaluate(`document.querySelector("#view-detail section.kept").scrollIntoView({ block: "end" })`);
  },
  took: async () => {
    await openLine(TOOK_ID);
    // The whole sentence stands after the approval line, which the line of the inbox cuts at its width.
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TOOK)} && document.querySelector("#view-detail .took")?.textContent === ${JSON.stringify(tookSays)} && document.querySelector("#view-detail .took")?.previousElementSibling?.matches("section.approval") && ${CRAFTER_NOTE} === "1 commit"`, `the view of ${TOOK}, whose right column says the whole sentence of the commit its branch took after its approval line, whose crafter's place counts the commit it took, and neither the merge nor its routing's commit`);
  },
  "setup-failed": async () => {
    await openLine(UPLOADS_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(UPLOADS)} && document.querySelector("#view-detail section.setup .setup-says")?.textContent === ${JSON.stringify(`The command ended with code ${String(SETUP_ENDS_WITH)}.`)} && document.querySelector("#view-detail section.setup .kept-nothing")?.textContent.includes(${JSON.stringify(`"${MISTYPED}"`)}) && [...document.querySelectorAll("#view-detail section.setup .not-copied .path")].map((path) => path.textContent).join() === ${JSON.stringify(uploadsNotCopied)} && [...document.querySelectorAll("#view-detail section.setup .not-copied")].every((path) => (path.querySelector(".why")?.textContent ?? "") !== "") && [...document.querySelectorAll("#view-detail section.setup button")].some((button) => button.textContent === "Run setup again") && document.querySelectorAll("#view-detail section.decisions .decision").length === ${DECIDED_FOR_UPLOADS.length} && ${CRAFTER_NOTE} === "1 commit"`, `the view of ${UPLOADS} with its setup that failed, the line that kept nothing out, each path its copy could not copy with its error, "Run setup again", its decisions, and its crafter's place counting its one commit of code and none of its records`);
    // The setup stands last in the right column, under the decisions, the commits and the changes, so the column is scrolled until the setup is the last thing in it.
    await app.evaluate(`document.querySelector("#view-detail section.setup").scrollIntoView({ block: "end" })`);
  },
  resume: async () => {
    await openLine(QUEUED_ID);
    // The work item's shell pane stands in front, so the tab of its Claude Code pane is pressed to bring that pane to the stage.
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(QUEUED)} && [...document.querySelectorAll("#tabs .tab:not(.back) button.label")].some((label) => label.textContent === "Claude Code")`, `the view of ${QUEUED} with the tab of its Claude Code pane`);
    await app.evaluate(`(() => { for (const label of document.querySelectorAll("#tabs .tab:not(.back) button.label")) label.toggleAttribute("data-pressed-here", label.textContent === "Claude Code"); })()`);
    await app.click(`#tabs button.label[data-pressed-here]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(QUEUED)} && document.querySelector("#stage .pane:not([hidden]) .pane-offer p")?.textContent === ${JSON.stringify(RESUME_SAYS)} && document.querySelector("#stage .pane:not([hidden]) .pane-offer button")?.textContent === "Resume"`, `the view of ${QUEUED} with its pane listed again from its record, offering its resume and saying that work was cut`);
  },
  conversations: async () => {
    // The queued work item's view's head opens the list of the repository's conversations, which reads the transcripts of the run's config folder: the work item's own first, then the shown work item's, the main checkout's, and one in a folder and on a branch since gone, with the one that could not be read counted under them.
    await openLine(QUEUED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(QUEUED)} && document.querySelector("#pane-buttons button[data-list]") !== null`, `the view of ${QUEUED} with the pane bar's button of the conversations`);
    await app.click("#pane-buttons button[data-list]");
    await dialogOpen("conversations-dialog");
    await app.until(`document.querySelectorAll("#conversations-list li").length === 4 && document.querySelector("#conversations-list li .title")?.textContent === "Read the settings file's keys" && !document.getElementById("conversations-unread").hidden && document.activeElement === document.getElementById("conversations-words") && [...document.querySelectorAll("#conversations-list li")].at(-1).querySelector(".facts").textContent.endsWith("Folder goneBranch gone") && [...document.querySelectorAll("#conversations-list .facts > span")].every((fact) => fact.scrollWidth <= fact.clientWidth)`, `the dialog of the conversations with its four rows, the queued work item's first, the last row's marks of its gone folder and branch, every fact of each row whole, and the one it could not read counted`);
    // The row of the main checkout is picked, so the shot shows a row selected and "Bring in" on.
    await app.evaluate(`[...document.querySelectorAll("#conversations-list li")].find((row) => row.querySelector(".title")?.textContent === "Draft the notes of the next release")?.click()`);
    await app.until(`document.querySelector('#conversations-list li[aria-selected="true"] .title')?.textContent === "Draft the notes of the next release" && !document.getElementById("conversations-submit").disabled`, "the main checkout's conversation picked");
  },
  menu: async () => {
    await show.inbox();
    await openMenu(SHOWN_ID);
  },
  route: async () => {
    // "Route…" of the menu of the work item made on "Review only" opens its route dialog on that route, with its fields once the plan of the repository answered.
    await show.inbox();
    await openMenu(REVIEWED_ID);
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('${MENU} [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Route…"); })()`);
    await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
    await dialogOpen("route-dialog");
    await app.until(`!document.getElementById("route-fields").hidden && document.getElementById("route-head").textContent === ${JSON.stringify(`Route ${REVIEWED}`)} && document.getElementById("route-route").value === "review" && document.getElementById("route-destination").value === "stop" && document.activeElement === document.getElementById("route-why")`, `the route dialog of ${REVIEWED} on Review only and Stop at the branch, with the keyboard in Why`);
  },
  tabs: async () => {
    await openLine(AT_REVIEW_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(AT_REVIEW)} && ${TAB_COLOURS_DRAWN} === ",${TAB_COLOURS.join()}" && [...document.querySelectorAll("#tabs .tab .label")].map((label) => label.textContent).join() === "Shell 1,Shell 2,${MARKED_NAME},Shell 4"`, `the view of ${AT_REVIEW} with its first tab plain, its others marked ${TAB_COLOURS.join(", ")}, and its blue tab named ${MARKED_NAME}`);
    // The places' tabs stand still and the four panes' tabs stand in a part of their own, which holds them whole at the window's size (#1207), so the three marks are in sight with no scroll. The tabs are laid out in fractions of a pixel, so a tab can stand a fraction of one past the strip's edge.
    await app.until(`(() => { const strip = document.getElementById("tab-strip").getBoundingClientRect(); return [...document.querySelectorAll("#tabs .tab[data-colour]")].every((tab) => { const box = tab.getBoundingClientRect(); return box.left > strip.left - 1 && box.right < strip.right + 1; }); })()`, "the strip with its marked tabs whole in sight");
    // The menu of the blue tab checks Blue in its row. It is opened by a press of the right button at the bottom left of the tab's label, so it opens under the strip and leaves the tabs' bars in sight.
    await rightPress(`#tabs .tab[data-colour="blue"] .label`, "bottom left");
    await app.until(`document.querySelector('${MENU}')`, "the blue tab's menu");
    await app.until(`document.querySelector('${MENU} [role="menuitemradio"][aria-checked="true"]')?.getAttribute("aria-label") === "Blue"`, "the tab's menu with Blue checked");
  },
  rename: async () => {
    // "Rename…" of the blue tab's menu opens the dialog, with the tab's name in its field, selected.
    await show.tabs();
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('${MENU} [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Rename…"); })()`);
    await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
    await dialogOpen("pane-name-dialog");
    await app.until(`document.getElementById("pane-name-head").textContent === ${JSON.stringify(`Rename ${MARKED_NAME}`)} && document.getElementById("pane-name-field").value === ${JSON.stringify(MARKED_NAME)} && document.activeElement === document.getElementById("pane-name-field")`, `the rename dialog of ${MARKED_NAME}, with the keyboard in its field`);
  },
  "tabs-more": async () => {
    // The work item at review with shells opened from the head's button, as a person opens them, until its panes' tabs are wider than their part of the strip and "More tabs" is drawn. The part is scrolled to its start, so its first tabs stand beside the places' tabs and the later ones are cut at the strip's edge, and "More tabs" is pressed.
    await openLine(AT_REVIEW_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(AT_REVIEW)} && ${TAB_COUNT} === ${String(1 + TAB_COLOURS.length)}`, `the view of ${AT_REVIEW} with its ${String(1 + TAB_COLOURS.length)} tabs`);
    for (let opened = 0; opened < 8 && (await app.evaluate<boolean>(`document.getElementById("tabs-more").hidden`)); opened += 1) {
      const before = await app.evaluate<number>(TAB_COUNT);
      await app.evaluate(`(() => { for (const button of document.querySelectorAll("#pane-buttons button")) button.toggleAttribute("data-pressed-here", button.textContent === "+ Shell"); })()`);
      await app.click(`#pane-buttons button[data-pressed-here]`);
      await app.until(`${TAB_COUNT} === ${String(before + 1)}`, `a shell pane more in the view of ${AT_REVIEW}`);
    }
    await app.until(`!document.getElementById("tabs-more").hidden`, "More tabs drawn");
    await app.evaluate(`void (document.getElementById("tabs").scrollLeft = 0)`);
    await app.click("#tabs-more");
    await app.until(`document.querySelector('${MENU}')?.getAttribute("aria-label") === "More tabs" && document.querySelectorAll('${MENU} [role="menuitem"]').length > 0`, "the menu of More tabs with the tabs out of sight");
  },
  dialog: async () => {
    await show.inbox();
    await openForm("Show the inspection on a line");
    await chooseRoute("review");
  },
  issues: async () => {
    await show.inbox();
    await openForm("");
    // The focus in "Issue" lists the repository's open issues, and ↓ highlights the first, which the shown work item carries.
    await app.click("#work-item-issue");
    await app.until(`document.querySelectorAll('#work-item-issues li[role="option"]').length === 2 && [...document.querySelectorAll("#work-item-issues li.group")].map((group) => group.textContent).join() === "Assigned to you,Newest open issues" && document.getElementById("work-item-issues-head").textContent === "Open issues of owner/project" && document.querySelector('#work-item-issues li[role="option"] .carried')?.textContent === ${JSON.stringify(`Work item ${SHOWN} carries it`)}`, "the form's list of the two open issues, the one assigned to the person first, naming the shown work item, which carries it");
    await app.key("#work-item-issue", KEYS.ArrowDown);
    await app.until(`document.querySelector('#work-item-issues li[role="option"]')?.getAttribute("aria-selected") === "true"`, "the first issue highlighted");
  },
  "issues-found": async () => {
    await show.inbox();
    await openForm("");
    // A word no listed issue holds, typed into "Issue", is searched on GitHub once the typing pauses, and the stand-in's search finds one issue past the list.
    await app.click("#work-item-issue");
    await app.until(`document.querySelectorAll('#work-item-issues li[role="option"]').length === 2`, "the form's list of the two open issues");
    await app.type("#work-item-issue", FOUND_WORD);
    await app.until(`[...document.querySelectorAll('#work-item-issues li[role="option"] .number')].map((number) => number.textContent).join() === ${JSON.stringify(`#${String(FOUND_ISSUE)}`)} && [...document.querySelectorAll("#work-item-issues li.group")].map((group) => group.textContent).join() === "Found on GitHub" && document.getElementById("work-item-issues-foot").textContent === ""`, "the issue the search found, under Found on GitHub, with the search ended");
  },
  "issues-picked": async () => {
    await show.inbox();
    await openForm("");
    // ↓ highlights each listed issue in turn, and ⌘Return adds it to the pick and keeps the list open. A press on the form's head takes the keyboard out of "Issue", which closes the list, so the two picks stand under the field.
    await app.click("#work-item-issue");
    await app.until(`document.querySelectorAll('#work-item-issues li[role="option"]').length === 2`, "the form's list of the two open issues");
    for (const row of [0, 1]) {
      await app.key("#work-item-issue", KEYS.ArrowDown);
      await app.until(`document.querySelectorAll('#work-item-issues li[role="option"]')[${String(row)}]?.getAttribute("aria-selected") === "true"`, `issue ${String(row + 1)} of the list highlighted`);
      await app.key("#work-item-issue", { ...KEYS.Enter, modifiers: 4 });
      await app.until(`document.querySelectorAll("#work-item-issue-picks li").length === ${String(row + 1)}`, `${String(row + 1)} issues picked`);
    }
    await app.click("#work-item-dialog h2.head");
    await app.until(`document.getElementById("work-item-issue-list").hidden && document.getElementById("work-item-create").textContent === "Create 2 work items" && ["work-item-title-field", "work-item-branch-field", "work-item-kind-field"].every((id) => document.getElementById(id).hidden)`, "the form with two issues picked, Name, Branch and Open hidden, and the button that creates two work items");
  },
  "pick-asks": async () => {
    await pickOneIssue();
    await app.until(`document.getElementById("work-item-kind").value === ${JSON.stringify(ASK_OPTION.value)} && document.getElementById("work-item-kind-hint").textContent === ${JSON.stringify(ASK_OPTION.hint)} && !document.getElementById("work-item-remember-field").hidden && !document.getElementById("work-item-remember").checked && document.getElementById("work-item-kind-remembered").hidden`, 'the form with one issue picked, asking what Create does: "Open" on its question with its sentence, and the unchecked box under it');
  },
  "pick-remembered": async () => {
    // The app remembers the hand-over, as a person's "Remember my choice, and don't ask again" left it; the view before it left the form closed.
    writeFileSync(join(app.userData, "create-choice.json"), JSON.stringify({ create: "hand-over" }));
    await pickOneIssue();
    await app.until(`document.getElementById("work-item-kind").value === ${JSON.stringify(HAND_OVER_OPTION.value)} && document.getElementById("work-item-kind-hint").textContent === ${JSON.stringify(HAND_OVER_OPTION.hint)} && !document.getElementById("work-item-kind-hint").hidden && document.getElementById("work-item-kind-remembered").textContent === ${JSON.stringify(REMEMBERED_SAYS)} && !document.getElementById("work-item-kind-remembered").hidden && document.getElementById("work-item-remember-field").hidden && ["work-item-title-field", "work-item-branch-field"].every((id) => document.getElementById(id).hidden) && !document.getElementById("work-item-kind-field").hidden`, 'the form with one issue picked, standing on the remembered "Nothing: Owlery builds it" with its sentence and the remembered sentence under it, no box, and Name and Branch hidden');
  },
  settings: () => readySettings(show.inbox, openSettings),
  "settings-setup": () => ownSettings(show.inbox, openSettings),
  "settings-merges": () => idleMergeSettings(show.inbox, openSettings),
  accounts: async () => {
    await show.inbox();
    await app.click("#accounts-button");
    await app.until(`document.getElementById("accounts-dialog").open && ${ACCOUNT_NAMES} === ${JSON.stringify(`${SYSTEM_DEFAULT_NAME},${HANDED},${HOME}`)}`, "the Accounts dialog with System default and the two accounts handed over");
  },
  "accounts-adding": async () => {
    writeFileSync(join(app.userData, "run", HOLD_LOGIN), "");
    await show.accounts();
    await app.click("#accounts-add");
    await app.until(`!document.getElementById("accounts-sign-in").hidden && document.getElementById("accounts-sign-in-head").textContent === "Signing in to a new account" && document.getElementById("accounts-add").disabled && ${ACCOUNT_NAMES} === ${JSON.stringify(`${SYSTEM_DEFAULT_NAME},${HANDED},${HOME}`)}`, "the Accounts dialog with the sign-in pane of a new account under the list, its login held, no row of it yet, and Add an account disabled");
  },
  "accounts-added": async () => {
    // The view before it left the dialog open with the add's login held, and the login now ends.
    rmSync(join(app.userData, "run", HOLD_LOGIN));
    await app.until(`document.getElementById("accounts-sign-in").hidden && !document.getElementById("accounts-add").disabled && document.getElementById("accounts-error").textContent === "" && ${ACCOUNT_NAMES} === ${JSON.stringify(`${SYSTEM_DEFAULT_NAME},${HANDED},${HOME},${ADDED}`)} && document.querySelector("#accounts-list li:last-child .account-sign-in")?.textContent.startsWith("Signed in, the login ends in ")`, `the Accounts dialog with the row the login named ${ADDED}, signed in, the sign-in pane closed and Add an account enabled again`);
    // The list scrolls once it holds the new row, so it is scrolled until that row is the last thing in it, as the view's shot scrolls its column.
    await app.evaluate(`document.querySelector("#accounts-list li:last-child").scrollIntoView({ block: "end" })`);
  },
  machine: async () => {
    await show.inbox();
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open && [...document.querySelectorAll("#machine-caps .cap-queue li")].map((entry) => entry.querySelector(".name").textContent + " / " + entry.querySelector(".detail").textContent).join() === ${JSON.stringify(`${QUEUED} / Proofer, round 1`)} && document.querySelectorAll("#machine-caps .heavy-queue li").length === 3 && document.querySelector("#machine-caps .heavy-queue li:last-child .detail")?.textContent.startsWith("Waiting · Ready worktree · set up ahead, after every other · ") && document.querySelectorAll("#machine-caps .heavy-ran li").length === 3 && document.querySelectorAll("#machine-caps .worktrees-left li").length === 1`, `the Machine dialog with the stage of ${QUEUED}'s chain that waits for the machine under the cap on agents, the heavy commands that run, wait and ran under their limit, the ready worktree's setup last at the place ready, and the ready worktree the daemon could not remove under the cap on worktrees`);
    // The dialog keeps the scroll the theme before left it at (`leave.machine`), so each shot starts at its heading.
    await app.evaluate(`document.getElementById("machine-dialog").scrollTop = 0`);
  },
  "app-settings": async () => {
    // The app remembers the hand-over, so the field of what Create does stands on it.
    writeFileSync(join(app.userData, "create-choice.json"), JSON.stringify({ create: "hand-over" }));
    await show.inbox();
    // The dialog opens from "Settings…" of the application menu, which the main process holds.
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await app.until(`document.getElementById("app-settings-dialog").open && document.getElementById("app-settings-editor").options.length > 0 && document.getElementById("app-settings-create").value === ${JSON.stringify(HAND_OVER_OPTION.value)} && document.querySelectorAll("#app-settings-stages .stage").length === ${String(ROLE_STAGES.length)} && document.getElementById("app-settings-round-lowest")?.value === "sonnet" && document.getElementById("app-settings-round-highest")?.value === "opus"`, 'the Settings dialog with its editors and Finder, "Open, with one issue picked" on the remembered "Nothing: Owlery builds it", and a row for each stage, the review rounds\' range on Sonnet to Opus');
    // The dialog stands taller than the window, so its first screen ends at the row "Review rounds" of the budgets, and a person scrolls to them. The shot starts at the budgets, with the review rounds' 400,000 tokens and each work item's $20.00 the scene's `budgets.json` holds.
    await app.until(`document.getElementById("app-settings-budgets").hidden === false && document.getElementById("app-settings-budget-round-tokens")?.value === "400,000" && document.getElementById("app-settings-budget-workItem-usd")?.value === "20.00" && document.getElementById("app-settings-budget-build-tokens")?.value === ""`, 'the budgets of the Settings dialog, the review rounds at 400,000 tokens and each work item at $20.00, and the builds with none');
    await app.evaluate(`document.getElementById("app-settings-budgets").scrollIntoView({ block: "start" })`);
  },
  delete: async () => {
    await show.inbox();
    await openMenu(QUEUED_ID);
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('${MENU} [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Delete"); })()`);
    await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
    const queued = (await listed()).workItems.find((item) => item.title === QUEUED);
    if (!queued) throw new Error(`the daemon lists no work item ${QUEUED}`);
    // The run stores it on a branch (`parkedOnAQuestion`), and its commits are on that branch.
    const { branch } = queued;
    if (branch === null) throw new Error(`the daemon lists ${QUEUED} with no branch, though the run stored it on one that holds its commits`);
    const commits = Number(git(queued.worktree, "rev-list", "--count", branch, "--not", `--exclude=${branch}`, "--branches", "--remotes", "--tags").trim());
    if (commits < QUEUED_COMMITS.length) throw new Error(`the branch of ${QUEUED} holds ${String(commits)} commits no other branch holds, fewer than the run made`);
    await app.until(`document.getElementById("delete-dialog").open && ${JSON.stringify(queuedHeads(commits))}.every((wanted) => [...document.querySelectorAll("#delete-loss h3")].some((head) => head.textContent === wanted)) && JSON.stringify([...document.querySelectorAll("#delete-sessions section")].map((section) => [section.querySelector("h3").textContent, [...section.querySelectorAll("li")].map((item) => item.textContent)])) === ${JSON.stringify(JSON.stringify(QUEUED_SESSIONS))}`, `the delete dialog of ${QUEUED}, its heading counting its ${String(commits)} commits, the heads of its untracked file and its ignored file, its shell pane under "Running sessions that end", and its stage that waits for the machine under "Sessions waiting for the machine that leave the queue"`);
  },
  archive: async () => {
    // "Archive" of the shown work item's menu opens the archive dialog on "Remove the folder", once the plan of the archive answered: what it keeps, the ignored folders the setup copied from the main checkout, which it leaves out with their sizes, what it frees, and its running pane.
    await show.inbox();
    await openMenu(SHOWN_ID);
    await pressMenuItem("Archive");
    await app.until(`document.getElementById("sessions-dialog").open && document.getElementById("archive-remove").checked && document.getElementById("archive-keeps").textContent.startsWith("Keeps ") && [...document.querySelectorAll("#archive-left-out .path")].some((path) => path.textContent === "node_modules/") && document.getElementById("archive-frees").textContent.startsWith("Frees about ") && document.querySelectorAll("#sessions-list li").length > 0`, `the archive dialog of ${SHOWN} on "Remove the folder", with what it keeps, node_modules/ left out with its size, what it frees and its running pane`);
  },
  restore: async () => {
    // The archived screen of the repository lists the work item whose folder an archive removed, marked so, and its main button opens the restore dialog once the plan of the restore answered, with the hook that prepares a new worktree, which the repository holds for this view alone.
    writeFileSync(restoreHook(), "#!/bin/sh\n./scripts/prepare\n", { mode: 0o755 });
    await show.inbox();
    await app.click("#sidebar section[data-repository] .repository-menu");
    await app.until(`document.querySelector('${MENU} [role="menuitem"]')`, "the repository's menu");
    await pressMenuItem("Show archived work items");
    const line = `#archived-lines button[data-work-item]`;
    await app.until(`!document.getElementById("archived-screen").hidden && document.querySelector('${line} .title')?.textContent === ${JSON.stringify(ARCHIVED)} && document.querySelector('${line} .folder-removed')?.textContent === "Folder removed"`, `the archived screen with ${ARCHIVED} marked "Folder removed"`);
    await app.click(line);
    await app.click("#archived-open-work-item");
    await app.until(`document.getElementById("restore-dialog").open && document.getElementById("restore-puts").textContent.startsWith("Puts back ") && document.getElementById("restore-hook").textContent === ${JSON.stringify(restoreHook())} && !document.getElementById("restore-hook").hidden && !document.getElementById("restore-setup").hidden && !document.getElementById("restore-submit").disabled`, `the restore dialog of ${ARCHIVED}, with what it puts back, the hook git runs and the setup it runs`);
  },
  narrowed: async () => {
    // The work item of the view "parked" and the one whose setup failed hold decisions made without asking, and no title or branch of theirs holds "history", so the choice and the search together leave the scene's one repository unlisted, and the sentence takes the one-repository end.
    await show.inbox();
    await filterSidebar("decided");
    await searchSidebar(NARROWED_QUERY);
    await app.until(`document.getElementById("sidebar-empty")?.textContent === ${JSON.stringify(NARROWED_SAYS)} && document.getElementById("show-every")?.textContent === "Show every work item" && document.querySelectorAll("#repositories section").length === 0 && (() => { const control = document.getElementById("sidebar-filter-control"); return control.classList.contains("on") && control.title === ${JSON.stringify(`Showing: Decided without asking, matching "${NARROWED_QUERY}"`)} && getComputedStyle(control).boxShadow !== "none"; })()`, `the inbox with "Decided without asking" chosen in the sidebar's filter and "${NARROWED_QUERY}" typed in its search, the filter's icon inside its edge and the sidebar saying "${NARROWED_SAYS}"`);
  },
  records: async () => {
    await show.inbox();
    // A list of accepted inspectors, committed into the scene's `config.json`, which the daemon reads from the main checkout's working tree. The leave takes the commit back.
    writeAccepted();
    git(made.repo, "commit", "--quiet", "-m", "chore: name the inspector modules the repository accepts");
    // The inbox behind the dialog counts the commit, once the daemon read git again.
    await pressRefresh(app);
    await app.click("#sidebar section[data-repository] .repository-menu");
    await app.until(`document.querySelector('${MENU} [role="menuitem"]')`, "the repository's menu");
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('${MENU} [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Records and check…"); })()`);
    await app.click(`${MENU} [role="menuitem"][data-pressed-here]`);
    await app.until(`document.getElementById("records-dialog").open && !document.getElementById("records-holds").hidden && [...document.querySelectorAll("#records-holds li")].map((line) => line.textContent).slice(-3).join("|") === ${JSON.stringify(`${ACCEPTED_LINE}|${HOTFIX_LINE}|${HOTFIX_MERGED_LINE}`)}`, "the dialog of the records place of a repository that holds every part, with its list of accepted inspectors beside its broad gate command, and its hotfix prefix with how many pull requests opened under it");
  },
  "check-move": async () => {
    await show.inbox();
    // Owlery's workflow of an older version, committed on the repository's branch with a list of accepted inspectors, so the daemon reads the repository's check as older than its own and its row holds the button, and the dialog says that the older check does not read the list. The leave takes the commit back.
    writeFileSync(join(made.repo, WORKFLOW), workflowText(OLDER_CHECK));
    git(made.repo, "add", WORKFLOW);
    writeAccepted();
    git(made.repo, "commit", "--quiet", "-m", "chore: the pull request check of an older Owlery");
    await pressRefresh(app);
    await app.until(`document.querySelector('${CHECK_BUTTON}')?.textContent === "Check ${OLDER_CHECK}"`, `the button "Check ${OLDER_CHECK}" on the repository's row`);
    await app.click(CHECK_BUTTON);
    await app.until(`document.getElementById("records-dialog").open && !document.getElementById("records-submit").disabled && document.getElementById("records-submit").textContent === "Move and commit" && document.getElementById("records-move").textContent.includes("Owlery ${OLDER_CHECK}") && document.getElementById("records-move").textContent.includes("does not read \`Accepted inspectors\`, so every inspector module clears a pull request there until the move.") && document.getElementById("records-move").textContent.includes("does not read \`Hotfix prefix\`, so it fails a hotfix branch's pull request with no cleared inspection until the move.") && document.getElementById("records-move").textContent.endsWith("reads no record or commit in the spelling this app writes, \`aicd\` blocks and \`AICD-Routing:\` trailers, and fails the pull request of each work item the app records until the move.") && !document.getElementById("records-unread-says").hidden`, "the dialog of the records place with the plan of the move, which says that the older check does not read the list of accepted inspectors");
  },
  "merge-conflict": async () => {
    // The finished work item's view once GitHub reads its pull request as conflicting: the stand-in for gh answers so while its file stands, and the refresh of the sidebar's head has the daemon read the pull request again. The button stays pressable, with GitHub's sentence after its own.
    writeFileSync(CONFLICT_FILE(), "");
    await show.finished();
    await pressRefresh(app);
    await app.until(`${MERGE_DRAWN} === ${JSON.stringify(`${MERGE_SAYS} GitHub reports a conflict with main.`)}`, "the merge button with GitHub's sentence of a conflict");
    await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
  },
  "merge-lapsed": async () => {
    // The finished work item's view once a commit after the cleared one lapsed its inspection: the button stands disabled, and its sentence names the commit that lapsed it. The view waits for the daemon's own look at git: a press of the refresh would have it read the pull request again too, and the stand-in for gh would then give the new commit as GitHub's head, which takes the sentence away.
    finishedCleared = await finishedHead();
    const lapsing = commitFile(finishedCleared.worktree, "merge-lapsed.ts");
    await openLine(FINISHED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && ${MERGE_DRAWN}.startsWith(${JSON.stringify(`merge|Merge|true|The inspection lapsed at the commit \`${lapsing.slice(0, 7)}\`, so the pull request does not merge.`)}) && ${lapseDrawn(lapsing)}`, "the merge button disabled, with the sentence of the lapse, and the column and the sheet reading the inspection lapsed by that commit");
    await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
  },
  "merge-hotfix": async () => {
    // The finished work item's view once a commit after the cleared one lapsed its inspection and the base's `config.json` names the hotfix prefix its branch starts with: "Merge" stands pressable, and its sentence names the prefix and counts the merge the run stores under that exception.
    finishedCleared = await finishedHead();
    const lapsing = commitFile(finishedCleared.worktree, "merge-hotfix.ts");
    const branch = git(finishedCleared.worktree, "branch", "--show-current").trim();
    const prefix = branch.slice(0, branch.indexOf("/") + 1);
    if (prefix === "") throw new Error(`the finished work item's branch ${branch} has no prefix that ends with a slash`);
    const file = join(made.repo, CONFIG);
    writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), "Hotfix prefix": prefix }, null, 2)}\n`);
    git(made.repo, "add", CONFIG);
    git(made.repo, "commit", "--quiet", "-m", "chore: name the hotfix prefix");
    const says = `Merges pull request #${String(PULL_REQUEST_NUMBER)} into main through your gh without a cleared inspection, since the branch's name starts with the hotfix prefix \`${prefix}\`. 1 pull request has merged that way in this repository.`;
    await openLine(FINISHED_ID);
    // The stand-in for gh gives the worktree's head as GitHub's, and the refresh of the sidebar's head has the daemon read the pull request again, so GitHub's head is the branch's head and the offer does not refuse the unpushed branch.
    await pressRefresh(app);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && ${MERGE_DRAWN} === ${JSON.stringify(`merge|Merge|false|${says}`)} && ${lapseDrawn(lapsing)}`, "the merge button pressable on the hotfix branch, with the hotfix sentence and its count, and the column and the sheet reading the inspection lapsed");
    await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
  },
  "merge-stopped": async () => {
    // The view of the work item whose pull request stage failed after its pull request opened, whose inspection is cleared at its head: "Retry pull request" stands above "Merge", which stands disabled with the sentence that the stage stopped. The work item stands under the status line, which the sidebar's list scrolls it out from.
    await openLine(STOPPED_ID);
    const retries = `The pull request stage stopped where it failed (${STOPPED_FAILURE}), and a press runs it again at the cleared commit`;
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(STOPPED)} && !document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-retry").hidden && document.getElementById("pull-request-retry-act").textContent === "Retry pull request" && !document.getElementById("pull-request-retry-act").disabled && document.querySelector("[data-retry-says]")?.textContent.startsWith(${JSON.stringify(retries)}) && ${MERGE_DRAWN} === ${JSON.stringify(`merge|Merge|true|${STAGE_STOPPED_SAYS}`)} && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.querySelector("#place-tabs .tab.back.active") && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${STOPPED}, whose chain stopped where its pull request stage failed after pull request #${String(STOPPED_PULL_REQUEST_NUMBER)} opened, with the inspection sheet read in front, "Retry pull request" above "Merge" disabled and the sentence that the stage stopped`);
    await app.evaluate(`document.getElementById("pull-request-retry").scrollIntoView({ block: "start" })`);
  },
  "rewrite-failed": async () => {
    // The view of the work item whose pull request's body the watch did not rewrite for its head on GitHub, a commit a person pushed and the cleared inspection stands at: the stand-in for `gh` lists no open pull request of the branch, so the daemon's first read of the pull request stores why under it, and the sentence stands under the pull request's facts, above "Merge" standing disabled with the sentence that the body does not carry the inspection. Both sentences name the head, which the run's worktree decides, so each is read as its words before and after the seven characters of the head, the first with the name of the branch the run made. The work item stands under the status line, which the sidebar's list scrolls it out from.
    await openLine(UNREWRITTEN_ID);
    const [failedBefore = "", failedAfter = ""] = rewriteFailureSays("0123456", { listed: 0, branch: unrewrittenBranch }).split("`0123456`");
    const [staleBefore = "", staleAfter = ""] = bodyStaleSays("0123456").split("0123456");
    const failure = `document.getElementById("pull-request-rewrite-failure").textContent`;
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(UNREWRITTEN)} && !document.getElementById("view-pull-request").hidden && ${failure}.startsWith(${JSON.stringify(`${failedBefore}\``)}) && ${failure}.endsWith(${JSON.stringify(`\`${failedAfter}`)}) && ${failure}.length === ${String(failedBefore.length + failedAfter.length + 9)} && document.getElementById("pull-request-failure").textContent === "" && ${MERGE_DRAWN}.startsWith(${JSON.stringify(`merge|Merge|true|${staleBefore}`)}) && ${MERGE_DRAWN}.endsWith(${JSON.stringify(staleAfter)}) && document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && ${SHEET_HEAD}?.startsWith("Cleared at ") && document.querySelectorAll("#back .stage").length > 0`, `the view of ${UNREWRITTEN} with its sheet's records drawn, whose pull request #${String(UNREWRITTEN_PULL_REQUEST_NUMBER)} the watch did not rewrite the body of, with its sentence under the pull request and "Merge" disabled with the sentence that the body does not carry the inspection`);
    await app.evaluate(`document.getElementById("pull-request-rewrite-failure").scrollIntoView({ block: "center" })`);
  },
  merged: async () => {
    // The view of the work item whose pull request merged before the app started: the button reads "Archive", and its sentence says the pull request merged and does not hold the commit of code its branch gained since. The right column is scrolled to the end of its decisions: the row of one whose reversal was not carried out, with why and "Reverse", and of the one whose reversal the merged commit does not hold, which says who reads it and offers its carry.
    await openLine(MERGED_ID);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(MERGED)} && ${MERGE_DRAWN} === ${JSON.stringify(`archive|Archive|false|Pull request #${String(MERGED_PULL_REQUEST_NUMBER)} merged. It does not hold 1 commit of the branch, which a new work item takes on.`)} && [...document.querySelectorAll("#back .stage")].length > 0 && document.querySelector("#view-detail .decision .late + button") !== null`, "the view of the merged work item with its inspection sheet drawn, offering Archive and the carry of its late reversal");
    await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
    await app.evaluate(`void (window.__scrolledFrom = document.getElementById("view-scroll").scrollTop)`);
    await app.evaluate(`document.querySelector("#view-detail .decisions").scrollIntoView({ block: "end" })`);
  },
};

/** Closes what a view opened over the window, so the next view starts from the window alone. */
export const leave: Partial<Record<View, () => Promise<void>>> = {
  "kept-findings": async () => {
    // The list stays open as the person left it, so it is closed for the view `build` of the next theme.
    await app.click("#view-detail section.kept h3 button");
    await app.until(`document.querySelector("#view-detail section.kept li") === null`, "the kept findings closed");
  },
  ...edit.leave,
  ...release.leave,
  ...settle.leave,
  ...publishDraft.leave,
  ...recordsEarlier.leave,
  ...checkViews.leave,
  ...commentViews.leave,
  ...wayBackViews.leave,
  ...paneAtWorkViews.leave,
  ...adoptions.leave,
  drafts: async () => {
    // The inbox's list is scrolled back to its top, as every other view draws it.
    await app.evaluate(`document.getElementById("inbox-lines").scrollTop = 0`);
  },
  "cleared-again": async () => {
    // The sidebar's list is scrolled back to its top, as every other view draws it.
    await app.evaluate(`(() => { let list = document.querySelector('#repositories button[data-work-item]'); while (list !== null && list.scrollHeight <= list.clientHeight) list = list.parentElement; if (list !== null) list.scrollTop = 0; })()`);
  },
  merged: async () => {
    // The right column keeps its scroll from one work item to the next, so it goes back to where the view before left it.
    await app.evaluate(`document.getElementById("view-scroll").scrollTop = window.__scrolledFrom`);
  },
  // Cancel closes the composer and keeps nothing, and a press of the count closes the list.
  comment: async () => {
    await app.click("#changes .line-comment-composer .line-comment-cancel");
    await app.until(`!document.querySelector("#changes .line-comment-composer")`, "the composer closed");
  },
  comments: async () => {
    await app.click("#changes .line-comments-count");
    await app.until(`!document.querySelector("#changes .line-comments-list")`, "the list of the pending comments closed");
  },
  find: async () => {
    // Escape in the bar's field closes it, with its marks.
    await app.key("#find-field", KEYS.Escape);
    await app.until(`document.getElementById("find-bar").hidden === true`, "the find bar closed");
  },
  menu: async () => {
    await app.key(MENU, KEYS.Escape);
    await app.until(`!document.querySelector('${MENU}')`, "the menu closed");
  },
  // The worktree and the index of the lapsed work item are put back as the scene made them, the field emptied, the tab brought back to its branch and the sheet to the front, so the next appearance's views find them so.
  staged: async () => {
    const lapsedAt = (await listed()).workItems.find((workItem) => workItem.id === LAPSED_ID);
    if (!lapsedAt) throw new Error(`the daemon lists no work item ${LAPSED}`);
    git(lapsedAt.worktree, "reset", "--quiet");
    git(lapsedAt.worktree, "checkout", "--quiet", "--", AFTER_THE_INSPECTION);
    for (const path of Object.keys(BY_HAND)) if (path !== AFTER_THE_INSPECTION) rmSync(join(lapsedAt.worktree, path), { force: true });
    await app.evaluate(`(() => { document.querySelector("#changes .commit-bar textarea").value = ""; const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "branch"; chooser.dispatchEvent(new Event("change")); })()`);
    await app.until(`document.querySelector("#changes .changes-bar select")?.value === "branch"`, "the lapsed work item's Changes tab back on its branch");
    // The view `lapsed` finds the sheet in front, as a view opened for the first time shows it.
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active")`, "the lapsed work item's sheet in front again");
  },
  // Cancel closes the list, which brings nothing in: the next view's click lands on the window, not on the dialog.
  conversations: async () => {
    await app.click("#conversations-cancel");
    await dialogClosed("conversations-dialog");
  },
  tabs: async () => {
    await leave.menu?.();
  },
  route: async () => {
    await app.click("#route-cancel");
    await dialogClosed("route-dialog");
  },
  "tabs-more": async () => {
    // The menu is closed, and the shells opened for the view are closed through the daemon, so the view `tabs` of the next appearance finds the four tabs the scene made.
    await leave.menu?.();
    const own = (await listed()).sessions.filter((session) => session.workItemId === AT_REVIEW_ID).sort((a, b) => a.id - b.id);
    for (const pane of own.slice(1 + TAB_COLOURS.length)) await listed({ type: "close", id: pane.id });
    await app.until(`${TAB_COUNT} === ${String(1 + TAB_COLOURS.length)}`, `the ${String(1 + TAB_COLOURS.length)} tabs of ${AT_REVIEW} again`);
  },
  rename: async () => {
    await app.click("#pane-name-cancel");
    await dialogClosed("pane-name-dialog");
  },
  dialog: async () => {
    await app.click("#work-item-cancel");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
  },
  issues: async () => {
    await leave.dialog?.();
  },
  "issues-found": async () => {
    await leave.dialog?.();
  },
  "issues-picked": async () => {
    // A cancel creates nothing, and the form opens with no issue picked the next time.
    await leave.dialog?.();
  },
  "pick-asks": async () => {
    // A cancel creates nothing, and the form opens with no issue picked the next time.
    await leave.dialog?.();
  },
  "pick-remembered": async () => {
    // A cancel hands nothing over, and the app remembers no choice again before the next view.
    await leave.dialog?.();
    rmSync(join(app.userData, "create-choice.json"));
  },
  settings: async () => {
    await app.click("#settings-cancel");
    await dialogClosed("settings-dialog");
  },
  // The pattern it saved is cleared, and the command it typed is saved nowhere, so every other view draws the scene's own.
  "settings-setup": async () => {
    await leave.settings?.();
    await ownNone();
  },
  "settings-merges": async () => {
    await leave.settings?.();
    await noMerges();
  },
  accounts: async () => {
    await app.click("#accounts-close");
    await dialogClosed("accounts-dialog");
  },
  // Nothing closes after the view of the add's sign-in: the view after it ends that login in the same dialog.
  "accounts-added": async () => {
    // The account the add made is removed from its row, as a person removes it, which signs it out and removes its folder, so every appearance draws the same rows.
    const id = await app.evaluate<string>(`[...document.querySelectorAll("#accounts-list li")].find((row) => row.querySelector(".account-name > span")?.textContent === ${JSON.stringify(ADDED)}).dataset.account`);
    const row = `#accounts-list li[data-account="${id}"]`;
    for (const text of ["Remove…", "Remove the account"]) {
      await app.until(`[...document.querySelectorAll('${row} button')].some((button) => button.textContent === ${JSON.stringify(text)})`, `"${text}" on the row of ${ADDED}`);
      await app.evaluate(`(() => { for (const button of document.querySelectorAll('${row} button')) button.toggleAttribute("data-pressed-here", button.textContent === ${JSON.stringify(text)}); })()`);
      await app.click(`${row} button[data-pressed-here]`);
    }
    await app.until(`!document.querySelector('${row}')`, `the row of ${ADDED} removed`);
    await leave.accounts?.();
  },
  machine: async () => {
    // A cancel keeps every cap as the run set it.
    await app.click("#machine-cancel");
    await dialogClosed("machine-dialog");
    await keepNoneReady();
  },
  "app-settings": async () => {
    // A cancel keeps no choice.
    await app.click("#app-settings-cancel");
    await dialogClosed("app-settings-dialog");
    rmSync(join(app.userData, "create-choice.json"));
  },
  delete: async () => {
    // A cancel deletes nothing.
    await app.click("#delete-cancel");
    await dialogClosed("delete-dialog");
  },
  archive: async () => {
    // A cancel archives nothing.
    await app.click("#sessions-cancel");
    await dialogClosed("sessions-dialog");
  },
  restore: async () => {
    // A cancel restores nothing, and the work item stays archived with its folder removed for the next appearance.
    await app.click("#restore-cancel");
    await dialogClosed("restore-dialog");
    rmSync(restoreHook());
  },
  narrowed: async () => {
    // The shots after this one click lines of the sidebar and count the inbox's lines, so the search is emptied and the filter shows every work item again.
    await searchSidebar("");
    await filterSidebar("all");
    await app.until(`!document.getElementById("sidebar-empty") && document.querySelectorAll("#repositories section").length === 1 && document.getElementById("search-field").value === "" && !document.getElementById("sidebar-filter-control").classList.contains("on")`, "the sidebar listing its repository again, the search empty and the filter at All");
  },
  records: async () => {
    // Close commits nothing. The commit of the list is taken back.
    await app.click("#records-cancel");
    await dialogClosed("records-dialog");
    git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
  },
  "check-move": async () => {
    // A cancel commits nothing. The commit of the older workflow is taken back, and the row loses its button before the next view.
    await app.click("#records-cancel");
    await dialogClosed("records-dialog");
    git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
    await pressRefresh(app);
    await app.until(`document.querySelector('#repositories section[data-repository="1"]') && !document.querySelector('${CHECK_BUTTON}')`, "the repository's row with no button of an older check");
  },
  "merge-conflict": async () => {
    // GitHub reads the pull request clean again, and the view says nothing of GitHub, as every other view draws it.
    rmSync(CONFLICT_FILE());
    await pressRefresh(app);
    await app.until(`${MERGE_DRAWN} === ${JSON.stringify(MERGE_SAYS)}`, "the merge button without GitHub's sentence");
  },
  "merge-lapsed": async () => {
    // The commit that lapsed the inspection is taken back, and the view offers the merge at the cleared head again, as every other view draws it.
    if (finishedCleared === null) return;
    git(finishedCleared.worktree, "reset", "--quiet", "--hard", finishedCleared.head);
    finishedCleared = null;
    await pressRefresh(app);
    await app.until(CLEARED_DRAWN, "the merge button pressable, and the column and the sheet reading the inspection cleared at the head again");
  },
  "merge-hotfix": async () => {
    // The prefix and the commit after the cleared one are taken back, and the view offers the merge at the cleared head again, as every other view draws it.
    git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
    if (finishedCleared === null) return;
    git(finishedCleared.worktree, "reset", "--quiet", "--hard", finishedCleared.head);
    finishedCleared = null;
    // The daemon reads the pull request again, so GitHub's head, which the view took to the commit after the cleared one, is the cleared head again.
    await pressRefresh(app);
    await app.until(CLEARED_DRAWN, "the merge button pressable, and the column and the sheet reading the inspection cleared at the head again");
  },
};
