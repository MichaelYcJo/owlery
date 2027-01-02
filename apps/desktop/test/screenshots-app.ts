// The built app of the screenshot run: the app ./screenshots.test.ts starts
// in the background, the scene of ./screenshots-scene.ts made in it, the
// state the run keeps while it makes the scene, and the reads and acts
// that making takes through the daemon and the window. ./screenshots.test.ts
// calls `startApp` in the body of its group and imports what its case reads.
import { execFileSync } from "node:child_process";
import { createConnection, type Socket } from "node:net";
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { beforeAll } from "vitest";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withReversalsAnswered } from "../src/daemon/chain/reversal-answers";
import { readDecisionRecord, withBatchQuestion, withDecision, withQuestion, withReversal, withStep } from "../src/daemon/decision-record-text";
import { PARKED_SAYS, pullRequestOpenSays, stoppedSays } from "../src/daemon/chain/says";
import { heldSays } from "../src/daemon/usage-hold";
import { judgedRoutingText, modelQuestions, routeQuestion, routingText } from "../src/daemon/chain/routing";
import { lookStep } from "../src/daemon/chain/judgments";
import { takenWorkSays } from "../src/daemon/chain/standing";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { GATE_OUTPUT_FOLDER } from "../src/daemon/gate";
import { PR_POLL_MS } from "../src/daemon/github";
import { gateText } from "../src/daemon/inspection-records";
import { PANES_FILE } from "../src/daemon/pane-records";
import { READY_REASON } from "../src/daemon/ready-worktree";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { MARKER } from "../src/shared/protocol-repository";
import { BUDGETS_FILE } from "../src/daemon/budgets";
import { LEDGER_FILE } from "../src/daemon/ledger";
import { OUTCOMES_FILE } from "../src/daemon/model-outcomes";
import { STAGE_MODELS_FILE } from "../src/daemon/stage-models";
import { STAGE_RANGES_FILE } from "../src/daemon/stage-ranges";
import { copyIncluded } from "../src/daemon/worktree-setup";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import { type Chain, type ChainStage, WAITS_FOR_WORK } from "../src/shared/protocol-chain";
import type { Machine } from "../src/shared/protocol-machine";
import type { PullRequest } from "../src/shared/protocol-github";
import { type SessionInfo, TAB_COLOURS } from "../src/shared/protocol-sessions";
import { type AccountLimit, SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import type { WorkItem, WorktreeSetup } from "../src/shared/protocol-work-item";
import { BuiltApp, STOP_MS } from "./built-app";
import { STATE_MS, until } from "./waits";
import { questionsText } from "./path-scene";
import { branchedWorktree, branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { sampleShell } from "./sample-shell";
import { type Held, holdAround } from "./screenshots-folder";
import { chainEntry, commitInspection, commitClearedAfterAFix, inspectionWith, parkedOnAQuestion, roundRecord } from "./chain-roles";
import { commitAll, TODAY, write } from "./chain-work-item";
import { createdPane } from "./screenshots";
import { signsThrough } from "./signing-program";
import { keep } from "../scripts/kept-failures.mjs";
import { MISTYPED, MERGED_DECISION, MERGED_RETURNED, MERGED_REVERSAL, MERGED_STEP, REFUSED_FILE, refusedWorkflowText, BEHIND, BEHIND_PULL_REQUEST_ADDRESS, BEHIND_PULL_REQUEST_NUMBER, BEHIND_RECORDS, MERGE_LEFT, MERGE_LEFT_PULL_REQUEST_ADDRESS, MERGE_LEFT_PULL_REQUEST_NUMBER, MERGE_LEFT_RECORDS, mergeLeftHook, WAITS, WAITS_RECORDS, WAITS_ASKED, WAITED_ISSUES, CLOSING_RELEASE, WORK_ITEMS, IGNORED, SETUP_FILES, SETUP_ENDS_WITH, SHOWN, PARKED, HANDED, HANDED_ID, PARKED_RECORDS, GATE, GATE_PRINTED, GATE_SCRIPT, GATE_FAILURE, GATE_FAILED_PRINTED, FINISHED, QUEUED, QUEUED_RECORDS, UPLOADS, UPLOADS_RECORDS, UNREADABLE, DECIDED_FOR_UPLOADS, REVERSED_FOR_UPLOADS, FRAMING, FRAMING_RECORDS, FRAME_FAILURE, BUILDING, BUILDING_RECORDS, BUILD_FAILURE, BUILDING_WROTE, BUILDING_STEP, BUILDING_KEPT, BUILDING_HEAVY, HANDED_OVER, TOOK, TOOK_RECORDS, TAKEN_RECORDS, STORED, PULL_REQUEST_NUMBER, PULL_REQUEST_ADDRESS, CHECKS, FINISHED_RECORDS, FINISHED_FILES, FINISHED_COMMENTS, FINISHED_STAGES, FINISHED_SESSIONS, FINISHED_RISES, FINISHED_GUESSES, ranAs, LAPSED, LAPSED_RECORDS, AFTER_THE_INSPECTION, CLEARED_AGAIN, CLEARED_AGAIN_RECORDS, RESIZED, REVIEWED, REVIEWED_RECORDS, ALONE, ALONE_FILE, ALONE_RECORDS, ALONE_SAYS, ALONE_WORKFLOW, aloneWorkflowText, INSPECTED, INSPECTED_RECORDS, DIRECT, JUDGED_DIRECT, JUDGED_DIRECT_RECORDS, JUDGED_DIRECT_GROUNDS, JUDGED_DIRECT_LOOK, AT_REVIEW, MARKED_NAME, SHOWN_RECORDS, SHOWN_GROUNDS, SHOWN_APPLIES, SHOWN_ISSUE, SHOWN_ISSUE_FACT, ASKED_OF_PARKED, DECIDED_FOR_PARKED, REVERSED_SAYS, SIGNER_SAYS, QUEUED_COMMITS, QUEUED_UNTRACKED, QUEUED_IGNORED, sharedOnGitHub, ARCHIVED, ARCHIVED_UNTRACKED, OFFERED, OFFERED_RECORDS, HOTFIXED, HOTFIX_BRANCH, MERGED, MERGED_RECORDS, MERGED_PULL_REQUEST_NUMBER, MERGED_PULL_REQUEST_ADDRESS, RETRYABLE, RETRYABLE_RECORDS, RETRYABLE_FAILURE, STOPPED, STOPPED_RECORDS, UNREWRITTEN, UNREWRITTEN_RECORDS, UNREWRITTEN_PULL_REQUEST_NUMBER, UNREWRITTEN_PULL_REQUEST_ADDRESS, STOPPED_FAILURE, STOPPED_PULL_REQUEST_NUMBER, STOPPED_PULL_REQUEST_ADDRESS, HOTFIX_MERGE, HELD, HELD_AT, HELD_RECORDS, HOME, HOME_ID, HOME_USED, SCENE_RELEASES, clearedBefore, FAILING, CLAUDE_CONFIG } from "./screenshots-scene";

export let app: BuiltApp;
export let made: ReturnType<typeof temporaryRepository>;
/** The scene's one folder, which this run holds from before the scene is made until its end (./screenshots-folder.ts). Every folder of the scene a view can draw stands under it. */
export let held: Held;

export const SHOWN_ID = WORK_ITEMS.findIndex(({ title }) => title === SHOWN) + 1;
export const SIDEBAR_LINE = `#repositories button[data-work-item="${SHOWN_ID}"]`;
export const PARKED_LINE = `#repositories button[data-work-item="1"]`;
/** Scrolls a work item's line of the sidebar into sight and gives its selector. The scene's work items run the sidebar's list past the status line, and a view leaves the list where its own line stood in sight; a line that stands there moves nothing. */
export async function lineInSight(id: number): Promise<string> {
  const line = `#repositories button[data-work-item="${String(id)}"]`;
  await app.evaluate(`document.querySelector('${line}').scrollIntoView({ block: "nearest" })`);
  return line;
}
/** Clicks a work item's line in the sidebar, scrolled into sight. */
export async function openLine(id: number): Promise<void> {
  await app.click(await lineInSight(id));
}
/** The folder of the account the run hands over, once the run's temporary folders stand. */
let handedFolder = "";
/** The folder of the second account the run hands over, once the run's temporary folders stand. */
let homeFolder = "";
export const QUEUED_ID = WORK_ITEMS.findIndex(({ title }) => title === QUEUED) + 1;
/** The conversation of the queued work item's pane record, which the run's config folder keeps. */
export const RESUMED_CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";
export const UPLOADS_ID = WORK_ITEMS.findIndex(({ title }) => title === UPLOADS) + 1;
export const FRAMING_ID = WORK_ITEMS.findIndex(({ title }) => title === FRAMING) + 1;
export const BUILDING_ID = WORK_ITEMS.findIndex(({ title }) => title === BUILDING) + 1;
export const ALONE_ID = WORK_ITEMS.findIndex(({ title }) => title === ALONE) + 1;
export const TOOK_ID = WORK_ITEMS.findIndex(({ title }) => title === TOOK) + 1;
export const MERGED_ID = WORK_ITEMS.findIndex(({ title }) => title === MERGED) + 1;
export const HELD_ID = WORK_ITEMS.findIndex(({ title }) => title === HELD) + 1;
export const RETRYABLE_ID = WORK_ITEMS.findIndex(({ title }) => title === RETRYABLE) + 1;
export const STOPPED_ID = WORK_ITEMS.findIndex(({ title }) => title === STOPPED) + 1;
export const UNREWRITTEN_ID = WORK_ITEMS.findIndex(({ title }) => title === UNREWRITTEN) + 1;
export const BEHIND_ID = WORK_ITEMS.findIndex(({ title }) => title === BEHIND) + 1;
export const MERGE_LEFT_ID = WORK_ITEMS.findIndex(({ title }) => title === MERGE_LEFT) + 1;
export const WAITS_ID = WORK_ITEMS.findIndex(({ title }) => title === WAITS) + 1;
/** What the line of the work item whose branch merged another work item's commit says, once the run has made the merge. */
export let tookSays = "";
/** The paths the copy of that work item's setup could not copy, joined with commas, once the run has made the copy. */
export let uploadsNotCopied = "";
/** The id of the question the queued work item is stored parked on, once the run has written it. */
let queuedQuestion = 0;
/** The connections of the two commands that ask for their turn on the machine, held until the run ends. */
const asking: Socket[] = [];
/** The commit the lapsed work item's inspection names, the commit its round read, and the commit after them that lapsed it, once the run has committed them. */
export let lapsedClearedAt = "";
export let lapsedRoundAt = "";
export let lapsedBy = "";
/** The commit the first inspection of the work item cleared again names, and the commit by hand that lapsed it, once the run has committed them. */
export let againClearedAt = "";
export let againLapsedBy = "";
/** The branch of the work item whose pull request's body the watch did not rewrite, which its sentence names, once the run has made it. */
export let unrewrittenBranch = "";
/** A role's place of the approval line in the view's right column. */
export const place = (role: string): string => `#view-detail section.approval .place[data-role="${role}"]`;
/** The work items, the sessions and the machine the daemon lists, read as a second client of it, which then hands the daemon `told` where it is given. */
export async function listed(told?: ClientMessage): Promise<{ workItems: WorkItem[]; sessions: SessionInfo[]; machine: Machine | undefined }> {
  const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  try {
    return await new Promise((resolve, reject) => {
      socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
      socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
      socket.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type !== "ready") return;
        if (told) socket.send(JSON.stringify(told));
        resolve({ workItems: message.workItems, sessions: message.sessions, machine: message.machine });
      });
    });
  } finally {
    socket.close();
  }
}

