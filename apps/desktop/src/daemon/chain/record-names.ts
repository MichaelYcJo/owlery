// The names a work item's records go by, as the chain writes and reads them:
// the record files and folders, a phase's and a round's file, the subjects
// of the commits that carry records alone (`isRecordSubject`), the trailers
// of a chain's commits, and the foot of a design as the pull request check
// reads it.
import { join } from "node:path";
import { GATE_FILE, INSPECTION_FILE } from "../inspection-records";

/** The file of a work item's directory that holds each call a role's rule refused. */
export const REFUSALS_FILE = join("trail", "refusals.md");

/** The folder of a work item's directory that holds its round records. */
export const ROUNDS_FOLDER = join("trail", "rounds");

/** The folder of a work item's directory that holds its frame, the one folder a framer's file tools write in, and the frame's three files in it. */
export const FRAME_FOLDER = "frame";
export const DESIGN_FILE = "design.md";
export const PLAN_FILE = "plan.md";
export const FRAME_FILES: readonly string[] = [DESIGN_FILE, PLAN_FILE, "questions.md"];

/** The folder of a work item's directory that holds a phase's record, and the record of a phase in it. */
export const PHASES_FOLDER = join("trail", "phases");
export function phaseFile(phase: number): string {
  return `phase-${String(phase)}.md`;
}

