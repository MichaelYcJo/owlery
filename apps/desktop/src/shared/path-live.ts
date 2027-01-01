// What stands after the last step of a work item's path: what happens now, who
// has the work, what it waits for, and its pull request with the checks and
// the merge. The steps are read from committed records
// (`protocol-path.ts#WorkPath`) and change with the branch's head, and so does
// whether fixes stand that nothing read since (`WorkPath.unverified`). The rest
// of what stands here is read from the work item as the lists carry it, so it
// changes with each list and asks the daemon for nothing.
//
// The lists' own line says what a work item waits for, by the one row of
// `line-state.ts#lineState` the daemon sends with it (`WorkItem.state`). A wait
// is named here from that same row, or from the reading that row is given by,
// so the path says it as the line does. A ring of work items that wait for each
// other (`WorkItem.ring`) is the one wait no row gives: the plans say it before
// any build comes to its wait. Each word is for a person who does
// not know the method, and the whole line of a node says the rest. Like every
// module of this folder, it draws nothing.
import { openInBatch } from "./batch";
import { changesSays } from "./changes-requested";
import { APART_LINE, inspectionApart } from "./inspection-apart";
import { commentsHolding, tookUnmerged } from "./line-state";
import { mergeLeftSays } from "./merge-left";
import { counted, inProse, moreQuestions, shortened, type StepWords } from "./path-words";
import { timeWords } from "./protocol-accounts";
import { BROAD_GATE, type Chain, type ChainStageKind, type WaitedIssue } from "./protocol-chain";
import type { Question } from "./protocol-decisions";
import type { PullRequest } from "./protocol-github";
import type { WorkPath } from "./protocol-path";
import { sameBase } from "./protocol-release";
import type { WorkItem } from "./protocol-work-item";
import { pullRequestSays, wroteSays } from "./pull-request-words";
import { ringMembers, WAIT_FOR_EACH_OTHER } from "./rings";
import { INSPECTION_LAPSED } from "./words";
import { chainOf, endingMerge, mergedWorkItem, parkedWith, pullRequestOf, questionsOf, runningStage } from "./work-item-reads";

/** The mark of a node of what happens now: a state's of `docs/design.md`, or the path's own for what ran again. */
export type LiveMark = "working" | "waiting" | "lapsed" | "finished" | "failed" | "no-agent" | "return";

/** Where a press on a node leads: an address on GitHub, or another work item. */
export type LiveTo = { url: string } | { workItemId: number };

/** One node of what happens now. */
export interface LiveNode extends StepWords {
  /** What names the node from one drawing to the next. */
  id: string;
  mark: LiveMark;
  to: LiveTo | null;
  /** The issue a wait names first, where it does so by its number and leads to no work item. */
  issue?: number;
}

/** What the nodes are read beside: the work items of the lists, what the lists say of a wait for the machine (`renderer/view/line.ts#machineWaits`), or null where nothing of the work item waits for it, and the time. */
export interface LiveBeside {
  workItems: readonly WorkItem[];
  turn: string | null;
  now: number;
}

/** The most characters of a question and of a title a node draws. Its whole line holds all of it. */
const QUESTION_DRAWN = 80;
export const TITLE_DRAWN = 60;
/** What names the node of the work a build is built after, while the daemon holds the build for it. */
export const WAITS_FOR_NODE = "now waits-for";
/** The id of the node of the ring of work items that wait for each other the work stands on, which names the issue after its own in it (`WorkItem.ring`). */
export const RING_NODE = "now ring";

/** The text ended as a sentence. */
const ended = (text: string): string => (/[.!?…]$/u.test(text) ? text : `${text}.`);
/** One of our own sentences as it stands after other words. The words here are those one of ours opens with that are no name, so "GitHub" and "Owlery" keep their capitals. */
const inside = (text: string): string => text.replace(/^(?:A|Bringing|For|No|The|Waiting)(?= )/u, (word) => word.toLowerCase());
const afterReview = (round: number): string => (round > 0 ? `, after review round ${String(round)}` : "");

