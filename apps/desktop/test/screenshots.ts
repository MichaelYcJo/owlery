// What the screenshot command captures and where it writes: the themes a run
// was asked for, the file of each view in each theme and appearance, the
// folder of the run, the size a PNG file says it has, and the pane of a work
// item the run feeds its agent's events to. The run itself is
// test/screenshots.test.ts.
import { join, resolve } from "node:path";
import { APPEARANCES, type Appearance, lookChoice, THEMES, type Theme } from "../src/shared/appearance";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { WorkItem, WorktreeSetup } from "../src/shared/protocol-work-item";
import { CASE_MS } from "../scripts/state-bound.mjs";

/** The views a run captures, in the order it draws them: the summary, which leads with the finished work item's inspection, given since the look the run took, and the lapsed work item's, lapsed since, the inbox, with the line of the work item whose chain's stage waits for the machine, the line of the work item whose route took no inspection, the line of the work item made on "Direct, no records", whose inspection's place draws nothing and says that its route takes no inspection, the line of the work item whose branch took another work item's unmerged commit, which waits and says so, and the line of the cleared work item whose delegated merge waits for a release that closes, which names that release and which the list is scrolled to, beside the two lines of the request handed over from two issues, each waiting for answers, the sidebar's "Questions" counting that request, and the preview of the work item that needs the person, whose setup says it ran ahead in a worktree the repository kept ready, the inbox scrolled to its last group, the draft releases the stand-in for gh gives the repository, three rows, the second of a release with no title, under the group of the cases failing on this machine, which holds the one case the broad gate's runs the scene keeps failed on two branches, with "Copy issue" alone, the dialog that publishes the first draft, with the note composed from the changelog fragments of two pull requests, the question screen at that request, with a route question and a question of a model of the one and two questions of the framer's of the other, the view of the work item that needs the person, whose line and view show the issue it was picked from, the find bar over that view's pane in front with the matches of a word its lines hold, the view of the work item parked with questions, the view of the request's first work item, whose batch waits for the person's answers and whose section leads to the question screen, the view of the finished work item, whose inspection holds and whose pull request's checks passed, that view with its proofer's place pressed, so its sheet marks the proofer's stages and its commits light the rounds' marks, and with round 1's record shown under that round's line, that view with its Changes tab in front on its branch, scrolled to its file of Korean lines, with the count of its three pending line comments and the send at the bar's end and the cards of the two comments on that file under their lines, that view with the composer of a line comment open under a span of two of those lines, that view with the list of its three pending comments on two files open at the bar's end, one of them in Korean, that view with the place of the finding its round 1 left pressed on its sheet, so the tab shows the file as the round read it at the finding's line over the diff of the commit that fixed it, that view with its Files tab in front and its Korean file typed into, so the head shows the unsaved mark, the message field and "Save", the view of the work item whose agent is at work, with a file of its Files tab drawn read-only under the sentence of what holds it, the view of the work item that runs a workflow of its repository's own with another workflow file of it open in its Files tab, which the loaders refuse, so the head says their sentence and the refused stage's line is marked, the view of the work item whose inspection a later commit lapsed, whose pull request section says that the pull request does not open, naming the commit that lapsed the inspection, with "New inspection" beside the sentence, the inbox's preview of that work item, opened from that view, with its commits scrolled into view, which mark the commit its round read, the commit its gate's run and its inspection name, with the parted inspection's place, and the commit that lapsed it, that work item's view with its Changes tab in front on the changes not staged, a file changed and a file untracked, each with its staging controls, and the commit bar, whose place of the way back says that a commit after the cleared one lapsed the inspection and offers "New inspection" after it (#66), that tab on the staged changes after the changed file's hunk was staged, with a message typed in the commit bar and the same place of the way back, that tab on the changes not staged with a submodule whose files changed and those files under it, that work item's delete dialog, which names the submodule that goes with the folder, the view of the work item whose inspection a commit by hand lapsed and the way back cleared again, opened to its sheet, which shows the earlier inspection above the record with the commit by hand made outside the chain and what its way back cost (#66), the view of the work item whose head holds a cleared inspection and which stores no pull request, whose pull request section offers "Open pull request" with the sentence that names the cleared commit, the view of the work item on a branch whose name starts with the hotfix prefix, whose pull request section offers "Open pull request" with the sentence that names the prefix and how many pull requests opened that way in the repository, the view of the work item made on "Review only", whose approval line holds the crafter's and the proofer's places with the framer's and the inspector's skipped and says the route after its heading, the view of the work item made on "Inspection only", whose line holds the crafter's and the inspector's places with the framer's and the proofer's skipped, the view of the work item whose workflow runs the skeleton `inspection-alone` and whose routing holds the whole Owl Chain's rows, whose chain stopped on that routing and whose line holds the crafter's and the inspector's places with the framer's and the proofer's skipped, the view of the work item made on "Direct, no records", which draws no approval line and whose foot says that its route takes no inspection, the view of the work item whose route the orchestrator judged direct, whose approval line holds the crafter's place with the framer's, the proofer's and the inspector's skipped after the words "Direct, left to your look", whose foot says that the person's look decides it is done, and which lists the step left for that look with "Mark taken", the view of the work item whose frame stage failed, whose approval line marks the framer's place failed with the stage's failure under it, the view of the work item whose build of phase 2 failed, whose approval line marks the crafter's place failed with the stage's failure under it, and which lists the step its first phase's build left and, first under its decisions, the heavy decision a ruling of its second phase's build took, with "Heavy:" and its reason, that view with the list of its two kept findings open under its decisions, the view of the work item whose branch took another work item's unmerged commit, whose right column says after its approval line the whole sentence of that commit and how to take that work, the view of the work item whose setup failed, scrolled until its setup is the last thing in its right column, the view of the work item whose chain's stage waits for disk space, the view of the work item whose build waits for two issues no work item holds, with the dialog of "Start without…" open over it, the view of the work item whose chain's stage waits for the machine, whose Claude Code pane an earlier daemon ran and whose agent was working when it ended, listed again from its pane record with its offer to resume over its screen, which says that work was cut (#61), the dialog of the repository's conversations that work item's pane bar opens, with the row of the main checkout picked (#61), a work item's menu, the route dialog of the work item made on "Review only", opened from its menu's "Route…" on that route with the hints of its fields, the view of the work item at review, whose tabs a person marked green, blue and pink and one of which a person renamed, with the menu of its blue tab open, the dialog that renames that tab, opened from that menu, that work item with shells opened until its panes' tabs are wider than their part of the strip, scrolled to the strip's start, with the menu of "More tabs" open (#1207), the view of the work item at work with a second Claude Code pane whose session ended its turn beside an agent, so both tabs carry the working mark, and the dialog a press of that pane's "×" opens, which names the agent (./screenshots-pane-at-work.ts), the "New work item" form with "Review only" chosen, the "New work item" form listing a repository's issues, with the focus in "Issue" and its first issue highlighted, which the view's work item carries, the form with a word typed that no listed issue holds and the issue GitHub's search found for it under "Found on GitHub", the form with both listed issues picked, each under the field with its button that takes it out, "Name", "Branch" and "Open" hidden and the main button reading "Create 2 work items", the form with one issue picked, asking what Create does, with "Open" on its question, the question's sentence and the unchecked box under it, the form with one issue picked and the remembered "Nothing: Owlery builds it" in "Open" with its sentence and the remembered sentence under it, and "Name" and "Branch" hidden, the repository's settings with the account's field and the box that keeps a worktree ready ticked, with the command `.worktreesetup` holds and the sentence that the ready worktree waits to be set up, the same settings scrolled to the setup of the person's own, a command and a pattern typed and the approval's box clear, the Accounts dialog, the Accounts dialog with the sign-in pane of the account "Add an account" adds while its login runs, the Accounts dialog with the row that login named once it ended, the usage panel open over the usage meter with the parked work item's view in front, so the account the scene hands over stands first, in front, with its two limit values and its pane and no refresh (./screenshots-usage.ts), the Machine dialog, which lists that stage under its cap on agents and the ready worktree's setup waiting at the place `ready` after the heavy commands that run and wait, the app's Settings dialog, opened from the application menu, with "Open, with one issue picked" on the remembered "Nothing: Owlery builds it", the delete dialog of the work item whose stage waits for the machine, whose branch holds the 39 commits the run makes there and the commits of its records, which no other branch holds, the archive dialog of the work item that needs the person, opened from its menu on "Remove the folder", with what the archive keeps, the ignored folders the setup copied, which it leaves out with their sizes, what it frees and its running pane, the restore dialog of the work item an archive removed the folder of before the views, opened from the main button of the repository's archived screen, whose line ends in "Folder removed", the inbox with "Decided without asking" chosen in the sidebar's filter and "history" typed in its search, which together leave the scene's one repository unlisted, so the sidebar says so and the filter's icon stands inside its edge, the dialog "Records and check" of the repository, which holds every part, opened from its menu once the run commits a list of accepted inspectors into its `config.json`, so the dialog shows the list beside the broad gate command, and the hotfix prefix with how many pull requests opened under it, the dialog of the records place moving the check, opened from the button the repository's row holds once the run commits Owlery's workflow of an older version and that list, with that row beside it, so the dialog says that the older check reads neither the list nor the hotfix prefix, and last the dialog of the repository's shared workflows, opened from its menu once the run commits a copy of a source repository's inspector module: with that copy's newer version and its update, the field of a source's address and what the repository's own files are adopted by, then with the plan of that update, which marks each line it removes and adds, then with the source's listing of its workflow, which takes the module with it, the module and a workflow the loaders refuse, then with the three repositories GitHub's search finds by the mark for the words typed, each with its description, stars and last push and the third archived, answered again from the answer the daemon kept with the time GitHub gave it, then with the listing of a source at its GitHub address, once the run commits a list of accepted inspectors that leaves out its module, whose workflow and module each say how many copies GitHub counts in other repositories and which, and that the list leaves the module out, answered again from the count the daemon kept with the time GitHub counted it, and last with the repository at a GitHub address and with a module of its own, once the run gives it that remote and commits the module, which says the repository does not carry the mark and shows what "Mark for search…" sets, waiting for "Add the topic"; and last the finished work item's view once the stand-in for gh reads its pull request as conflicting, with "Merge" pressable and GitHub's sentence after its own, and once a commit after the cleared one lapsed its inspection, with "Merge" disabled, the sentence that names that commit and "New inspection" beside it, and once, besides that commit, the base's `config.json` names the hotfix prefix its branch starts with, with "Merge" pressable and the hotfix sentence that counts the merge the run stores under that exception, and once the base names a check that runs the suite, which GitHub does not list, with "Merge" disabled, each taken back after its shot, and the view of the work item the run stores with its pull request merged, which offers "Archive" in that pull request's place, and the finished work item's view once the stand-in for gh reads its pull request's check `records` failed at its head, with the row of that check opening with the box that picks it for the hand to the crafter and ending in "Show output" and, after its press, the text GitHub gave of the failure under the row, taken back after its shot, and once other people and a bot wrote on its pull request and its check `records` failed, with the rows of their writing and the check's pick for the hand, and again scrolled to the foot of its pull request section, with the button's sentence that ends with the request for changes the press merges over (./screenshots-comments.ts), the view of the work item whose delegated merge GitHub did not make, which says why under its pull request over "Merge", and the inbox with its line picked among the lines that wait (./screenshots-merge-left.ts), then, once GitHub reads the finished work item's check `inspection` failed at its cleared head, that work item's view with the check's sentence under the head of its foot and above "Merge", and the inbox with its line picked, which says that Owlery reads it cleared (./screenshots-check.ts); the inbox with the line of the work item cleared with no pull request on its way back from the failed check `records` it handed, and that work item's sheet once the batch that handed it was closed fixed and a second inspection cleared, which lists the check under its earlier inspection with the commit that fixed it, each taken back after its shot (./screenshots-way-back.ts); and after the dialog "Open a release", that dialog scrolled to the open release whose close waits for the person's word on its number, and to the open release that kept its planned number with the sentence of why (./screenshots-release.ts), and the dialog of the scene repository's settle, with a directory the commit removes and one it keeps for an open question and for a reversed decision, whose row holds "Carry to an issue…", and the dialog that press opens, with the draft of the issue (./screenshots-settle.ts), the dialog of the records place that a second repository, whose records stand in the earlier form, opens at its registration, with the move of its records, whose paths read whole and one wider than the dialog wrapped, the repository removed again after its shot (./screenshots-records.ts), the summary with the status line ending in the notice of a newer release, the update's dialog at the menu's "Check for Updates…", which says that the run's app does not update itself, the update's dialog opened from the notice of a newer release, which offers its download, the summary with the status line ending in how far that download is, the update's dialog opened from the notice of the update's failure, which says what failed and offers the download again, the update's dialog opened from the notice of a downloaded release, which names the running sessions that keep running and offers the restart, and that dialog after the restart's press, which says that the running sessions of a daemon started from inside the app's folder hold the install (./screenshots-update.ts); and, after every other shot, the dialog that opens a release while it asks for the proposal of its number and order, with a proposal shown, and with a proposal that failed (`LAST_VIEWS`). */
export const VIEWS = ["summary", "inbox", "drafts", "publish-draft", "questions", "view", "find", "parked", "batch", "finished", "picked", "changes", "comment", "comments", "finding", "files", "files-finding", "file-edit", "file-held", "workflow-edit", "lapsed", "commits", "staging", "staged", "submodule", "submodule-delete", "cleared-again", "pull-request-offered", "pull-request-retry", "pull-request-hotfix", "reviewed", "inspection-only", "inspection-alone", "direct", "judged-direct", "frame", "build", "kept-findings", "took", "setup-failed", "held", "disk-held", "build-waits", "resume", "conversations", "menu", "route", "tabs", "rename", "tabs-more", "pane-at-work", "close-asks", "dialog", "issues", "issues-found", "issues-picked", "pick-asks", "pick-remembered", "settings", "settings-setup", "accounts", "accounts-adding", "accounts-added", "usage", "machine", "machine-hold", "app-settings", "delete", "archive", "restore", "narrowed", "records", "check-move", "adoptions", "adoptions-plan", "adoptions-listed", "adoptions-search", "adoptions-counted", "adoptions-mark", "merge-conflict", "merge-lapsed", "merge-hotfix", "merge-check", "merge-stopped", "rewrite-failed", "merge-left", "merge-left-line", "merged", "check-failed", "pull-request-comments", "pull-request-merges-over", "inspection-apart", "inspection-apart-line", "way-back", "came-back-sheet", "release", "release-number", "release-number-kept", "settle", "carry", "records-earlier", "update-notice", "update", "update-download", "update-downloading", "update-failed", "update-restart", "update-waits", "release-proposal-asked", "release-proposal", "release-proposal-failed"] as const;

