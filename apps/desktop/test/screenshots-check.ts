// Views of the screenshot run on a check of the finished work item's pull
// request. `merge-check` (#1795) shows "Merge" standing disabled while the
// check the base names in `Test runner` did not pass: it commits on `main` a
// `config.json` that names a check the stand-in for `gh` does not list, and
// presses the sidebar's refresh, and its leave takes that commit back.
// `check-failed` shows a failed check's output in a
// work item's view (#70, `frame/design.md` *Scope* item 7 and P10), apart from
// ./screenshots-views.ts, which stands near its limit of lines. While the file
// `sample-gh.check-failed` stands in the daemon's run folder, the stand-in for
// `gh` (fixtures/sample-gh/gh) reads the finished work item's pull request
// with its check `records` failed at its head, and answers the daemon's reads
// of what GitHub gives of that failure with a text of its own, so no call
// reaches GitHub. The view puts the file there, presses the sidebar's
// refresh, so the daemon reads the pull request again, stores the failure's
// event and reads its output, and presses the row's "Show output", the way
// the view `merge-conflict` changes what GitHub reads. Its leave removes the
// text the daemon kept and presses "Show output" again, so the daemon's
// refusal stands under the row, then takes the file back and presses the
// refresh again, so every other view draws the pull request whose checks
// passed, as the scene stores it.
// `inspection-apart` and `inspection-apart-line` (#1542) show what a cleared
// work item says once GitHub's check `inspection` failed at its pull request's
// head, in its view and on its line of the inbox. While the file
// `sample-gh.inspection-failed` stands in the daemon's run folder, the
// stand-in reads that commit status failed there, with a description that is
// the run's title. Each view puts the file there and presses the refresh, and
// waits for the title, which the daemon reads after the line's words. Its
// leave takes the file back and presses the refresh, so the check reads passed
// again.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CHECK_OUTPUT_FOLDER } from "../src/daemon/check-output";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import { CHECK_OUTPUT_SHOWS } from "../src/renderer/view/facts";
import { APART_LINE, APART_NOTE, APART_PLACE, checkFailedSays } from "../src/renderer/view/inspection-apart";
import { testRunnerHeldSays, testRunnerRow } from "../src/shared/test-runner-says";
import { pressRefresh } from "./refresh-press";
import { git } from "./repositories";
import { app, made } from "./screenshots-app";
import { FINISHED, PULL_REQUEST_NUMBER, WORK_ITEMS } from "./screenshots-scene";

/** The views this file draws. */
type CheckView = "merge-check" | "check-failed" | "inspection-apart" | "inspection-apart-line";

/** The check the view `merge-check` has the base name, which the stand-in for gh lists on no pull request. */
const NAMED = "suite";
const CONFIG = "agentory/config.json";
/** Whether the merge button of the view's pull request stands disabled, and its sentence. */
const OFFER = `[document.getElementById("pull-request-act").disabled, document.querySelector("#pull-request-offer [data-pull-request-says]").textContent]`;

/** The file whose presence has the stand-in for gh read the check `records` failed at the finished work item's pull request's head. */
export const FAILED_FILE = (): string => join(app.userData, "run", "sample-gh.check-failed");
const FINISHED_ID = WORK_ITEMS.findIndex(({ title }) => title === FINISHED) + 1;
/** The row of the failed check in the view's pull request section. */
const ROW = "#pull-request-list li.failed-check";
/** The daemon's refusal of a read of the failure's text once the text it kept is gone (`src/daemon/check-output.ts#checkOutputAnswer`). */
const GONE = 'Owlery no longer keeps the text of the failed check "records".';

/** The text the daemon composes of what the stand-in gives of the failure: the annotation at the level `failure`, then the log of the failed steps with the terminal's colour codes taken out (`src/daemon/check-output.ts#readCheckOutput`). */
export const CHECK_FAILED_TEXT = [
  ".github:1: Process completed with exit code 1.",
  "",
  "records\tCheck the records\t2026-12-15T09:12:03.4512345Z ##[group]Run node scripts/check-records.mjs",
  'records\tCheck the records\t2026-12-15T09:12:04.1023456Z agentory/threads/1797300000-export-the-history/gaps.md: the table under "Not verified" names no one who must answer its first row',
  "records\tCheck the records\t2026-12-15T09:12:04.1034567Z 1 record refused",
  "records\tCheck the records\t2026-12-15T09:12:04.2045678Z ##[error]Process completed with exit code 1.",
  "",
].join("\n");

/** Whether a call the stand-in noted is one of the daemon's reads of what GitHub gives of the failure: the check runs of its name at a commit, the check run's annotations, and the log of its failed steps. */
export function readsTheFailure(call: string): boolean {
  return /^api repos\/owner\/project\/commits\/[0-9a-f]{40}\/check-runs\?check_name=records&/u.test(call) || call.startsWith("api repos/owner/project/check-runs/21/annotations?") || call.startsWith("run view --job 21 --log-failed ");
}

