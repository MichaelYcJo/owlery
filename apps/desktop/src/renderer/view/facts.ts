// A view's facts, apart from the page that draws them: a work item's
// commits, its files, its setup and its pull request with what a failed
// check's row shows of the failure's text, the facts of the right
// column, and the list of the daemon's chain at the view's foot with a gate's
// output. Like every module of this folder, it draws nothing.
import { joined } from "../../shared/inspection-sheet";
import { mergeOffer } from "../../shared/merge-offer";
import { BROAD_GATE, type ChainStage } from "../../shared/protocol-chain";
import type { FailedCheck, PullRequest, PullRequestCheck } from "../../shared/protocol-github";
import { JUDGED_LABEL, ROUTE_OPTIONS, type RouteName, type WorkItemRoute } from "../../shared/protocol-route";
import { MODEL_WORDS, STAGE_WORDS } from "../../shared/stage-models";
import type { HeadlessInfo, HeadlessState, PaneKindInfo } from "../../shared/protocol-sessions";
import { OWL_CHAIN, OWN_FOLDERS } from "../../shared/protocol-workflow-draft";
import type { CommitMark, FileChange, WorkItem } from "../../shared/protocol-work-item";
import { type Ahead, type Entry, machineWaits } from "./line";
import { checksPassedSays } from "../../shared/pull-request-words";
import { seenText } from "../../shared/unseen-text";
import { sessionName } from "./removal";
import { shownText } from "./shown-command";
import { GATE_HEAD } from "./stages";
import { ageOf, asSentence, counted } from "./words";
import { chainOf, endingMerge, pullRequestOf, runningStage } from "../../shared/work-item-reads";
import { issueMark } from "./work-item";
import { usageHoldPlace } from "./usage-hold";
import { waitPlace } from "./wait";

/**
 * How far a work item's branch is ahead of its base and behind it: as the
 * preview's sentence, "6 commits ahead of main, 2 behind", and as the base's
 * fact in a view, "main · 6 ahead · 2 behind". Ahead counts the commits the
 * base branch does not hold, and behind the commits the base holds that the
 * branch does not. Where no base branch is recorded it is left out with
 * behind, and the count is of the commits since its base commit. A count
 * is left out where the daemon read none, and behind is left out where a
 * daemon of an earlier build sent no such field.
 */
export function ahead(workItem: WorkItem): { sentence: string; fact: string } {
  const base = workItem.baseBranch ?? null;
  const count = (base === null ? workItem.newCommits : workItem.aheadOfBase) ?? null;
  const behind = base === null ? null : (workItem.behindBase ?? null);
  const sentence = count === null ? "" : `${count} ${count === 1 ? "commit" : "commits"} ahead${base === null ? "" : ` of ${base}`}${behind === null ? "" : `, ${behind} behind`}`;
  const fact = [base, count === null ? null : `${count} ahead`, behind === null ? null : `${behind} behind`].filter((part) => part !== null).join(" · ");
  return { sentence, fact: fact || "Not recorded" };
}

/** The lines added and removed, as in "+12 \u22123", or nothing where git counted none, as for a binary file. */
export function lineCounts(added: number | null, removed: number | null): string {
  return added === null || removed === null ? "" : `+${added} \u2212${removed}`;
}

/** How many more of something there are than are listed, or what to say of none listed at all; nothing where every one is listed. */
function listFoot(listed: number, total: number | null, one: string, many: string, none: string): string {
  if (listed === 0 && !total) return none;
  const more = (total ?? listed) - listed;
  return more > 0 ? `${more} more ${more === 1 ? one : many}` : "";
}

/** A mark of a commit's line: which record named the commit, its words, the whole words it says to a pointer and to a screen reader, and whether it carries the inspection's place. */
export interface CommitLineMark {
  by: CommitMark["by"];
  words: string;
  says: string;
  inspection: boolean;
}

export interface CommitLine {
  hash: string;
  subject: string;
  /** The lines the commit added and removed. */
  counts: string;
  age: string;
  /** Whether the branch gained the commit since the person last looked. */
  gained: boolean;
  /** What the records at the branch's head name of the commit, in the order rounds, gate, verdict and lapse. */
  marks: CommitLineMark[];
}

/** The words of a verdict's mark on the commit it names, and the whole words it says. */
const VERDICT_MARKS: Record<Extract<CommitMark, { by: "verdict" }>["is"], { words: string; says: string }> = {
  cleared: { words: "Cleared", says: "The inspection cleared this commit" },
  withheld: { words: "Withheld", says: "The inspector withheld its verdict on this commit" },
  undecided: { words: "Undecided", says: "The inspector left its verdict on this commit undecided" },
};