/**
 * The views of a release's proposal (#1677): the dialog that opens a release
 * while it asks, with a proposal shown, and with a proposal that failed
 * (./screenshots-release.ts). A run draws them after every other shot of
 * every theme and appearance, in this order. Their session would wait at the
 * queue's last rank behind the stage of the chain that waits for the machine,
 * so the first of them raises the cap on agents, which starts that stage and
 * lets the stand-in for the CLI fail it, and the views drawn before them show
 * that stage waiting.
 */
export const LAST_VIEWS = ["release-proposal-asked", "release-proposal", "release-proposal-failed"] as const satisfies readonly (typeof VIEWS)[number][];
export type View = (typeof VIEWS)[number];

/** One screenshot: a view in a theme and an appearance, and the name of its file. */
export interface Shot {
  theme: Theme;
  appearance: Appearance;
  view: View;
  file: string;
}

/**
 * The themes a run captures, in the order of `THEMES`. The theme a first run
 * opens in is always among them. `asked` is what `OWLERY_SCREENSHOT_THEMES`
 * holds: nothing, `all` for every theme, or the names of themes with commas
 * between them. A name that is no theme's is refused, so a mistyped name
 * does not pass as a run that captured it.
 */
export function themesAsked(asked: string | undefined): Theme[] {
  const first = lookChoice(undefined).theme;
  const names = (asked ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "");
  if (names.includes("all")) return [...THEMES];
  const unknown = names.filter((name) => !(THEMES as readonly string[]).includes(name));
  if (unknown.length > 0) throw new Error(`OWLERY_SCREENSHOT_THEMES names ${unknown.join(", ")}, and the themes are ${THEMES.join(", ")}, or all`);
  return THEMES.filter((theme) => theme === first || names.includes(theme));
}