/** How the stage at work is said, one row for each kind, so a kind added to the protocol without its row here does not compile. */
const STAGE_SAYS: Record<ChainStageKind, (round: number) => StepWords> = {
  route: () => ({ keyword: "Choosing the route", note: null, whole: "The orchestrator is choosing the way this work takes." }),
  frame: (round) => ({ keyword: "Planning", note: round > 0 ? `again, after review ${String(round)}` : null, whole: `The framer is planning the work${round > 0 ? ` again${afterReview(round)}` : ""}.` }),
  build: (phase) => ({ keyword: "Building", note: `phase ${String(phase)}`, whole: `The crafter is building phase ${String(phase)} of the plan.` }),
  round: (round) => ({ keyword: "Reviewing", note: null, whole: `The proofer is reviewing the work, in review round ${String(round)}.` }),
  "fix-pass": (round) => ({ keyword: "Fixing", note: round > 0 ? `after review ${String(round)}` : null, whole: `The crafter is fixing what was found${afterReview(round)}.` }),
  judgment: (round) => ({ keyword: "Deciding what comes next", note: null, whole: `The orchestrator is deciding how the work goes on${afterReview(round)}.` }),
  ruling: () => ({ keyword: "Answering a question", note: null, whole: "The orchestrator is answering a question that came up in the work." }),
  gate: () => ({ keyword: "Testing", note: null, whole: "Owlery is running all the tests." }),
  inspection: () => ({ keyword: "Inspecting", note: null, whole: "The inspector is judging the whole work." }),
  "pull-request": () => ({ keyword: "Sending to GitHub", note: null, whole: "Owlery is sending the work to its pull request on GitHub." }),
};

/** What was at work where a chain stopped: the stage in the words of the node that stood while it ran. */
const STOPPED_WHILE: Record<ChainStageKind, (round: number) => string> = {
  route: () => "while choosing the route",
  frame: () => "while planning",
  build: (phase) => `while building phase ${String(phase)}`,
  round: () => "while reviewing",
  "fix-pass": () => "while fixing",
  judgment: () => "while deciding what comes next",
  ruling: () => "while answering a question",
  gate: () => "while testing",
  inspection: () => "while inspecting",
  "pull-request": () => "while sending to GitHub",
};

const node = (id: string, mark: LiveMark, keyword: string, note: string | null, whole: string, to: LiveTo | null = null): LiveNode => ({ id: `now ${id}`, mark, keyword, note, whole, to });
const needsYou = (note: string, whole: string, to: LiveTo | null = null): LiveNode => node("needs-you", "waiting", "Needs you", note, whole, to);

/** Fixes that nothing read since: the path's own reading, which a merge ends. */
function unread({ unverified }: WorkPath): LiveNode[] {
  if (unverified === null) return [];
  const { answers, number } = unverified;
  const of = { review: `the fixes of review round ${String(number)}`, tests: "the fixes of a failed run of the tests", "sent-back": "the fixes of the comments sent back" }[answers];
  return [node("unread", "no-agent", "Fixes not read yet", null, `No later review has read ${of}, and no inspection has cleared them.`)];
}

/** The stage at work, the daemon's before the one a pane's session runs, as the approval line reads them (`renderer/view/approval-line.ts#approvalPlaces`), or that a running chain stands between two. */
function atWork(workItem: WorkItem, turn: string | null): LiveNode[] {
  const stage = runningStage(workItem);
  const pane = stage === null ? (workItem.paneStage ?? null) : null;
  const at = stage ?? pane;
  if (at === null) return workItem.chain?.state === "running" ? [node("stage", "working", "Between two steps", turn === null ? null : inside(turn), turn === null ? workItem.chain.says : ended(turn))] : [];
  const says = STAGE_SAYS[at.kind](at.round);
  const check = stage?.gate?.check ?? BROAD_GATE;
  const named = [says.keyword, ...(says.note === null ? [] : [says.note]), ...(check === BROAD_GATE ? [] : [`with the check “${check}”`])].join(" ");
  // A stage that waits for the machine may not have begun, so its line says what waits and not that it runs.
  const whole = turn !== null ? ended(`${named}: ${inside(turn)}`) : check === BROAD_GATE ? says.whole : `Owlery is running the check “${check}”.`;
  return [node("stage", "working", says.keyword, turn === null ? says.note : [says.note, inside(turn)].filter((each) => each !== null).join(", "), [whole, ...(pane === null ? [] : ["It runs in a pane of this work."])].join(" "))];
}