/**
 * The marks of the commit a line lists by its short `hash`: the work item's
 * `commitMarks` whose commit it shortens. The rounds on the commit join in
 * one mark, "Round 2" or "Rounds 3 and 4", then stand the gate's run, which
 * says "Gate passed" as the approval line's inspector place does, the
 * verdict, in its word, and the lapse. The verdict's mark carries the
 * inspection's place where the work item's inspection names its commit.
 */
function commitLineMarks(workItem: WorkItem, hash: string): CommitLineMark[] {
  const held = (workItem.commitMarks ?? []).filter(({ commit }) => commit.startsWith(hash));
  const marks: CommitLineMark[] = [];
  const rounds = held.flatMap((mark) => (mark.by === "round" ? [mark.round] : [])).sort((a, b) => a - b);
  if (rounds.length > 0) {
    const listed = joined(rounds.map(String));
    marks.push({ by: "round", words: `${rounds.length === 1 ? "Round" : "Rounds"} ${listed}`, says: `Review ${rounds.length === 1 ? "round" : "rounds"} ${listed} read the branch to this commit`, inspection: false });
  }
  if (held.some(({ by }) => by === "gate")) marks.push({ by: "gate", words: "Gate passed", says: "The broad gate passed at this commit", inspection: false });
  const verdict = held.find((mark) => mark.by === "verdict");
  if (verdict !== undefined) marks.push({ by: "verdict", ...VERDICT_MARKS[verdict.is], inspection: !!workItem.inspection && verdict.commit.startsWith(workItem.inspection.commit) });
  if (held.some(({ by }) => by === "lapse")) marks.push({ by: "lapse", words: "Lapsed it", says: "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records", inspection: false });
  return marks;
}

/**
 * A work item's commits as the preview and a view list them, newest first:
 * the first `gained` of them are the ones the branch gained since the look,
 * and each carries the marks the records at the branch's head name of it.
 * The foot says how many more the branch holds than the daemon sent, or that
 * it holds none. Nothing where the daemon read no commits.
 */
export function commitLines(workItem: WorkItem, gained: number, now: number): { lines: CommitLine[]; foot: string } | null {
  const commits = workItem.commits ?? null;
  if (commits === null) return null;
  return {
    lines: commits.map((commit, at) => ({ hash: commit.hash, subject: commit.subject, counts: lineCounts(commit.added, commit.removed), age: ageOf(commit.at, now), gained: at < gained, marks: commitLineMarks(workItem, commit.hash) })),
    foot: listFoot(commits.length, workItem.newCommits, "commit", "commits", "No commit yet."),
  };
}

/**
 * The files a work item's branch changed, each with its lines, under the
 * count of all of them and the sums of their lines. The foot says how many
 * more there are than the daemon sent, or that there is none. Nothing where
 * the daemon read no changes.
 */
export function fileLines(workItem: WorkItem): { sum: string; lines: { path: string; counts: string }[]; foot: string } | null {
  const changes = workItem.changes ?? null;
  if (changes === null) return null;
  return {
    sum: changes.files === 0 ? "" : `${changes.files} ${changes.files === 1 ? "file" : "files"}, ${lineCounts(changes.added, changes.removed)}`,
    lines: changes.list.map((file: FileChange) => ({ path: file.path, counts: lineCounts(file.added, file.removed) })),
    foot: listFoot(changes.list.length, changes.files, "file", "files", "No file changed yet."),
  };
}

/**
 * What the fact "Route" of a work item's view says, or null where the work
 * item carries no route. A route the orchestrator judged names the route it
 * chose by its judged words (`JUDGED_LABEL`), the day and the grounds; a
 * route left to it and not judged yet says that the whole Owl Chain stands
 * until it judges; a routing's direct whose block the person removed, which
 * carries a destination and keeps its records, is `JUDGED_LABEL.direct`; a
 * route the person chose is its label in `ROUTE_OPTIONS`.
 */
export function routeFact(route: WorkItemRoute | null | undefined): string | null {
  if (!route) return null;
  const label = (name: RouteName): string => ROUTE_OPTIONS.find((option) => option.value === name)?.label ?? name;
  const judged = route.left?.judged ?? null;
  if (judged !== null) return `${route.route === "left" ? label(route.route) : JUDGED_LABEL[route.route]}, judged by the orchestrator on ${judged.day}: ${judged.grounds}`;
  if (route.left || route.route === "left") return "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges.";
  if (route.route === "direct" && route.destination !== null) return JUDGED_LABEL.direct;
  return label(route.route);
}