/** Whether a run draws the shot after every other. */
const last = (shot: Shot): boolean => (LAST_VIEWS as readonly View[]).includes(shot.view);

/** Every screenshot of a run: each view, in each appearance, of each theme, the shots of `LAST_VIEWS` after every other. */
export function shots(themes: readonly Theme[]): Shot[] {
  const all = themes.flatMap((theme) => APPEARANCES.flatMap((appearance) => VIEWS.map((view) => ({ theme, appearance, view, file: `${theme}-${appearance}-${view}.png` }))));
  return [...all.filter((shot) => !last(shot)), ...all.filter(last)];
}

/** A case of a run that draws: its title, and the shots it draws in their order. */
export interface DrawingCase {
  title: string;
  shots: Shot[];
}

/**
 * The cases a run draws its shots in, one after another: one for each theme,
 * whose title alone names it, so a person can name one theme's case to the
 * launcher with `-t`, and one for the views of `LAST_VIEWS` in every theme.
 * Together they draw the shots of `shots`, in its order.
 */
export function drawingCases(themes: readonly Theme[]): DrawingCase[] {
  const all = shots(themes);
  return [...themes.map((theme) => ({ title: `draws each view in each appearance of the theme ${theme}`, shots: all.filter((shot) => shot.theme === theme && !last(shot)) })), { title: "draws the views of a release's proposal in each appearance of every theme it was asked for", shots: all.filter(last) }];
}