/** The file whose presence has the stand-in for gh read the commit status `inspection` failed at the finished work item's pull request's head. */
const APART_FILE = (): string => join(app.userData, "run", "sample-gh.inspection-failed");
/** The description the stand-in gives of that status, which is the failed run's title. */
const APART_TITLE = "1 refusal: gaps.md names no one who must answer its first row";
/** The sentence of the failed check with its title, under the head of the view's foot and under the places of the approval line. */
const APART_SAYS = checkFailedSays(APART_TITLE);
/** The merge button's sentence while the two answers stand apart, up to what GitHub and the reviews add. */
const APART_MERGE = `Merges pull request #${String(PULL_REQUEST_NUMBER)} into main through your gh, at the head where the inspection is cleared. ${APART_SAYS}.`;
/** The finished work item's line of the inbox. */
const LINE = `#inbox-lines button[data-work-item="${String(FINISHED_ID)}"]`;

/** Opens the finished work item's view and has the daemon read its check `inspection` failed, until the view says the sentence with the run's title under its cleared head. */
async function openApart(): Promise<void> {
  writeFileSync(APART_FILE(), "");
  await app.click(`#repositories button[data-work-item="${String(FINISHED_ID)}"]`);
  await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${FINISHED} with its inspection sheet drawn`);
  await pressRefresh(app);
  await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.getElementById("view-inspection-why").textContent === ${JSON.stringify(APART_SAYS)}`, "the check's sentence with its title under the cleared head of the view's foot");
}

/** Whether a call the stand-in noted is one of the daemon's reads of the failed check `inspection`: the check runs of its name at a commit, and the commit's statuses. */
export function readsTheInspectionFailure(call: string): boolean {
  return /^api repos\/owner\/project\/commits\/[0-9a-f]{40}\/(?:check-runs\?check_name=inspection&|status\?)/u.test(call);
}