/**
 * What the fact "Models" of a work item's view says, or null where the
 * daemon sent no models of its routing's `Models` row (`WorkItemRoute.models`)
 * or none stands: each stage by its word with its model, and for a model the
 * orchestrator's judgment applied inside the person's range, that it chose
 * it there, or that the range's nearest end stands in place of the model it
 * chose, with its grounds.
 */
export function modelsFact(route: WorkItemRoute | null | undefined): string | null {
  const models = route?.models ?? [];
  if (models.length === 0) return null;
  return models
    .map(({ stage, model, applied }) => {
      const runs = `${STAGE_WORDS[stage]}: ${MODEL_WORDS[model]}`;
      if (applied === null) return `${runs}.`;
      const how = applied.from === null ? "the orchestrator's choice inside your range" : `the nearest end of your range in place of the orchestrator's ${MODEL_WORDS[applied.from]}`;
      return `${runs}, ${how}. ${asSentence(applied.grounds)}`;
    })
    .join(" ");
}

/** What the fact "Ports" of a work item's view says, as "41000 to 41009", or null where the work item holds no block or a daemon of an earlier build sent none. */
function portsFact(workItem: WorkItem): string | null {
  const ports = workItem.ports ?? null;
  return ports === null ? null : `${String(ports.first)} to ${String(ports.first + ports.count - 1)}`;
}

/** A fact of a view's right column: its label and its value, `link` where the value is an address, with what a pointer over it is told, and `file` where the fact is a file of the work item's worktree, its path from the worktree's top and what a pointer over its "Open file" is told. */
export interface ViewFact {
  label: string;
  value: string;
  link?: { url: string; says: string };
  file?: { path: string; says: string };
}

/** The facts "Workflow" and "Inspector module" of a work item's view: what its branch's head chooses (`WorkItem.workflow`), each with its file where it is the repository's own, whether or not the loaders read that file. The Owl Chain's have none, since the app holds them. No fact stands for a name the daemon gave none of, as where the choice does not read or the daemon is of an earlier build. */
function workflowFacts({ workflow }: WorkItem): ViewFact[] {
  const fact = (label: string, kind: "workflow" | "inspector", name: string | null | undefined): ViewFact[] => {
    if (name == null) return [];
    const path = `${OWN_FOLDERS[kind]}/${name}.json`;
    return [{ label, value: name, ...(name === OWL_CHAIN ? {} : { file: { path, says: `Open ${path} in the Files tab` } }) }];
  };
  return [...fact("Workflow", "workflow", workflow?.name), ...fact("Inspector module", "inspector", workflow?.inspector)];
}

/** The facts of a view's right column, in their order: the issue the work item was picked from, as its number and its title, whose `link` is the issue's address and what a pointer over it is told, where it has one; the agent, which is the label of the kind of the pane the state is read from, when the work item was started, its base, its route where it carries one (`routeFact`), its models where its routing names any (`modelsFact`), its workflow and its inspector module (`workflowFacts`), "Questions" where its batch held none for the person, with the grounds of its `batch: none` block, its worktree, and the first and the last of its ports where it holds a block (`portsFact`). */
export function viewFacts(entry: Entry, paneKinds: readonly PaneKindInfo[], now: number, account = ""): ViewFact[] {
  const kind = paneKinds.find((offered) => offered.kind === entry.session?.kind);
  const { issue } = entry.workItem;
  const mark = issueMark(entry.workItem);
  const route = routeFact(entry.workItem.route);
  const models = modelsFact(entry.workItem.route);
  const ports = portsFact(entry.workItem);
  return [
    ...(issue && mark ? [{ label: "Issue", value: `${mark.text} ${issue.title}`, link: { url: mark.url, says: mark.says } }] : []),
    { label: "Agent", value: kind ? kind.label : "None" },
    ...(account === "" ? [] : [{ label: "Account", value: account }]),
    { label: "Started", value: `${ageOf(entry.workItem.createdAt, now)} ago` },
    { label: "Base", value: ahead(entry.workItem).fact },
    ...(route === null ? [] : [{ label: "Route", value: route }]),
    ...(models === null ? [] : [{ label: "Models", value: models }]),
    ...workflowFacts(entry.workItem),
    ...((entry.workItem.noBatch ?? null) === null ? [] : [{ label: "Questions", value: `None needed you. ${entry.workItem.noBatch ?? ""}` }]),
    { label: "Worktree", value: entry.workItem.worktree },
    ...(ports === null ? [] : [{ label: "Ports", value: ports }]),
  ];
}