/**
 * What a case's limit gives each shot it draws, in milliseconds. It is set so
 * that a measured run takes no more than half its case's limit. The runs of
 * 2026-12-23 it was set from took 1.0 s a shot, and 2.5 s a shot slowed
 * (`OWLERY_TEST_SLOW=1`), while other agents used the machine (issue #1209).
 * A run of three themes with nothing beside it, at `e436d3f13` on the same
 * day, took 0.8 s a shot: 151 s to 163 s a theme, of 1,000 s.
 * A view that hangs is ended before this limit, and named, by the bound of
 * its own wait, `STATE_MS`, or by that of the wait for the page at rest
 * (`screenshots-rest.ts#takenAtRest`). No workflow takes the run, so no
 * hosted runner bounds it. An agent's shell call in the foreground ends after
 * 600 s, which a run of three themes comes close to, so an agent takes the run
 * in the background.
 */
export const SHOT_MS = 5_000;

/** The limit of a case that draws `count` shots, in milliseconds: the suite's case limit, and `SHOT_MS` for each shot. A view added to the run changes no limit. */
export const drawingLimit = (count: number): number => CASE_MS + count * SHOT_MS;

/**
 * The folder a run writes into. `named` is what `OWLERY_SCREENSHOT_DIR`
 * holds, read from the folder the command runs in. Without it the folder is
 * `screenshots/<the run's start>` under the app's folder, with the start in
 * UTC as `20261122T091500Z`, so two runs never write into one folder.
 */
export function runFolder(named: string | undefined, appDir: string, start: Date): string {
  if (named !== undefined && named !== "") return resolve(named);
  return join(appDir, "screenshots", start.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"));
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** The width and the height a PNG file's header gives. Bytes that do not open as a PNG file are refused. */
export function pngSize(bytes: Buffer): { width: number; height: number } {
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE) || bytes.toString("latin1", 12, 16) !== "IHDR") throw new Error("the bytes are not a PNG file's");
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/**
 * The pane the creation of the work item of that title named, among the
 * work items and the panes the daemon lists: its pane that is not the one
 * its setup runs in, which starts before it. A work item the daemon does not
 * list, or one without such a pane, is refused.
 */
export function createdPane<Pane extends Pick<SessionInfo, "id" | "workItemId">>(listed: { workItems: readonly (Pick<WorkItem, "id" | "title"> & { setup: Pick<WorktreeSetup, "paneId"> | null })[]; sessions: readonly Pane[] }, title: string): Pane {
  const item = listed.workItems.find((workItem) => workItem.title === title);
  const pane = item && listed.sessions.find((session) => session.workItemId === item.id && session.id !== item.setup?.paneId);
  if (!pane) throw new Error(`the daemon lists no pane of ${title}`);
  return pane;
}