/** The setup of the work item of that title, as the daemon lists it. */
async function setupOf(title: string): Promise<WorktreeSetup | null> {
  return (await listed()).workItems.find((item) => item.title === title)?.setup ?? null;
}

/** Makes the main checkout name a setup, or none, before a work item is made: its two files. */
function nameSetup(setup: (typeof WORK_ITEMS)[number]["setup"]): void {
  for (const [file, text] of Object.entries(SETUP_FILES)) {
    if (setup === null) rmSync(join(made.repo, file), { force: true });
    else writeFileSync(join(made.repo, file), text);
  }
}

/** Hands the daemon one message as a second client of it, and gives the daemon's answer to it, the message that carries its `requestId`. */
export async function answerTo(told: ClientMessage & { requestId: number }): Promise<ServerMessage> {
  const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  try {
    return await new Promise((resolve, reject) => {
      socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })));
      socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
      socket.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "ready") socket.send(JSON.stringify(told));
        else if ("requestId" in message && message.requestId === told.requestId) resolve(message);
      });
    });
  } finally {
    socket.close();
  }
}

/**
 * Makes the work item `ARCHIVED` through the form with no setup, gives it its
 * branch, an untracked file and the ignored `.env`, and archives it with its
 * folder removed, as the archive dialog's "Remove the folder" sends it, from
 * a second client of the daemon. The main checkout then names the setup the
 * last work item of `WORK_ITEMS` left it naming, so the restore dialog says
 * the setup a restore runs, and every view of the form says what it said.
 */
