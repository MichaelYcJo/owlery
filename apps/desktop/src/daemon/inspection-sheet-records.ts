// What a work item's committed records say for its inspection sheet, read
// at the branch's head commit: the inspection's record, the earlier
// inspections that cleared with the commit that lapsed each and what came
// back from the pull request on each one's way back, each round with
// its findings, the commit that lapsed a lapsed inspection, the refused calls,
// and each stage the records say ran with the records it left and the
// commit its record says it read; and the commits those records name, which
// the work item's commits mark (`commitMarks`). The
// caller gives the place of the work item's directory (`record-source.ts`), in
// the worktree or, where that is gone, in the repository's folder, as
// `inspection-state.ts` is given it.
// Every record under that directory is then read as the head commit holds
// it, through the readers that stand: `round-record.ts#readRoundRecord`,
// `inspection-records.ts#readInspection` and `#readGate`, and
// `chain/answers.ts#readRefusals`. A record written and not committed says
// nothing, so the back says what the committed records say
// (docs/architecture.md, "State lives in three places").
//
// It stores nothing, and gives each string whole: the daemon cuts them where
// it sends them.
import { basename, join, relative } from "node:path";
import type { BackFinding, BackRound, EarlierInspection, InspectionRecord, BackRecords } from "../shared/protocol-back-records";
import type { CommitMark } from "../shared/protocol-work-item";
import type { Inspection } from "../shared/protocol-chain";
import { FRAME_FILES, FRAME_FOLDER, PHASES_FOLDER, REFUSALS_FILE, ROUNDS_FOLDER, ROUTING_TRAILERS_READ, phaseNumber, roundNumber } from "./chain/record-names";
import { readRefusals } from "./chain/answers";
import { lastRun, lastVerdict } from "./chain-records";
import { declaredBranch } from "./routing-declaration";
import { type Finding, readRoundRecord } from "./round-record";
import { GATE_FILE, INSPECTION_FILE, readBaseWord, readInspection } from "./inspection-records";
import { carriesTrailer, commitNamed, commitsNamed, fileAt, filesAt, firstCommitOutside, holdsCommit, lineSubjects } from "./commit-reads";
import { handedBetween } from "./came-back";
import { closingIn } from "./left-steps";
import type { DecisionBlock } from "./decision-record-text";
import { type Withheld, findingsWithheld } from "./withheld-findings";

/** What a work item holds for the back where its worktree holds no directory of its own, or two: no record, no round and no stage, read at the head. */
export function noBackRecords(head: string): BackRecords {
  return { head, record: null, lapsedBy: null, rounds: [], refusals: [], unreadRefusals: 0, left: [] };
}

/** A path of git's, from the worktree's top, with `/` between its parts. */
function gitPath(...parts: string[]): string {
  return join(...parts).split("\\").join("/");
}

/** The round records a commit holds in the folder, the lowest round first, each by its round and its path. */
async function roundFiles(worktree: string, commit: string, folder: string): Promise<{ round: number; path: string }[]> {
  const numbered = (await filesAt(worktree, commit, folder)).flatMap((path) => {
    const round = roundNumber(path.slice(path.lastIndexOf("/") + 1));
    return round === null ? [] : [{ round, path }];
  });
  return numbered.sort((a, b) => a.round - b.round);
}

/** The findings a public text gives no word of (`withheld-findings.ts#findingsWithheld`), from the decisions given and the round records of the work item's directory, `directory` from the worktree's top, at the commit. */
export async function withheldAt(worktree: string, commit: string, directory: string, decisions: readonly DecisionBlock[]): Promise<Withheld> {
  const files = await roundFiles(worktree, commit, gitPath(directory, ROUNDS_FOLDER));
  return findingsWithheld(decisions, await Promise.all(files.map(async ({ round, path }) => ({ round, findings: readRoundRecord((await fileAt(worktree, commit, path)) ?? "").findings }))));
}