/** The ways to the front and back of the views. */
export const checkViews: { show: Record<CheckView, () => Promise<void>>; leave: Partial<Record<CheckView, () => Promise<void>>> } = {
  show: {
    "merge-check": async () => {
      // The finished work item's view once the base names the check that runs the suite and the daemon read the pull request again: "Merge" stands disabled at the cleared head, its sentence names the check and that GitHub does not list it, and the inspection's record on the sheet holds the check's row.
      const file = join(made.repo, CONFIG);
      writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), [TEST_RUNNER_KEY]: NAMED }, null, 2)}\n`);
      git(made.repo, "add", CONFIG);
      git(made.repo, "commit", "--quiet", "-m", "chore: name the check that runs the suite");
      // The sheet asks for its records as it comes in front, so another screen stands first.
      await app.click("#nav-inbox");
      await app.click(`#repositories button[data-work-item="${String(FINISHED_ID)}"]`);
      await pressRefresh(app);
      await app.until(`(() => { const [disabled, says] = ${OFFER}; return disabled && says === ${JSON.stringify(testRunnerHeldSays(NAMED, "absent"))}; })()`, "the merge button disabled, with the sentence of the named check");
      // The merge is delegated to Owlery, whose hold says the same sentence, and the view says it once.
      await app.until(`document.getElementById("pull-request-held").textContent === ""`, "the sentence of the hold once");
      await app.until(`document.getElementById("back").textContent.includes(${JSON.stringify(testRunnerRow(NAMED).replaceAll("`", ""))})`, "the named check's row on the inspection sheet");
      await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
    },
    "check-failed": async () => {
      // The finished work item's view once the daemon read its check failed and kept what GitHub gave of the failure: the row opens with the box that picks it for the hand to the crafter (#72) and ends with "Show output", and its press draws the text under the row.
      writeFileSync(FAILED_FILE(), "");
      await app.click(`#repositories button[data-work-item="${String(FINISHED_ID)}"]`);
      await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(FINISHED)} && [...document.querySelectorAll("#back .stage")].length > 0`, `the view of ${FINISHED} with its inspection sheet drawn`);
      await pressRefresh(app);
      await app.until(`[...document.querySelectorAll("${ROW} button")].some((button) => button.textContent === ${JSON.stringify(CHECK_OUTPUT_SHOWS)})`, "the failed check's row with Show output");
      await app.evaluate(`[...document.querySelectorAll("${ROW} button")].find((button) => button.textContent === ${JSON.stringify(CHECK_OUTPUT_SHOWS)}).click()`);
      await app.until(`document.querySelector("${ROW} .check-output")?.textContent === ${JSON.stringify(CHECK_FAILED_TEXT)}`, "the failure's text under the failed check's row");
      await app.evaluate(`document.querySelector("${ROW}").scrollIntoView({ block: "start" })`);
    },
    "inspection-apart": async () => {
      // The view's right column with its foot's sentence, the row of the failed check and "Merge" pressable under the sentence that names the check and its title.
      await openApart();
      await app.until(`document.querySelector("${ROW} .name")?.textContent === "inspection" && !${OFFER}[0] && ${OFFER}[1].startsWith(${JSON.stringify(APART_MERGE)})`, "the failed row of the check inspection and the pressable merge button with the check's sentence");
      await app.evaluate(`document.getElementById("pull-request-offer").scrollIntoView({ block: "end" })`);
    },
    "inspection-apart-line": async () => {
      // The inbox with that work item's line picked, which waits for the person, and the preview beside it with the inspector's place of the approval line waiting.
      await openApart();
      await app.click("#nav-inbox");
      const words = `document.querySelector('${LINE} .mark')?.title`;
      await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector('${LINE}')?.classList.contains("selected") && document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(APART_LINE)} && document.querySelector('${LINE} .mark')?.dataset.inspection === "cleared" && ${words}.endsWith(${JSON.stringify(APART_PLACE)}) && document.querySelector("#inbox-screen .mark-slot").textContent === ${words}`, "the line that says the check failed, its lit mark and the preview's words");
      await app.until(`document.querySelector('#inbox-preview-detail section.approval .place[data-role="inspector"] .note')?.textContent === ${JSON.stringify(APART_NOTE)} && document.querySelector("#inbox-preview-detail section.approval > .under")?.textContent === ${JSON.stringify(`Inspector: ${APART_SAYS}`)}`, "the inspector's place that waits and the check's sentence under the places");
      await app.evaluate(`document.querySelector('${LINE}').scrollIntoView({ block: "nearest" })`);
      await app.evaluate(`document.querySelector("#inbox-preview-detail section.approval > .under").scrollIntoView({ block: "nearest" })`);
    },
  },
  leave: {
    "inspection-apart": async () => {
      // GitHub reads the check passed again, so every other view draws the finished work item cleared with its checks passed.
      rmSync(APART_FILE());
      await pressRefresh(app);
      await app.until(`document.getElementById("view-inspection-why").textContent === "" && !document.querySelector("${ROW}") && document.getElementById("pull-request-checks").textContent === "Checks passed" && !document.getElementById("pull-request-offer").textContent.includes("failed on GitHub")`, "the view with the check inspection passed again");
    },
    "inspection-apart-line": async () => {
      // The lists are scrolled back to their tops, as every other view draws them.
      await app.evaluate(`(() => { document.getElementById("inbox-lines").scrollTop = 0; for (let at = document.getElementById("inbox-preview-detail"); at !== null; at = at.parentElement) at.scrollTop = 0; })()`);
      // The check passes again. The inbox is the screen in front, so its line and its preview are what is read.
      rmSync(APART_FILE());
      await pressRefresh(app);
      await app.until(`(() => { const line = document.querySelector('${LINE}'); return line?.querySelector(".says")?.textContent !== ${JSON.stringify(APART_LINE)} && !line?.querySelector(".mark")?.title.endsWith(${JSON.stringify(APART_PLACE)}) && !document.getElementById("inbox-preview-detail").textContent.includes("failed on GitHub"); })()`, "the line and the preview with the check inspection passed again");
    },
    "merge-check": async () => {
      // The base names no check again, so the view offers the merge at the cleared head, as every other view draws it.
      git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
      await pressRefresh(app);
      await app.until(`!${OFFER}[0]`, "the merge button pressable again, with no named check");
    },
    "check-failed": async () => {
      // Once the text the daemon keeps of the failure is gone, a press of "Show output" is refused, and the refusal stands under the row in the daemon's words.
      rmSync(join(app.userData, "run", CHECK_OUTPUT_FOLDER, String(FINISHED_ID)), { recursive: true, force: true });
      await app.evaluate(`[...document.querySelectorAll("${ROW} button")].find((button) => button.textContent === ${JSON.stringify(CHECK_OUTPUT_SHOWS)}).click()`);
      await app.until(`document.querySelector("${ROW} .check-says")?.textContent === ${JSON.stringify(GONE)} && !document.querySelector("${ROW} .check-output")`, "the daemon's refusal under the failed check's row, in place of the text");
      // GitHub reads the check passed again, so the event clears and the view draws the checks as every other view draws them.
      rmSync(FAILED_FILE());
      await pressRefresh(app);
      await app.until(`!document.querySelector("${ROW}") && document.getElementById("pull-request-checks").textContent === "Checks passed"`, "the pull request's checks passed again");
    },
  },
};