/** What a work item's view shows of its pull request, under the inspection's place. */
export interface PullRequestFacts {
  /** The pull request's number, as in "Pull request #12", which opens `url`. */
  head: string;
  url: string;
  /** Its state: "Open", "Merged" or "Closed". */
  state: string;
  /** The result of its checks: "Checks running", "Checks passed", "Checks passed, 2 skipped", "Checks passed, 1 neutral", "1 check neutral", "Checks skipped", "50 or more checks skipped", "1 check failed" or "No checks". */
  checks: string;
  /** Each check the daemon kept, in its order, the failed ones first: its name with a sign in the place of what a person cannot see (`shared/unseen-text.ts#seenText`), the check as GitHub names it, by which the window asks for its output and finds its pick, the mark of its state, the state's word, the address its row opens, or null, and, for a check that failed at the head whose event the daemon sent, what its row offers and shows of the failure's text (`CheckRowOutput`). */
  rows: { name: string; check: string; mark: HeadlessMark; words: string; link: string | null; output?: CheckRowOutput }[];
  /** How many more checks GitHub listed than the daemon kept, or nothing. */
  foot: string;
  /** Why Owlery did not merge a pull request whose work item delegated the merge to it, or why its merge did not go through, and after it, or alone, that the work item no longer holds its base's turn, as the daemon said it (`PullRequest.held`), or nothing. */
  held: string;
  /** That the repository's push hook did not check this branch's files, as the daemon said it (`WorkItem.pushHooks`), or nothing. */
  pushHooks: string;
  /** Why the last read failed, where it did, or nothing. */
  failure: string;
  /** Why Owlery did not rewrite an open pull request's body for its head on GitHub, as the daemon said it (`PullRequest.rewriteFailure`), or nothing, as under a merged or closed one. */
  rewriteFailure: string;
}

const PULL_REQUEST_STATE: Record<PullRequest["state"], string> = { open: "Open", merged: "Merged", closed: "Closed" };

const CHECK_SAYS: Record<PullRequestCheck["state"], { mark: HeadlessMark; words: string }> = { pending: { mark: "working", words: "Running" }, passed: { mark: "finished", words: "Passed" }, failed: { mark: "failed", words: "Failed" }, skipped: { mark: "no-agent", words: "Skipped" }, neutral: { mark: "no-agent", words: "Neutral" } };

/** The note above an output whose start the daemon cut, a gate's or a failed check's, since it keeps the output's last characters alone. */
const OUTPUT_CUT_NOTE = "Owlery kept the end of the output alone.";

/** The words of the button that ends a failed check's row where the daemon keeps text of the failure. */
export const CHECK_OUTPUT_SHOWS = "Show output";

/** The sentence under a failed check's row where the daemon has not read the failure's text yet. */
export const CHECK_OUTPUT_UNREAD = "Owlery has not read the output of this check yet.";

/** What the window last read of a failed check's output (`renderer/check-output.ts`): the work item, the check's name, the head the event failed at and its `since`, which part two events of one check at one head, and the text with whether the daemon cut its start, or the daemon's refusal of the read in its words. */
export type CheckOutputRead = { workItemId: number; name: string; head: string; since: number } & ({ text: string; cut: boolean } | { refusal: string });

/** What a failed check's row offers and shows of the failure's text, as `frame/design.md` P10 of #70 states it. */
export interface CheckRowOutput {
  /** The head the event failed at, which tells the event a press of "Show output" asks for from one of another head. */
  head: string;
  /** The `since` of the event, which with its head tells the event a press of "Show output" asks for from a later one of the same check at the same head. */
  since: number;
  /** Whether the row ends with "Show output": the daemon keeps text of the failure. */
  offer: boolean;
  /** The sentence under the row: that the daemon has not read the text yet, the daemon's refusal of the last read in its words, or nothing. */
  says: string;
  /** The text the window last read of this event, whole, as `seenText` shows it, with the note that says its start was cut where the daemon cut it, or null where the window read none. Plain text, never markup. */
  shown: { text: string; note: string } | null;
}

/**
 * What a check's row offers and shows of a failure's text, or nothing where
 * the check did not fail, where the pull request holds no event of it, as a
 * daemon of an earlier build sends none, and where GitHub gave no text of
 * it (`none`), whose row offers nothing. An event whose text the daemon has
 * not read yet (`unread`) says so under the row and offers nothing. An event
 * whose text it keeps (`kept`) offers "Show output", and under the row
 * stands what `read` holds where it was read of this work item's event,
 * the event being its check's name at its head and `since`: the text, or the
 * daemon's refusal.
 */
