// The scene of the screenshot run: the invented work items, records,
// decisions, questions and commits ./screenshots.test.ts draws, with the
// words each view waits for in them. ./screenshots-app.ts makes the scene
// in the built app, ./screenshots-views.ts brings each view of it to the
// front, and ./screenshot-command.test.ts reads the order of its work items.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chainStoppedSays } from "../src/daemon/chain/says";
import { DAEMON_ENDED } from "../src/daemon/chain/store";
import { FILES_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { skeletonRefusesSays } from "../src/daemon/chain/skeletons";
import { copyText } from "../src/daemon/copy-source";
import { FAILED_IN_WORKTREE } from "../src/daemon/gate-where";
import { SKELETONS } from "../src/shared/protocol-skeletons";
import { releaseMergeWords } from "../src/shared/protocol-release";
import { NUMBER_SAYS } from "../src/daemon/release-number";
import type { ModelRecommendation } from "../src/shared/stage-models";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { ModelOutcome } from "../src/daemon/model-outcomes";
import { ownPath } from "./own-repository";

/** The run, started by `pnpm run screenshots`. Without it ./screenshot-command.test.ts is the cases. */
export const RUN = process.env.OWLERY_SCREENSHOTS === "1";
export const APP_DIR = join(__dirname, "..");

/** The pane's process of the run. */
export const SAMPLE_PANE = join(__dirname, "fixtures", "sample-pane.sh");

/** What the agent of the work item whose setup failed said last, an invented example longer than its line's second row. */
export const UPLOADS_SAYS = "A failed upload now retries with a growing wait between tries, and a file that still fails stays in the queue with its error beside it.";

/**
 * The work item whose chain rests on the usage limit of the account the run
 * hands over (#74): the run stores it set to that account, with a chain
 * that rested after its first stage, and keeps no pane of it, since a pane
 * under that account would count in its block of the usage panel. The run
 * writes the share at which runs are held as `HELD_AT` into the run's
 * `limits.json`, under the 42% of that account's 5-hour window and over the
 * `HOME_USED` of the other, so the daemon keeps the chain at rest at its
 * start, and the dialog of "Start now" lists `HOME` among the accounts with
 * room. Its view is the view
 * "held", and the Machine dialog's row of that share is the view
 * "machine-hold".
 */
export const HELD = "Compress the exported history";
export const HELD_RECORDS = "1795396364-compress-the-exported-history";
export const HELD_AT = 40;
/** The work item the run stores with a cleared inspection at its head, no pull request and a chain that stopped where its pull request stage failed (#1374): the run commits one file and the records of a cleared inspection in its worktree, in the folder of the records this name gives, and stores the chain. Its view is the view "pull-request-retry", whose pull request section offers "Retry pull request" where "Open pull request" would stand. */
export const RETRYABLE = "Send the history digest";
export const RETRYABLE_RECORDS = "1795396365-send-the-history-digest";
/** Why that work item's pull request stage failed, as the daemon words it from what `gh` printed. */
export const RETRYABLE_FAILURE = "gh pr create exited with 1: HTTP 401: Bad credentials";
/** The work item the run stores with a cleared inspection at its head, an open pull request that carries that head as its `pushed`, and a chain that stopped where its pull request stage failed after the pull request opened (#1388): the run commits one file and the records of a cleared inspection in its worktree, in the folder of the records this name gives, and stores the chain and the pull request. Its view is the view "merge-stopped", where "Retry pull request" stands above "Merge" standing disabled with the sentence that the stage stopped. */
export const STOPPED = "Share the export's summary";
export const STOPPED_RECORDS = "1795396366-share-the-exports-summary";
/** Why that work item's pull request stage failed, as the daemon words it from what `gh` printed. */
export const STOPPED_FAILURE = "gh pr edit exited with 1: HTTP 401: Bad credentials";
/** The pull request that work item stores, as the stand-in for `gh` answers a read of it (fixtures/sample-gh/gh). */
export const STOPPED_PULL_REQUEST_NUMBER = 14;
export const STOPPED_PULL_REQUEST_ADDRESS = "https://github.com/owner/project/pull/14";
/** The work item the run stores with an open pull request whose head on GitHub, a commit a person pushed after Owlery sent the body, carries a cleared inspection, so the watch owes a rewrite of the body for it (#1435): the run commits two files and the records of a cleared inspection in its worktree, in the folder of the records this name gives, and stores the pull request with the first commit as its `pushed`. The stand-in for `gh` lists no open pull request of the branch, so the watch's rewrite does not go and the view says why under the pull request. Its view is the view "rewrite-failed", where "Merge" stands disabled with the sentence that the body does not carry the inspection. */
export const UNREWRITTEN = "Send the export's changelog";
export const UNREWRITTEN_RECORDS = "1795396367-send-the-exports-changelog";
/** The pull request that work item stores, as the stand-in for `gh` answers a read of it (fixtures/sample-gh/gh). */
export const UNREWRITTEN_PULL_REQUEST_NUMBER = 15;
export const UNREWRITTEN_PULL_REQUEST_ADDRESS = "https://github.com/owner/project/pull/15";
/** The work item the run stores with a cleared inspection at its head, an open pull request that carries that head as its `pushed`, and its merge given to Owlery, into the branch of the scene's closing release (`SCENE_RELEASES`), so that release holds the merge (#1739): the run commits one file and the records of a cleared inspection in its worktree, in the folder of the records this name gives, and stores the pull request without the hold, which the daemon's own read of it adds. Its line in the view "inbox" stands among the cleared ones and names the release (`BEHIND_SAYS`). */
export const BEHIND = "Sum the export's rows";
export const BEHIND_RECORDS = "1795396368-sum-the-exports-rows";
/** The pull request that work item stores, as the stand-in for `gh` answers a read of it, into `CLOSING_RELEASE.branch` (fixtures/sample-gh/gh). */
export const BEHIND_PULL_REQUEST_NUMBER = 16;
export const BEHIND_PULL_REQUEST_ADDRESS = "https://github.com/owner/project/pull/16";
/** The scene's closing release, which holds that merge: its version and its branch, which the run makes in the scene repository at `main`'s commit, so the work item starts from it. */
export const CLOSING_RELEASE = { version: "0.2.0", branch: "release/v0.2.0" } as const;
/** What that work item's line says in its second row. */
export const BEHIND_SAYS = `Cleared, the merge waits for release ${CLOSING_RELEASE.version}`;
/** The work item the run stores as `BEHIND` is, but into `main`, where no release holds the merge: Owlery asks for it, the stand-in for `gh` refuses that one merge and reads the pull request open after it, and the rules it answers for `main` require the check `unit`, which it lists no run of. So the merge is left to the person (#1641), which the views of ./screenshots-merge-left.ts show. */
export const MERGE_LEFT = "Name the export's sheets";
export const MERGE_LEFT_RECORDS = "1795396369-name-the-exports-sheets";
/** What the push of that work item's branch says of the repository's push hook (`src/daemon/pull-request-push.ts#pushFrom`), its commit as the scene makes it. */
export const mergeLeftHook = (commit: string): string => `The repository's push hook ran in the repository's main checkout when Owlery pushed \`${commit.slice(0, 7)}\`, and checked the files there and not this branch's. While a stage whose session may write ran, files git ignores changed: in \`node_modules/\`, 2 new. Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs. To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.`;
export const MERGE_LEFT_PULL_REQUEST_NUMBER = 17;
export const MERGE_LEFT_PULL_REQUEST_ADDRESS = "https://github.com/owner/project/pull/17";
/** The work item the run stores with a chain that rests on the work its build is built after (#1248): the run commits its routing and a frame whose plan names the two issues of `WAITED_ISSUES` in its `build-after:` block, which no work item of the scene holds, so the daemon keeps the chain at rest when it starts. It keeps no pane. Its view with the dialog of "Start without…" is the view "build-waits" (./screenshots-wait.ts). */
export const WAITS = "Chart the export's totals";
export const WAITS_RECORDS = "1795396370-chart-the-exports-totals";
export const WAITED_ISSUES = [51, 52] as const;
/** The question its frame asked and the person answered, which its path shows with the answer (./screenshots-path.ts). */
export const WAITS_ASKED = { asks: "Bars or a line for the totals?", answer: "Bars" };
/**
 * The work items of the run, which are invented examples, each with the kind
 * of its pane, the events its pane's hook is fed, as the hook's own input,
 * and the state its setup shows, or null where its repository names no
 * setup when it is made. A shell's work item has no agent. The ones
 * `STORED` names stand first, and are the ones the run stores in the
 * daemon's run folder before the app starts; every other is made through
 * the form. The fourth
 * is the one whose view and menu are captured, and it is the one that needs
 * the person; the run stores its setup as succeeded. The fifth is the one
 * whose line carries its agent's words beside the count of its decisions,
 * its failed setup and its badge, and the run stores its setup as failed.
 * The sixth is the one whose chain stopped where its frame stage failed.
 * The seventh is the one whose chain stopped where the build of its second
 * phase failed.
 * The eighth is the one whose branch merged another work item's commit
 * that the base does not hold, so its line waits and says so.
 * The ninth and the tenth are the request's two work items
 * (`HANDED_OVER`), which the run stores with no pane, as a creation of
 * several issues opens none, so their kind is never read.
 * The eleventh is the one whose workflow is the repository's own, of the
 * skeleton `inspection-alone`, and whose chain stopped on its routing
 * (`ALONE`).
 * The twelfth is the one whose pull request merged before the app started
 * (`MERGED`) and whose branch goes on by one commit of code, so its view
 * offers "Archive", counts that commit, and says of its step left that no
 * settle reads a mark made there.
 * The thirteenth is the one whose chain rests on the usage limit (`HELD`).
 * The fourteenth is the one whose chain stopped where its pull request stage
 * failed at a cleared head (`RETRYABLE`).
 * The fifteenth is the one whose chain stopped where its pull request stage
 * failed after its pull request opened (`STOPPED`).
 * The sixteenth is the one whose pull request's body the watch did not rewrite
 * for its head on GitHub (`UNREWRITTEN`).
 * The seventeenth is the one whose merge the person gave Owlery and which waits
 * for the release that closes on its base (`BEHIND`).
 * The eighteenth is the one whose merge the person gave Owlery and GitHub did
 * not make (`MERGE_LEFT`).
 * The nineteenth is the one whose chain rests on the work its build is built
 * after (`WAITS`).
 * The last one made names a setup, so the form the run opens afterwards
 * names the setup's command.
 */
/** The work item whose agent is at work, which the view `file-held` opens a file of. */
export const AT_WORK = "Run the built-app files one at a time";
export const WORK_ITEMS: { title: string; kind: "shell" | "claude"; events: Record<string, unknown>[]; setup: "running" | "succeeded" | "failed" | null; route?: "review" | "inspection" | "direct" }[] = [
  { title: "Choose the base of the hotfix", kind: "shell", events: [], setup: null },
  { title: "Add an export of the history", kind: "claude", events: [{ hook_event_name: "UserPromptSubmit" }, { hook_event_name: "Stop", last_assistant_message: "The history exports as a CSV file from the menu of the history screen, and four cases hold the columns." }], setup: null },
  { title: "Rename the settings file", kind: "shell", events: [], setup: null },
  {
    title: "Fix the login redirect",
    kind: "claude",
    events: [
      { hook_event_name: "UserPromptSubmit" },
      {
        hook_event_name: "PreToolUse",
        tool_name: "AskUserQuestion",
        tool_input: {
          questions: [
            {
              question: "Should the redirect keep the query string of the page the person came from?",
              header: "Redirect",
              multiSelect: false,
              options: [
                { label: "Keep it", description: "The person lands on the page they left, with its filters." },
                { label: "Drop it", description: "The person lands on the page's plain address." },
              ],
            },
          ],
        },
      },
    ],
    setup: "succeeded",
  },
  { title: "Retry the failed uploads", kind: "claude", events: [{ hook_event_name: "UserPromptSubmit" }, { hook_event_name: "Stop", last_assistant_message: UPLOADS_SAYS }], setup: "failed" },
  { title: "Frame the import of the history", kind: "shell", events: [], setup: null },
  { title: "Build the export of the archive", kind: "shell", events: [], setup: null },
  { title: "Filter the history by tag", kind: "shell", events: [], setup: null },
  { title: "Show the dates in the person's time zone", kind: "shell", events: [], setup: null },
  { title: "Keep the inbox's filter between launches", kind: "shell", events: [], setup: null },
  { title: "Rename the export's columns", kind: "shell", events: [], setup: null },
  { title: "Show the export's progress", kind: "shell", events: [], setup: null },
  { title: HELD, kind: "shell", events: [], setup: null },
  { title: RETRYABLE, kind: "shell", events: [], setup: null },
  { title: STOPPED, kind: "shell", events: [], setup: null },
  { title: UNREWRITTEN, kind: "shell", events: [], setup: null },
  { title: BEHIND, kind: "shell", events: [], setup: null },
  { title: MERGE_LEFT, kind: "shell", events: [], setup: null },
  { title: WAITS, kind: "shell", events: [], setup: null },
  { title: "Sort the history by date", kind: "shell", events: [], setup: null },
  { title: "Cache the user avatars", kind: "shell", events: [], setup: null },
  { title: "Trim the log's timestamps", kind: "shell", events: [], setup: null, route: "review" },
  { title: "Check the columns of the export", kind: "shell", events: [], setup: null, route: "inspection" },
  { title: "Fix a typo in the README", kind: "shell", events: [], setup: null, route: "direct" },
  { title: "Reword the hero's two lines", kind: "shell", events: [], setup: null },
  { title: "Group the history by week", kind: "shell", events: [], setup: null },
  { title: "Stop the export dropping the last row", kind: "shell", events: [], setup: null },
  { title: "Resize the avatars on upload", kind: "shell", events: [], setup: null },
  { title: AT_WORK, kind: "claude", events: [{ hook_event_name: "UserPromptSubmit" }, { hook_event_name: "PreToolUse", tool_name: "Bash" }], setup: "running" },
];
/**
 * The ignored files of the repository's main checkout, each with what it
 * holds, which `.gitignore` names. They are invented examples.
 */
export const IGNORED: Record<string, string> = {
  ".env": "API_URL=http://localhost:3000\n",
  "apps/web/.env.local": "SESSION_SECRET=local\n",
  "node_modules/left-pad/index.js": "module.exports = (text) => text;\n",
  "certs/localhost-key.pem": "-----BEGIN PRIVATE KEY-----\n",
};
/** What the main checkout's `.worktreeinclude` and `.worktreesetup` hold where a work item is made with a setup. No pane of the run runs the command. */
export const SETUP_FILES = { ".worktreeinclude": ".env\n**/.env.local\nnode_modules/\n*.pem\n", ".worktreesetup": "pnpm install\n" };
/** A mistyped line that was to keep the scene's ignored `apps/web/.env.local` out and keeps nothing out: the view `settings-setup` saves it, and the setup of the view `setup-failed` is stored with it. */
export const MISTYPED = "!.env.lcoal";
/** The code the command of a setup ends with: the stored setup of the view's work item records it, and so does the stored setup of the work item whose copy failed, and the run types it into the setup pane of a work item it makes with a setup that succeeds. */
export const SETUP_ENDS_WITH = 0;
/** The work item whose view and menu are captured, which the run stores with its setup succeeded and a chain that stopped where its broad gate failed. */
export const SHOWN = "Fix the login redirect";
/** The first work item, which the run stores with a parked chain whose broad gate passed: its worktree holds the records of a round and of the broad gate's run, in the folder of the records this name gives, and its record of questions holds `ASKED_OF_PARKED` and the reversal of `DECIDED_FOR_PARKED`, whose commit the hook the run writes refuses. Its view is the view "parked". */
export const PARKED = WORK_ITEMS[0]?.title ?? "";
/** The account the run hands over by its folder, and the id the daemon keeps it under. */
export const HANDED = "Work";
export const HANDED_ID = 1;
/** The second account the run hands over by its folder, and the id the daemon keeps it under: its 5-hour window stands at `HOME_USED`, under the share at which runs are held (`HELD_AT`), so the dialog of "Start now" lists it among the accounts with room. No work item is set to it. */
export const HOME = "Home";
export const HOME_ID = 2;
export const HOME_USED = 0.3;
/** The invented email the run's stand-in for the CLI names a login by, which names the account "Add an account" adds (fixtures/sample-cli.sh). */
export const ADDED = "dana@example.com";
/** The file in the daemon's run folder that holds the stand-in's login while it stands, so the sign-in pane of that add stays open with its process running. */
export const HOLD_LOGIN = "sample-cli.hold-login";
/** The Claude Code config folder the app's daemon and its panes are given, under the scene repository's base folder, which a session of System default runs with. Nothing of it is run. */
export const CLAUDE_CONFIG = "claude-config";
/** The files in that folder that have the stand-in for the CLI hold a release's proposal while the first stands, and fail it where the second stands (fixtures/sample-cli.sh). */
export const HOLD_PROPOSAL = "sample-cli.hold-proposal";
export const FAIL_PROPOSAL = "sample-cli.fail-proposal";
export const PARKED_RECORDS = "1795396351-choose-the-base-of-the-hotfix";
/** The repository's broad gate command, as its `config.json` names it, the script it runs, which the repository holds, and what a run of it prints, which the run stores as the output of the parked chain's gate. No chain runs a gate, so nothing runs the command. */
export const GATE = "sh scripts/check.sh";
export const GATE_PRINTED = " Test Files  2 passed\n      Tests  12 passed\n";
export const GATE_SCRIPT = "#!/bin/sh\nprintf ' Test Files  2 passed\\n      Tests  12 passed\\n'\n";
/** Why the shown work item's broad gate failed, as the daemon writes it, and what that run printed, which the run stores as the output of the shown chain's gate. */
export const GATE_FAILURE = `the command exited with code 1${FAILED_IN_WORKTREE}`;
export const GATE_FAILED_PRINTED = " FAIL  redirect.test.ts > keeps the query string\n AssertionError: expected '/login' to be '/login?next=%2Fhistory'\n Test Files  1 failed | 1 passed\n      Tests  1 failed | 11 passed\n";
/** The finished work item, which the run stores with a rested chain and a pull request whose checks passed: the run commits the records of a chain that cleared it after one fix in its worktree, in the folder of the records this name gives, and appends that chain's stages to the daemon's ledger. Its view is the view "finished", and that view with its proofer's place pressed and round 1's record shown is the view "picked". */
export const FINISHED = "Add an export of the history";
/** What the finished work item's line says in its second row: its merge is delegated to Owlery, and lee's review that requests changes stands on its pull request (fixtures/sample-gh/gh), so the merge waits for it. */
export const FINISHED_SAYS = "The merge waits for the changes lee requested";
/** The work item whose chain's stage waits for the machine: the run stores it parked on one question, sets the cap on agents to the agents that run and answers the question, so the daemon resumes the chain and its first stage, round 1, waits for the machine until the first view of a release's proposal, drawn after every other shot, raises the cap (./screenshots-release.ts, `roomForAProposal`), which starts that stage and has the stand-in for the CLI fail it. */
export const QUEUED = "Rename the settings file";
export const QUEUED_RECORDS = "1795396353-rename-the-settings-file";
/**
 * The work item whose line carries, beside its agent's words, the count of
 * the decisions made for it without asking with a reversal, the words of its
 * failed setup and the badge of a commit since the look. The run stores it
 * before the app starts. Its setup's copy met `UNREADABLE`, which the main
 * checkout keeps unreadable while that copy runs, so the setup names the
 * path the copy could not copy with the error the copy was given, its
 * command ended with `SETUP_ENDS_WITH`, and it names `MISTYPED` as a line
 * that kept nothing out. Its record, in the folder of the
 * records this name gives, holds the first of `DECIDED_FOR_UPLOADS` with
 * the person's reversal of it, committed before the app starts, so no word
 * of the person's is owed. Once the look is taken the run commits the other
 * two to the record, which the look does not hold. Neither its title nor
 * its branch holds `NARROWED_QUERY`. Its view is the view "setup-failed".
 */
export const UPLOADS = "Retry the failed uploads";
export const UPLOADS_RECORDS = "1795396358-retry-the-failed-uploads";
/** The ignored file of the main checkout that the copy of that work item's setup could not read. */
export const UNREADABLE = "certs/localhost-key.pem";
/** The decisions made without asking that the run writes into that work item's record, the first before the app starts and the other two once the look is taken, and the person's message that reverses the first. They are invented examples. */
export const DECIDED_FOR_UPLOADS = [
  { kind: "default", decided: "A failed upload retries three times.", grounds: "The issue names no limit, and three is the upload client's default.", by: "crafter" },
  { kind: "scope", decided: "The retry leaves the uploads of archived work as they are.", grounds: "The issue names the uploads of the open work alone.", by: "framer" },
  { kind: "answered", decided: "The wait doubles after each try, from one second.", grounds: "docs/uploads.md has every retry of the app back off by doubling its wait.", by: "crafter" },
] as const;
export const REVERSED_FOR_UPLOADS = "Retry five times: the uploads often run on a train's Wi-Fi.";
/** The words of that work item's line the inbox's view waits for: the count of the two decisions the look does not hold and of the reversal, and the badge of the one commit after the look. */
export const UPLOADS_MARK = "2 decided, 1 reversed";
export const UPLOADS_BADGE = "1 new";
/**
 * The work item whose routing names a framer, whose chain stopped where its
 * frame stage failed: the run commits its routing in its worktree, in the
 * folder of the records this name gives, and stores the chain. Its view is
 * the view "frame", whose approval line marks the framer's place failed.
 */
export const FRAMING = "Frame the import of the history";
export const FRAMING_RECORDS = "1795396359-frame-the-import-of-the-history";
/** Why that work item's frame stage failed, as the daemon words it. */
export const FRAME_FAILURE = `the frame stage left no agentory/threads/${FRAMING_RECORDS}/frame/plan.md`;
/**
 * The work item whose routing names a framer and a crafter, whose chain
 * stopped where the daemon's end cut the build of its second phase: the run commits its
 * routing, its frame and the first phase's build and record in its
 * worktree, in the folder of the records this name gives, and stores the
 * chain. The first phase's record holds `BUILDING_STEP`, and once the look
 * is taken the run commits `BUILDING_HEAVY`. Its view is the view "build",
 * whose approval line marks the crafter's place failed. It holds a
 * decision, so neither its title nor its branch holds `NARROWED_QUERY`.
 */
export const BUILDING = "Build the export of the archive";
export const BUILDING_RECORDS = "1795396361-build-the-export-of-the-archive";
/** Why the build of its second phase failed: the daemon's end cut it, as the daemon words it, so the stage still names the file below. */
export const BUILD_FAILURE = DAEMON_ENDED;
/** The file that another program runs which that build was allowed to write, so the line says `RUN_FILES_WORDS` and names it to a pointer. */
export const BUILDING_WROTE = ".vscode/tasks.json";
/** The step the build of its first phase left for the person, an action that leaves the machine, which the run commits with that phase's record. */
export const BUILDING_STEP = { does: "Publish the export's schema to the team's registry.", how: "pnpm run schema:publish -- --registry https://registry.example.com", grounds: "A publication leaves the machine, so the build prepared it and left it for you.", by: "crafter" } as const;
/** What the builds of its first phase met outside its work and cost a person a convenience, which the run commits with that step, in the texts the daemon writes for a stage's `met:` block, so its view lists them under "Kept findings" and its line counts neither. */
export const BUILDING_KEPT = [
  { does: "Kept in the list, a finding outside this work: The archive's search keeps the last word typed when the archive is opened again.", how: "Search the archive, close it and open it again. Where: `src/archive/search.ts:41-58`. Shown: read.", grounds: "Owlery sorted it to the list on the word of the crafter on what it costs a person: `convenience`.", by: "crafter" },
  { does: "Kept in the list, a finding outside this work: The archive's dates are written in the machine's language, whichever language the app is set to.", how: "Set the app to another language than the machine's and open the archive. Where: `src/archive/dates.ts:12`. Shown: read.", grounds: "Owlery sorted it to the list on the word of the crafter on what it costs a person: `convenience`.", by: "crafter" },
] as const;
/** The heavy decision a ruling during the build of its second phase took, which the run commits once the look is taken. The run sends the daemon no report of a read, so the line counts it as one the person has not read. */
export const BUILDING_HEAVY = { kind: "chosen", decided: "The export writes each record as one line of JSON, with its fields in the reader's order.", grounds: "No document names the export's format, and one line a record is the choice easiest to undo.", heavy: "A file format that other programs read once it ships.", by: "orchestrator" } as const;
/** The words of that work item's line the inbox's view waits for: the heavy decision first, then the step. */
export const BUILDING_MARK = "1 heavy, 1 step for you";
/**
 * The request of the scene: two work items handed over together from two
 * invented issues, which the stand-in for `gh` does not list and no other
 * work item carries, so the form's views list the issues as before. Each is
 * named by its issue's title, as a creation of several names its work
 * items. The run stores both before the app starts under one request, and
 * commits in each worktree the records a hand-over and its stages write
 * there, through the writers those stages call: the routing and `issue.md`
 * in one commit, as the creation commits them, then the batch. Each routing
 * is in the form a hand-over writes, which names the framer and the crafter.
 * The first's route was left to the orchestrator, which judged the whole
 * Owl Chain, so its judgment's commit holds the judgment and the route
 * question (`chain/routing.ts#routeQuestion`), and its frame has not started.
 * The second's frame's commit holds `frame/questions.md` and a question of the
 * batch for each of its rows a person answers
 * (`stages-before-build.ts#batchAtFrame`). Both hold their batch, so the
 * request is ready and its questions wait: each line says it waits for answers,
 * the sidebar's "Questions" counts the request, the view "batch" is the first's
 * view, whose approval line holds the framer's place first and not
 * started, and the view "questions" is the question screen at the request.
 */
export const HANDED_OVER = [
  {
    issue: { number: 46, title: "Show the dates in the person's time zone", url: "https://github.com/owner/project/issues/46", labels: ["enhancement"], assignees: ["dana"], updatedAt: "2026-11-28T11:00:00Z", state: "open" as const, author: "dana", createdAt: "2026-11-27T10:00:00Z", body: "The dates of the inbox read the server's clock, which is an hour off for the people in Berlin.", comments: [] },
    records: "1795396360-show-the-dates-in-the-persons-time-zone",
    grounds: "The dates of every list change, and the change reaches no record or check.",
    questions: [] as { asks: string; options: string; fallback: string }[],
    // The judgment recommends a model for the review rounds, so the batch asks it after the route (#129).
    recommends: [{ stage: "round", model: "sonnet", grounds: "The change is the format of one value, and the ledger names the model of no round of this repository." }] as ModelRecommendation[],
  },
  {
    issue: { number: 47, title: "Keep the inbox's filter between launches", url: "https://github.com/owner/project/issues/47", labels: ["enhancement"], assignees: ["dana"], updatedAt: "2026-11-28T12:00:00Z", state: "open" as const, author: "dana", createdAt: "2026-11-27T11:00:00Z", body: "The inbox opens on every work item each launch, though the filter was set to the ones that need me.", comments: [] },
    records: "1795396361-keep-the-inboxs-filter-between-launches",
    grounds: null,
    recommends: [] as ModelRecommendation[],
    questions: [
      { asks: "Does a filter chosen on one Mac follow the person to another?", options: "Each Mac keeps its own filter, or the filter travels with the person's settings.", fallback: "Each Mac keeps its own filter." },
      { asks: "Is a word typed in the sidebar's search kept with the filter?", options: "A kept word lists fewer work items at the next launch than the person may expect.", fallback: "The word is not kept." },
    ],
  },
];
/**
 * The work item whose branch merged a commit of another work item's that
 * the base does not hold: the run commits its routing in its worktree, in
 * the folder of the records this name gives, then, from `main` and on no
 * branch, the other work item's commit with that work item's routing
 * trailer, and merges that commit into the branch. The daemon reads the
 * merge at the branch's head (`WorkItem.took`), so the inbox's line of the
 * work item waits and says the sentence of `takenWorkSays` as far as its
 * width holds, and the work item's view, the view "took", says it whole.
 */
export const TOOK = "Filter the history by tag";
export const TOOK_RECORDS = "1795396360-filter-the-history-by-tag";
/** The other work item, whose commit the merge takes before the base holds it. */
export const TAKEN_RECORDS = "1795396350-add-tags-to-the-history";
/**
 * The work item whose workflow is the repository's own, named by the row
 * `Workflow` of its routing, and whose skeleton is `inspection-alone`: the
 * run commits in its worktree the workflow's file (`aloneWorkflowText`) and
 * a routing that holds the whole Owl Chain's rows, which the skeleton holds
 * no route of, and stores its chain stopped on that routing, as the daemon's
 * chain stops (`chain/skeletons.ts#skeletonRefusesSays`). So its approval
 * line holds the crafter's and the inspector's places, with the framer's
 * and the proofer's skipped. Its view is the view "inspection-alone", and
 * the view "workflow-edit" opens a second workflow file of its worktree
 * (`refusedWorkflowText`).
 */
export const ALONE = "Rename the export's columns";
export const ALONE_RECORDS = "1795396359-rename-the-exports-columns";
/** The name of the workflow the work item's routing names, and the file of that name the run commits. */
export const ALONE_WORKFLOW = "alone";
/** The workflow's file, from the repository's top. */
export const ALONE_FILE = `agentory/workflows/${ALONE_WORKFLOW}.json`;
/** The workflow's file as the run commits it: the Owl Chain's file of the role bundle with the skeleton `inspection-alone` and the stage kinds that skeleton holds, as a person writes one for a repository. */
export function aloneWorkflowText(): string {
  const owlChain = JSON.parse(readFileSync(join(APP_DIR, "role-bundle", "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
  const stages = Object.fromEntries(Object.entries(owlChain.stages).filter(([kind]) => SKELETONS["inspection-alone"].stages.some((pair) => pair.stage === kind)));
  return `${JSON.stringify({ ...owlChain, workflow: ALONE_WORKFLOW, skeleton: "inspection-alone", stages }, null, 2)}\n`;
}
/** The workflow file the run commits in the same work item's worktree beside that one, which no work item runs and the loaders refuse: the Owl Chain's file of the role bundle under the file's name, whose first stage names the model `REFUSED_MODEL`. The view "workflow-edit" opens it. */
export const REFUSED_FILE = "agentory/workflows/team.json";
/** A model the loaders refuse of a stage of a repository's own workflow. */
export const REFUSED_MODEL = "claude-opus";
/** The refused workflow's file as the run commits it, one key on a line, so the marked line is the key's. */
export function refusedWorkflowText(): string {
  const owlChain = JSON.parse(readFileSync(join(APP_DIR, "role-bundle", "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
  const stages = Object.fromEntries(Object.entries(owlChain.stages).map(([kind, stage], at) => [kind, at === 0 ? { ...stage, model: REFUSED_MODEL } : stage]));
  return `${JSON.stringify({ ...owlChain, workflow: "team", stages }, null, 2)}\n`;
}
/** The sentence the stopped chain of that work item says: the daemon's refusal of the whole Owl Chain's rows under the skeleton, as a chain that stopped outside a stage says it. */
export const ALONE_SAYS = chainStoppedSays(skeletonRefusesSays("inspection-alone", { directory: `agentory/threads/${ALONE_RECORDS}`, review: "through the review chain" }));
/** The work item the run stores with a cleared inspection and its pull request merged, as the daemon stores a pull request a merge went through: its records, its pull request's number and address. Its view is the view "merged", which offers "Archive" in the pull request's place, counts the commit of code its branch gained since (#2013) and holds the row of `MERGED_DECISION`, whose reversal lapsed the inspection, beside that of `MERGED_RETURNED`. */
export const MERGED = "Show the export's progress";
export const MERGED_RECORDS = "1795396363-show-the-exports-progress";
/** The decision its record held at the merge, and the person's reversal, which a commit after the merge holds, so its row in the view "merged" says that no settle reads it and offers its carry to an issue (#1842). */
export const MERGED_DECISION = { kind: "scope", decided: "The progress counts the rows written, and no percentage.", grounds: "The issue names the rows alone.", by: "crafter" } as const;
export const MERGED_REVERSAL = "Show the percentage too: a year's export runs for minutes.";
/** The step its record held at the merge, which files an issue and is left, so the view "merged" says under its "Mark taken" that no settle reads that mark (#2023). */
export const MERGED_STEP = { does: `${FILES_OUTSIDE_OPENS}The exported file keeps its old name after a rename.`, how: "Rename an export, then export it again.", grounds: "Owlery sorted it to an issue.", by: "proofer" } as const;
/** The decision whose reversal its record held at the merge as not carried out, with the person's message and the fix pass's reason, so the view "merged" shows why and "Reverse" on its row, and its step among the steps for the person, whose mark no settle reads there (#2048). */
export const MERGED_RETURNED = { decision: { kind: "default", decided: "The export's commits carry no signature.", grounds: "The repository asks for none.", by: "crafter" }, reversal: "Sign them with my key.", why: "This session holds no key of yours." } as const;
export const MERGED_PULL_REQUEST_NUMBER = 13;
export const MERGED_PULL_REQUEST_ADDRESS = "https://github.com/owner/project/pull/13";
/** The pull request the run stores as merged under the hotfix exception before the app started, kept with the repository after its work item went (H5 of #67), so the repository counts one such merge: its branch, its number and its address. */
export const HOTFIX_MERGE = { branch: "hotfix/login-redirect", number: 9, url: "https://github.com/owner/project/pull/9" };
/** The case the broad gates of the finished work item's and the shown work item's branches failed, which the run keeps in the scene's shared git folder before the app starts, as the suite's launcher keeps a failed run (`scripts/kept-failures.mjs#keep`): its file, its name, and the first line of what it threw, which names no folder. The finished one's run started `FAILING_HOURS[0]` hours before the store and the shown one's `FAILING_HOURS[1]`, so the shown one's branch stands first. */
export const FAILING = { file: "apps/web/test/uploads.test.ts", name: "the uploads > retries a failed upload once", message: "AssertionError: expected 'failed' to be 'retried'", hours: [5, 2] } as const;
/** The work items the run stores in the daemon's run folder before the app starts, which stand first in `WORK_ITEMS` in this order, so their ids count from 1 in this order. */
export const STORED = [PARKED, FINISHED, QUEUED, SHOWN, UPLOADS, FRAMING, BUILDING, TOOK, ...HANDED_OVER.map(({ issue }) => issue.title), ALONE, MERGED, HELD, RETRYABLE, STOPPED, UNREWRITTEN, BEHIND, MERGE_LEFT, WAITS];
/** The stored pull request: its number, its address and its checks, as the stand-in for `gh` answers a read of it (fixtures/sample-gh/gh), and its number as the window says it. */
export const PULL_REQUEST_NUMBER = 12;
export const PULL_REQUEST_ADDRESS = "https://github.com/owner/project/pull/12";
export const PULL_REQUEST = `Pull request #${String(PULL_REQUEST_NUMBER)}`;
/** The open release whose close waits for the person's word (#1699, V1): the number it took, the one it was planned as, and the grounds the orchestrator gave, which hold a backtick so the row draws them as code. */
export const WAITING_RELEASE = { version: "0.4.1", planned: "0.3.1", grounds: "The export adds a feature that no `0.3.x` release holds, so the minor number moves" } as const;
/** The open release that kept its planned number since the orchestrator's answer gave none (#1699, V1), and the line of that answer the daemon's sentence quotes, which holds a backtick. */
export const KEPT_RELEASE = { version: "0.3.2", why: "the answer's last line was `v0.4` and gives no number" } as const;
/**
 * The releases of the scene repository the run stores in the daemon's
 * `releases.json` before the app starts, which the dialog "Open a release"
 * lists (#1107, `frame/design.md` A14): one closed, with its pull request,
 * its merge commit and its tag; one closing through the stored pull request,
 * whose answer gave Owlery its merge under the words of an earlier build, so
 * its close reads the pull request open through the stand-in for `gh` and
 * waits for the person's merge, and the dialog asks the answer again; and one
 * open whose remote the repository does not hold, so each read of its close
 * fails at the fetch with git's words, the same at every read, and whose
 * milestone, 9, the daemon follows, which the stand-in reads as holding two
 * open issues no work item was made from and two closed ones (#1238); and a second
 * closed one, 0.3.0, whose tag the stand-in's draft releases name (#1261, so
 * its row says that its build waits as a draft and offers the press that
 * opens it), beside the closed 0.1.0, whose release the stand-in lists as
 * published, and the closing 0.2.0 and the open 0.2.1, whose tags it names
 * too and whose rows say nothing of a draft; and two open releases that took
 * their number at the close's step before the app started (#1699, V1): 0.4.1,
 * planned as 0.3.1, whose person's merge keeps its close waiting for the
 * person's word on the number the orchestrator proposed with its grounds
 * (`WAITING_RELEASE`), and 0.3.2, which kept its planned number since the
 * orchestrator's answer gave none, whose merge Owlery holds, so its row offers
 * no field (`KEPT_RELEASE`). Neither holds a milestone, so no read of one
 * calls `gh` for it, and each read of their closes fails at the fetch as the
 * open 0.2.1's does, and each is listed before the open 0.2.1, whose row is
 * tall, so the list holds more after each of them than it shows and a shot
 * scrolled to either differs from the other's.
 */
export const SCENE_RELEASES = (() => {
  const answers = (releaseMerge: { by: "person" | "owlery"; words: string }) => ({ route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open the pull request", at: 0 }, releaseMerge: { ...releaseMerge, at: 0 } });
  const release = (id: number, version: string, more: Record<string, unknown>) => ({ id, repositoryId: 1, version, branch: `release/v${version}`, remote: "origin", defaultBranch: "main", cutFrom: null, milestone: null, issues: [41], versionMove: 41, order: "", answers: answers({ by: "person", words: "I merge it into main and tag it" }), request: null, state: "open", stopped: null, openedAt: 0, close: null, ...more });
  const close = { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: 0 };
  return [
    release(1, "0.1.0", { state: "closed", close: { ...close, pullRequest: { number: 7, url: "https://github.com/owner/project/pull/7" }, mergeCommit: "4b825dc642cb6eb9a060e54bf8d69288fbee4904", tagged: true } }),
    release(2, CLOSING_RELEASE.version, { branch: CLOSING_RELEASE.branch, state: "closing", answers: answers({ by: "owlery", words: "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet" }), close: { ...close, pullRequest: { number: PULL_REQUEST_NUMBER, url: PULL_REQUEST_ADDRESS } } }),
    release(3, WAITING_RELEASE.version, { remote: "upstream", branch: `release/v${WAITING_RELEASE.planned}`, numberTaken: { planned: WAITING_RELEASE.planned, proposed: WAITING_RELEASE.version, grounds: WAITING_RELEASE.grounds, says: null, word: null, milestoneSays: null, at: 0 } }),
    release(4, KEPT_RELEASE.version, { remote: "upstream", answers: answers({ by: "owlery", words: releaseMergeWords("owlery", "main") }), numberTaken: { planned: KEPT_RELEASE.version, proposed: null, grounds: null, says: NUMBER_SAYS.unread(KEPT_RELEASE.version, KEPT_RELEASE.why), word: null, milestoneSays: null, at: 0 } }),
    release(5, "0.2.1", { remote: "upstream", milestone: { number: 9, title: "release: 0.2.1", url: "https://github.com/owner/project/milestone/9", made: true } }),
    release(6, "0.3.0", { state: "closed", close: { ...close, pullRequest: { number: 13, url: "https://github.com/owner/project/pull/13" }, mergeCommit: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4", tagged: true } }),
  ];
})();
export const CHECKS = ["records", "inspection"];
export const FINISHED_RECORDS = "1795396352-add-an-export-of-the-history";
/** The files the finished work item's first commit adds beside `export.ts`, by path: the greeting its round's finding names at `feature.txt:1`, which the fix ends with a full stop, and a file of Korean lines, which its Changes tab draws as written. */
export const FINISHED_FILES: Record<string, string> = {
  "feature.txt": "A greeting\nA second line\nA third line\n",
  "docs/내보내기.md": "# 기록 내보내기\n\n작업 기록을 한 파일로 내보냅니다.\nCSV와 JSON 두 가지 형식을 고를 수 있습니다.\n",
};
/** The finished work item's pending line comments on its branch's changes, in the order the run leaves them once its inspection is given: each file, the new side's first and last line of its span, and the person's words. The fix leaves `feature.txt` one line long. One comment is in Korean, on the Korean file's heading. */
export const FINISHED_COMMENTS = [
  { path: "feature.txt", first: 1, last: 1, text: "Greet the person by name." },
  { path: "docs/내보내기.md", first: 1, last: 1, text: "제목에 무엇을 내보내는지 적어 주세요." },
  { path: "docs/내보내기.md", first: 4, last: 4, text: "Name the formats in a list." },
] as const;
/** The words the composer holds in its view, over the Korean file's lines 3 and 4. */
export const COMPOSED = "Say what the export leaves out.";
/** The stages of the finished work item's chain, in the order they ended: four agents' turns and the gate. */
export const FINISHED_STAGES = [["round", 1], ["fix-pass", 1], ["round", 2], ["gate", 2], ["inspection", 2]] as const;
/** The session each agent's stage of the finished chain ran in, as its agent named it, by the stage's place in `FINISHED_STAGES`: invented ids of the form Claude Code gives a conversation. The gate runs no agent and names none, and the fix pass ran in a pane's session, which the daemon read no session of. */
export const FINISHED_SESSIONS = ["3b9d6f2e-41c8-4a7e-9f05-c2d81e6a4b73", null, "e52f8b3d-9a16-4c4e-8d27-1f6b0c9e3a85", null, "0c6a3e7f-b84d-4e19-a5f2-9d71e2c8b046"] as const;
/** The bundle's workflow, which gives each agent's stage of the finished chain the model it was launched on and what it was given, as the daemon's `beginHeadless` reads it. */
export const WORKFLOW_OF_THE_BUNDLE = loadWorkflow(ownPath("apps/desktop/role-bundle", __filename));
/** The model the finished chain's fix pass was handed in the pane that ran it, which the daemon enters as that stage's model and no session (`PANE_MODEL`'s place is the fix pass's in `FINISHED_STAGES`). */
export const PANE_MODEL = "sonnet";
/** How far the handed account's weekly window rose while each headless stage of the finished chain ran, as the first and the last used share its session handed over, by the stage's place in `FINISHED_STAGES`: round 1's and the inspection's by a whole percent or more, round 2's by less than one, and none for the fix pass's pane or the gate, whose entries keep no windows. */
export const FINISHED_RISES = [[0.12, 0.15], null, [0.152, 0.155], null, [0.16, 0.178]] as const;
/** Whether each stage of the finished chain cost an amount its agent had no price for, by the stage's place in `FINISHED_STAGES`: round 2's did, so its line and the sum say that it is a guess. */
export const FINISHED_GUESSES = [false, false, true, false, false] as const;
/** An entry of the finished chain as a headless session's entry names it: an agent's stage under the account handed over, with its session, the model its stage in the bundle's workflow gives, the agent's definition and documents it was given and how far the account's weekly window rose while it ran (`FINISHED_RISES`), and its cost marked as a guess where `guessed` says so (`FINISHED_GUESSES`); the gate's entry names none of them, as the gate's runner writes it. An agent's stage with no session ran in a pane, and its entry names the model its pane was handed, and no usage, session, account or thing given, as the daemon enters a pane's stage (`daemon/pane-stage-entries.ts#entryOfHeld`), and no window, as for a pane whose status line handed over no value. */
export function ranAs(entry: LedgerEntry, session: string | null, rise: readonly [number, number] | null, guessed: boolean): LedgerEntry {
  if (entry.stage === null || entry.stage.role === null) return entry;
  if (session === null) return { ...entry, model: PANE_MODEL, usage: null };
  const stage = stageFor(WORKFLOW_OF_THE_BUNDLE, entry.stage);
  const windows = rise === null ? null : [{ window: "seven_day", from: rise[0], to: rise[1], resetsAt: entry.startedAt + 4 * 24 * 60 * 60_000 }];
  const usage = guessed && entry.usage !== null ? { ...entry.usage, guessed: true as const } : entry.usage;
  return { ...entry, usage, account: { id: HANDED_ID, name: HANDED }, model: stage.model, session, given: { agent: stage.agent, documents: [...stage.documents] }, windows };
}
/** The cleared work items of the scene's repository whose lines the run writes into the daemon's `ledger.jsonl` and `model-outcomes.jsonl` before the app starts, each with the tokens each of its two review rounds' sessions spent, converted at API prices. Their median passes the review rounds' budget of 400,000 tokens the run sets, so each line of the repository whose work item runs review rounds, by its route and its workflow's skeleton, and that has not finished or cleared says "Likely over budget" (#1100). Their numbers stand far above any the daemon gives the scene's work items. */
export const CLEARED_BEFORE = [
  [901, 480_000, 560_000],
  [902, 520_000, 610_000],
  [903, 505_000, 540_000],
] as const;
/** The lines of `CLEARED_BEFORE` in the repository given, each work item cleared a day after the one before it and ending a day before `at`: its review rounds' entries, as a headless session's turn enters them, and its line of the record of cleared work items. */
export function clearedBefore(repo: string, at: number): { entries: LedgerEntry[]; outcomes: ModelOutcome[] } {
  const day = 24 * 60 * 60_000;
  const ended = (place: number): number => at - (CLEARED_BEFORE.length - place) * day;
  const entries = CLEARED_BEFORE.flatMap(([workItemId, ...rounds], place) =>
    rounds.map((tokens, round): LedgerEntry => ({
      workItemId,
      repo,
      branch: `owl-${String(workItemId)}`,
      stage: { role: "proofer", stage: "round" },
      chain: { kind: "round", round: round + 1 },
      startedAt: ended(place) - (rounds.length - round) * 10 * 60_000,
      endedAt: ended(place) - (rounds.length - round) * 10 * 60_000 + 4 * 60_000,
      state: "finished",
      stopped: null,
      usage: { costUsd: 2.6, converted: true, models: [{ model: "stand-in", inputTokens: tokens - 40_000, outputTokens: 40_000, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 2.6 }] },
    })),
  );
  const outcomes = CLEARED_BEFORE.map(([workItemId, ...rounds], place): ModelOutcome => ({ workItemId, repo, branch: `owl-${String(workItemId)}`, commit: `${String(workItemId)}`.padEnd(40, "0"), at: ended(place), rounds: rounds.length, model: null }));
  return { entries, outcomes };
}
/** The work item whose inspection a later commit lapsed: the run commits the records of an inspection in its worktree, in the folder of the records this name gives, and one commit after them. Its view is the view "lapsed". */
export const LAPSED = "Cache the user avatars";
export const LAPSED_RECORDS = "1795396354-cache-the-user-avatars";
/** The file of the commit that lapses the inspection, which the inspection's sentence names. */
export const AFTER_THE_INSPECTION = "avatars.ts";
/** The work item whose inspection a commit by hand lapsed and the way back cleared again: the run commits the records of an inspection in its worktree, in the folder of the records this name gives, a commit by hand of `RESIZED` after them, which carries no routing trailer, and the way back's records, round 2, the broad gate's run and a second run that clears round 2's commit. The ledger holds the way back's round, gate and inspection, each started at a commit of it. Its view is the view "cleared-again" (#66). */
export const CLEARED_AGAIN = "Resize the avatars on upload";
export const CLEARED_AGAIN_RECORDS = "1795396359-resize-the-avatars-on-upload";
export const RESIZED = "resize.ts";
/** What the views `staging` and `staged` write in the lapsed work item's worktree, by path: the file whose commit lapsed its inspection, changed in one hunk, and an untracked file beside it. The view `staged` stages the first and its leave takes both away. */
export const BY_HAND: Record<string, string> = {
  [AFTER_THE_INSPECTION]: "export const AVATAR_SIZE = 64;\n\nexport function avatarUrl(user: { id: string }): string {\n  return `/avatars/${user.id}.png?size=${String(AVATAR_SIZE)}`;\n}\n",
  "avatar-cache.ts": "const cached = new Map<string, string>();\n\nexport function cachedAvatar(id: string): string | undefined {\n  return cached.get(id);\n}\n",
};
/** The message the view `staged` types in the commit bar. */
export const BY_HAND_MESSAGE = "Size the avatars at 64 pixels";
/** The work item the run makes through the form on "Review only": the run commits its routing and a round that left no finding in its worktree, in the folder of the records this name gives, so its line says that its route took no inspection. */
export const REVIEWED = "Trim the log's timestamps";
export const REVIEWED_RECORDS = "1795396355-trim-the-logs-timestamps";
/** The work item the run makes through the form on "Inspection only": the run commits its routing in its worktree, in the folder of the records this name gives, so its approval line holds the crafter's and the inspector's places, with the framer's and the proofer's skipped. Its view is the view "inspection-only". */
export const INSPECTED = "Check the columns of the export";
export const INSPECTED_RECORDS = "1795396356-check-the-columns-of-the-export";
/** The work item the run makes through the form on "Direct, no records": the run commits one file in its worktree and no records, so its view draws no approval line. Its view is the view "direct". */
export const DIRECT = "Fix a typo in the README";
/** The work item whose head holds a cleared inspection and which stores no pull request: the run commits the records of an inspection in its worktree, in the folder of the records this name gives, before the look, so its view's pull request section offers "Open pull request" (H7 of #64). Its view is the view "pull-request-offered". */
export const OFFERED = "Group the history by week";
export const OFFERED_RECORDS = "1795396362-group-the-history-by-week";
/** The work item the run makes on a branch of the repository whose name starts with the default hotfix prefix, `hotfix/`, which holds no record, so its view's pull request section offers "Open pull request" under the hotfix exception (H3 and H7 of #64). Its view is the view "pull-request-hotfix". */
export const HOTFIXED = "Stop the export dropping the last row";
export const HOTFIX_BRANCH = "hotfix/export-last-row";
/** The work item whose route was left to the orchestrator, which judged it direct on its built branch: the run commits one file in its worktree, then its routing, judged direct with the grounds and the look below, and the step that look leaves in its record of decisions, in one commit as the judgment commits them, in the folder of the records this name gives. So its approval line holds the crafter's place, with the framer's, the proofer's and the inspector's skipped, its foot says that the person's look decides it is done, and its view lists the step. Its view is the view "judged-direct". */
export const JUDGED_DIRECT = "Reword the hero's two lines";
export const JUDGED_DIRECT_RECORDS = "1795396358-reword-the-heros-two-lines";
export const JUDGED_DIRECT_GROUNDS = "The issue's done is how the hero's two lines read, which no test or script reads.";
export const JUDGED_DIRECT_LOOK = "Open `hero.html` in a browser and read the hero's heading and its two lines.";
/** A work item whose branch holds one commit and no record. The run gives it three more panes, whose tabs it marks with the tabs' colours, and names the blue one `MARKED_NAME`. Its view is the view "tabs". */
export const AT_REVIEW = "Sort the history by date";
export const MARKED_NAME = "build";
/** The folder of the records of the shown work item, which hold its routing and one round. */
export const SHOWN_RECORDS = "1795396357-fix-the-login-redirect";
/** The grounds of the orchestrator's judgment of the shown work item's route, which its view's fact "Route" shows. */
export const SHOWN_GROUNDS = "The redirect changes how a session's login is read, which the protocol carries.";
/** The models that judgment applied without asking, inside the scene's ranges of the review rounds and the builds: the rounds' as the orchestrator chose it, and the builds' brought to the nearest end of their range in place of the model it chose. Its view's fact "Models" shows them with their grounds. */
export const SHOWN_APPLIES = [
  { stage: "build", model: "sonnet", from: "haiku", grounds: "The redirect's change is one function's." },
  { stage: "round", model: "opus", from: null, grounds: "The rounds weigh what the protocol carries." },
] as const;
/** The word the view "issues-found" types into "Issue", which no listed issue holds, and the number of the issue the stand-in for `gh` finds for any search (fixtures/sample-gh/gh). */
export const FOUND_WORD = "scroll";
export const FOUND_ISSUE = 38;
/** The issue the shown work item was picked from, as the stand-in for `gh` lists and reads it (fixtures/sample-gh/gh), and the line's and the view's words of it. */
export const SHOWN_ISSUE = { number: 41, title: "The login redirect drops the query string", url: "https://github.com/owner/project/issues/41", labels: ["bug"], assignees: ["dana"], updatedAt: "2026-11-28T09:00:00Z", state: "open" as const };
export const SHOWN_ISSUE_FACT = `#${String(SHOWN_ISSUE.number)} ${SHOWN_ISSUE.title}`;
/** The two questions the run writes into the parked work item's record, each asked by the inspector. */
export const ASKED_OF_PARKED = [
  { asks: "Which base does the hotfix merge into?", grounds: "No document names the base of a hotfix, and the choice decides which release ships it.", by: "inspector" },
  { asks: "May the run push the branch to the remote?", grounds: "A push needs the person's approval.", by: "inspector", options: [{ label: "Yes", implies: "The branch is pushed once the inspection is given." }, { label: "No", implies: "The branch stays on this Mac." }] },
];
/** The decision made without asking that the run writes into the parked work item's record after its questions, so it takes the id after theirs, and the person's message that reverses it. */
export const DECIDED_FOR_PARKED = { kind: "scope", decided: "The hotfix leaves its changelog entry to the release script.", grounds: "The issue names no changelog entry, and the release script writes one for each tag.", by: "crafter" } as const;
export const REVERSED_SAYS = "Write the changelog entry in the hotfix: the release script skips a hotfix's tag.";
/** The line the program that signs commits, which the run writes, prints where it refuses a commit holding the parked work item's record, which it does at every try of the daemon's, and the line's words and the sentence of the parked view the run waits for. */
export const SIGNER_SAYS = "a hotfix branch takes no commit of its record of decisions.";
export const PARKED_MARK = "1 reversed, word not committed";
export const PARKED_OWED = `The record holds a word of yours that was not committed: error: ${SIGNER_SAYS.replace(/\.$/u, "")}. Owlery tries again.`;
/** The subjects of the commits the run makes on the branch of `QUEUED`, the work item whose stage waits for the machine, before the look is taken, oldest first, none of which another branch holds, so its delete dialog lists more commits than the list shows at once. Some are longer than a row of the dialog, which cuts them. They are invented examples. */
export const QUEUED_COMMITS = [
  "Read the settings from settings.json beside the old settings.ini",
  "Add a reader for the JSON settings file",
  "Keep the INI reader for one release",
  "Name the settings file's path in one place",
  "Move the defaults out of the settings reader",
  "Test the JSON reader against every key the INI file held",
  "Write the settings back as JSON",
  "Keep the order of the keys when the settings are written back",
  "Say in the log which file the settings were read from",
  "Rename settings.ini to settings.json at the first start after an update, and keep the old file beside it until the next release",
  "Refuse a settings file that is neither JSON nor INI",
  "Name the key that failed to parse",
  "Test a settings file with a key the app does not know",
  "Drop the unknown keys on write",
  "Keep the unknown keys on write, since another version of the app may read them",
  "Name the settings file in the README",
  "Read the theme from the renamed file",
  "Read the editor's path from the renamed file",
  "Read the proxy from the renamed file",
  "Read the update channel from the renamed file",
  "Move the window's size and position, which the INI file kept as two keys each, into one object of the JSON file",
  "Test the move of the window's size",
  "Test a settings file with no window section",
  "Keep the settings file's mode at 0600",
  "Write the settings file through a temporary file and a rename",
  "Test a write that stops half way",
  "Read the settings again when the file changes on disk",
  "Wait for a file that changes on disk to settle before reading it",
  "Test two writes in quick succession",
  "Remove the settings path from the old constants",
  "Rename SettingsIni to SettingsFile across the app, its tests and the two scripts that import it from the old path",
  "Fix the type of the update channel's key",
  "Name the settings file in the crash report",
  "Test the settings line of the crash report",
  "Fall back to the defaults where the settings file cannot be read, and say in the status line which file failed and why",
  "Test the fall back to the defaults",
  "Remove the INI reader's branch for Windows line endings",
  "Take the screenshots of the settings again",
  "Note the rename in the changelog",
];
/** The heads of that work item's delete dialog the view waits for, given how many commits its branch holds that no other branch holds: its commits', which counts them, its untracked file's and its ignored file's. Its branch holds `QUEUED_COMMITS` and the commits of its records: its routing, the question its chain was parked on and the daemon's commit of the answer. */
export const queuedHeads = (commits: number): string[] => [`${String(commits)} commits no other branch, no remote and no tag holds`, "1 untracked file", "1 ignored file or folder, which goes with the folder"];
/** The session sections of that work item's delete dialog the view waits for, each head with its lines: the shell pane that runs, and apart from it the stage of its chain that waits for the machine. */
export const QUEUED_SESSIONS = [
  ["Running sessions that end", ["Shell"]],
  ["Sessions waiting for the machine that leave the queue", ["Proofer, round 1"]],
];
/** The untracked file at a nested path and the ignored file the run writes into that work item's worktree once its stage waits, with what each holds, so its delete dialog lists the untracked files and the ignored files and folders. They are invented examples. */
export const QUEUED_UNTRACKED = { path: "notes/settings/keys-to-move.md", text: "theme, editor, proxy, channel\n" };
export const QUEUED_IGNORED = { path: ".env", text: "SETTINGS_FILE=settings.json\n" };
/** The work item an archive removed the folder of before the views, which the archived screen marks "Folder removed" and whose restore dialog the view `restore` opens, and the untracked file the archive kept of it beside the ignored `.env`. It stands in no list a view before it draws: it is archived before the look. */
export const ARCHIVED = "Draw the chart of the uploads";
export const ARCHIVED_UNTRACKED = { path: "chart/uploads-chart.ts", text: "export const uploadsChart = [];\n" };

/** The workflow, the module and the refused workflow the scene's source repository shares, which the dialog of the shared workflows lists, invented examples: `careful` names the source's module `pair-review`, and `legacy` holds a key the loaders refuse. */
export const SHARED_WORKFLOW = "careful";
export const SHARED_MODULE = "pair-review";
const SHARED_MODULE_FILE = `agentory/inspectors/${SHARED_MODULE}.json`;
const SHARED_GUIDE_FILE = `agentory/inspectors/${SHARED_MODULE}/guide.md`;
/** The module's file at the source's commit, on the model given, and its guide at the first commit and at the newer one. */
const sharedModule = (model: string): string => `${JSON.stringify({ inspector: SHARED_MODULE, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["skills/verify/SKILL.md", "./guide.md"], provider: "claude", model }, record: "templates/records/sdd-inspection.md" }, null, 2)}\n`;
const SHARED_GUIDES = ["# Pair review\n\nRead the diff with the tests beside it.\nName each file a change touches.\n", "# Pair review\n\nRead the diff with the tests beside it, and run them.\nName each file a change touches.\nSay which case holds each rule.\n"];
/** The subject of the commit that holds the scene repository's copy of the module, which the views of the dialog make and take back. */
export const SHARED_COPY_SUBJECT = `chore: adopt the inspector module \`${SHARED_MODULE}\``;

/**
 * Makes the scene's source repository in `folder`, and gives its `file://`
 * address, its first commit and its newer one, and the files of the copy of
 * its module adopted at the first commit. The first commit holds the
 * workflow `careful` with a guide of its own folder, the module it names and
 * the refused workflow `legacy`. The newer commit changes the module's model
 * and its guide, so the copy has a newer version.
 */
export function sharedSource(folder: string, run: (cwd: string, ...args: string[]) => string, write: (path: string, text: string) => void): { address: string; first: string; newer: string; copy: Record<string, string> } {
  const owlChain = JSON.parse(readFileSync(join(ownPath("apps/desktop/role-bundle", __filename), "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, Record<string, unknown>> };
  const workflow = { ...owlChain, workflow: SHARED_WORKFLOW, stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model: "sonnet", documents: ["skills/code-review/SKILL.md", "./checklist.md"] } }, inspector: SHARED_MODULE };
  const files = (guide: string, model: string): Record<string, string> => ({
    [`agentory/workflows/${SHARED_WORKFLOW}.json`]: `${JSON.stringify(workflow, null, 2)}\n`,
    [`agentory/workflows/${SHARED_WORKFLOW}/checklist.md`]: "# Checklist\n\nEach finding names its file and line.\n",
    "agentory/workflows/legacy.json": `${JSON.stringify({ ...workflow, workflow: "legacy", notes: "kept from the plugin" }, null, 2)}\n`,
    [SHARED_MODULE_FILE]: sharedModule(model),
    [SHARED_GUIDE_FILE]: guide,
  });
  mkdirSync(folder, { recursive: true });
  run(folder, "init", "--quiet", "--initial-branch=main");
  const commitAll = (written: Record<string, string>, subject: string): string => {
    for (const [path, text] of Object.entries(written)) write(join(folder, path), text);
    run(folder, "add", "--all");
    run(folder, "commit", "--quiet", "-m", subject);
    return run(folder, "rev-parse", "HEAD").trim();
  };
  const first = commitAll(files(SHARED_GUIDES[0] ?? "", "sonnet"), "feat: share the workflow careful and its module");
  const newer = commitAll(files(SHARED_GUIDES[1] ?? "", "opus"), "feat: run the pair review on opus, and have it run the tests");
  const address = `file://${folder}`;
  const copy = { [SHARED_MODULE_FILE]: copyText(sharedModule("sonnet"), { repository: address, commit: first }) ?? "", [SHARED_GUIDE_FILE]: SHARED_GUIDES[0] ?? "" };
  return { address, first, newer, copy };
}

/**
 * The scene's source at a GitHub address, an invented example, which the
 * views of the dialog's search and count list: the app's git reads it from
 * the folder `SHARED_ON_GITHUB_FOLDER` names under the scene's folder, made
 * as `sharedSource` makes a source, and takes no transport but a file's, so
 * no git of the run reaches GitHub. The
 * stand-in for `gh` (fixtures/sample-gh/gh) finds it by the words
 * `SHARED_WORDS` among the repositories that carry the mark, and counts two
 * copies of its workflow and one of its module in other repositories.
 */
export const SHARED_ON_GITHUB = "https://github.com/team-flows/review-kit";
export const SHARED_ON_GITHUB_FOLDER = "flows-on-github";
export const SHARED_WORDS = "review";
/** What the app's git is given, through its environment, so it reads `SHARED_ON_GITHUB` from the folder `SHARED_ON_GITHUB_FOLDER` names under `base` and takes no transport but a file's. Every other address stands as written, since `git remote get-url` gives an address the mapping rewrote, and the view of the mark reads the repository's own `origin` as its GitHub address. */
export function sharedOnGitHub(base: string): Record<string, string> {
  return { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: `url.file://${join(base, SHARED_ON_GITHUB_FOLDER)}.insteadOf`, GIT_CONFIG_VALUE_0: SHARED_ON_GITHUB, GIT_ALLOW_PROTOCOL: "file" };
}

/** The scene repository's own address on GitHub, which the view of the mark gives it as its remote `origin`, and the files of the module of its own that view commits, an invented example, so the dialog offers the mark. The stand-in for `gh` reads the repository's topics as none. */
export const OWN_ORIGIN = "https://github.com/owner/project";
export const OWN_MODULE = {
  "agentory/inspectors/release-check.json": sharedModule("sonnet").replace(`"inspector": "${SHARED_MODULE}"`, '"inspector": "release-check"'),
  "agentory/inspectors/release-check/guide.md": "# Release check\n\nRead the changelog against the diff.\n",
};
