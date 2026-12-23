// The views of the screenshot run that show the dialog "Open a release" with
// a milestone's issues picked (#919, `frame/design.md` *Scope* item 7), and
// the scene repository's closed, closing and open releases the run stores,
// each with what its close says (#1107, A14), the open one with the issues
// of its milestone and "Hand over" on each open one (#1238), and that dialog
// while it asks for the proposal of the release's number and order, with a
// proposal shown and with a proposal that failed (#1677, A15), and that
// dialog scrolled to the open release whose close waits for the person's word
// on its number and to the one that kept its planned number with the
// sentence of why (#1699, V1), and the view "inbox" scrolled to the line of
// the work item whose merge waits for the closing release (#1739), apart
// from ./screenshots-views.ts, which stands near its limit of lines. The
// stand-in for `gh` (fixtures/sample-gh/gh) lists the repository's open
// milestones and a milestone's open issues, reads each picked issue for a
// proposal, and reads that no milestone of the release's title stands. Each
// view gives the scene repository a remote `origin` of its own for the plan
// and a proposal to read, a bare repository under the scene's folder, and
// its leave takes it back, so no other view draws one. The views of a
// proposal give it a remote of their own, which holds the tag v0.3.0, so the
// proposal names the last release's tag and the view `release` reads no tag.
// The stand-in for the CLI (fixtures/sample-cli.sh) holds, answers or fails
// the proposal's session, as the files the views write into the scene's
// config folder say. Nothing is pressed that opens the release, so nothing is
// pushed or written.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { TAKE_NUMBER, WORD_HINTS } from "../src/renderer/view/release";
import { PROPOSAL_ASKING, WITHDRAW_LABEL } from "../src/renderer/view/release-proposal";
import { app, BEHIND_ID, listed, made } from "./screenshots-app";
import { BEHIND_SAYS, CLAUDE_CONFIG, FAIL_PROPOSAL, HOLD_PROPOSAL, KEPT_RELEASE, WAITING_RELEASE } from "./screenshots-scene";
import { git } from "./repositories";
import { until } from "./waits";

/** The views this file draws. */
type ReleaseView = "release" | "release-number" | "release-number-kept" | "release-proposal-asked" | "release-proposal" | "release-proposal-failed";

/** The version the view `release` types, and the folders of the remotes the views give the scene repository, under the scene's folder. */
const RELEASE_VERSION = "0.4.0";
const REMOTE_FOLDER = "release-remote.git";
const PROPOSAL_REMOTE_FOLDER = "release-proposal-remote.git";

/** The last release's tag the proposal's remote holds, and what the stand-in for the CLI proposes after it: the number, its order's text, and the line under each picked issue's title, in the proposal's order. */
const LAST_TAG = "v0.3.0";
const PROPOSED_VERSION = "0.4.0";
const PROPOSED_ORDER = "Track 1: #43. Track 2: #41.";
const PROPOSED_LINES = ["Track 1: The export adds the feature that moves the version, so it runs first.", "Track 2: The fix of the login redirect touches no file the export does, so it runs on a track of its own."];
/** The daemon's sentence of the proposal's session the stand-in fails. */
const PROPOSAL_FAILED = "The orchestrator's session failed, so Owlery proposes nothing: the model was overloaded and gave no answer.";

/** How the text of the rows of the stored releases starts once each read of a close kept its sentence, which shows no backtick, since the dialog draws each run between backticks as code: the closed one's tag and merge commit, the closing one's pull request and the wait for the person's merge, and the open one's failed fetch. */
const RELEASE_ROWS = ["Release 0.1.0, on release/v0.1.0: closed, tagged v0.1.0 on the merge commit 4b825dc.", "Release 0.2.0, on release/v0.2.0: closing through its pull request #12. The release's pull request #12 waits for your merge into main", `Release ${WAITING_RELEASE.version}, on release/v${WAITING_RELEASE.planned}: open. Owlery could not read the close of release ${WAITING_RELEASE.version}`, `Release ${KEPT_RELEASE.version}, on release/v${KEPT_RELEASE.version}: open. Owlery could not read the close of release ${KEPT_RELEASE.version}`, "Release 0.2.1, on release/v0.2.1: open. Owlery could not read the close of release 0.2.1", "Release 0.3.0, on release/v0.3.0: closed, tagged v0.3.0 on the merge commit e3b0c44. Its build waits as a draft on GitHub, to be published."];