function checkRowOutput(workItemId: number, check: PullRequestCheck, events: readonly FailedCheck[], read: CheckOutputRead | null): CheckRowOutput | undefined {
  const event = check.state === "failed" ? events.find((each) => each.name === check.name) : undefined;
  if (event === undefined || event.output === "none") return undefined;
  if (event.output === "unread") return { head: event.head, since: event.since, offer: false, says: CHECK_OUTPUT_UNREAD, shown: null };
  const ours = read !== null && read.workItemId === workItemId && read.name === event.name && read.head === event.head && read.since === event.since ? read : null;
  if (ours === null) return { head: event.head, since: event.since, offer: true, says: "", shown: null };
  if ("refusal" in ours) return { head: event.head, since: event.since, offer: true, says: ours.refusal, shown: null };
  return { head: event.head, since: event.since, offer: true, says: "", shown: { text: seenText(ours.text), note: ours.cut ? OUTPUT_CUT_NOTE : "" } };
}

/**
 * The facts of a work item's pull request as its view lists them, as GitHub
 * last answered the daemon: the number with its address, the state, the
 * result of the checks and each check's row, with what a failed check's row
 * offers and shows of the failure's text (`checkRowOutput`), `read` being
 * what the window last read of a failed check's output, or null. Why Owlery
 * held a merge it was delegated stands under the rows, but where the refused
 * "Merge" beneath them says the same sentence, which then stands once. What the
 * daemon says of the repository's push hook stands after it. A read that failed
 * keeps the facts of the read before it, and its sentence stands under them,
 * then, under an open pull request alone, why Owlery did not rewrite its body
 * for its head on GitHub where the daemon said so.
 * Null for a work item without a pull request.
 */
export function pullRequestFacts(workItem: WorkItem, read: CheckOutputRead | null = null): PullRequestFacts | null {
  const pullRequest = pullRequestOf(workItem);
  if (pullRequest === null) return null;
  const failed = pullRequest.list.filter((check) => check.state === "failed").length;
  const checks = { none: "No checks", pending: "Checks running", passed: checksPassedSays(pullRequest.list, pullRequest.listCount), failed: `${counted(failed, "check", "checks")} failed` }[pullRequest.checks];
  const failure = pullRequest.failure === null ? "" : `The last read failed, so the facts above are from the read before it: ${pullRequest.failure}`;
  const offer = mergeOffer(workItem);
  const heldSays = pullRequest.held ?? "";
  return {
    head: `Pull request #${String(pullRequest.number)}`,
    url: pullRequest.url,
    state: PULL_REQUEST_STATE[pullRequest.state],
    checks,
    rows: pullRequest.list.map((check) => {
      const output = checkRowOutput(workItem.id, check, pullRequest.failedChecks ?? [], read);
      return { name: seenText(check.name), check: check.name, ...CHECK_SAYS[check.state], link: check.link, ...(output === undefined ? {} : { output }) };
    }),
    foot: listFoot(pullRequest.list.length, pullRequest.listCount, "check", "checks", ""),
    held: offer?.is === "refused" && offer.why === heldSays ? "" : heldSays,
    pushHooks: workItem.pushHooks ?? "",
    failure: failure === "" || /[.?!]$/u.test(failure) ? failure : `${failure}.`,
    // The press of "Merge" can store a merged pull request with the sentence the watch stored while it was open, so it is read on an open one alone.
    rewriteFailure: pullRequest.state === "open" ? (pullRequest.rewriteFailure ?? "") : "",
  };
}

/**
 * The sentence of a work item's chain, which stands at its view's foot under
 * the inspection's words: where the chain of the daemon stands. It is empty where
 * no chain ran for the work item, and for a daemon of an earlier build,
 * which sends no chain. After the inspection's words stands the control that
 * starts the chain, where the work item offers a start of it
 * (./new-inspection). While the session of the stage a running chain
 * begins waits for the machine, `ahead` is what goes before it
 * (`stageAhead`), and the foot says so, or `disk`, what the foot says where
 * the disk holds that session (./machine, `stageDiskSays`); a waiting session of the work item
 * that no stage of its chain names leaves the stage's sentence. It is empty
 * too while the chain rests on its account's usage limit, whose place above
 * the list of the daemon's chain says the sentence with "Start now"
 * (./usage-hold, `usageHoldPlace`), and while it rests on its request's hold
 * or on the work its build is built after, whose place there says it with
 * "Stop" (./wait, `waitPlace`). Once the work item's pull request merged, a
 * chain that rests on a hold has it empty too, since that sentence says what
 * starts the chain again and nothing does, and a chain that stopped says why
 * as before (../../shared/work-item-reads, `endingMerge`).
 */