/** The questions the person is asked, by the row of the line that says so. */
function asked(workItem: WorkItem, why: string | null): readonly Question[] {
  if (why === "question") return parkedWith(workItem) ?? [];
  return why === "batch" ? openInBatch(questionsOf(workItem)) : [];
}

/** What waits for the person but the merge of the pull request. */
function waitsForYou(workItem: WorkItem, why: string | null): LiveNode[] {
  const questions = asked(workItem, why);
  const [first] = questions;
  if (first !== undefined) return [needsYou(`${shortened(first.asks, QUESTION_DRAWN)}${moreQuestions(questions.length - 1)}`, `${questions.length === 1 ? "A question waits" : `${String(questions.length)} questions wait`} for your answer: ${questions.map(({ asks }) => ended(asks)).join(" ")}`)];
  const took = why === "took" ? tookUnmerged(workItem) : null;
  if (took !== null) return [needsYou("its branch holds another work's commit", took.says)];
  return why === "pane" && workItem.state?.is === "waiting" ? [needsYou("an agent in a pane asks", "An agent in a pane of this work waits for you.")] : [];
}

/**
 * The one work item listed that an issue's work is done in: the one the daemon
 * names as able to end the wait, and where it names none, the one made from the
 * issue on the base the build waits on, as the daemon looks an issue up
 * (`daemon/prerequisite-hold.ts#besideOn`). Undefined where the lists hold none,
 * and where they hold several, since nothing says which of them ends the wait.
 */
export function workOfIssue({ issue, workItems: ends }: Pick<WaitedIssue, "issue" | "workItems">, { id: own, repoId, baseBranch }: WorkItem, workItems: readonly WorkItem[]): WorkItem | undefined {
  const [work, another] = workItems.filter((each) => (ends === undefined ? each.id !== own && each.repoId === repoId && each.issue?.number === issue && sameBase(each.baseBranch, baseBranch) : ends.includes(each.id)));
  return another === undefined ? work : undefined;
}

/** What a build is built after, those whose wait is the person's first, as the line names them (`renderer/view/wait.ts#buildWaitsSays`). */
function waitsForWork(workItem: WorkItem, { waitsFor = [], says }: Chain, workItems: readonly WorkItem[]): LiveNode {
  const issues = [...waitsFor.filter(({ person }) => person === true), ...waitsFor.filter(({ person }) => person !== true)];
  const [first] = issues;
  if (first === undefined) return node("waits-for", "no-agent", "Waits for", "other work", says);
  const named = issues.map((waited) => ({ waited, work: workOfIssue(waited, workItem, workItems) }));
  const [work] = named.map((each) => each.work);
  const yours = named.filter(({ waited }) => waited.person === true);
  const saidOf = ({ waited, work: of }: (typeof named)[number]): string => (of === undefined ? `#${String(waited.issue)}` : `“${of.title}” (#${String(waited.issue)})`);
  const more = issues.length - 1;
  const note = `${work === undefined ? `#${String(first.issue)}` : `“${shortened(work.title, TITLE_DRAWN)}”`}${more === 0 ? "" : ` and ${String(more)} more`}`;
  const whole = [`The build waits for ${inProse(named.map(saidOf))}.`, ...(yours.length === 0 ? [] : [`Owlery cannot end the wait for ${inProse(yours.map(saidOf))}, so it is yours.`])].join(" ");
  return { ...node("waits-for", yours.length > 0 ? "waiting" : "no-agent", "Waits for", note, whole, work === undefined ? null : { workItemId: work.id }), ...(work === undefined ? { issue: first.issue } : {}) };
}