/** A finding as the back holds it: the words of its heading after its number. */
function backFinding(finding: Finding): BackFinding {
  const { close, reopens, regression } = finding;
  return {
    number: finding.number,
    says: finding.heading.replace(/^### [0-9]+\. /u, ""),
    severity: finding.severity,
    places: finding.places,
    close: close === null ? null : { verdict: close.verdict, commit: close.commit, home: close.home, answer: close.answer },
    reopens: reopens === null || reopens.finding === null ? null : { round: reopens.round, finding: reopens.finding },
    regression: regression === null ? null : { round: regression.round, finding: regression.finding },
  };
}

/**
 * The inspection's record, from the newest verdict block of the inspection
 * the head holds where that block clears, or null where it clears nothing, where no
 * inspection stands, and where the reader refuses a line of it. The count of
 * rounds is of the round records the cleared commit holds, and of those the
 * head holds where the repository holds no commit of the name the block
 * gives. `text` and `gate` are the texts of `inspection.md` and
 * `trail/gate.md` the head holds, or null where it holds none.
 */
async function recordOf(worktree: string, place: string, head: string, folder: string, text: string | null, gate: string | null): Promise<InspectionRecord | null> {
  const inspection = text === null ? null : readInspection(text);
  const verdict = inspection === null || inspection.refusals.length > 0 ? undefined : inspection.verdicts.at(-1);
  if (verdict === undefined || verdict.is !== "cleared") return null;
  const cleared = await commitNamed(worktree, verdict.commit);
  const routing = await fileAt(worktree, head, gitPath(place, "routing.md"));
  return {
    commit: verdict.commit,
    branch: routing === null ? null : declaredBranch(routing),
    base: readBaseWord(verdict.base).name,
    item: basename(place),
    gate: gate === null ? null : lastRun(gate),
    rounds: (await roundFiles(worktree, cleared ?? head, folder)).length,
    builtBy: verdict.builtBy,
    inspectedBy: verdict.inspectedBy,
    model: verdict.model,
    rules: verdict.rules,
  };
}

/**
 * The commit that lapsed a lapsed inspection: the oldest commit on the
 * branch's own line after the cleared commit that changes a path that is no
 * closing record of the directory, `decisions.md` counting as one where the
 * commit changes left steps alone in it (`left-steps.ts#closingIn`), with
 * its subject. Null where the
 * inspection did not lapse, where the repository holds no commit of the name
 * the inspection gives, where the head does not hold the cleared commit, and
 * where only closing records follow it.
 */
async function lapsedByOf(worktree: string, place: string, head: string, inspection: Inspection | null): Promise<BackRecords["lapsedBy"]> {
  if (inspection?.state !== "lapsed") return null;
  const cleared = await commitNamed(worktree, inspection.commit);
  if (cleared === null || !(await holdsCommit(worktree, head, cleared))) return null;
  return firstCommitOutside(worktree, cleared, head, closingIn(worktree, place));
}

/**
 * The earlier inspections (#66, H3): each verdict block of the inspection's
 * text before the newest that clears and names a commit the repository
 * holds, the oldest first, with the commit that lapsed it, found by the walk
 * `lapsedByOf` takes, whether git reads no routing trailer in that
 * commit's message (`commit-reads.ts#carriesTrailer`), and the commits of its
 * way back: those on the head's own line from that commit on, up to the one
 * before the next later lapse on that line, or to the head; and what came
 * back from the pull request on that way back, read at the head
 * (`came-back.ts#handedBetween`, #72 H5). A block that the
 * next later block clearing a commit the head holds cleared again before its
 * lapse has no lapse, no way back and nothing that came back: that lapse is the later block's. None
 * where no inspection stands and where the reader refuses a line of it, as
 * no record is given there (`recordOf`). It throws what git throws.
 */
async function earlierOf(worktree: string, place: string, head: string, text: string | null): Promise<EarlierInspection[]> {
  const inspection = text === null ? null : readInspection(text);
  if (inspection === null || inspection.refusals.length > 0) return [];
  const named = await commitsNamed(worktree, inspection.verdicts.map(({ commit }) => commit));
  const closing = closingIn(worktree, place);
  // Each block that clears a commit the repository holds, the newest among them, with the commit that lapsed it where the head holds the cleared commit.
  const cleared: { run: number; commit: string; held: boolean; lapse: { commit: string; subject: string } | null }[] = [];
  for (const [at, verdict] of inspection.verdicts.entries()) {
    const commit = verdict.is === "cleared" ? (named.get(verdict.commit) ?? null) : null;
    if (commit === null) continue;
    const held = await holdsCommit(worktree, head, commit);
    cleared.push({ run: at + 1, commit, held, lapse: held ? await firstCommitOutside(worktree, commit, head, closing) : null });
  }
  const earlier: EarlierInspection[] = [];
  for (const [at, { run, commit, lapse }] of cleared.entries()) {
    if (run === inspection.verdicts.length) break;
    // A later block that cleared a commit the lapse does not stand in cleared the branch again before anything lapsed this one: the lapse, and its way back, are that block's.
    const again = cleared.slice(at + 1).find((later) => later.held);
    const superseded = lapse !== null && again !== undefined && !(await holdsCommit(worktree, again.commit, lapse.commit));
    if (lapse === null || superseded) {
      earlier.push({ run, commit, lapsedBy: null, wayBack: [], cameBack: [] });
      continue;
    }
    const line = (await lineSubjects(worktree, commit, head)).map((each) => each.commit).reverse();
    const from = line.indexOf(lapse.commit);
    const next = cleared.slice(at + 1).map((later) => (later.lapse === null ? -1 : line.indexOf(later.lapse.commit))).find((index) => index > from);
    const outsideChain = !(await carriesTrailer(worktree, lapse.commit, ROUTING_TRAILERS_READ));
    const wayBack = line.slice(from, next);
    // The commits before the lapse change closing records and left steps alone, so the batches the way back's last commit holds and the cleared commit does not are the ones its commits added.
    const last = wayBack.at(-1);
    const cameBack = last === undefined ? [] : await handedBetween(worktree, place, commit, last, head);
    earlier.push({ run, commit, lapsedBy: { ...lapse, outsideChain }, wayBack, cameBack });
  }
  return earlier;
}

/** A stage the records say ran, as `BackRecords.left` holds it. */
type Left = BackRecords["left"][number];

/** The frame's files the commit holds in the work item's directory, the frame's three first in their order and then the others in git's, each by its path from the directory: one stage of the kind `frame`, or none where the folder holds no file. */
async function frameLeft(worktree: string, commit: string, place: string): Promise<Left[]> {
  const files = (await filesAt(worktree, commit, gitPath(place, FRAME_FOLDER))).map((path) => relative(place, path).split("\\").join("/"));
  const three = FRAME_FILES.map((file) => gitPath(FRAME_FOLDER, file)).filter((path) => files.includes(path));
  const paths = [...three, ...files.filter((path) => !three.includes(path))];
  return paths.length === 0 ? [] : [{ kind: "frame", round: null, paths, read: null }];
}

/** Each phase's record the commit holds in the work item's directory, the lowest phase first: one stage of the kind `build` for each, its phase as its round. */
async function buildsLeft(worktree: string, commit: string, place: string): Promise<Left[]> {
  const builds = (await filesAt(worktree, commit, gitPath(place, PHASES_FOLDER))).flatMap((path): Left[] => {
    const phase = phaseNumber(basename(path));
    return phase === null ? [] : [{ kind: "build", round: phase, paths: [relative(place, path).split("\\").join("/")], read: null }];
  });
  return builds.sort((a, b) => (a.round ?? 0) - (b.round ?? 0));
}

/**
 * What the records of the work item's directory, a path under `worktree`,
 * say at the commit `head` for its inspection sheet, given the inspection
 * the daemon read at that head. `left` names each stage the records say
 * ran: the frame, each phase's build, each round and, where one of its
 * findings holds a close, the fix pass of that round, the gate and the
 * inspection. A round names the commit its `target:` names, the gate the
 * commit its newest run names (`chain-records.ts#lastRun`) and the
 * inspection the commit its newest verdict names (`#lastVerdict`), as each
 * record writes it: the readers the work item's commits are marked through
 * (`commitMarks`). It throws what git throws.
 */
export async function backRecords(worktree: string, directory: string, head: string, inspection: Inspection | null): Promise<BackRecords> {
  const place = relative(worktree, directory);
  const folder = gitPath(place, ROUNDS_FOLDER);
  const rounds: BackRound[] = [];
  const reviewed: Left[] = [];
  for (const { round, path } of await roundFiles(worktree, head, folder)) {
    const record = readRoundRecord((await fileAt(worktree, head, path)) ?? "");
    rounds.push({
      round,
      target: record.target?.commit ?? null,
      findings: record.findings.map(backFinding),
      confirms: record.confirmations.flatMap(({ round: earlier, finding }) => (finding === null ? [] : [{ round: earlier, finding }])),
      unread: record.refusals.length,
    });
    const left = relative(place, path).split("\\").join("/");
    reviewed.push({ kind: "round", round, paths: [left], read: record.target?.commit || null });
    if (record.findings.some(({ close }) => close !== null)) reviewed.push({ kind: "fix-pass", round, paths: [left], read: null });
  }
  const refusalsText = await fileAt(worktree, head, gitPath(place, REFUSALS_FILE));
  const refused = refusalsText === null ? { refusals: [], unread: 0 } : readRefusals(refusalsText);
  const inspectionText = await fileAt(worktree, head, gitPath(place, INSPECTION_FILE));
  const gateText = await fileAt(worktree, head, gitPath(place, GATE_FILE));
  const ended: Left[] = [
    ...(gateText === null ? [] : [{ kind: "gate" as const, round: null, paths: [GATE_FILE.split("\\").join("/")], read: lastRun(gateText) }]),
    ...(inspectionText === null ? [] : [{ kind: "inspection" as const, round: null, paths: [INSPECTION_FILE], read: lastVerdict(inspectionText)?.commit ?? null }]),
  ];
  return {
    head,
    record: await recordOf(worktree, place, head, folder, inspectionText, gateText),
    lapsedBy: await lapsedByOf(worktree, place, head, inspection),
    earlier: await earlierOf(worktree, place, head, inspectionText),
    rounds,
    refusals: refused.refusals,
    unreadRefusals: refused.unread,
    left: [...(await frameLeft(worktree, head, place)), ...(await buildsLeft(worktree, head, place)), ...reviewed, ...ended],
  };
}

/**
 * The commits the records of the work item's directory, a folder of the
 * worktree, name at the commit `head`, given the inspection the daemon read
 * at that head, which the work item's commits mark: each round record's
 * `target:` commit, the lowest round first, where its reader gives a target;
 * the commit the broad gate's newest run block of `trail/gate.md` names, the
 * newest with no `check:` line, where the reader refuses no line of it
 * (`chain-records.ts#lastRun`); the commit the newest
 * verdict block of `inspection.md` names, with its word, where the reader
 * refuses no line of it (`chain-records.ts#lastVerdict`); and, where the
 * inspection lapsed, the commit that lapsed it, the one the sheet names
 * (`lapsedByOf`). Every name a record writes is resolved to a whole commit in
 * one git process (`commit-reads.ts#commitsNamed`), and a name that resolves to
 * none gives no mark. It throws what git throws.
 */
export async function commitMarks(worktree: string, directory: string, head: string, inspection: Inspection | null): Promise<CommitMark[]> {
  const place = relative(worktree, directory);
  const [rounds, gate, verdict, lapsedBy] = await Promise.all([
    roundFiles(worktree, head, gitPath(place, ROUNDS_FOLDER)).then((files) => Promise.all(files.map(async ({ round, path }) => ({ round, name: readRoundRecord((await fileAt(worktree, head, path)) ?? "").target?.commit ?? "" })))),
    fileAt(worktree, head, gitPath(place, GATE_FILE)).then((text) => (text === null ? null : lastRun(text))),
    fileAt(worktree, head, gitPath(place, INSPECTION_FILE)).then((text) => (text === null ? null : lastVerdict(text))),
    lapsedByOf(worktree, place, head, inspection),
  ]);
  const named = await commitsNamed(worktree, [...rounds.map(({ name }) => name), gate ?? "", verdict?.commit ?? ""]);
  const whole = (name: string): string | null => named.get(name) ?? null;
  const marks: CommitMark[] = rounds.flatMap(({ round, name }): CommitMark[] => {
    const commit = whole(name);
    return commit === null ? [] : [{ commit, by: "round", round }];
  });
  const gated = gate === null ? null : whole(gate);
  if (gated !== null) marks.push({ commit: gated, by: "gate" });
  const judged = verdict === null ? null : whole(verdict.commit);
  if (verdict !== null && judged !== null) marks.push({ commit: judged, by: "verdict", is: verdict.is });
  if (lapsedBy !== null) marks.push({ commit: lapsedBy.commit, by: "lapse" });
  return marks;
}