async function archiveWithItsFolderRemoved(): Promise<void> {
  nameSetup(null);
  await openForm(ARCHIVED);
  await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
  await app.click("#work-item-create");
  await app.until(`!document.getElementById("work-item-dialog").open && !document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(ARCHIVED)}`, `the view of ${ARCHIVED}`);
  const created = (await listed()).workItems.find((item) => item.title === ARCHIVED);
  if (!created) throw new Error(`the daemon lists no work item ${ARCHIVED}`);
  await listed({ type: "renameWorkItem", requestId: 960, id: created.id, title: ARCHIVED, branch: true });
  await until(async () => ((!(await listed()).workItems.find((item) => item.id === created.id)?.branch) ? undefined : true), `${ARCHIVED}'s branch from its rename`, { poll: 100, fails: () => `the rename gave ${ARCHIVED} no branch` });
  write(created.worktree, ARCHIVED_UNTRACKED.path, ARCHIVED_UNTRACKED.text);
  writeFileSync(join(created.worktree, ".env"), IGNORED[".env"] ?? "");
  const plan = await answerTo({ type: "planArchive", requestId: 961, id: created.id });
  if (plan.type !== "archivePlan" || plan.removable !== null) throw new Error(`the daemon answered the plan of the archive of ${ARCHIVED} with ${JSON.stringify(plan)}`);
  const panes = (await listed()).sessions.filter((session) => session.workItemId === created.id && session.alive).map(({ id }) => id);
  const archived = await answerTo({ type: "archiveWorkItem", requestId: 962, id: created.id, running: { panes, headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
  if (archived.type !== "done" || existsSync(created.worktree)) throw new Error(`the archive of ${ARCHIVED} did not remove its folder: ${JSON.stringify(archived)}`);
  nameSetup(WORK_ITEMS.at(-1)?.setup ?? null);
}

/** Hands the daemon a hook's event for a pane, as the hook's own command does: the pane's id on a line and the event's JSON after it, to the socket named from inside its folder. */
export function feed(pane: number, event: Record<string, unknown>): void {
  execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(app.userData, "run"), input: `${pane}\n${JSON.stringify(event)}` });
}

/** Opens the "New work item" form with a name typed in it, and waits for the branch the first commit or a rename would make for the name, with no branch picked. An empty name is typed nothing, and the form keeps the name it generated. */
export const openForm = async (name: string): Promise<void> => {
  await app.click("#new-work-item");
  await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
  if ((await app.evaluate<string>(`document.getElementById("work-item-repo").value`)) !== made.repo) {
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", made.repo);
  }
  const branch = `document.getElementById("work-item-branch").textContent`;
  const later = `${branch}.startsWith("No branch yet. The first commit or a rename makes owlery/")`;
  await app.until(`${later} && !document.getElementById("work-item-base").disabled && !document.getElementById("work-item-branch-menu").disabled`, "the branch, the base and the Branch menu of the name the form generated");
  const generated = await app.evaluate<string>(branch);
  if (name === "") return;
  await app.click("#work-item-title");
  await app.type("#work-item-title", name);
  await app.until(`${later} && ${branch} !== ${JSON.stringify(generated)}`, `the branch of ${name}`);
};

/** What "When it is done" offers under each route the run chooses, the base being the default branch, and nothing under the direct route, where the field is hidden. */
const DESTINATIONS = { review: "stop", inspection: "pull-request,stop", direct: "" } as const;
/** Chooses a route in the form's "Route" field, as a person picks it from the field's list, and waits until "When it is done" offers what that route takes, or is hidden under the direct route. */
export const chooseRoute = async (route: keyof typeof DESTINATIONS): Promise<void> => {
  await app.until(`!document.getElementById("work-item-route-fields").hidden`, "the route's fields of a repository on the owl chain");
  await app.evaluate(`(() => { const menu = document.getElementById("work-item-route"); menu.value = ${JSON.stringify(route)}; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  const offered = `[...document.getElementById("work-item-destination").options].map((option) => option.value).join() === ${JSON.stringify(DESTINATIONS[route])}`;
  await app.until(route === "direct" ? `document.getElementById("work-item-destination-field").hidden` : offered, `"When it is done" as the route ${route} takes it`);
};
/** Registers the run's hooks on the group that calls it: before the case, the scene made and the app started on it; after the case, the app stopped, and the run's folder, the scene and the app's folder in it, removed with the hold. */
export function startApp(): void {
  // The hold waits while another run holds the folder, however long that is, so it stands in a hook of its own that no limit ends (`docs/testing.md` *Waits*), before the hook that makes the scene. The same call registers the run's end after every other hook: the app stopped, and the hold let go whatever the stop threw, so a run that failed leaves no folder. The end removes nothing under the folder, neither the scene nor the app's folder, which the stop leaves since `userDataAt` names it: the hold's release removes the folder whole, and a run that lost its hold removes nothing, since the next run may have made its scene and its app's folder at the same names by then (S11).
  holdAround(
    (taken) => {
      held = taken;
    },
    async () => {
      for (const socket of asking) socket.destroy();
      await app?.stop();
    },
    STOP_MS,
  );

  beforeAll(async () => {
    made = temporaryRepository("project", join(held.folder, "scene"));
    // The remote the finished work item's delegated merge reads its base from (`daemon/github.ts#pushTarget`): a bare repository under the scene's folder, named so that the views which give the repository a remote `origin` of their own meet no remote of that name.
    const remote = join(made.base, "mirror.git");
    git(made.base, "init", "--quiet", "--bare", remote);
    git(made.repo, "remote", "add", "mirror", remote);
    // The ignored files a setup copies, in the main checkout, and the `.gitignore` that ignores them, committed before any work item starts from the branch. The place for work records is committed with it, with the broad gate command its `config.json` names and the script that command runs, so the records the run commits in a worktree stand under a records root that is whole. Owlery's workflow is committed with it too, so the repository is on the owl chain.
    writeFileSync(join(made.repo, ".gitignore"), ".env\n.env.*\nnode_modules/\n*.pem\n");
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": GATE })}\n`);
    mkdirSync(join(made.repo, "scripts"));
    writeFileSync(join(made.repo, "scripts", "check.sh"), GATE_SCRIPT);
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    git(made.repo, "add", ".gitignore", "agentory/README.md", "agentory/config.json", "scripts/check.sh", ".github/workflows/owlery-inspection.yml");
    git(made.repo, "commit", "--quiet", "-m", "ignore");
    for (const [path, text] of Object.entries(IGNORED)) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    // The Claude Code config folder the app's daemon and its panes are given, which is the run's own. Nothing of it is run.
    const config = join(made.base, CLAUDE_CONFIG);
    mkdirSync(config, { recursive: true });
    mkdirSync(join(config, "projects", "-scene"), { recursive: true });
    handedFolder = join(made.base, "claude-work");
    mkdirSync(handedFolder, { recursive: true });
    homeFolder = join(made.base, "claude-home");
    mkdirSync(homeFolder, { recursive: true });
    // The work items the run stores before the app starts (`STORED`), each in a worktree made from `main`, on the branch Owlery makes at a first commit (`branchedWorktree`). The parked one holds one commit, then the records of a round that left no finding and of the broad gate's run, committed with git as a chain commits them, and no inspection, and its record of questions holds two of the inspector's and a decision the person reversed. The finished one holds one commit, which adds `export.ts` with the greeting the chain's finding names and a file of Korean lines (`FINISHED_FILES`), and the commits of a chain that cleared it after one fix are made here and taken off its branch again: the branch takes them once the look is taken, and the stored pull request names the commit they end at. The queued one holds its routing and one open question, and its chain is parked on it. The shown one took the worktree its repository kept ready, whose setup copied the ignored files and ran its command, which succeeded, with no pane, and its chain stopped where its broad gate failed after round 1; the run commits its records once the app has started. The one whose setup failed holds one commit, its routing and a decision the person reversed, and its setup's copy could not copy one ignored path; it has no chain. The one whose frame stage failed holds its routing, which names a framer, and its chain stopped at that stage. The one whose branch took another work item's commit holds its routing and the merge of that commit; it has no chain. The one whose workflow runs the skeleton `inspection-alone` holds that workflow's file and a routing that names it and holds the whole Owl Chain's rows, and its chain stopped on that routing before any stage ran. The one whose pull request merged holds the records of a chain that cleared it, and its pull request is stored merged at the cleared commit; it has no chain. The request's two hold their records below, and no chain.
    const stored = Date.now();
    const parkedAt = await branchedWorktree({ folder: made.repo, title: PARKED, root: made.root });
    commitFile(parkedAt.worktree, "hotfix.ts");
    commitInspection(parkedAt.worktree, { workItem: PARKED_RECORDS, branch: parkedAt.branch, base: parkedAt.baseCommit, inspection: false });
    const parkedRecord = `agentory/threads/${PARKED_RECORDS}/${RECORD_FILE}`;
    writeFileSync(join(parkedAt.worktree, parkedRecord), withReversal(withDecision(ASKED_OF_PARKED.reduce(withQuestion, ""), DECIDED_FOR_PARKED), ASKED_OF_PARKED.length + 1, REVERSED_SAYS));
    // The record is committed by no commit of the run's, and the reversal is a word of the person's that the daemon tries to commit from its first read of the records. So the program that signs commits is set before the app starts, and refuses a commit that holds that record and no other: the commits the run makes in the worktrees after it pass.
    signsThrough(made.repo, `if printf '%s\\n' "$paths" | grep -qxF '${parkedRecord}'; then echo '${SIGNER_SAYS}' >&2; exit 1; fi`);
    const finishedAt = await branchedWorktree({ folder: made.repo, title: FINISHED, root: made.root });
    for (const [path, text] of Object.entries(FINISHED_FILES)) {
      mkdirSync(dirname(join(finishedAt.worktree, path)), { recursive: true });
      writeFileSync(join(finishedAt.worktree, path), text);
      git(finishedAt.worktree, "add", path);
    }
    const uninspected = commitFile(finishedAt.worktree, "export.ts");
    commitClearedAfterAFix(finishedAt.worktree, { workItem: FINISHED_RECORDS, branch: finishedAt.branch, base: finishedAt.baseCommit, route: { route: "whole", destination: "merge", answered: TODAY } });
    const clearedAt = git(finishedAt.worktree, "rev-parse", "HEAD").trim();
    git(finishedAt.worktree, "reset", "--quiet", "--hard", uninspected);
    /** A stage as a daemon stores one that finished. */
    const ran = (kind: ChainStage["kind"], round: number, place: number): ChainStage => ({ kind, round, state: "finished", failure: null, startedAt: stored - (60 - place * 5) * 60_000, endedAt: stored - (56 - place * 5) * 60_000, headlessId: null, refusals: 0, gate: kind === "gate" ? { command: GATE, exitCode: 0, output: true } : null });
    const item = (id: number, title: string, at: typeof parkedAt) => ({ id, title, branch: at.branch, worktree: at.worktree, createdAt: stored - 2 * 60 * 60_000, baseCommit: at.baseCommit, baseBranch: at.baseBranch, pinned: false, muted: false, groupId: null, archivedAt: null });
    const parkedChain: Chain = { state: "parked", says: PARKED_SAYS, since: stored - 50 * 60_000, stages: [ran("round", 1, 0), ran("gate", 1, 1)] };
    const finishedChain: Chain = { state: "rested", says: pullRequestOpenSays(PULL_REQUEST_NUMBER), since: stored - 30 * 60_000, stages: [...FINISHED_STAGES.map(([kind, round], place) => ran(kind, round, place)), ran("pull-request", 2, FINISHED_STAGES.length)] };
    const pullRequest: PullRequest = { number: PULL_REQUEST_NUMBER, url: PULL_REQUEST_ADDRESS, state: "open", head: clearedAt, pushed: clearedAt, checks: "passed", list: CHECKS.map((name) => ({ name, state: "passed", link: null })), listCount: CHECKS.length, readAt: stored, failure: null };
    const queued = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: QUEUED_ID, title: QUEUED, workItem: QUEUED_RECORDS, asks: "Which keys does the settings file hold?", at: stored - 2 * 60 * 60_000 });
    queuedQuestion = queued.questionId;
    nameSetup("succeeded");
    const shownAt = await branchedWorktree({ folder: made.repo, title: SHOWN, root: made.root });
    const copy = await copyIncluded(made.repo, shownAt.worktree);
    if (copy.failure !== null || copy.failed.length > 0) throw new Error(`the setup of ${SHOWN} did not copy every ignored path: ${JSON.stringify(copy)}`);
    // The conversations the config folder keeps, as Claude Code writes a transcript's lines, which the dialog of the repository's conversations lists (#61): the one of the queued work item's pane record, so the pane offers its resume, one in the shown work item's worktree, one in the main checkout, one in a folder and on a branch since gone, and one with no line that names its folder, which the dialog counts as not read.
    const kept = (conversation: string, minutesAgo: number, folder: string | null, branch: string, prompt: string, title: string | null): void => {
      const path = join(config, "projects", "-scene", `${conversation}.jsonl`);
      const lines = folder === null ? [{ type: "summary", sessionId: conversation }] : [{ type: "user", isSidechain: false, cwd: folder, gitBranch: branch, sessionId: conversation, message: { role: "user", content: prompt } }, ...(title === null ? [] : [{ type: "ai-title", aiTitle: title, sessionId: conversation }])];
      writeFileSync(path, lines.map((line) => `${JSON.stringify(line)}\n`).join(""));
      utimesSync(path, (stored - minutesAgo * 60_000) / 1000, (stored - minutesAgo * 60_000) / 1000);
    };
    kept(RESUMED_CONVERSATION, 40, queued.stored.worktree, queued.stored.branch, "Which keys does the settings file hold?", "Read the settings file's keys");
    kept("5e0c2f4a-1b7d-4c39-9e21-6f8a3d4b2c10", 15, shownAt.worktree, shownAt.branch, "Why does the upload test fail on a slow disk?", "Fix the flaky upload test");
    kept("8d3b1e72-4a5c-4f08-b6e9-2c7d1a0f9e34", 3 * 60, made.repo, "main", "Draft the notes of the next release", null);
    kept("c41f9a06-7e2d-4b5a-8c13-9d0e6f2a7b58", 26 * 60, join(made.repo, "old-tools"), "spike-old-tools", "Try the old build tools again", "Try the old build tools again");
    kept("f7a2c5d1-3e8b-4d69-a0f4-1b6c9e2d8a73", 5, null, "", "", null);
    const shownSetup: WorktreeSetup = { copied: copy.copied, copiedCount: copy.copiedCount, failedCopies: [], command: SETUP_FILES[".worktreesetup"], paneId: null, state: "succeeded", exitCode: SETUP_ENDS_WITH, failure: null, startedAt: stored - 110 * 60_000, endedAt: stored - 109 * 60_000, takenReady: true };
    const failedGate: ChainStage = { ...ran("gate", 1, 1), state: "failed", failure: GATE_FAILURE, gate: { command: GATE, exitCode: 1, output: true } };
    const shownChain: Chain = { state: "stopped", says: stoppedSays("gate", 1, GATE_FAILURE), since: failedGate.endedAt ?? stored, stages: [ran("round", 1, 0), failedGate] };
    // The parked work item is set to the account the run hands over, which its repository does not give, so its line names it.
    // The work item whose line carries the count of its decisions, its failed setup and its badge beside its agent's words: one commit, then its routing and its record with the decision the person reversed, committed with git, so no word of the person's is owed. Its setup's copy meets the ignored key, which the main checkout keeps unreadable while that copy runs and gets its mode back before any other copy.
    const uploadsAt = await branchedWorktree({ folder: made.repo, title: UPLOADS, root: made.root });
    commitFile(uploadsAt.worktree, "uploads.ts");
    const uploadsRecord = `agentory/threads/${UPLOADS_RECORDS}/${RECORD_FILE}`;
    write(uploadsAt.worktree, `agentory/threads/${UPLOADS_RECORDS}/routing.md`, routingText(UPLOADS_RECORDS, uploadsAt.branch, TODAY));
    write(uploadsAt.worktree, uploadsRecord, withReversal(withDecision("", DECIDED_FOR_UPLOADS[0]), 1, REVERSED_FOR_UPLOADS));
    commitAll(uploadsAt.worktree, "chore: record a decision made without asking and its reversal");
    const unreadable = join(made.repo, UNREADABLE);
    const readable = statSync(unreadable).mode & 0o777;
    chmodSync(unreadable, 0o000);
    const uploadsCopy = await copyIncluded(made.repo, uploadsAt.worktree).finally(() => chmodSync(unreadable, readable));
    uploadsNotCopied = uploadsCopy.failed.map(({ path }) => path).join();
    if (uploadsCopy.failure !== null || uploadsNotCopied !== UNREADABLE || uploadsCopy.copied.length === 0) throw new Error(`the setup of ${UPLOADS} did not copy its paths but ${UNREADABLE}: ${JSON.stringify(uploadsCopy)}`);
    const uploadsSetup: WorktreeSetup = { copied: uploadsCopy.copied, copiedCount: uploadsCopy.copiedCount, failedCopies: uploadsCopy.failed, command: SETUP_FILES[".worktreesetup"], paneId: null, state: "failed", exitCode: SETUP_ENDS_WITH, failure: null, startedAt: stored - 100 * 60_000, endedAt: stored - 99 * 60_000, idleKeepOuts: [MISTYPED] };
    // The work item whose frame stage failed: its routing, which names a framer, committed with git, and its chain stored stopped at that stage.
    const framingAt = await branchedWorktree({ folder: made.repo, title: FRAMING, root: made.root });
    write(framingAt.worktree, `agentory/threads/${FRAMING_RECORDS}/routing.md`, routingText(FRAMING_RECORDS, framingAt.branch, TODAY).replace("| Planning | the session |", "| Planning | framer |"));
    commitAll(framingAt.worktree, "chore: declare the work item's routing");
    const failedFrame: ChainStage = { ...ran("frame", 0, 0), state: "failed", failure: FRAME_FAILURE };
    const framingChain: Chain = { state: "stopped", says: stoppedSays("frame", 0, FRAME_FAILURE), since: failedFrame.endedAt ?? stored, stages: [failedFrame] };
    // The work item whose build of phase 2 the daemon's end cut, after it was allowed to write a file that another program runs: its routing, which names a framer and a crafter, its frame of two phases, the first phase's build and its record with the Status cell Owlery writes, committed with git, and its chain stored stopped at the second phase's build.
    const buildingAt = await branchedWorktree({ folder: made.repo, title: BUILDING, root: made.root });
    const buildingDirectory = `agentory/threads/${BUILDING_RECORDS}`;
    write(buildingAt.worktree, `${buildingDirectory}/routing.md`, routingText(BUILDING_RECORDS, buildingAt.branch, TODAY).replace("| Planning | the session |", "| Planning | framer |").replace("| Implementation | the session |", "| Implementation | crafter |"));
    write(buildingAt.worktree, `${buildingDirectory}/frame/design.md`, "# Design: build the export of the archive\n\nFramed 2026-11-30 by framer, before the build.\n");
    write(buildingAt.worktree, `${buildingDirectory}/frame/questions.md`, "# Questions for the planner: build the export of the archive\n");
    const buildingPlan = (first: string): string => `# Implementation Plan: build the export of the archive\n\n## Phases\n\n| Phase | Delivers | Verified by | Status |\n|---|---|---|---|\n| 1 | The export's reader | its cases | ${first} |\n| 2 | The export's writer | its cases |  |\n`;
    write(buildingAt.worktree, `${buildingDirectory}/frame/plan.md`, buildingPlan(""));
    commitAll(buildingAt.worktree, "chore: record the frame of the work item");
    write(buildingAt.worktree, "export.txt", "The archive's reader\n");
    const builtFirst = commitAll(buildingAt.worktree, "feat: read the archive for its export");
    write(buildingAt.worktree, `${buildingDirectory}/frame/plan.md`, buildingPlan(`\`${builtFirst.slice(0, 8)}\``));
    write(buildingAt.worktree, `${buildingDirectory}/trail/phases/phase-1.md`, `# Phase 1: ${BUILDING_RECORDS}\n\n## What this phase found\n\nThe reader takes the archive as it stands.\n`);
    // The build's `leaves:` block and its `met:` blocks, written as the stage's steps in the stage's commit.
    write(buildingAt.worktree, `${buildingDirectory}/${RECORD_FILE}`, [BUILDING_STEP, ...BUILDING_KEPT].reduce(withStep, ""));
    git(buildingAt.worktree, "add", "agentory");
    git(buildingAt.worktree, "commit", "--quiet", "-m", "chore: record phase 1 of the build", "-m", `IADD-Routing: ${BUILDING_RECORDS}\nIADD-Built-By: s-build-1`);
    const failedBuild: ChainStage = { ...ran("build", 2, 1), state: "failed", failure: BUILD_FAILURE, endedAt: null, runFiles: [BUILDING_WROTE] };
    const buildingChain: Chain = { state: "stopped", says: stoppedSays("build", 2, BUILD_FAILURE), since: stored - 51 * 60_000, stages: [ran("build", 1, 0), failedBuild] };
    // The work item whose workflow runs the skeleton `inspection-alone`: the workflow's file, a second one the loaders refuse and its routing, which names the first and holds the whole Owl Chain's rows, committed with git, and its chain stored stopped on that routing, with no stage run.
    const aloneAt = await branchedWorktree({ folder: made.repo, title: ALONE, root: made.root });
    write(aloneAt.worktree, ALONE_FILE, aloneWorkflowText());
    write(aloneAt.worktree, REFUSED_FILE, refusedWorkflowText());
    write(aloneAt.worktree, `agentory/threads/${ALONE_RECORDS}/routing.md`, routingText(ALONE_RECORDS, aloneAt.branch, TODAY).replace(`| Branch | ${aloneAt.branch} |`, `| Branch | ${aloneAt.branch} |\n| Workflow | ${ALONE_WORKFLOW} |`));
    commitAll(aloneAt.worktree, "chore: declare the work item's routing and its workflow");
    const aloneChain: Chain = { state: "stopped", says: ALONE_SAYS, since: stored - 20 * 60_000, stages: [] };
    // The work item whose pull request merged: the records of a chain that cleared it, committed with git, and its pull request stored merged at the cleared commit, which no read of the daemon's takes again.
    const mergedAt = await branchedWorktree({ folder: made.repo, title: MERGED, root: made.root });
    commitFile(mergedAt.worktree, "progress.ts");
    const mergedRecord = `agentory/threads/${MERGED_RECORDS}/${RECORD_FILE}`;
    const mergedHolds = withReversalsAnswered(withReversal(withDecision(withStep(withDecision("", MERGED_DECISION), MERGED_STEP), MERGED_RETURNED.decision), 3, MERGED_RETURNED.reversal), [{ id: 3, became: "returned", why: MERGED_RETURNED.why }]);
    write(mergedAt.worktree, mergedRecord, mergedHolds);
    commitAll(mergedAt.worktree, "chore: record two decisions made without asking, and what became of a reversal");
    commitInspection(mergedAt.worktree, { workItem: MERGED_RECORDS, branch: mergedAt.branch, base: mergedAt.baseCommit });
    const mergedHead = git(mergedAt.worktree, "rev-parse", "HEAD").trim();
    // The person reversed the decision after the merge, and Owlery's commit of the reversal stands on the branch alone.
    write(mergedAt.worktree, mergedRecord, withReversal(mergedHolds, 1, MERGED_REVERSAL));
    commitAll(mergedAt.worktree, "chore: record the person's reversal of decision 1");
    // The branch goes on by one commit of code, which the merged pull request does not hold.
    commitFile(mergedAt.worktree, "progress-share.ts");
    // The work item whose pull request stage failed at a cleared head: one commit and the records of a cleared inspection, committed with git, and its chain stored stopped at that stage with no pull request, as the daemon stores a chain whose first `gh pr create` was refused.
    const retryableAt = await branchedWorktree({ folder: made.repo, title: RETRYABLE, root: made.root });
    commitFile(retryableAt.worktree, "digest.ts");
    commitInspection(retryableAt.worktree, { workItem: RETRYABLE_RECORDS, branch: retryableAt.branch, base: retryableAt.baseCommit });
    const failedSend: ChainStage = { ...ran("pull-request", 1, FINISHED_STAGES.length), state: "failed", failure: RETRYABLE_FAILURE };
    const retryableChain: Chain = { state: "stopped", says: stoppedSays("pull-request", 1, RETRYABLE_FAILURE), since: failedSend.endedAt ?? stored, stages: [ran("round", 1, 0), ran("gate", 1, 1), ran("inspection", 1, 2), failedSend] };
    // The work item whose pull request stage failed after its pull request opened: one commit and the records of a cleared inspection, committed with git, its pull request stored open at that head with the head as the commit Owlery sent (`pushed`), as the watch leaves it once its rewrite of the body went through, and its chain stored stopped at that stage, so the view offers the stage again above a merge that stands refused.
    const stoppedAt = await branchedWorktree({ folder: made.repo, title: STOPPED, root: made.root });
    commitFile(stoppedAt.worktree, "summary.ts");
    commitInspection(stoppedAt.worktree, { workItem: STOPPED_RECORDS, branch: stoppedAt.branch, base: stoppedAt.baseCommit });
    const stoppedHead = git(stoppedAt.worktree, "rev-parse", "HEAD").trim();
    const stoppedPullRequest: PullRequest = { number: STOPPED_PULL_REQUEST_NUMBER, url: STOPPED_PULL_REQUEST_ADDRESS, state: "open", head: stoppedHead, pushed: stoppedHead, checks: "passed", list: CHECKS.map((name) => ({ name, state: "passed", link: null })), listCount: CHECKS.length, readAt: stored, failure: null };
    const failedEdit: ChainStage = { ...ran("pull-request", 1, FINISHED_STAGES.length), state: "failed", failure: STOPPED_FAILURE };
    const stoppedChain: Chain = { state: "stopped", says: stoppedSays("pull-request", 1, STOPPED_FAILURE), since: failedEdit.endedAt ?? stored, stages: [ran("round", 1, 0), ran("gate", 1, 1), ran("inspection", 1, 2), failedEdit] };
    // The work item whose pull request's body the watch did not rewrite: one commit, the commit Owlery sent with the body (`pushed`), then a second a person pushed and the records of a cleared inspection at it, committed with git, its pull request stored open at that head with no sentence and no chain, so the daemon's first read of it owes a rewrite of the body, the stand-in for `gh` lists no open pull request of the branch, and the read stores why the rewrite did not go.
    const unrewrittenAt = await branchedWorktree({ folder: made.repo, title: UNREWRITTEN, root: made.root });
    unrewrittenBranch = unrewrittenAt.branch;
    commitFile(unrewrittenAt.worktree, "changelog.ts");
    const unrewrittenSent = git(unrewrittenAt.worktree, "rev-parse", "HEAD").trim();
    commitFile(unrewrittenAt.worktree, "changelog-edit.ts");
    commitInspection(unrewrittenAt.worktree, { workItem: UNREWRITTEN_RECORDS, branch: unrewrittenAt.branch, base: unrewrittenAt.baseCommit });
    const unrewrittenHead = git(unrewrittenAt.worktree, "rev-parse", "HEAD").trim();
    const unrewrittenPullRequest: PullRequest = { number: UNREWRITTEN_PULL_REQUEST_NUMBER, url: UNREWRITTEN_PULL_REQUEST_ADDRESS, state: "open", head: unrewrittenHead, pushed: unrewrittenSent, checks: "passed", list: CHECKS.map((name) => ({ name, state: "passed", link: null })), listCount: CHECKS.length, readAt: stored, failure: null };
    // The work item whose merge the person gave Owlery and which waits for the release that closes on its base: a branch of the release's name at `main`'s commit, which the work item starts from, one commit and the records of a cleared inspection whose routing gives Owlery the merge, committed with git, and its pull request stored open at that head with the head as the commit Owlery sent. The daemon's first read of it finds that the closing release holds the merge.
    git(made.repo, "branch", CLOSING_RELEASE.branch, "main");
    const behindAt = await branchedWorktree({ folder: made.repo, title: BEHIND, root: made.root, base: CLOSING_RELEASE.branch });
    commitFile(behindAt.worktree, "sum.ts");
    commitInspection(behindAt.worktree, { workItem: BEHIND_RECORDS, branch: behindAt.branch, base: behindAt.baseCommit, route: { route: "whole", destination: "merge", answered: TODAY } });
    const behindHead = git(behindAt.worktree, "rev-parse", "HEAD").trim();
    const behindPullRequest: PullRequest = { number: BEHIND_PULL_REQUEST_NUMBER, url: BEHIND_PULL_REQUEST_ADDRESS, state: "open", head: behindHead, pushed: behindHead, checks: "passed", list: CHECKS.map((name) => ({ name, state: "passed", link: null })), listCount: CHECKS.length, readAt: stored, failure: null };
    // The work item whose merge the person gave Owlery and which the stand-in for gh refuses: from `main`, one commit and the records of a cleared inspection whose routing gives Owlery the merge, and its pull request stored open at that head. The daemon asks for the merge at its first read of it.
    const leftAt = await branchedWorktree({ folder: made.repo, title: MERGE_LEFT, root: made.root });
    commitFile(leftAt.worktree, "sheets.ts");
    commitInspection(leftAt.worktree, { workItem: MERGE_LEFT_RECORDS, branch: leftAt.branch, base: leftAt.baseCommit, route: { route: "whole", destination: "merge", answered: TODAY } });
    const leftHead = git(leftAt.worktree, "rev-parse", "HEAD").trim();
    const leftPullRequest: PullRequest = { ...behindPullRequest, number: MERGE_LEFT_PULL_REQUEST_NUMBER, url: MERGE_LEFT_PULL_REQUEST_ADDRESS, head: leftHead, pushed: leftHead };
    // The work item whose chain rests on the work its build is built after: its routing, which names a framer and a crafter, and its frame, whose plan names two issues no work item holds and whose questions hold one the person answered, in one commit, and its chain stored rested with no list, which the daemon writes at its start.
    const waitsAt = await branchedWorktree({ folder: made.repo, title: WAITS, root: made.root });
    const waitsDirectory = `agentory/threads/${WAITS_RECORDS}`;
    write(waitsAt.worktree, `${waitsDirectory}/routing.md`, routingText(WAITS_RECORDS, waitsAt.branch, TODAY).replace("| Planning | the session |", "| Planning | framer |").replace("| Implementation | the session |", "| Implementation | crafter |"));
    write(waitsAt.worktree, `${waitsDirectory}/frame/design.md`, "# Design: chart the export's totals\n\nFramed 2026-11-30 by framer, before the build.\n");
    write(waitsAt.worktree, `${waitsDirectory}/frame/questions.md`, questionsText([WAITS_ASKED]));
    write(waitsAt.worktree, `${waitsDirectory}/frame/plan.md`, `# Implementation Plan: chart the export's totals\n\n## Phases\n\n| Phase | Delivers | Verified by | Status |\n|---|---|---|---|\n| 1 | The chart of the totals | its cases |  |\n\n## Overlap with the release\n\n\`\`\`iadd\nbuild-after: ${WAITED_ISSUES.map((issue) => `#${String(issue)}`).join(" ")}\n\`\`\`\n`);
    commitAll(waitsAt.worktree, "chore: record the frame of the work item");
    const waitsChain: Chain = { state: "rested", says: `${WAITS_FOR_WORK}.`, since: stored - 10 * 60_000, stages: [], waits: "prerequisites" };
    // The work item whose chain rests on the usage limit of the account the run hands over: one commit and its routing, and its chain stored rested after its first stage with the sentence the hold gives, under the limit values and the share the run writes below, which the daemon reads again at its start and keeps.
    const heldAt = await branchedWorktree({ folder: made.repo, title: HELD, root: made.root });
    commitFile(heldAt.worktree, "compress.ts");
    write(heldAt.worktree, `agentory/threads/${HELD_RECORDS}/routing.md`, routingText(HELD_RECORDS, heldAt.branch, TODAY));
    commitAll(heldAt.worktree, "chore: declare the work item's routing");
    const limits: AccountLimit[] = [
      { status: "ok", used: 0.42, resetsAt: stored + 3 * 60 * 60_000, window: "five_hour", at: stored - 20 * 60_000 },
      { status: "ok", used: 0.18, resetsAt: stored + 4 * 24 * 60 * 60_000, window: "seven_day", at: stored - 20 * 60_000 },
    ];
    // The values its 5-hour window kept since its reset, the last of them the value above, so the window's rate since the first reaches its limit about 40 minutes before its reset and the panel's row for it says so.
    const history: AccountLimit[] = [
      { status: "ok", used: 0.12, resetsAt: limits[0]?.resetsAt ?? null, window: "five_hour", at: stored - 100 * 60_000 },
      { status: "ok", used: 0.27, resetsAt: limits[0]?.resetsAt ?? null, window: "five_hour", at: stored - 60 * 60_000 },
      ...(limits[0] === undefined ? [] : [limits[0]]),
    ];
    const heldValue = limits[0];
    if (heldValue === undefined || heldValue.resetsAt === null) throw new Error("the account the run hands over has no 5-hour window");
    const heldChain: Chain = { state: "rested", says: heldSays(HANDED, [heldValue], heldValue.resetsAt, stored), since: stored - 10 * 60_000, stages: [ran("round", 1, 0)], waits: "usage", resumesAt: heldValue.resetsAt };
    const mergedPullRequest: PullRequest = { number: MERGED_PULL_REQUEST_NUMBER, url: MERGED_PULL_REQUEST_ADDRESS, state: "merged", head: mergedHead, pushed: mergedHead, checks: "passed", list: CHECKS.map((name) => ({ name, state: "passed", link: null })), listCount: CHECKS.length, readAt: stored - 10 * 60_000, failure: null };
    // The work item whose branch merged another work item's commit that `main` does not hold: its routing, committed with its own trailer, then the other work item's commit, made from `main` on no branch with that work item's trailer, and the merge of that commit. No branch of the repository holds the other commit but this one.
    const tookAt = await branchedWorktree({ folder: made.repo, title: TOOK, root: made.root });
    write(tookAt.worktree, `agentory/threads/${TOOK_RECORDS}/routing.md`, routingText(TOOK_RECORDS, tookAt.branch, TODAY));
    git(tookAt.worktree, "add", "agentory");
    git(tookAt.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing", "-m", `IADD-Routing: ${TOOK_RECORDS}`);
    git(tookAt.worktree, "checkout", "--quiet", "--detach", "main");
    write(tookAt.worktree, "tags.ts", "export const tags: string[] = [];\n");
    git(tookAt.worktree, "add", "tags.ts");
    git(tookAt.worktree, "commit", "--quiet", "-m", "feat: the history's entries carry tags", "-m", `IADD-Routing: ${TAKEN_RECORDS}`);
    const taken = git(tookAt.worktree, "rev-parse", "HEAD").trim();
    git(tookAt.worktree, "checkout", "--quiet", tookAt.branch);
    git(tookAt.worktree, "merge", "--quiet", "--no-ff", "-m", "Merge the tags of the history", taken);
    tookSays = takenWorkSays({ at: git(tookAt.worktree, "rev-parse", "HEAD").trim(), commit: taken, workItem: TAKEN_RECORDS });
    // The request's two work items, each in a worktree made from `main`: its routing, in the form a hand-over writes, which names the framer and the crafter, and its `issue.md` in one commit, as a creation of several commits them, then its batch in the commit of the stage that writes it, the judgment's for the first and the frame's for the second. Both are stored under request 1.
    const handed: (ReturnType<typeof item> & { request: number })[] = [];
    for (const { issue, records, grounds, questions, recommends } of HANDED_OVER) {
      const at = await branchedWorktree({ folder: made.repo, title: issue.title, root: made.root });
      const directory = `agentory/threads/${records}`;
      const routing = routingText(records, at.branch, TODAY, null, { route: grounds === null ? "whole" : "left", destination: "pull-request", answered: TODAY }, issue.number, new Map(), null, true);
      write(at.worktree, `${directory}/routing.md`, routing);
      write(at.worktree, `${directory}/${ISSUE_FILE}`, issueRecordText(issue, stored));
      commitAll(at.worktree, "chore: hand over the issue");
      if (grounds !== null) {
        const judged = judgedRoutingText(routing, { route: "whole", grounds, look: null }, null, TODAY, recommends);
        const asked = routeQuestion(judged);
        if (asked === null) throw new Error(`the judged routing of ${issue.title} asks no route question`);
        write(at.worktree, `${directory}/routing.md`, judged);
        // The route question, then a question of a model for each recommendation, as the judgment's commit writes them (`stages-before-build.ts#recordRouteJudgment`).
        write(at.worktree, `${directory}/${RECORD_FILE}`, [asked, ...modelQuestions(judged)].reduce((text, question) => withBatchQuestion(text, question), ""));
        commitAll(at.worktree, "chore: record the judgment of the route");
      } else {
        const table = `# Questions for the planner: ${records}\n\n| # | Question | Who can answer | Options & what each implies | Default until answered | Status |\n|---|---|---|---|---|---|\n${questions.map(({ asks, options, fallback }, place) => `| Q${String(place + 1)} | ${asks} | a person | ${options} | ${fallback} | open |\n`).join("")}`;
        const batch = batchAtFrame("", table, routing);
        if (batch === null || readDecisionRecord(batch).questions.length !== questions.length) throw new Error(`the frame of ${issue.title} asks other questions than its table's: ${String(batch)}`);
        write(at.worktree, `${directory}/frame/questions.md`, table);
        write(at.worktree, `${directory}/${RECORD_FILE}`, batch);
        commitAll(at.worktree, "docs: frame the work item");
      }
      handed.push({ ...item(STORED.indexOf(issue.title) + 1, issue.title, at), request: 1 });
    }
    // A ready worktree the run's file lists as leaving, under git's lock, whose `.git` file is a folder: git refuses its removal and its repair does not answer the refusal, so the daemon's start leaves it standing and the Machine dialog names it.
    const unremovedAt = join(held.folder, "ready", "worktrees", "project", ".owlery-ready-a1b2c3");
    mkdirSync(dirname(unremovedAt), { recursive: true });
    git(made.repo, "worktree", "add", "--detach", "--lock", "--reason", READY_REASON, unremovedAt);
    rmSync(join(unremovedAt, ".git"));
    mkdirSync(join(unremovedAt, ".git"));
    // The broad gate's failed runs on the finished work item's branch and on the shown one's, which each failed one case, kept in the scene's shared git folder by the suite's own writer, so the inbox's group "Failing on this machine" holds that case.
    for (const [at, hours] of [[finishedAt, FAILING.hours[0]], [shownAt, FAILING.hours[1]]] as const) {
      const kept = keep({ folder: at.worktree, started: stored - hours * 60 * 60_000, pid: 1, words: [] }, { gate: true, reason: "failed", unhandled: [], files: [{ file: FAILING.file, errors: [], cases: [{ name: FAILING.name, errors: [`${FAILING.message}\n    at uploads.test.ts:12:5`] }] }] });
      if (!("path" in kept)) throw new Error(`the scene's failed gate run on ${at.branch} was not kept: ${kept.problem}`);
    }
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: stored - 3 * 60 * 60_000, groups: [], workItems: [{ ...item(1, PARKED, parkedAt), chain: parkedChain, accountId: HANDED_ID }, { ...item(2, FINISHED, finishedAt), chain: finishedChain, pullRequest, route: { route: "whole", destination: "merge", answeredAt: stored - 3 * 60 * 60_000 } }, queued.stored, { ...item(SHOWN_ID, SHOWN, shownAt), setup: shownSetup, chain: shownChain }, { ...item(UPLOADS_ID, UPLOADS, uploadsAt), setup: uploadsSetup }, { ...item(FRAMING_ID, FRAMING, framingAt), chain: framingChain }, { ...item(BUILDING_ID, BUILDING, buildingAt), chain: buildingChain }, item(TOOK_ID, TOOK, tookAt), ...handed, { ...item(ALONE_ID, ALONE, aloneAt), chain: aloneChain }, { ...item(MERGED_ID, MERGED, mergedAt), pullRequest: mergedPullRequest }, { ...item(HELD_ID, HELD, heldAt), chain: heldChain, accountId: HANDED_ID }, { ...item(RETRYABLE_ID, RETRYABLE, retryableAt), chain: retryableChain }, { ...item(STOPPED_ID, STOPPED, stoppedAt), chain: stoppedChain, pullRequest: stoppedPullRequest }, { ...item(UNREWRITTEN_ID, UNREWRITTEN, unrewrittenAt), pullRequest: unrewrittenPullRequest }, { ...item(BEHIND_ID, BEHIND, behindAt), pullRequest: behindPullRequest, route: { route: "whole", destination: "merge", answeredAt: stored - 3 * 60 * 60_000 } }, { ...item(MERGE_LEFT_ID, MERGE_LEFT, leftAt), pullRequest: leftPullRequest, hookRan: { commit: leftHead, says: mergeLeftHook(leftHead) }, route: { route: "whole", destination: "merge", answeredAt: stored - 3 * 60 * 60_000 } }, { ...item(WAITS_ID, WAITS, waitsAt), chain: waitsChain }], hotfixMerges: [{ workItemId: WORK_ITEMS.length + 1, ...HOTFIX_MERGE, at: stored - 2 * 24 * 60 * 60_000 }] };
    const sample = sampleShell(join(made.base, "stand-ins"));
    app = await BuiltApp.start(
      { SHELL: sample.shell, OWLERY_WORKTREES: made.root, CLAUDE_CONFIG_DIR: config, ...sharedOnGitHub(made.base) },
      {
        // The Settings dialog opens from the application menu, which the main process holds.
        inspectMain: true,
        // The app's folder stands under the run's one folder: the Accounts dialog draws the folder of the account its login made in it.
        userDataAt: join(held.folder, "app"),
        // The daemon's `gh` is the run's own stand-in, which the login shell already names (fixtures/sample-pane.sh), and not the suite's, which answers no call.
        gh: sample.gh,
        writeRun: (runDir) => {
          writeFileSync(join(runDir, READY_FILE), JSON.stringify({ repositories: {}, leaving: { [unremovedAt]: made.repo } }), { mode: 0o600 });
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: STORED.length + 1, nextRepositoryId: 2, nextGroupId: 1, nextRequestId: 2, repositories: [repository] }));
          // The worktree of each stored pull request, by which the stand-in for `gh` knows its head.
          for (const stored of repository.workItems) if ("pullRequest" in stored && stored.pullRequest) writeFileSync(join(runDir, `sample-gh.of-${String(stored.pullRequest.number)}`), stored.worktree, { mode: 0o600 });
          // The scene repository's releases, a closed, a closing and an open one, which the dialog "Open a release" lists.
          writeFileSync(join(runDir, "releases.json"), JSON.stringify({ nextReleaseId: SCENE_RELEASES.length + 1, releases: SCENE_RELEASES }), { mode: 0o600 });
          // One account handed over by its folder, an empty one of the run's own. The parked work item's shell pane runs under it, so the account's block in the usage panel offers no refresh and counts that pane, and no refresh starts. Its row in the Accounts dialog says it is signed in, as the CLI last said, so the dialog draws a sign-in. It holds the limit values a session last handed over, so the usage meter and the usage panel draw them.
          // The record of a Claude Code pane of the queued work item that an earlier daemon ran, whose agent was working when its process ended: the daemon lists it again as an ended pane that offers its resume and says that work was cut (#61).
          writeFileSync(join(runDir, PANES_FILE), JSON.stringify({ records: [{ id: 1, workItemId: QUEUED_ID, kind: "claude", conversation: RESUMED_CONVERSATION, accountId: SYSTEM_DEFAULT_ID, name: null, colour: null, working: true, endedAt: null }], nextId: 2 }), { mode: 0o600 });
          writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: HOME_ID + 1, defaultId: SYSTEM_DEFAULT_ID, accounts: [{ id: HANDED_ID, name: HANDED, adapter: "claude", folder: handedFolder, made: false, signedIn: true, loginEndsAt: stored + 26 * 24 * 60 * 60_000, limits, history }, { id: HOME_ID, name: HOME, adapter: "claude", folder: homeFolder, made: false, signedIn: null, loginEndsAt: null, limits: [{ status: "ok", used: HOME_USED, resetsAt: stored + 2 * 60 * 60_000, window: "five_hour", at: stored - 20 * 60_000 }] }], systemLimits: [] }), { mode: 0o600 });
          // The share at which runs are held, which the 42% of the account the run hands over passes and the 30% of the second one does not, so the daemon keeps the held work item's chain at rest and no other chain holds.
          writeFileSync(join(runDir, "limits.json"), JSON.stringify({ usageHold: HELD_AT }), { mode: 0o600 });
          // What the daemon kept of the heavy commands that ran: the repository's broad gate twice and its suite once, and a suite in a folder no work item names, whose memory no reading found.
          const run = { askedAt: 0, startedAt: 0, exitCode: 0, load: 2.4, beside: false, alone: false };
          const ran = [
            { ...run, repo: made.repo, workItemId: 2, folder: finishedAt.worktree, name: "Broad gate", endedAt: 11 * 60_000, peakFootprint: 6.2 * 1024 ** 3, highestLoad: 11.6 },
            { ...run, repo: made.repo, workItemId: 2, folder: finishedAt.worktree, name: "Broad gate", endedAt: 14 * 60_000, peakFootprint: 7.9 * 1024 ** 3, highestLoad: 12.3 },
            { ...run, repo: made.repo, workItemId: 1, folder: parkedAt.worktree, name: "test", endedAt: 3 * 60_000, peakFootprint: 4.1 * 1024 ** 3, highestLoad: 9.8 },
            { ...run, repo: null, workItemId: null, folder: join(made.root, "scratch"), name: "test", endedAt: 40_000, peakFootprint: null, highestLoad: 5.1 },
          ];
          writeFileSync(join(runDir, "heavy-runs.jsonl"), ran.map((line) => `${JSON.stringify(line)}\n`).join(""), { mode: 0o600 });
          // One stage off its default, so the Settings dialog shows a row with "Use the default" enabled beside the rows that follow the Owl Chain's model, and two ranges: the review rounds' from Sonnet to Opus, and the builds' from Sonnet with no highest.
          writeFileSync(join(runDir, STAGE_MODELS_FILE), JSON.stringify({ round: "sonnet" }), { mode: 0o600 });
          writeFileSync(join(runDir, STAGE_RANGES_FILE), JSON.stringify({ build: { lowest: "sonnet" }, round: { lowest: "sonnet", highest: "opus" } }), { mode: 0o600 });
          // Two budgets, so the Settings dialog shows a row of its budgets with a value in each unit beside the rows that hold none: the review rounds at 400,000 tokens and each work item at $20.00.
          writeFileSync(join(runDir, BUDGETS_FILE), JSON.stringify({ stages: { round: { tokens: 400_000, usd: null } }, workItem: { tokens: null, usd: 20 } }), { mode: 0o600 });
          // Cleared work items of the repository whose review rounds' sessions spent, at their median, more tokens than that budget, so each line of the repository whose work item runs review rounds, by its route and its workflow's skeleton, and that has not finished or cleared says "Likely over budget". The scene's own entries are appended to the same ledger while the app runs.
          const before = clearedBefore(made.repo, stored);
          writeFileSync(join(runDir, LEDGER_FILE), before.entries.map((entry) => `${JSON.stringify(entry)}\n`).join(""), { mode: 0o600 });
          writeFileSync(join(runDir, OUTCOMES_FILE), before.outcomes.map((line) => `${JSON.stringify(line)}\n`).join(""), { mode: 0o600 });
          // What the parked chain's gate and the shown chain's gate printed, which each line's "Show output" draws.
          mkdirSync(join(runDir, GATE_OUTPUT_FOLDER), { mode: 0o700 });
          writeFileSync(join(runDir, GATE_OUTPUT_FOLDER, "1.txt"), GATE_PRINTED, { mode: 0o600 });
          writeFileSync(join(runDir, GATE_OUTPUT_FOLDER, `${String(SHOWN_ID)}.txt`), GATE_FAILED_PRINTED, { mode: 0o600 });
        },
      },
    );
    // The app starts in the background, and the page of a window without the system's focus draws as one a person has left.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    for (const { title, kind, events, setup, route } of WORK_ITEMS) {
      // The request's work items keep no pane, as a creation of several issues opens none, and nor does the held work item, whose pane would run under the account the usage panel counts the parked work item's pane under, or the one whose build waits for other work.
      if (HANDED_OVER.some(({ issue }) => issue.title === title) || title === HELD || title === WAITS) continue;
      if (STORED.includes(title)) {
        // A stored work item has no pane that runs, and the queued one only the ended Claude Code pane its record lists: a second client of the daemon starts one of its kind, which the run waits for as a pane that runs, and its events follow.
        const id = STORED.indexOf(title) + 1;
        await listed({ type: "start", kind, cols: 80, rows: 24, requestId: id, workItemId: id });
        await until(async () => ((!(await listed()).sessions.some((session) => session.workItemId === id && session.kind === kind && session.alive)) ? undefined : true), `a running pane of ${title}`, { poll: 100, fails: () => `the daemon started no pane of ${title}` });
        for (const event of events) feed(createdPane(await listed(), title).id, event);
        continue;
      }
      if (title === HOTFIXED) {
        // A branch of the repository whose name starts with the hotfix prefix, which the person picks for the work item, as the form's "Branch" checks one out: the work item stands on it, and Owlery made none.
        git(made.repo, "branch", HOTFIX_BRANCH, "main");
        await listed({ type: "createWorkItem", requestId: 800, repo: made.repo, title, branch: HOTFIX_BRANCH, kind, cols: 80, rows: 24 });
        await until(async () => (((await listed()).workItems.find((item) => item.title === title)?.hotfix?.prefix !== "hotfix/") ? undefined : true), `${title} on a hotfix branch`, { poll: 100, fails: () => `${title} was never read on a hotfix branch` });
        continue;
      }
      // Before the form opens, since the form names the setup its plan read and the creation runs that one alone.
      nameSetup(setup);
      await openForm(title);
      await app.evaluate(`document.getElementById("work-item-kind").value = ${JSON.stringify(kind)}`);
      if (route !== undefined) await chooseRoute(route);
      // The setup runs only as the person approves its command, which the form asks until one creation did.
      if (setup !== null) {
        await app.until(`!document.getElementById("work-item-approve-field").hidden || document.getElementById("work-item-setup").textContent.includes("Then runs ")`, `the form's setup of ${title}`);
        if (await app.evaluate<boolean>(`!document.getElementById("work-item-approve-field").hidden`)) await app.click("#work-item-approve");
      }
      await app.click("#work-item-create");
      await app.until(`!document.getElementById("work-item-dialog").open && !document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
      // The events follow the pane's start at once: a Claude Code pane that says nothing for ten seconds is listed as waiting.
      for (const event of events) feed(createdPane(await listed(), title).id, event);
      // A rename to its own name gives the work item its branch, as a person gives one with no branch yet its branch, so its line and its view show a branch as a work item that has commits does.
      const created = (await listed()).workItems.find((item) => item.title === title);
      if (!created) throw new Error(`the daemon lists no work item ${title}`);
      await listed({ type: "renameWorkItem", requestId: 900 + created.id, id: created.id, title, branch: true });
      await until(async () => ((!(await listed()).workItems.find((item) => item.id === created.id)?.branch) ? undefined : true), `${title}'s branch from its rename`, { poll: 100, fails: () => `the rename gave ${title} no branch` });
      if (setup === null) continue;
      const begun = await setupOf(title);
      if (begun?.state !== "running" || begun.paneId === null) throw new Error(`the setup of ${title} is not running in a pane: ${JSON.stringify(begun)}`);
      if (setup === "running") continue;
      // The setup pane waits for the code its command ends with, on a line.
      await listed({ type: "input", id: begun.paneId, data: `${SETUP_ENDS_WITH}\n` });
      await until(async () => (((await setupOf(title))?.state !== "succeeded") ? undefined : true), `the setup of ${title} succeeded`, { poll: 100, fails: async () => `the setup of ${title} never succeeded: ${JSON.stringify(await setupOf(title))}` });
    }
    // The approval is taken back, so each view's form, restore dialog and release dialog draw a command the person has not approved.
    await listed({ type: "setRepository", requestId: 990, id: 1, setupApproved: null });
    await archiveWithItsFolderRemoved();
    // The shown work item's view is brought to the front, as a person brings it.
    await app.click(SIDEBAR_LINE);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(SHOWN)}`, `the view of ${SHOWN}`);
    await app.until(`document.getElementById("strip-state").classList.contains("waiting")`, `${SHOWN} as the one that needs the person`);

    // Two commits in the shown work item's worktree, for the commits and the changed files of the preview and the view.
    const shown = (await listed()).workItems.find((item) => item.title === SHOWN);
    if (!shown) throw new Error(`the daemon lists no work item ${SHOWN}`);
    commitFile(shown.worktree, "redirect.ts");
    commitFile(shown.worktree, "redirect.test.ts");
    await app.until(`document.querySelectorAll("#view-detail .commit").length === 2 && document.querySelectorAll("#view-detail .file").length === 2`, "the two commits and the two changed files");
    // The commits no other branch holds on the branch of the work item whose stage waits for the machine, for its delete dialog. They are made before the look, so no line says them since it.
    const toDelete = (await listed()).workItems.find((item) => item.title === QUEUED);
    if (!toDelete) throw new Error(`the daemon lists no work item ${QUEUED}`);
    for (const subject of QUEUED_COMMITS) {
      writeFileSync(join(toDelete.worktree, "settings.ts"), `// ${subject}\n`);
      git(toDelete.worktree, "add", "settings.ts");
      git(toDelete.worktree, "commit", "--quiet", "-m", subject);
    }

    // The inspection of the work item that offers "Open pull request" at a cleared head, committed before the look, so the summary does not count it as given since the look, and no pull request is stored for it.
    const offered = (await listed()).workItems.find((item) => item.title === OFFERED);
    if (!offered?.baseCommit) throw new Error(`the daemon lists no work item ${OFFERED} with its base commit`);
    commitFile(offered.worktree, "filter.ts");
    commitInspection(offered.worktree, { workItem: OFFERED_RECORDS, branch: branchOf(offered), base: offered.baseCommit });
    await until(async () => (((await listed()).workItems.find((item) => item.id === offered.id)?.inspection?.state !== "cleared") ? undefined : true), `the inspection of ${OFFERED} read cleared`, { poll: 100, fails: () => `the inspection of ${OFFERED} never read cleared` });

    // The work item cleared again: the records of a chain that cleared it, a commit by hand that lapses that inspection, and the way back as the daemon's chain commits it, round 2 on that commit, the gate's run on round 2's commit and the second run, which clears that commit. The ledger holds the way back's three stages, each at the commit it started at. It is cleared again before the look, so the summary does not count it.
    const again = (await listed()).workItems.find((workItem) => workItem.title === CLEARED_AGAIN);
    if (!again?.baseCommit) throw new Error(`the daemon lists no work item ${CLEARED_AGAIN} with its base commit`);
    const againDirectory = `agentory/threads/${CLEARED_AGAIN_RECORDS}`;
    againClearedAt = commitInspection(again.worktree, { workItem: CLEARED_AGAIN_RECORDS, branch: branchOf(again), base: again.baseCommit });
    againLapsedBy = commitFile(again.worktree, RESIZED);
    write(again.worktree, `${againDirectory}/trail/rounds/round-2.md`, roundRecord(`# Review round 2: ${CLEARED_AGAIN_RECORDS}`, `${againLapsedBy} against main`));
    const againRound = commitAll(again.worktree, "chore: record review round 2");
    write(again.worktree, `${againDirectory}/trail/gate.md`, gateText(readFileSync(join(again.worktree, againDirectory, "trail", "gate.md"), "utf8"), CLEARED_AGAIN_RECORDS, { head: againRound, base: again.baseCommit }));
    const againGated = commitAll(again.worktree, "chore: record the broad gate's run");
    write(again.worktree, `${againDirectory}/inspection.md`, inspectionWith(readFileSync(join(again.worktree, againDirectory, "inspection.md"), "utf8"), CLEARED_AGAIN_RECORDS, 2, `${againRound} against main`));
    commitAll(again.worktree, "chore: record the inspector's verdict");
    const wayBack = [["round", 2, againLapsedBy], ["gate", 2, againRound], ["inspection", 2, againGated]] as const;
    const backAt = Date.now();
    appendFileSync(join(app.userData, "run", "ledger.jsonl"), wayBack.map(([kind, round, head], at) => `${JSON.stringify({ ...chainEntry(again, kind, round, backAt + at * 5 * 60_000), head })}\n`).join(""), { mode: 0o600 });
    // The daemon can have read the first inspection as cleared before the commit that lapsed it, so the state alone does not say that it read the way back.
    let againNow: WorkItem["inspection"] = null;
    await until(
      async () => {
        againNow = (await listed()).workItems.find((workItem) => workItem.id === again.id)?.inspection ?? null;
        return againNow?.state === "cleared" && againNow.commit === againRound ? true : undefined;
      },
      `the inspection of ${CLEARED_AGAIN} read cleared again at ${againRound}`,
      { poll: 100, fails: () => `the inspection of ${CLEARED_AGAIN} never read cleared again at ${againRound}: ${JSON.stringify(againNow)}` },
    );

    // The look the summary is read against, taken before any inspection but those of the work item cleared again and of the work item that offers "Open pull request": a second client of the daemon sends `looked`, and the daemon writes the look into its run folder. The page's own `looked` is held back from here on, whichever event sends it, the page that leaves among them, so no look of the page holds the inspections the run gives below.
    // So is its report of a heavy decision its view shows, so the line of `BUILDING` counts the decision in every theme.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { if (data !== '{"type":"looked"}' && !(typeof data === "string" && data.startsWith('{"type":"decisionsRead"'))) send.call(this, data); }; })()`);
    const lookFile = join(app.userData, "run", "last-look.json");
    const lookAsked = Date.now();
    await listed({ type: "looked" });
    const lookTaken = (): boolean => existsSync(lookFile) && (JSON.parse(readFileSync(lookFile, "utf8")) as { at: number }).at >= lookAsked;
    await until(async () => ((!lookTaken()) ? undefined : true), "the look taken at the second client's `looked`", { poll: 100, fails: () => "the daemon wrote no look taken at the second client's `looked`" });

    // The parked work item stands as the run stored it: the daemon reads the two questions of its record, and its line waits for the person.
    await app.until(`document.querySelector('${PARKED_LINE} .state-icon.waiting')`, "the parked work item as one that needs the person");

    // The two decisions the look does not hold, committed to the record of the work item whose setup failed in one commit after the look, so its line counts them beside its reversal and its badge counts the commit.
    const uploads = (await listed()).workItems.find((workItem) => workItem.title === UPLOADS);
    if (!uploads || uploads.newCommits === null) throw new Error(`the daemon lists no work item ${UPLOADS} with a count of its commits`);
    write(uploads.worktree, uploadsRecord, DECIDED_FOR_UPLOADS.slice(1).reduce(withDecision, readFileSync(join(uploads.worktree, uploadsRecord), "utf8")));
    commitAll(uploads.worktree, "chore: record two decisions made without asking");
    const ofUploads = async (): Promise<WorkItem | undefined> => (await listed()).workItems.find((workItem) => workItem.id === uploads.id);
    let uploadsNow: WorkItem | undefined;
    await until(
      async () => {
        uploadsNow = await ofUploads();
        return uploadsNow?.decisions.length === DECIDED_FOR_UPLOADS.length && uploadsNow.newCommits === (uploads.newCommits ?? 0) + 1 ? true : undefined;
      },
      `${UPLOADS} read with its ${String(DECIDED_FOR_UPLOADS.length)} decisions and one more commit`,
      { poll: 100, fails: () => `${UPLOADS} never read with its ${String(DECIDED_FOR_UPLOADS.length)} decisions and one more commit: ${JSON.stringify({ decisions: uploadsNow?.decisions, newCommits: uploadsNow?.newCommits })}` },
    );

    // The heavy decision of the work item whose build of phase 2 failed, committed after the look as the ruling during that build commits it, so its line counts it before its step.
    const building = (await listed()).workItems.find((workItem) => workItem.title === BUILDING);
    if (!building) throw new Error(`the daemon lists no work item ${BUILDING}`);
    const buildingRecord = `agentory/threads/${BUILDING_RECORDS}/${RECORD_FILE}`;
    write(building.worktree, buildingRecord, withDecision(readFileSync(join(building.worktree, buildingRecord), "utf8"), BUILDING_HEAVY));
    git(building.worktree, "add", "agentory");
    git(building.worktree, "commit", "--quiet", "-m", "chore: record the ruling during the build of phase 2", "-m", `IADD-Routing: ${BUILDING_RECORDS}`);
    const ofBuilding = async (): Promise<WorkItem | undefined> => (await listed()).workItems.find((workItem) => workItem.id === building.id);
    let buildingNow: WorkItem | undefined;
    await until(
      async () => {
        buildingNow = await ofBuilding();
        return buildingNow?.decisions.length === 1 ? true : undefined;
      },
      `${BUILDING} read with its heavy decision`,
      { poll: 100, fails: () => `${BUILDING} never read with its heavy decision: ${JSON.stringify(buildingNow?.decisions)}` },
    );

    // The finished work item: its branch takes the commits of the chain that cleared it, made before the start, so its inspection is given after the look, and the entries of that chain's stages are appended to the daemon's ledger, which the daemon reads at each `readLedger`, each agent's entry with its session, its account, its model and what it was given, so the sheet's second rows name them, and each headless stage's with how far the account's weekly window rose, so the sheet's column "Limit used" shows it. The stored pull request names the cleared commit as the one pushed, and the daemon's next read of it through the stand-in for `gh` gives that commit as its head.
    const finished = (await listed()).workItems.find((workItem) => workItem.title === FINISHED);
    if (!finished?.baseCommit) throw new Error(`the daemon lists no work item ${FINISHED} with its base commit`);
    git(finished.worktree, "merge", "--quiet", "--ff-only", clearedAt);
    const ended = Date.now();
    appendFileSync(join(app.userData, "run", "ledger.jsonl"), FINISHED_STAGES.map(([kind, round], place) => `${JSON.stringify(ranAs(chainEntry(finished, kind, round, ended + place * 5 * 60_000), FINISHED_SESSIONS[place] ?? null, FINISHED_RISES[place] ?? null, FINISHED_GUESSES[place] ?? false))}\n`).join(""), { mode: 0o600 });
    const ofFinished = async (): Promise<WorkItem | undefined> => (await listed()).workItems.find((workItem) => workItem.id === finished.id);
    let finishedNow: WorkItem | undefined;
    // The daemon reads a pull request whose checks are pending or whose head is not the pushed commit again `PR_POLL_MS`, 30 s, after its last read, so the state can come that long after the merge and the ledger's lines, and the bound holds that span over the bound for a state.
    await until(
      async () => {
        finishedNow = await ofFinished();
        return finishedNow?.inspection?.state === "cleared" && finishedNow.pullRequest?.head === clearedAt && finishedNow.pullRequest.checks === "passed" && finishedNow.pullRequest.failure === null ? true : undefined;
      },
      `${FINISHED} read cleared with its pull request at the cleared commit`,
      { ms: PR_POLL_MS + STATE_MS, poll: 200, fails: () => `${FINISHED} never read cleared with its pull request at the cleared commit: ${JSON.stringify({ inspection: finishedNow?.inspection, pullRequest: finishedNow?.pullRequest })}` },
    );

    // The finished work item's pending line comments, left on its branch's changes once its branch holds the cleared commit, from a second client of the daemon.
    for (const [at, { path, first, last, text }] of FINISHED_COMMENTS.entries()) {
      const answer = await answerTo({ type: "addLineComment", requestId: 950 + at, workItemId: finished.id, source: { kind: "branch" }, path, start: { side: "new", line: first }, end: { side: "new", line: last }, text });
      if (answer.type !== "lineComments") throw new Error(`the daemon refused the comment on ${path}: ${JSON.stringify(answer)}; the file as the daemon reads it now: ${JSON.stringify(await answerTo({ type: "readDiffFile", requestId: 960 + at, workItemId: finished.id, source: { kind: "branch" }, path }))}`);
    }

    // The lapsed work item's inspection: the records of a chain that cleared it, committed with git in its worktree, and one commit after them, which lapses the inspection. The ledger holds no entry of it.
    const lapsed = (await listed()).workItems.find((workItem) => workItem.title === LAPSED);
    if (!lapsed?.baseCommit) throw new Error(`the daemon lists no work item ${LAPSED} with its base commit`);
    lapsedClearedAt = commitInspection(lapsed.worktree, { workItem: LAPSED_RECORDS, branch: branchOf(lapsed), base: lapsed.baseCommit });
    // `commitInspection` commits the routing, then round 1's record, whose target is the routing's commit, and gives the commit of that record, which the gate's run and the inspection name. So the commit round 1 read is the cleared commit's parent.
    lapsedRoundAt = git(lapsed.worktree, "rev-parse", `${lapsedClearedAt}^`).trim();
    lapsedBy = commitFile(lapsed.worktree, AFTER_THE_INSPECTION);
    const inspectionOfLapsed = async (): Promise<WorkItem["inspection"]> => (await listed()).workItems.find((workItem) => workItem.id === lapsed.id)?.inspection ?? null;
    let lapsedNow: WorkItem["inspection"] = null;
    await until(
      async () => {
        lapsedNow = await inspectionOfLapsed();
        return lapsedNow?.state === "lapsed" && lapsedNow.commit === lapsedClearedAt ? true : undefined;
      },
      `the inspection of ${LAPSED} read lapsed at ${lapsedClearedAt}`,
      { poll: 100, fails: () => `the inspection of ${LAPSED} never read lapsed at ${lapsedClearedAt}: ${JSON.stringify(lapsedNow)}` },
    );

    // One commit on the branch of a work item with no record, and the shown work item's routing and one round's record, each in a commit of its own as a chain commits them.
    const atReview = (await listed()).workItems.find((item) => item.title === AT_REVIEW);
    if (!atReview) throw new Error(`the daemon lists no work item ${AT_REVIEW}`);
    commitFile(atReview.worktree, "history.ts");
    // Three more panes of the work item at review, whose tabs a person marked green, blue and pink, as its tab's menu marks them, and the blue one renamed. Its own pane keeps no colour.
    const panesOf = async (): Promise<SessionInfo[]> => (await listed()).sessions.filter((session) => session.workItemId === atReview.id).sort((a, b) => a.id - b.id);
    for (const [at] of TAB_COLOURS.entries()) await listed({ type: "start", requestId: 20 + at, kind: "shell", cols: 80, rows: 24, workItemId: atReview.id });
    await until(async () => (((await panesOf()).length !== 1 + TAB_COLOURS.length) ? undefined : true), `${AT_REVIEW}'s ${String(1 + TAB_COLOURS.length)} panes`, { poll: 100, fails: async () => `${AT_REVIEW} never held ${String(1 + TAB_COLOURS.length)} panes: ${JSON.stringify(await panesOf())}` });
    const added = (await panesOf()).slice(1);
    for (const [at, colour] of TAB_COLOURS.entries()) await listed({ type: "setPane", requestId: 30 + at, id: added[at]?.id ?? 0, colour, ...(colour === "blue" ? { name: MARKED_NAME } : {}) });
    await until(async () => (((await panesOf()).map((pane) => pane.colour ?? "").join() !== `,${TAB_COLOURS.join()}`) ? undefined : true), `the tabs of ${AT_REVIEW} in their colours`, { poll: 100, fails: async () => `the tabs of ${AT_REVIEW} never held their colours: ${JSON.stringify(await panesOf())}` });
    // Its route was left to the orchestrator, which judged the whole Owl Chain and applied two models inside the scene's ranges, so the view's facts show the judgment, the models and their grounds.
    const left = routingText(SHOWN_RECORDS, branchOf(shown), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }, null, new Map(SHOWN_APPLIES.map(({ stage, model }) => [stage, model] as const)));
    write(shown.worktree, `agentory/threads/${SHOWN_RECORDS}/routing.md`, judgedRoutingText(left, { route: "whole", grounds: SHOWN_GROUNDS, look: null }, null, TODAY, [], SHOWN_APPLIES));
    // The issue the shown work item was picked from, committed with its routing, as a creation from an issue commits them.
    write(shown.worktree, `agentory/threads/${SHOWN_RECORDS}/${ISSUE_FILE}`, issueRecordText({ ...SHOWN_ISSUE, author: "dana", createdAt: "2026-11-20T09:00:00Z", body: "Sign in from /history?sort=date and the page that opens is /history.", comments: [] }, stored));
    const routed = commitAll(shown.worktree, "chore: declare the work item's routing");
    write(shown.worktree, `agentory/threads/${SHOWN_RECORDS}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${SHOWN_RECORDS}`, `${routed} against main`));
    commitAll(shown.worktree, "chore: record review round 1");
    await app.until(`document.querySelector('${place("proofer")} .note')?.textContent === "1 round" && document.querySelectorAll("#view-detail .commit").length === 4 && document.querySelector("#view-fact-list .fact-link")?.textContent === ${JSON.stringify(SHOWN_ISSUE_FACT)} && document.body.textContent.includes(${JSON.stringify(`judged by the orchestrator on ${TODAY}: ${SHOWN_GROUNDS}`)}) && [...document.querySelectorAll("#view-fact-list dt")].some((term) => term.textContent === "Models")`, "the shown work item's round as recorded, the two commits of its records, and its issue and its models among its facts");

    // The work item made on "Review only": its routing, which the form's route writes, and a round that left no finding, each in a commit of its own as a chain commits them.
    const reviewed = (await listed()).workItems.find((item) => item.title === REVIEWED);
    if (!reviewed) throw new Error(`the daemon lists no work item ${REVIEWED}`);
    write(reviewed.worktree, `agentory/threads/${REVIEWED_RECORDS}/routing.md`, routingText(REVIEWED_RECORDS, branchOf(reviewed), TODAY, null, { route: "review", destination: "stop", answered: TODAY }));
    const reviewedRouting = commitAll(reviewed.worktree, "chore: declare the work item's routing");
    write(reviewed.worktree, `agentory/threads/${REVIEWED_RECORDS}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${REVIEWED_RECORDS}`, `${reviewedRouting} against main`));
    const reviewedAt = commitAll(reviewed.worktree, "chore: record review round 1");
    await until(async () => (((await listed()).workItems.find((item) => item.id === reviewed.id)?.reviewed !== reviewedAt) ? undefined : true), `${REVIEWED} read as reviewed at ${reviewedAt}`, { poll: 100, fails: () => `${REVIEWED} was never read as reviewed at ${reviewedAt}` });

    // The work item made on "Inspection only": its routing, which the form's route writes, in a commit as a chain's first start commits it.
    const inspected = (await listed()).workItems.find((item) => item.title === INSPECTED);
    if (!inspected) throw new Error(`the daemon lists no work item ${INSPECTED}`);
    write(inspected.worktree, `agentory/threads/${INSPECTED_RECORDS}/routing.md`, routingText(INSPECTED_RECORDS, branchOf(inspected), TODAY, null, { route: "inspection", destination: "pull-request", answered: TODAY }));
    commitAll(inspected.worktree, "chore: declare the work item's routing");
    await until(async () => (((await listed()).workItems.find((item) => item.id === inspected.id)?.route?.route !== "inspection") ? undefined : true), `${INSPECTED} read on the inspection alone`, { poll: 100, fails: () => `${INSPECTED} was never read on the inspection alone` });
    // The work item made on "Direct, no records": one commit and no records, as one agent's change in its pane leaves it.
    const direct = (await listed()).workItems.find((item) => item.title === DIRECT);
    if (!direct) throw new Error(`the daemon lists no work item ${DIRECT}`);
    commitFile(direct.worktree, "README.md");
    await until(async () => (((await listed()).workItems.find((item) => item.id === direct.id)?.newCommits !== 1) ? undefined : true), `${DIRECT} read with its one commit`, { poll: 100, fails: () => `${DIRECT} was never read with its one commit` });

    // The work item whose route the orchestrator judged direct: one commit of its build, then its routing judged direct with the commit it read and the step of the person's look, in one commit as `stages-before-build.ts#recordRouteJudgment` commits them.
    const judgedDirect = (await listed()).workItems.find((item) => item.title === JUDGED_DIRECT);
    if (!judgedDirect) throw new Error(`the daemon lists no work item ${JUDGED_DIRECT}`);
    const built = commitFile(judgedDirect.worktree, "hero.html");
    const leftDirect = routingText(JUDGED_DIRECT_RECORDS, branchOf(judgedDirect), TODAY, null, { route: "left", destination: "pull-request", answered: TODAY });
    const judgment = { route: "direct" as const, grounds: JUDGED_DIRECT_GROUNDS, look: JUDGED_DIRECT_LOOK };
    write(judgedDirect.worktree, `agentory/threads/${JUDGED_DIRECT_RECORDS}/routing.md`, judgedRoutingText(leftDirect, judgment, built, TODAY));
    write(judgedDirect.worktree, `agentory/threads/${JUDGED_DIRECT_RECORDS}/${RECORD_FILE}`, withStep("", lookStep(judgment)));
    const judgedAt = commitAll(judgedDirect.worktree, "chore: record the orchestrator's judgment of the work item's route");
    let read: WorkItem | undefined;
    await until(
      async () => {
        read = (await listed()).workItems.find((item) => item.id === judgedDirect.id);
        return read?.reviewed === judgedAt && read.route?.route === "direct" && read.steps?.length === 1 ? true : undefined;
      },
      `${JUDGED_DIRECT} read as judged direct and reviewed at ${judgedAt} with its step`,
      { poll: 100, fails: () => `${JUDGED_DIRECT} was never read as judged direct and reviewed at ${judgedAt} with its step: ${JSON.stringify({ route: read?.route, reviewed: read?.reviewed, steps: read?.steps })}` },
    );

    // The cap on agents, set as a person sets it to the agents that run, and the answer to the queued work item's question, after which the daemon resumes its chain, whose first stage then waits for the machine.
    const running = (await listed()).machine?.agents.running;
    if (running === undefined) throw new Error("the daemon sends no machine");
    await listed({ type: "setCaps", requestId: 1, agents: running });
    await until(async () => (((await listed()).machine?.agents.set !== running) ? undefined : true), `the cap on agents kept at ${String(running)}`, { poll: 100, fails: () => `the daemon never kept the cap on agents at ${String(running)}` });
    await listed({ type: "answerQuestions", requestId: 2, workItemId: QUEUED_ID, answers: [{ questionId: queuedQuestion, answer: "The window's size and its theme." }] });
    await until(async () => (((await listed()).machine?.agents.queue.length !== 1) ? undefined : true), `a stage of the chain of ${QUEUED} waiting for the machine`, { poll: 100, fails: async () => `the chain of ${QUEUED} never had a stage wait for the machine: ${JSON.stringify({ agents: (await listed()).machine?.agents, chain: (await listed()).workItems.find((item) => item.id === QUEUED_ID)?.chain })}` });
    // An untracked file at a nested path and the ignored `.env` in that work item's worktree, for its delete dialog. They are written once its stage waits: the daemon resumes a chain only in a worktree whose every change a commit holds, and an untracked file is such a change.
    for (const { path, text } of [QUEUED_UNTRACKED, QUEUED_IGNORED]) {
      mkdirSync(dirname(join(toDelete.worktree, path)), { recursive: true });
      writeFileSync(join(toDelete.worktree, path), text);
    }

    // A command of the work item at review takes the one turn on the machine, and one in a folder no work item names waits behind it.
    for (const [folder, name, place] of [[atReview.worktree, "test", "review"], [join(made.root, "scratch"), "install", "outside"]] as const) {
      const socket = createConnection(join(app.userData, "run", "turns.sock"));
      asking.push(socket);
      await new Promise<void>((resolve, reject) => {
        socket.once("connect", () => resolve());
        socket.once("error", reject);
      });
      socket.write(`${JSON.stringify({ is: "ask", folder, name, place, alone: false })}\n`);
    }
    await until(async () => (((await listed()).machine?.heavy.queue.length !== 2) ? undefined : true), "the two heavy commands in the queue", { poll: 100, fails: async () => `the two heavy commands never stood in the queue: ${JSON.stringify((await listed()).machine?.heavy)}` });

    // The page loads again, and opens on the summary of the look taken before the inspections. The new page is a new document, and its focus is emulated again. Its preload tells it again that the app started in the background, so it keeps its notifications and raises none of the system's.
    await app.cdp("Page.reload");
    await app.until(`document.getElementById("summary-screen")?.hidden === false`, "the summary in front of the page loaded again");
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  }, 240_000);
}