/** What the rows of the two releases that took their number say of it, after what their close says (#1699's R1): the sentence of the number the orchestrator proposed with its grounds, which the dialog draws as code with the backticks inside the grounds as written, and the daemon's sentence of why the orchestrator gave no number, with the line it quotes. */
const WAITING_SAYS = `The release takes ${WAITING_RELEASE.version}, planned as ${WAITING_RELEASE.planned}, the number the orchestrator proposed on these grounds: ${WAITING_RELEASE.grounds}.`;
const KEPT_SAYS = `The orchestrator's answer gives no number, so the release keeps its planned number ${KEPT_RELEASE.version}: ${KEPT_RELEASE.why}.`;

/** The ids of the two releases the scene stores that took their number, which the ids of their word's field and press end with (`SCENE_RELEASES`). */
const WAITING_RELEASE_ID = 3;
const KEPT_RELEASE_ID = 4;

/** A file of the scene's config folder that the stand-in for the CLI reads. */
const configFile = (name: string): string => join(made.base, CLAUDE_CONFIG, name);

/** The agents the daemon counts and queues, as a second client of it reads them. */
async function agentsNow(): Promise<{ running: number; cap: number; queue: number[] }> {
  const agents = (await listed()).machine?.agents;
  if (agents === undefined) throw new Error("the daemon sends no machine");
  return { running: agents.running, cap: agents.set ?? agents.proposed, queue: agents.queue };
}

/**
 * Makes room under the cap on agents for one session of a proposal, and
 * gives the count of the agents that run without it. The scene sets the cap
 * to the agents that run and has a stage of a chain wait for the machine, so
 * a proposal's session would wait behind that stage. Where the queue holds a
 * session or no place is free, the cap rises by the queue's length and one:
 * the stage then starts, the stand-in for the CLI fails it, and the wait
 * ends once no session waits and the agents that run are as many as before.
 */
async function roomForAProposal(): Promise<number> {
  const before = await agentsNow();
  if (before.queue.length > 0 || before.running >= before.cap) await listed({ type: "setCaps", requestId: 1, agents: before.running + before.queue.length + 1 });
  await until(async () => {
    const now = await agentsNow();
    return now.queue.length === 0 && now.running <= before.running && now.running < now.cap ? true : undefined;
  }, "a place under the cap on agents for a proposal's session, with no session waiting for the machine", { poll: 100, fails: async () => `the daemon never left a place for a proposal's session: ${JSON.stringify(await agentsNow())}` });
  return before.running;
}

/** Puts the inbox in front for a view of a proposal. The inbox's view waits for the stage that waits for the machine, which the first view of a proposal has started (`roomForAProposal`), so this waits for the inbox's screen alone. */
async function inboxAfterTheQueue(): Promise<void> {
  await app.click("#nav-inbox");
  await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox in front");
}

/** Gives the scene repository a remote in that folder under the scene's, with `main` pushed and, where it is given, the tag on `main`'s commit, puts the inbox in front with `inbox`, and opens the dialog from the repository's menu with the first milestone's two issues picked. */
async function opened(inbox: () => Promise<void>, folder: string, tag?: string): Promise<void> {
  const remote = join(made.base, folder);
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "push", "--quiet", "origin", "main");
  if (tag !== undefined) git(made.repo, "push", "--quiet", "origin", `main:refs/tags/${tag}`);
  await inbox();
  // The list of work items is scrolled to its top, since a row that stands under the repository's menu takes its press.
  await app.evaluate(`document.getElementById("repositories").scrollTop = 0`);
  await app.click(`#repositories section[data-repository="1"] .repository-menu`);
  await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
  await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
  // The dialog asks two things at its opening, the milestone's issues and what a hand-over's work item runs, and draws every row anew at each answer. An answer that comes while the button of a pick is down takes the pick's box out of the page, and no click follows, so the picks wait for both (issue #1209).
  await app.until(`document.getElementById("release-dialog").open && document.querySelectorAll("#release-issues input").length === 2 && [...document.querySelectorAll("#release-releases > li")].some((row) => row.textContent.includes("A hand-over's work item"))`, "the dialog with the first milestone's issues and what a hand-over's work item runs");
  await app.click(`#release-issues li:nth-child(1) input`);
  await app.click(`#release-issues li:nth-child(2) input`);
  await app.until(`document.querySelectorAll("#release-picks li").length === 2`, "both issues picked");
}