export function chainSays(workItem: WorkItem, ahead: Ahead | null = null, disk: string | null = null): string {
  const chain = chainOf(workItem);
  if (usageHoldPlace(workItem) !== null || waitPlace(workItem) !== null) return "";
  if (chain?.state === "rested" && chain.waits !== undefined && endingMerge(workItem) !== null) return "";
  return chain?.state === "running" && ahead !== null ? (disk ?? machineWaits(ahead)) : (chain?.says ?? "");
}

/** The headless sessions the window holds, with one the daemon just sent: in place of the one of the same id, or after the others. */
export function withHeadless(held: readonly HeadlessInfo[], changed: HeadlessInfo): HeadlessInfo[] {
  return held.some((info) => info.id === changed.id) ? held.map((info) => (info.id === changed.id ? changed : info)) : [...held, changed];
}

/** The headless sessions the window holds, without the one the daemon took off its list. */
export function withoutHeadless(held: readonly HeadlessInfo[], id: number): HeadlessInfo[] {
  return held.filter((info) => info.id !== id);
}

/** The mark a headless session's line is drawn with: its state, `no-agent` while it waits for the machine, as it runs no process yet, and `waiting` where it was the session of a stage that ended at its account's usage limit, for whose reset the chain waits. */
export type HeadlessMark = Exclude<HeadlessState, "queued"> | "no-agent" | "waiting";

/** The words of a headless session's line, beside its mark, where it was the session of a stage of the work item's chain that ended at its account's usage limit (`ChainStage.reached`), which is no failure of the stage's work. */
export const USAGE_LIMIT_WORDS = "Usage limit";

/** The button of a session's line, while its whole prompt is hidden and while it stands under the line. */
export const PROMPT_SHOWS = "Show prompt";
export const PROMPT_HIDES = "Hide prompt";

/** What tells one headless session from every other the window has held: its id, and when it was begun, which its start from the queue leaves, since each daemon counts its sessions' ids from 1. A session that waited under a daemon of an earlier build, which sends no `queuedAt`, takes another at its start. */
export function promptKey(info: HeadlessInfo): string {
  return `${String(info.id)} ${String(info.queuedAt ?? info.startedAt)}`;
}

export interface HeadlessLine {
  id: number;
  /** What the line says of the session: its name (./removal, `sessionName`), as in "Proofer, round 1", or the prompt of a session with no role, in which a person asked in their own words. */
  name: string;
  /** The whole prompt, which stands under the line while `opened`. */
  prompt: string;
  /** What tells the session whose prompt a press shows from every other (`promptKey`). */
  promptKey: string;
  /** Whether the whole prompt stands under the line. */
  opened: boolean;
  state: HeadlessState;
  /** The mark the line is drawn with (`HeadlessMark`). */
  mark: HeadlessMark;
  /** The state in words beside the mark: the state's own word, "Queued" while the session waits for the machine, or `USAGE_LIMIT_WORDS` for the session of a stage that ended at its account's usage limit. */
  words: string;
  /** The answer as far as it has arrived, or the error of a session that failed. */
  text: string;
  /** What the agent's process of a failed session printed on its error stream, shown under the error with its line breaks kept, and empty for a session that did not fail. */
  errorOutput: string;
  /** Whether the line offers "Stop": a session that is working or waits for the machine can be stopped, and one that ended cannot. */
  stop: boolean;
}

/** The lines of one work item's headless sessions, the most recent first, `opened` being the keys of the sessions whose prompts the person opened (`promptKey`). A session that failed as the session of a stage of the work item's chain that ended at its account's usage limit says `USAGE_LIMIT_WORDS` with the mark of a wait, since the limit is no failure of its work, and its error stands under it as any failed session's does. */
export function headlessLines(held: readonly HeadlessInfo[], workItem: WorkItem, opened: ReadonlySet<string> = new Set()): HeadlessLine[] {
  const limitEnded = new Set((chainOf(workItem)?.stages ?? []).flatMap((stage) => (stage.reached === "usage" && stage.headlessId !== null ? [stage.headlessId] : [])));
  return held
    .filter((info) => info.workItemId === workItem.id)
    .sort((a, b) => b.id - a.id)
    .map((info): HeadlessLine => {
      const limit = info.state === "failed" && limitEnded.has(info.id);
      return {
        id: info.id,
        name: info.role ? sessionName(info, workItem) : info.prompt,
        prompt: info.prompt,
        promptKey: promptKey(info),
        opened: opened.has(promptKey(info)),
        state: info.state,
        mark: limit ? "waiting" : info.state === "queued" ? "no-agent" : info.state,
        words: limit ? USAGE_LIMIT_WORDS : info.state === "queued" ? "Queued" : info.state,
        text: info.state === "failed" ? (info.error ?? "") : info.answer,
        errorOutput: info.state === "failed" ? info.errorOutput : "",
        stop: info.state === "working" || info.state === "queued",
      };
    });
}