/** The ring of work items that wait for each other this one stands on, as the daemon judges it from their plans, or nothing where it stands on none. It names the work this one waits for next. */
function inRing(workItem: WorkItem, workItems: readonly WorkItem[]): LiveNode[] {
  const [, next] = workItem.ring ?? [];
  if (next === undefined) return [];
  const members = ringMembers(workItem, workItems);
  const [work, another] = members.filter(({ ring }) => ring?.[0] === next);
  const one = another === undefined ? work : undefined;
  const named = one === undefined ? `#${String(next)}` : `“${shortened(one.title, TITLE_DRAWN)}”`;
  // Another work item of its own issue stands on the ring beside it and not between the two.
  const through = (workItem.ring?.length ?? 0) > 2;
  return [{ ...node("ring", "waiting", "Waits for", `${named}, which waits for this${through ? " through other work" : ""}`, `${WAIT_FOR_EACH_OTHER}: ${inProse(members.map(({ title }) => `“${title}”`))}. This ends once the plan of one of them waits for none of the others.`, one === undefined ? null : { workItemId: one.id }), ...(one === undefined ? { issue: next } : {}) }];
}

/** What keeps the work from going on by itself: its request, the work that waits for it in turn, the other work its build is built after, the usage limit, and the stop of its chain, which a merge ends (`work-item-reads.ts#endingMerge`). */
function heldBy(workItem: WorkItem, why: string | null, { workItems, now }: LiveBeside): LiveNode[] {
  const chain = endingMerge(workItem) === null ? (chainOf(workItem) ?? null) : null;
  const request = {
    request: [node("request", "waiting", "Waits for", "answers to its request's questions", "Other work of the same request has questions for you, and this work goes on once they are answered.")],
    framing: [node("request", "no-agent", "Waits for", "the plan of its request's other work", "Other work of the same request is still being planned, and its questions are asked together.")],
  }[why ?? ""];
  const rests = chain?.state === "rested" ? chain.waits : undefined;
  // The ring says the wait for the work after this one in it, so the build's own wait names the others alone.
  const inTurn = chain?.waitsFor?.filter(({ issue }) => issue !== workItem.ring?.[1]);
  const waits = chain !== null && rests === "prerequisites" && (inTurn === undefined || inTurn.length > 0 || chain.waitsFor?.length === 0);
  const stage = chain?.stages.at(-1);
  const stoppedAt = chain?.stoppedByPerson === true ? "by you" : stage?.state !== "failed" ? null : stage.reached === "usage" ? "at the usage limit" : STOPPED_WHILE[stage.kind](stage.round);
  return [
    ...(request ?? []),
    ...(mergedWorkItem(workItem) ? [] : inRing(workItem, workItems)),
    ...(waits ? [waitsForWork(workItem, { ...chain, waitsFor: inTurn }, workItems)] : []),
    ...(chain !== null && rests === "usage" ? [node("usage", "no-agent", "Usage limit", chain.resumesAt === undefined ? null : `goes on ${timeWords(chain.resumesAt, now)}`, chain.says)] : []),
    ...(chain?.state === "stopped" ? [node("stopped", "waiting", "Stopped", stoppedAt, chain.says)] : []),
  ];
}

/** The words of a line without the noun its node has already, as "passed, 2 skipped" of "Checks passed, 2 skipped" and "1 neutral" of "1 check neutral". */
const besideChecks = (says: string): string => says.replace(/^Checks /u, "").replace(/ checks?(?= (?:neutral|skipped))/u, "");

/** What the checks of an open pull request say now, in the words of the line (`pull-request-words.ts#pullRequestSays`), or nothing where it lists none. */
function checksNow(workItem: WorkItem, pullRequest: PullRequest, stale: string): LiveNode[] {
  if (pullRequest.checks === "none") return [];
  const says = inspectionApart(workItem) === null ? pullRequestSays(pullRequest) : APART_LINE;
  const failed = pullRequest.list.filter(({ state }) => state === "failed").length;
  const [mark, note, whole] = {
    pending: ["working", "running", "The checks of the pull request are running on GitHub"] as const,
    failed: ["failed", "failed", `${says}${failed > 1 ? ` (and ${String(failed - 1)} more)` : ""}`] as const,
    passed: ["finished", besideChecks(says), says] as const,
  }[pullRequest.checks];
  return [node("checks", mark, "Checks", note, `${ended(whole)}${stale}`, { url: pullRequest.url })];
}