/** Closes the dialog, which withdraws an ask that runs, and takes the scene repository's remote back, which no other view draws. */
async function closed(): Promise<void> {
  await app.click("#release-cancel");
  await app.until(`!document.getElementById("release-dialog").open`, "the dialog Open a release closed");
  git(made.repo, "remote", "remove", "origin");
}

/** Waits until the dialog shows the proposal the stand-in for the CLI answers with: the fields filled with it, the plan of its version, the sentence of the number and its grounds, and each picked issue's track and grounds. */
async function proposalShown(): Promise<void> {
  const says = `The orchestrator proposes ${PROPOSED_VERSION}, and the last release was tagged ${LAST_TAG}: `;
  await app.until(
    `document.getElementById("release-version").value === ${JSON.stringify(PROPOSED_VERSION)} && document.getElementById("release-order").value === ${JSON.stringify(PROPOSED_ORDER)} && document.getElementById("release-version-move").value === "43" && document.getElementById("release-proposal-says").textContent.startsWith(${JSON.stringify(says)}) && document.getElementById("release-plan").textContent.startsWith("Cuts release/next on origin from main.") && [...document.querySelectorAll("#release-picks li p.grounds")].map((line) => line.textContent).join("|") === ${JSON.stringify(PROPOSED_LINES.join("|"))}`,
    "the dialog with the proposal in its fields, its sentence and each picked issue's track and grounds",
  );
}

/** The rows of the releases the dialog lists, as the text of each one's sentence, in the daemon's order. */
const ROW_SENTENCES = `[...document.querySelectorAll("#release-releases > li > span.sentence")].map((span) => span.textContent)`;

/** Scrolls the dialog to the head of its releases' list and the list to its row at `index`, from 0, so the shot shows that row with the closed ones before it. */
const toRow = (index: number): Promise<unknown> =>
  app.evaluate(`(() => { document.getElementById("release-head").scrollIntoView({ block: "start" }); const list = document.getElementById("release-releases"); list.scrollTop = list.children[${String(index)}].offsetTop - list.offsetTop; })()`);

/** Scrolls the dialog to the picks, so the part of the proposal and the fields it fills stand in sight under them. */
const toPicks = (): Promise<unknown> => app.evaluate(`document.getElementById("release-picks").previousElementSibling.scrollIntoView({ block: "start" })`);

/**
 * The view `inbox` as the run captures it: the inbox `inbox` puts in front,
 * once the line of the work item whose merge waits for the closing release
 * names that release, with the list scrolled no further than brings that line
 * into sight, since the lines that wait and the ones at work fill the list's
 * height above the cleared ones. Its leave scrolls the list back to its top,
 * where every other view that starts from the inbox reads it.
 */
export function releaseHoldViews(inbox: () => Promise<void>): Record<"show" | "leave", { inbox: () => Promise<void> }> {
  const line = `document.querySelector('#inbox-lines button[data-work-item="${String(BEHIND_ID)}"]')`;
  return {
    show: {
      inbox: async () => {
        await inbox();
        await app.until(`${line}?.querySelector(".second .says")?.textContent === ${JSON.stringify(BEHIND_SAYS)} && ${line}.querySelector('.mark[data-inspection="cleared"]') !== null`, `the line that says ${BEHIND_SAYS}, with the lit mark`);
        await app.evaluate(`${line}.scrollIntoView({ block: "nearest" })`);
      },
    },
    leave: {
      inbox: async () => {
        await app.evaluate(`document.getElementById("inbox-lines").scrollTop = 0`);
      },
    },
  };
}