/** The phase a file's name is the record of, the name `phaseFile` gives, or null where it is no phase's record. */
export function phaseNumber(name: string): number | null {
  const [, digits] = /^phase-([1-9][0-9]*)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/** The heading a phase's record holds (`templates/records/sdd-phase.md` of the bundle). */
export const PHASE_FOUND = "## What this phase found";

/** The subject of the commit that records a phase a crafter built. */
export function buildSubject(phase: number): string {
  return `chore: record phase ${String(phase)} of the build`;
}

/** The subject of the commit that records the fix pass of a round (`build-stages.ts#recordFixPass`). */
export function fixPassSubject(round: number): string {
  return `chore: record the fix pass of round ${String(round)}`;
}

/** The folder of a work item's directory that holds the batches of the person's line comments, and of comments others wrote on the pull request that the person handed over, and the record of a batch in it (`comment-batch.ts`). */
export const COMMENTS_FOLDER = join("trail", "comments");
export function batchFile(batch: number): string {
  return `batch-${String(batch)}.md`;
}

/** The batch a file's name is the record of, the name `batchFile` gives, or null where it is no batch's record. */
export function batchNumber(name: string): number | null {
  const [, digits] = /^batch-([1-9][0-9]*)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/** The subject of the commit that records a batch of the person's line comments, which the send makes, and the hand of comments from the pull request makes too (`daemon-line-comments.ts#LineCommentsSubject.commitBatch`). */
export function commentsSubject(batch: number): string {
  return `chore: record the person's line comments, batch ${String(batch)}`;
}

/** The subject of the commit that records the pass of a batch of line comments (`comment-stages.ts#recordComments`). */
export function commentsPassSubject(batch: number): string {
  return `chore: record the fix pass of line comments, batch ${String(batch)}`;
}

/** The folder of a work item's directory that holds the failure records of its checks, and the record of a failure in it (`gate-failure-record.ts`). */
export const GATE_FAILURES_FOLDER = join("trail", "gate-failures");
export function failureFile(failure: number): string {
  return `failure-${String(failure)}.md`;
}

/** The failure a file's name is the record of, the name `failureFile` gives, or null where it is no failure's record. */
export function failureNumber(name: string): number | null {
  const [, digits] = /^failure-([1-9][0-9]*)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/** The subject of the commit that records a failure of a check, which the gate's stage writes where it hands the failure to a pass (`stage-records.ts#recordFailed`). */
export function failureSubject(failure: number): string {
  return `chore: record failure ${String(failure)} of a check`;
}

/** The subject of the commit that records the pass on a failure of a check (`gate-failure-stages.ts#recordFailure`). */
export function failurePassSubject(failure: number): string {
  return `chore: record the fix pass of failure ${String(failure)} of a check`;
}

/** The folder of a work item's directory that holds the records of the merges of the base its crafter resolved, and the record of a merge in it (`merge-record.ts`). */
export const MERGES_FOLDER = join("trail", "merges");
export function mergeFile(merge: number): string {
  return `merge-${String(merge)}.md`;
}

/** The merge a file's name is the record of, the name `mergeFile` gives, or null where it is no merge's record. */
export function mergeNumber(name: string): number | null {
  const [, digits] = /^merge-([1-9][0-9]*)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/** The subject of the commit that records a merge of the base the crafter's pass resolved (`merge-pass-stages.ts#recordMerge`). */
export function mergePassSubject(merge: number): string {
  return `chore: record merge ${String(merge)} of the base`;
}

/** The subject of the commit that records a frame a framer wrote. */
export const FRAME_SUBJECT = "chore: record the frame of the work item";

/** The subject of the commit that records the frame a framer rewrote after a round, where the orchestrator's fold folded that round's findings into it. */
export function reframeSubject(round: number): string {
  return `chore: record the reframe after round ${String(round)}`;
}

/** The work item's report of the result, which a run under the AgenticSeal plugin writes after the cleared verdict and no party clears, and which Owlery copies into no body. */
export const PR_FILE = "pr.md";

/**
 * The closing records of a work item's directory that are named one by one:
 * the gate's record, the inspection, the calls the inspector's role was
 * refused, and `pr.md`. With each `pr.<lang>.md` beside `pr.md`
 * (`closingRecordName`), they are the files that may follow the commit an
 * inspection names whatever changes in them, and that are never input of the
 * broad gate, whatever `Check inputs` names. `decisions.md` counts as one of
 * them where only left steps changed in it (`left-steps.ts`). The pull request check holds the same members
 * (`pr-check/skills/code-review/scripts/chain_check.py#ClosingRecords`), and
 * a case holds the two to one answer (`test/inspection-state.test.ts`).
 */
export const CLOSING_RECORDS: readonly string[] = [GATE_FILE, INSPECTION_FILE, REFUSALS_FILE, PR_FILE];

/**
 * Whether a path in a work item's directory, with `/` between its parts, is
 * a closing record: one of `CLOSING_RECORDS`, or a name that holds no `/`
 * and matches `pr.*.md` as `chain_check.py#ClosingRecords` matches it with
 * Python's `fnmatch.fnmatchcase`, letter for letter, `*` standing for any
 * run of characters, the empty run among them.
 */
export function closingRecordName(name: string): boolean {
  return CLOSING_RECORDS.some((file) => name === file.split("\\").join("/")) || /^pr\.[^/]*\.md$/u.test(name);
}

/** The subject of the commit that records a passed run of the broad gate. */
export const GATE_SUBJECT = "chore: record the broad gate's run";

/** The subject of the commit that records an inspector's verdict. */
export const VERDICT_SUBJECT = "chore: record the inspector's verdict";

/** The subject of the commit that records the orchestrator's judgment of a route the person left to it. */
export const ROUTE_SUBJECT = "chore: record the orchestrator's judgment of the work item's route";

/** The subject of the commit of what a judgment of the route owed the record of decisions, where another commit took the judgment to the branch's head first (`stages-before-build.ts#commitRouteOwes`). */
export const ROUTE_OWES_SUBJECT = "chore: record what the judgment of the work item's route asks the person";

/** The subject of the commit that records the orchestrator's ruling on the question of an inspector's `undecided` verdict. */
export const INSPECTION_RULING_SUBJECT = "chore: record the orchestrator's ruling on the inspector's question";

/** The subject of the commit of the batch the daemon writes before the first stage that builds (`stages-before-build.ts#recordNoBatch`). */
export const BEFORE_BUILD_SUBJECT = "chore: record that no step before the build asked the person";

/** The subject of the commit that holds the person's change of a work item's route in its view (`daemon-route.ts#RouteSubject.commitRouteChange`), which writes the work item's `routing.md` alone. */
export const ROUTE_CHANGE_SUBJECT = "chore: record the person's change of the work item's route";

/** The subject of the commit of a person's word that a build starts without work it waits for (`daemon-wait-word.ts#WaitWordSubject.startWithout`), which writes the work item's `frame/plan.md` and `routing.md` alone. */
export const START_WITHOUT_SUBJECT = "chore: record that the person starts the build without work it waits for";

/** The subject of the commit of the decision that says why a stage runs again whose first answer was not committed (`cut-commit.ts#finishCut`). */
export const CUT_STAGE_SUBJECT = "chore: record why a cut stage runs again";

/** The subject of the commit of a stage's questions that holds no other record of the stage, but for the steps it left beside them: those of a stage that commits no record (`build-stages.ts#recordBuild`), those of a stage that failed (`stage-outcome.ts#failedStageCommit`), and those a kept commit of an earlier build named beside a commit that stands (`cut-commit.ts#finishCut`). */
export const STAGE_QUESTIONS_SUBJECT = "chore: record the questions a stage asked";

/** The subject of the commit of what a failed stage left for the person to do, where it holds neither a question of the stage's nor a decision on what differs on the machine (`stage-outcome.ts#failedStageCommit`). */
export const STAGE_STEPS_SUBJECT = "chore: record what a stage left for the person to do";

/** The subject of the commit of the steps Owlery leaves over the stages' questions that nothing ruled on before the work merged, where it holds nothing a stage left (`cut-stage-files.ts#CutStageFilesSubject.afterMerge`). */
export const UNRULED_SUBJECT = "chore: record the questions nothing ruled on before the merge";

/**
 * Whether a commit's subject is one that Owlery's commits of a work item's
 * records carry: the subjects above, and those the modules that commit a
 * stage's record or a person's word write with a number or a word of their
 * own in them, each matched whole here:
 * `stages-before-build.ts#declaredDirectory` and `#recordIssue`,
 * `build-stages.ts#recordRound` and `#recordFixPass`, the send of a batch
 * of line comments (`commentsSubject`) and
 * `comment-stages.ts#recordComments`, `stage-records.ts#recordFailed`, `gate-failure-stages.ts#recordFailure` and `merge-pass-stages.ts#recordMerge`, and the daemon's
 * subjects of the person's words (`word-commit.ts#wordSubject`), of a renamed branch's
 * routing (`word-commit.ts#RENAMED_ROUTING_SUBJECT`), of each judgment after a round or during the build of a phase (`judgment-records.ts#convergenceRecord`, `#rulingRecord`) and of what a failed
 * stage changed on the machine (`daemon-chain-stage.ts#ChainStageSubject.runStage`). A build reads
 * the commits of its phase through it (`build-stages.ts#phaseCommits`): a
 * commit that carries such a subject and changes no path outside the work
 * item's directory is Owlery's own, and no commit of the crafter's. A
 * subject Owlery writes and this reads as none would have that commit count
 * as one of the build's, so a phase nobody built would read as built.
 */
export function isRecordSubject(subject: string): boolean {
  if ([FRAME_SUBJECT, GATE_SUBJECT, VERDICT_SUBJECT, ROUTE_SUBJECT, ROUTE_OWES_SUBJECT, INSPECTION_RULING_SUBJECT, BEFORE_BUILD_SUBJECT, ROUTE_CHANGE_SUBJECT, START_WITHOUT_SUBJECT, CUT_STAGE_SUBJECT, STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT, UNRULED_SUBJECT].includes(subject)) return true;
  return [
    /^chore: record phase \d+ of the build$/u,
    /^chore: record review round \d+$/u,
    /^chore: record the fix pass of round \d+$/u,
    /^chore: record the person's line comments, batch \d+$/u,
    /^chore: record the fix pass of line comments, batch \d+$/u,
    /^chore: record (?:the fix pass of )?failure \d+ of a check$/u,
    /^chore: record merge \d+ of the base$/u,
    /^chore: record the reframe after round \d+$/u,
    /^chore: record the orchestrator's judgment (?:after round|during the build of phase) \d+$/u,
    /^chore: record the person's (?:answers(?: and the work item's routing)?|word|reversal of decision \d+)$/u,
    /^chore: record that the person took step \d+$/u,
    /^chore: record what a failed stage changed on the machine$/u,
    /^chore: (?:declare|name the renamed branch in) the work item's routing$/u,
    /^chore: (?:record issue #\d+, which the work item is made from|declare the routing of the work item made from issue #\d+, and record the issue)$/u,
  ].some((pattern) => pattern.test(subject));
}

/** The trailer of each commit that writes a work item's records: the work item's directory, which the pull request check reads (`pr-check/skills/code-review/scripts/chain_check.py#TRAILERS`). The one key Owlery writes, apart from the keys it reads (`ROUTING_TRAILERS_READ`). */
export const ROUTING_TRAILER = "AICD-Routing";

/** The keys under which Owlery reads the routing trailer, each spelt as its own literal and none taken from `ROUTING_TRAILER`, so a change of the key Owlery writes changes no key it reads: `IADD-Routing`, the key of a commit written under the method's earlier name, `AICD-Routing`, the key Owlery writes now, under the method's new name, AICD, and `Seal-Routing`, the key of a commit written before the rename to IADD. No commit can be rewritten, so every key stays read. The pull request check reads the same three (`chain_check.py#TRAILERS`). */
export const ROUTING_TRAILERS_READ: readonly string[] = ["IADD-Routing", "AICD-Routing", "Seal-Routing"];

/** The trailer of the commit that records a fix pass: the id its crafter's session named, which a verdict block then names among the sessions that built the work. The one key Owlery writes, apart from the keys it reads (`BUILT_BY_TRAILERS_READ`). */
export const BUILT_BY_TRAILER = "AICD-Built-By";

/** The keys under which Owlery reads the trailer of the session that built, each spelt as its own literal and none taken from `BUILT_BY_TRAILER`: `IADD-Built-By` of a commit written under the method's earlier name, `AICD-Built-By`, the key Owlery writes now, under its new name, AICD, and `Seal-Built-By` of one written before the rename to IADD. No commit can be rewritten, so the sessions that built a work item are read from all three. */
export const BUILT_BY_TRAILERS_READ: readonly string[] = ["IADD-Built-By", "AICD-Built-By", "Seal-Built-By"];

/** The first version of Owlery whose pull request check reads the AICD spellings of a trailer and of a block, `AICD-Routing`, `AICD-Built-By` and the opener `aicd`, beside the spellings of the method's earlier name: a workflow that fetches the check of an older version runs a check that judges no commit whose trailer is one of these and refuses a round record whose blocks open with `aicd` alone (`records-place.ts#planRecords`). It dates the spellings the keys above name, so a change of those keys changes both here. */
export const FIRST_AICD_VERSION = "0.10.1";

/** The name of a round's record. */
export function roundFile(round: number): string {
  return `round-${String(round)}.md`;
}

/** The round a file's name gives as `round-<N>.md`, as `pr-check/lib/routing.py#round_number` reads it, or null. */
export function roundNumber(name: string): number | null {
  const [, digits] = /^round-(\d+)\.md$/u.exec(name) ?? [];
  return digits === undefined ? null : Number(digits);
}

/**
 * The foot of a design as the pull request check reads it
 * (`chain_check.py#frame_foot`), from its last line that is not empty up:
 * each `Reframed <date> by <who>, after round <N>.` line, the first first,
 * then the line above them, the framer's mark `Framed <date> by <who>,
 * before the build.` with when and who made it, or null where that line is
 * no mark.
 */
export function frameFoot(text: string): { mark: { when: string; who: string } | null; reframes: { when: string; who: string; round: string }[] } {
  const reframes: { when: string; who: string; round: string }[] = [];
  for (const line of text.split(/\r\n|\r|\n/u).reverse()) {
    const read = line.trim();
    if (read === "") continue;
    const reframe = /^Reframed\s+(.+?)\s+by\s+(.+?),\s+after round\s+(.+?)\.$/u.exec(read);
    if (reframe !== null) {
      reframes.unshift({ when: (reframe[1] ?? "").trim(), who: (reframe[2] ?? "").trim(), round: (reframe[3] ?? "").trim() });
      continue;
    }
    const mark = /^Framed\s+(.+?)\s+by\s+(.+?),\s+before the build\.$/u.exec(read);
    return { mark: mark === null ? null : { when: (mark[1] ?? "").trim(), who: (mark[2] ?? "").trim() }, reframes };
  }
  return { mark: null, reframes };
}