/** The words of the button on the gate's line that shows what the check's command printed. */
export const GATE_OUTPUT_SHOWS = "Show output";

/** What a `readGateOutput` answered, as the window holds it: the work item, the start of the run whose line asked, by the daemon's clock, the text, and whether the daemon kept the end of the output alone. */
export interface GateOutput {
  workItemId: number;
  startedAt: number;
  text: string;
  cut: boolean;
}

/** The line of the check a work item's chain ran last, the broad gate or another check of its inspector module, at its view's foot, drawn in the form of a headless session's line. */
export interface GateLine {
  /** When the run started, by the daemon's clock, which tells one run of a work item's gate from the next. */
  startedAt: number;
  /** The words before the command: "Broad gate" for the broad gate, and otherwise the check's name as the inspector module spells it, such as "lint". */
  head: string;
  /** How the line's buttons name the check: "the broad gate", or "the check" and its name, as in "the check lint". */
  named: string;
  /** The command the gate ran, as the window shows one (`shown-command.ts#shownText`). */
  command: string;
  /** The mark the line is drawn with: the gate's stage's state. */
  state: ChainStage["state"];
  /** The state in words beside the mark, as a headless session's line says its state. */
  words: string;
  /** Why the gate failed, as a sentence, and empty for a gate that did not fail and for one the daemon gave no reason. */
  text: string;
  /** Whether the line offers "Stop": the chain runs the gate's command now. */
  stop: boolean;
  /** Whether the line offers "Show output": the run has ended and the daemon kept what its command printed. */
  output: boolean;
  /** What the command printed, as the window last read it for this run, with a note where the daemon kept the end alone, and null where the window read none for this run. Plain text, never markup. */
  printed: { text: string; note: string } | null;
}

/**
 * The line of the check a work item's chain ran last, or null where its
 * chain holds none: no chain ran, a daemon of an earlier build sent no
 * chain, or no stage of the chain holds a gate's run. The line names the
 * check the run is of (`GateRun.check`), and a run that names none, as a
 * daemon of an earlier build stored or sent it, is the broad gate's. The line's state is the
 * stage's, with the failure as a sentence where it failed. A stage that
 * says it works in a chain that does not run it now is drawn failed, with
 * no "Stop": no command of it runs. `read` is what the window last read of
 * a gate's output, or null, and it stands under the line only where it was
 * read of this run of this work item's gate.
 */
export function gateLine(workItem: WorkItem, read: GateOutput | null): GateLine | null {
  // A stage of another kind holds no run, and neither does a stage a build before the gate stored.
  const stage = chainOf(workItem)?.stages.findLast((held) => (held.gate ?? null) !== null);
  const run = stage?.gate;
  if (!stage || !run) return null;
  const state: ChainStage["state"] = stage.state === "working" && runningStage(workItem) !== stage ? "failed" : stage.state;
  const shown = read !== null && read.workItemId === workItem.id && read.startedAt === stage.startedAt;
  // A run of an earlier daemon names no check, and is the broad gate's.
  const check = run.check ?? BROAD_GATE;
  return {
    startedAt: stage.startedAt,
    head: check === BROAD_GATE ? GATE_HEAD : check,
    named: check === BROAD_GATE ? "the broad gate" : `the check ${check}`,
    command: shownText(run.command),
    state,
    words: state,
    text: stage.failure === null ? "" : asSentence(stage.failure),
    stop: state === "working",
    output: run.output,
    printed: shown ? { text: read.text, note: read.cut ? OUTPUT_CUT_NOTE : "" } : null,
  };
}

/**
 * The list at a work item's view's foot, above the inspection's place, which a
 * screen reader names "The daemon's chain": the line of the check the
 * work item's chain ran last (`gateLine`), the lines of the headless
 * sessions the daemon lists for the work item (`headlessLines`), with the
 * prompts the person `opened`, and
 * whether the list is drawn. It is not drawn where it holds no line, and
 * the foot then holds the inspection's place alone.
 */