/** The ways to the front and back of the views. `inbox` is the view that puts the inbox in front, which ./screenshots-views.ts passes in. */
export function releaseViews(inbox: () => Promise<void>): { show: Record<ReleaseView, () => Promise<void>>; leave: Partial<Record<ReleaseView, () => Promise<void>>> } {
  // The agents that run beside the session the view `release-proposal-asked` holds, which its leave waits for again once the session is stopped.
  let beside = 0;
  return {
    show: {
      release: async () => {
        // The dialog opened from the scene repository's menu, with the first milestone's two issues picked and the version typed, once the plan says what the release takes.
        await opened(inbox, REMOTE_FOLDER);
        await app.evaluate(`(() => { const field = document.getElementById("release-version"); field.value = ${JSON.stringify(RELEASE_VERSION)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        await app.until(`document.getElementById("release-plan").textContent.startsWith("Cuts release/next on origin from main.") && document.querySelectorAll("#release-picks li").length === 2`, "the plan of the version, with both issues picked");
        // The releases' rows, once each read of the closing and the open release's close has kept its sentence.
        await app.until(`(() => { const rows = [...document.querySelectorAll("#release-releases > li > span.sentence")].map((span) => span.textContent); return rows.length === ${String(RELEASE_ROWS.length)} && ${JSON.stringify(RELEASE_ROWS)}.every((start, index) => rows[index].startsWith(start)); })()`, "the releases' rows with what each close says");
        // Only the closed release whose tag a draft names offers the press that opens the draft, and "Publish…" after it, which is the closed 0.3.0, the last row: the closed 0.1.0 holds no button, the closing 0.2.0 holds the two of its merge answer, the open 0.4.1, whose close waits for the word, holds "Take this number" alone, the open 0.3.2, whose merge Owlery holds, holds none, and the open 0.2.1, whose number is not taken yet, holds "Take this number" of the person's word on it (#1699) and "Hand over" on each of its milestone's two open issues, which sends once its row says what a hand-over's work item runs (#1238).
        await app.until(`(() => { const rows = [...document.querySelectorAll("#release-releases > li")]; return rows.length === ${String(RELEASE_ROWS.length)} && rows.map((row) => row.querySelectorAll("button:not([disabled])").length).join() === "0,2,1,0,3,2" && rows[4].lastElementChild.textContent.startsWith("A hand-over's work item"); })()`, "the two presses of the closed release's draft, and Hand over on the open release's two issues");
        const press = await app.evaluate<string>(`(() => { const button = document.querySelector("#release-releases > li:nth-child(6) button"); return [button.textContent, button.className, button.title].join("|"); })()`);
        if (press !== "Open the draft|quiet|Opens the draft on GitHub, where it is edited and published") throw new Error(`The closed release's press reads ${press}`);
        await app.evaluate(`document.getElementById("release-head").scrollIntoView({ block: "start" })`);
        // The releases' list scrolls to the open release's row, so the shot shows its milestone's issues with "Hand over", the closed ones and the setup a hand-over runs, and the closed release's draft under it (#1238).
        await app.evaluate(`(() => { const list = document.getElementById("release-releases"); list.scrollTop = list.children[4].offsetTop - list.offsetTop; })()`);
      },
      "release-number": async () => {
        // The dialog scrolled to the open release whose close waits for the person's word: its row says the number the orchestrator proposed with its grounds, and offers the field of the number, the press and the hint of the wait. Nothing is pressed.
        await opened(inbox, REMOTE_FOLDER);
        const id = String(WAITING_RELEASE_ID);
        await app.until(
          `(() => { const sentences = ${ROW_SENTENCES}; const field = document.getElementById("release-word-${id}"); const press = document.getElementById("release-word-press-${id}"); const hint = document.getElementById("release-word-hint-${id}"); return sentences.length === ${String(RELEASE_ROWS.length)} && sentences[2].startsWith(${JSON.stringify(RELEASE_ROWS[2])}) && sentences[2].endsWith(${JSON.stringify(WAITING_SAYS)}) && field !== null && field.value === ${JSON.stringify(WAITING_RELEASE.version)} && press.textContent === ${JSON.stringify(TAKE_NUMBER)} && !press.disabled && hint.textContent === ${JSON.stringify(WORD_HINTS.waits)} && document.getElementById("release-word-refusal-${id}").hidden; })()`,
          "the open release's row with the number it took and its grounds, the field of the word, its press and the hint of the wait",
        );
        await toRow(2);
      },
      "release-number-kept": async () => {
        // The dialog scrolled to the open release that kept its planned number: its row says the daemon's sentence of why the orchestrator gave none, with the line it quotes as code, and offers no field, since Owlery holds the release's merge.
        await opened(inbox, REMOTE_FOLDER);
        await app.until(
          `(() => { const sentences = ${ROW_SENTENCES}; return sentences.length === ${String(RELEASE_ROWS.length)} && sentences[3].startsWith(${JSON.stringify(RELEASE_ROWS[3])}) && sentences[3].endsWith(${JSON.stringify(KEPT_SAYS)}) && document.querySelector('#release-releases input[data-word="${String(KEPT_RELEASE_ID)}"]') === null && document.getElementById("release-word-${String(KEPT_RELEASE_ID)}") === null; })()`,
          "the open release's row with the sentence of why it kept its planned number, and no field of the word",
        );
        await toRow(3);
      },
      "release-proposal-asked": async () => {
        // The dialog with both issues picked, once its press asked and the stand-in for the CLI holds the proposal's session.
        beside = await roomForAProposal();
        writeFileSync(configFile(HOLD_PROPOSAL), "");
        await opened(inboxAfterTheQueue, PROPOSAL_REMOTE_FOLDER, LAST_TAG);
        await app.click("#release-propose");
        await app.until(`document.getElementById("release-propose").textContent === ${JSON.stringify(WITHDRAW_LABEL)} && document.getElementById("release-proposal-says").textContent === ${JSON.stringify(PROPOSAL_ASKING)}`, "the press that withdraws the ask, and the sentence that Owlery asks");
        await until(async () => ((await agentsNow()).running > beside ? true : undefined), "the proposal's session started", { poll: 100, fails: async () => `the proposal's session never started: ${JSON.stringify(await agentsNow())}` });
        // The window's status line counts the session once the daemon's list reaches the window, which the wait above, asked of the daemon, does not say.
        await app.until(`document.getElementById("status").textContent.startsWith("Daemon running, ${String((await agentsNow()).running)} agents of ")`, "the status line that counts the proposal's session");
        await toPicks();
      },
      "release-proposal": async () => {
        // The dialog once the stand-in for the CLI answered the ask: the fields hold the proposal, and each picked issue's row its track and grounds.
        await roomForAProposal();
        await opened(inboxAfterTheQueue, PROPOSAL_REMOTE_FOLDER, LAST_TAG);
        await app.click("#release-propose");
        await proposalShown();
        await toPicks();
      },
      "release-proposal-failed": async () => {
        // The dialog once the stand-in for the CLI failed the session: the daemon's sentence in the place of the proposal's, and the fields as they stood.
        await roomForAProposal();
        writeFileSync(configFile(FAIL_PROPOSAL), "");
        await opened(inboxAfterTheQueue, PROPOSAL_REMOTE_FOLDER, LAST_TAG);
        await app.click("#release-propose");
        await app.until(`document.getElementById("release-proposal-refusal").textContent === ${JSON.stringify(PROPOSAL_FAILED)} && document.getElementById("release-propose").textContent !== ${JSON.stringify(WITHDRAW_LABEL)} && document.getElementById("release-version").value === ""`, "the daemon's sentence of the failed session, with the fields as they stood");
        await toPicks();
      },
    },
    leave: {
      release: closed,
      "release-number": closed,
      "release-number-kept": closed,
      "release-proposal-asked": async () => {
        // The shot showed the ask only where the dialog still asks once it was taken, with the session held: an answer that came between the show's waits and the shot would leave the dialog showing a proposal.
        const still = await app.evaluate<string>(`[document.getElementById("release-propose").textContent, document.getElementById("release-proposal-says").textContent].join("|")`);
        if (still !== `${WITHDRAW_LABEL}|${PROPOSAL_ASKING}`) throw new Error(`the dialog no longer asked once its shot was taken, and read ${still}`);
        const agents = await agentsNow();
        if (agents.running <= beside) throw new Error(`the proposal's session was no longer held once the shot was taken: ${JSON.stringify(agents)}`);
        // The close withdraws the ask, which stops the session the stand-in holds, and the next view's ask waits for no place.
        await closed();
        rmSync(configFile(HOLD_PROPOSAL));
        await until(async () => ((await agentsNow()).running <= beside ? true : undefined), "the held proposal's session stopped", { poll: 100, fails: async () => `the held proposal's session never stopped: ${JSON.stringify(await agentsNow())}` });
      },
      "release-proposal": closed,
      "release-proposal-failed": async () => {
        await closed();
        rmSync(configFile(FAIL_PROPOSAL));
      },
    },
  };
}