/** What holds the merge of a pull request whose checks say nothing against it, by the row of the line that says so. */
function mergeHeldBy(pullRequest: PullRequest, why: string | null): LiveNode[] {
  const holding = why === "wrote" ? commentsHolding(pullRequest) : [];
  // A login that opens the sentence is written as its owner writes it, so only the words for an account GitHub names no more lose their capital.
  const name = holding[0]?.author ?? null;
  const says = holding.length > 0 ? wroteSays(holding) : why === "changes" ? changesSays(pullRequest.changesHold ?? []) : why === "merge" ? mergeLeftSays(pullRequest) : null;
  const to = { url: pullRequest.url };
  if (says !== null) return [needsYou(name === null ? inside(says) : says, [ended(says), ...(why === "wrote" || !pullRequest.held ? [] : [ended(pullRequest.held)])].join(" "), to)];
  if (why === "merge") return [needsYou("the merge is yours", pullRequest.held ? ended(pullRequest.held) : "Owlery leaves the merge of the pull request to you.", to)];
  return why === "release" && pullRequest.releaseHold !== undefined ? [node("release", "no-agent", "Waits for", `release ${pullRequest.releaseHold}`, pullRequest.held ? ended(pullRequest.held) : `The merge waits for release ${pullRequest.releaseHold}.`, to)] : [];
}

/** The pull request, how often GitHub ran one run of a workflow at its head, its checks and its merge. A new run of the workflow is counted from one again (`WorkflowAttempts`), so the words name the run. */
function onGitHub(workItem: WorkItem, why: string | null): LiveNode[] {
  const pullRequest = pullRequestOf(workItem);
  if (pullRequest === null) return [];
  const { url, state, head } = pullRequest;
  const named = `Pull request #${String(pullRequest.number)}`;
  const to = { url };
  const again = (pullRequest.attempts ?? []).filter((each) => each.head === head).map(({ workflow, count }) => node(`ran ${workflow}`, "return", workflow, `ran ${String(count)} times`, `GitHub ran the same run of “${workflow}” ${String(count)} times at the pull request's newest commit.`, to));
  if (state === "merged") {
    const since = workItem.sinceMerge?.commits ? counted(workItem.sinceMerge.commits, "commit") : null;
    return [...again, node("pull-request", "finished", "Merged", since === null ? null : `${since} since`, `${named} merged on GitHub.${since === null ? "" : ` The branch holds ${since} the merge does not.`}`, to)];
  }
  if (state === "closed") return [node("pull-request", "finished", "Pull request", "closed", `${named} was closed on GitHub without a merge.`, to)];
  const stale = workItem.archivedAt !== null ? " This work is archived, so this is how Owlery last read it." : pullRequest.failure === null ? "" : " Owlery's last read of GitHub failed, so this is from the read before it.";
  const draft = pullRequest.draft === true;
  const open = node("pull-request", draft ? "no-agent" : "finished", "Pull request", draft ? "draft" : "open", `${named} is ${draft ? "a draft" : "open"} on GitHub.${stale}`, to);
  return workItem.archivedAt !== null ? [open] : [open, ...again, ...checksNow(workItem, pullRequest, stale), ...mergeHeldBy(pullRequest, why)];
}

/**
 * What happens now in a work item, as the nodes after its path's last step.
 * An archived work item is put away, so nothing of it happens now, and its
 * pull request alone stands, as Owlery last read it.
 */
export function pathLive(workItem: WorkItem, path: WorkPath, beside: LiveBeside): LiveNode[] {
  const why = workItem.state?.why ?? null;
  if (workItem.archivedAt !== null) return onGitHub(workItem, why);
  const merged = mergedWorkItem(workItem);
  const lapsed = !merged && workItem.inspection?.state === "lapsed" ? workItem.inspection : null;
  return [
    ...(merged ? [] : unread(path)),
    ...(lapsed === null ? [] : [node("lapsed", "lapsed", INSPECTION_LAPSED, null, ["The inspection that cleared this work no longer holds.", ...(lapsed.why === null ? [] : [ended(lapsed.why)])].join(" "))]),
    ...atWork(workItem, beside.turn),
    ...waitsForYou(workItem, why),
    ...heldBy(workItem, why, beside),
    ...onGitHub(workItem, why),
  ];
}