export function chainList(held: readonly HeadlessInfo[], workItem: WorkItem, read: GateOutput | null, opened?: ReadonlySet<string>): { gate: GateLine | null; lines: HeadlessLine[]; drawn: boolean } {
  const gate = gateLine(workItem, read);
  const lines = headlessLines(held, workItem, opened);
  return { gate, lines, drawn: gate !== null || lines.length > 0 };
}

/** What tells one drawing of a work item's list of the daemon's chain from the next: it differs where the gate's line or a session's line differs, and between two work items. The list is drawn again only where it differs, so a button the keyboard is on stays through every `inbox` that changes nothing the list shows. */
export function headlessKey(workItemId: number, lines: readonly HeadlessLine[], gate: GateLine | null = null): string {
  return JSON.stringify([workItemId, lines, gate]);
}

/** What the "Setup" section of the preview and a view says of a work item's setup. */
export interface SetupSection {
  /** How the command ended, or that it runs and for how long. */
  says: string;
  /** The command the setup's record holds, as the window shows one (`shown-command.ts#shownText`), or nothing where it names none. */
  command: string;
  /** What it says of the person's keep-out lines that kept nothing out (`WorktreeSetup.idleKeepOuts`), or nothing where the setup names none. */
  keptNothing: string;
  /** The paths copied from the main checkout, as the daemon listed them. */
  copied: string[];
  /** How many more paths were copied than are listed, as "and 5 more", or nothing. */
  more: string;
  /** The paths that were not copied, each with why. */
  failed: { path: string; why: string }[];
  /** Whether the view offers "Run setup again": while no setup pane's process is alive, which is while the setup does not run. */
  runAgain: boolean;
}

/** What the "Setup" section says of a command that did not run because the person had not approved it, and how it runs later. */
export const UNAPPROVED_SAYS = "The command did not run, since you had not approved it. Approve it in the repository's settings, then press \"Run setup again\".";

/** What the "Setup" section says first of a work item that took the worktree its repository kept ready (`WorktreeSetup.takenReady`), before how the command ended. */
export const TAKEN_READY_SAYS = "The setup ran ahead, in a worktree the repository kept ready.";

/** What the "Setup" section says of the person's lines that were to keep a file out and kept nothing out, each on a line of its own as the window shows a setup's text, between quotation marks, which keep in sight the white space at its end. */
function keptNothingSays(lines: string[]): string {
  if (lines.length === 0) return "";
  const head = lines.length === 1 ? 'This line of "Your files to copy" kept nothing out:' : 'These lines of "Your files to copy" kept nothing out:';
  return [head, ...lines.map((line) => shownText(`"${line}"`)), "A file such a line was meant to keep out may have been copied into this worktree. Correcting the line takes nothing out of this worktree."].join("\n");
}

/**
 * The "Setup" section of a work item, or nothing where its repository named
 * no setup or a daemon of an earlier build sent none. Its sentence is the
 * daemon's own where the daemon said why the setup failed, and otherwise
 * says how long the command has run, that no command was named, or the code
 * the command ended with. A setup the work item took ready says so first
 * (`TAKEN_READY_SAYS`). It names the command the record holds, the one a run
 * again carries, and the person's keep-out lines that kept nothing out.
 */
export function setupSection(workItem: WorkItem, now: number): SetupSection | null {
  const setup = workItem.setup ?? null;
  if (setup === null) return null;
  const running = setup.state === "running";
  const ended = setup.command === null ? "No command runs: the setup names none." : setup.exitCode === null ? "The command ended." : `The command ended with code ${setup.exitCode}.`;
  const how = setup.failure ?? (setup.unapproved === true ? UNAPPROVED_SAYS : ended);
  const says = running ? `The command has run for ${ageOf(setup.startedAt, now)}.` : setup.takenReady === true ? `${TAKEN_READY_SAYS} ${how}` : how;
  const more = setup.copiedCount - setup.copied.length;
  return { says, command: setup.command === null ? "" : shownText(setup.command), keptNothing: keptNothingSays(setup.idleKeepOuts ?? []), copied: [...setup.copied], more: more > 0 ? `and ${more} more` : "", failed: setup.failedCopies.map(({ path, why }) => ({ path, why })), runAgain: !running };
}

/** The tooltip of "Run setup again", which runs the command the section names and no other. */
export const RUN_SETUP_SAYS = "Copy what is missing from the main checkout and run the command this section names in a new pane, where it is your own or you have approved it in the repository's settings. Where a new worktree runs another command now, none runs, and the section names the new one.";
