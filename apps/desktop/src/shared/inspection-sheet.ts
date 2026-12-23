// The inspection sheet, composed once for the window and for the pull
// request's body: from what a work item's committed records say
// (`BackRecords`) and the ledger's entries of its stages, the earlier
// inspections with what their ways back cost and what came back on each,
// the inspection's record
// as rows, the sentences at its head, one part for each round with its
// findings and the stages that ran for it, the stages after the rounds, the
// sums, the sessions outside the chain, the refused calls and the lines not
// read. Where the ledger holds no stage of the chain, the sums are the
// sentence that says the stages ran outside the daemon. The window draws
// what this gives and the body writes it as Markdown, so both show one sum
// (docs/architecture.md, "State lives in three places").
//
// A stage's cost is set beside its round by the entry's `chain`, the kind
// and the round of the chain's stage it is for, and never by the order or
// the time of the entries. A converted cost is never added to a charged one.
// A cost that is a guess, and a sum that holds one, says so (guessed-cost.ts).
// Beside the cost stands the limit used: how far each usage window of the
// stage's account rose while the stage ran, as its entry's `windows` keeps
// it, which every session under the account in that time adds to, so it is
// never summed.
//
// A stage line is drawn from a ledger entry, and also from each stage the
// records say ran (`BackRecords.left`) that no entry names, which ran outside
// the daemon: a pane's chain writes the records and no entry. An entry
// matches a stage of the records where their kinds are equal and the
// stage's round is null or the entry's, and its line names the records that
// stage left. Such a line of the records alone carries no cost and enters no
// sum and no table of the pull request's body.
//
// It reads no file and no clock, and imports nothing of the daemon or the
// renderer. A text holds a commit, a path or a name between backticks,
// which the body writes as Markdown and the window draws as code.
import type { BackFinding, BackRound, BackRecords, CameBackFix } from "./protocol-back-records";
import type { ChainStageKind } from "./protocol-chain";
import { GUESS_SAYS, GUESS_WORDS, guessWords } from "./guessed-cost";
import type { LedgerEntry, Usage } from "./protocol-ledger";
import { shareWords, windowWords } from "./protocol-accounts";
import { MODEL_WORDS, isModelChoice } from "./stage-models";
import { testRunnerRow } from "./test-runner-says";

/** The words over the cells of a stage's line in the table of the pull request's body. The window's sheet has its own, `SHEET_COLUMNS`. */
export const STAGE_COLUMNS = ["Stage", "Model", "Ended", "Time", "Tokens in / out", "Cache read / written", "Cost", "Limit used"] as const;

/** The words over the cells of a stage's line in the window's sheet, whose line leaves the token counts to the second row's sentence (`stageFacts` of the renderer's view). */
export const SHEET_COLUMNS = ["Stage", "Model", "Ended", "Time", "Cost", "Limit used"] as const;

/** A stage's cost: its amount with whether it is converted and whether it is a guess, `none` where the stage reported no cost, or null for a stage that is no agent's turn and for one that ran outside the daemon. */
export type StageCost = { amount: string; converted: boolean; guessed: boolean } | "none" | null;

/**
 * One stage's line: its name, the model its entry names, how it ended where
 * it did not finish by itself, whether it failed, the time from its start to its end, the tokens
 * its models used, summed, its cost and the limit it used; then its kind and round, the
 * commit it read, the session that ran it, what its launch was given, the
 * records it left by their paths from the work item's directory, and
 * whether it ran outside the daemon, so that the records alone name it.
 */
export interface StageLine {
  name: string;
  /** The model the entry names, as it stands there, or null where the entry names none and for a stage that ran outside the daemon. The cell's words are `modelText`'s. */
  model: string | null;
  ended: string | null;
  failed: boolean;
  /** Null for a stage that ran outside the daemon, whose times no entry holds. */
  time: string | null;
  /** Null where the stage reported no usage or no model. A count no model reported reads `none`. */
  tokens: { input: string; output: string; cacheRead: string; cacheWritten: string } | null;
  cost: StageCost;
  /** The words of the cell under "Limit used" (`limitUsedWords`), or null where the entry keeps no window, for a stage that is no agent's turn and for one that ran outside the daemon. */
  limitUsed: string | null;
  kind: ChainStageKind;
  /** The entry's round, or the round of the records' stage, 0 where one file holds every run of its kind. */
  round: number;
  /** The commit the stage read: for a round, the commit its record's `target:` names, or else the entry's head; for a stage whose one record holds every run of its kind, the gate and the inspection, the entry's head, or else the commit the record's newest run names; for every other stage the entry's head; and null where neither names one. */
  read: string | null;
  /** The session's own id and the name of the account it ran under, as its entry names them, or null where the entry names no session. */
  session: { id: string; account: string | null } | null;
  given: LedgerEntry["given"];
  /** The paths of the records the stage left, from the work item's directory, or none where the records name no stage of its kind and round. */
  record: string[];
  /** Whether the records alone name the stage, which no entry of the ledger names. */
  outside: boolean;
}

/** One finding's line: its number, its symptom, its severity, each place as `path:line`, its close, whether it is open, and the earlier finding or round it names. */
export interface FindingLine {
  number: number;
  says: string;
  severity: string;
  places: string[];
  close: string;
  open: boolean;
  names: string | null;
}

/** One round's part: its number, its title with the commit it read, its findings, the sentence of a round with none, the lines of its record not read, and the stages that ran for it. */
export interface RoundPart {
  round: number;
  title: string;
  findings: FindingLine[];
  says: string | null;
  unread: string | null;
  stages: StageLine[];
}

/** An earlier inspection's part: its run with the commit it cleared, the line that names the commit that lapsed it with its subject and the words of a commit made outside the chain, the sentence on what its way back cost, null where nothing lapsed it, and one sentence for each failed check and comment that came back on that way back, with the crafter's answer apart where it rejected one (#72, H5). */
export interface EarlierPart {
  run: string;
  lapsedBy: { says: string; subject: string; outside: string | null } | null;
  cost: string | null;
  cameBack: { says: string; answer: string | null }[];
}

/** The inspection sheet, as plain values. */
export interface Back {
  /** The earlier inspections, the oldest first, which the window draws above the inspection's record and the pull request's body does not write. */
  earlier: EarlierPart[];
  /** The inspection's record as rows, the check the base names in `Test runner` after the broad gate's commit, and none where the records hold no inspection. */
  record: { label: string; value: string }[];
  /** The line of a lapsed inspection that names the commit that lapsed it, and the commit's subject. */
  lapsedBy: { says: string; subject: string } | null;
  head: string[];
  /** The lines of the frame stage of round 0, of each phase's build and of a ruling during the build, in the ledger's order with each line the records alone name set among them (`composeBack`), which stand before the rounds: each is owed before any round. A frame stage of a round above 0, the reframe after that round, stands among that round's stages. */
  before: StageLine[];
  rounds: RoundPart[];
  /** The broad gate's and the inspector's lines, and a ruling on the inspector's question after the inspector's line, in the ledger's order with each line the records alone name set among them. */
  after: StageLine[];
  /** The sentences on what the chain's stages cost, or the one that says the stages ran outside the daemon, where the records hold a round or a verdict and the ledger holds no stage of the chain. */
  sums: string[];
  outside: string | null;
  /** The sentence that says what a converted cost is, where a converted cost is shown. */
  converted: string | null;
  /** The sentence that says what a guess is, where a cost that is a guess is shown or counted in a sum. */
  guessed: string | null;
  /** The sentence that says which model calls a stopped stage's cost holds, where a cost of a stopped stage is shown or counted in a sum. */
  stopped: string | null;
  /** The sentence that says what the limit used is, where a stage's line shows one. */
  limitUsed: string | null;
  refused: string[];
  unread: string[];
}

/** The kinds of stage that ran for a round: a ruling that follows the inspector's entry of its round is the inspector's question's, and runs after the rounds, and a frame stage of a round above 0 is the reframe the orchestrator's fold after that round asked for. */
const ROUND_KINDS: readonly ChainStageKind[] = ["round", "fix-pass", "judgment", "ruling", "frame"];

/** The kinds of stage that are no agent's turn, so that no cost is asked of them. */
const NO_TURN: readonly ChainStageKind[] = ["gate", "pull-request"];

/** Each kind's name in a stage's line, typed over every kind, so a kind with no name does not compile. */
const STAGE_NAMES: Record<ChainStageKind, (round: number) => string> = {
  route: () => "The orchestrator's judgment of the route",
  frame: (round) => (round === 0 ? "Framer" : `Reframe after round ${String(round)}`),
  build: (phase) => `Build of phase ${String(phase)}`,
  round: (round) => `Round ${String(round)}`,
  "fix-pass": (round) => `Fix pass on round ${String(round)}`,
  judgment: (round) => `Judgment after round ${String(round)}`,
  ruling: (round) => (round === 0 ? "Ruling during the build" : `Ruling after round ${String(round)}`),
  gate: () => "Broad gate",
  inspection: () => "Inspector",
  "pull-request": () => "Pull request",
};

/** How a stage that stopped before it ended by itself ended. */
const STOPPED_WORDS: Record<NonNullable<LedgerEntry["stopped"]>, string> = { limit: "Stopped at its limit", request: "Stopped", daemon: "Stopped with the daemon" };

const CONVERTED_SAYS = "A converted cost is the usage priced at API prices, and it is not a charge.";

/** What the back says of a stopped stage's cost: a model call the stop cut stands in no total of the agent's. */
const STOPPED_SAYS = "A stopped stage's cost holds the model calls that ended before the stop, and not one the stop cut off.";

/** What the back says of the limit used, where a stage's line shows one: the rise is the account's, and not the stage's alone. */
const LIMIT_USED_SAYS = "The limit used is how far each usage window of the stage's account rose while the stage ran, and every session under that account in that time adds to it.";

/** What the back says of the costs where the records hold a round or a verdict and the ledger holds no stage of the work item's chain: the daemon ran none of the stages, so it holds no cost of them. */
const OUTSIDE_DAEMON_SAYS = "The stages of this chain ran outside Owlery's daemon, in a pane's session or in another tool, and Owlery read no cost of them.";

/** The words after the subject of a commit that lapsed an earlier inspection and carries no routing trailer. */
const MADE_OUTSIDE_SAYS = "Made outside the chain";

/** A count of a noun, the noun in the plural where the count is not 1. */
function counted(count: number, noun: string, plural = `${noun}s`): string {
  return `${String(count)} ${count === 1 ? noun : plural}`;
}

/** A list joined as a sentence joins it: `a`, `a and b`, `a, b and c`. */
export function joined(parts: readonly string[]): string {
  return parts.length <= 1 ? (parts[0] ?? "") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1) ?? ""}`;
}

/** A commit as the back shows it: its first seven characters. */
function shown(commit: string): string {
  return commit.slice(0, 7);
}

/** A cost in US dollars with two decimals, or `under $0.01` where it is above zero and below a cent. */
export function costWords(usd: number): string {
  return usd > 0 && usd < 0.01 ? "under $0.01" : `$${usd.toFixed(2)}`;
}

/** A count of tokens, whole, with a comma at each thousand. */
export function tokenWords(count: number): string {
  return String(Math.trunc(count)).replace(/\B(?=(\d{3})+(?!\d))/gu, ",");
}

/** A span of time: `under 1 min`, `4 min`, `1 h` or `1 h 12 min`, in whole minutes. */
export function spanWords(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "under 1 min";
  if (minutes < 60) return `${String(minutes)} min`;
  const rest = minutes % 60;
  return `${String(Math.floor(minutes / 60))} h${rest === 0 ? "" : ` ${String(rest)} min`}`;
}

/** A stage's cost as the body writes it: the amount with `converted` after a converted one and the words of a guess after one that is a guess, `No cost reported`, or nothing for a stage that is no agent's turn. */
export function costText(cost: StageCost): string {
  if (cost === null) return "";
  if (cost === "none") return "No cost reported";
  return [cost.amount, ...(cost.converted ? ["converted"] : []), ...(cost.guessed ? [GUESS_WORDS] : [])].join(" ");
}

/** How far each window rose while a stage ran, as the cell under "Limit used" words it: the window's name as the usage panel words it and its rise, or `under 1%` for a rise that rounds to 0%, the windows apart by a comma, as `Weekly limit 2%, 5-hour limit under 1%`. */
export function limitUsedWords(windows: NonNullable<LedgerEntry["windows"]>): string {
  return windows
    .map(({ window, from, to }) => {
      const rise = shareWords(to - from);
      return `${windowWords(window)} ${rise === "0%" ? "under 1%" : rise}`;
    })
    .join(", ");
}

/** A stage's model as the sheet words it: the window's word of an alias a person can choose, the model's own text for any other, and nothing where the entry names none. */
export function modelText(model: string | null): string {
  if (model === null) return "";
  return isModelChoice(model) ? MODEL_WORDS[model] : model;
}

/** The sum of the models' counts of one kind, worded, or `none` where no model reported it. */
function tokensOf(usage: Usage, count: (model: Usage["models"][number]) => number | null): string {
  const reported = usage.models.map(count).filter((value) => value !== null);
  return reported.length === 0 ? "none" : tokenWords(reported.reduce((sum, value) => sum + value, 0));
}

/** A stage the records say ran, as `BackRecords.left` holds it. */
type Left = BackRecords["left"][number];

/** Whether a ledger entry is of a stage the records say ran: their kinds are equal, and the stage's round is null, since one file holds every run of its kind, or the entry's. */
function matches(stage: Left, kind: ChainStageKind, round: number): boolean {
  return stage.kind === kind && (stage.round === null || stage.round === round);
}

/** An entry's line, with the stage of the records it matches, where one does. */
function stageLine(entry: LedgerEntry, kind: ChainStageKind, round: number, left: Left | undefined): StageLine {
  const { usage } = entry;
  const noTurn = NO_TURN.includes(kind);
  return {
    name: STAGE_NAMES[kind](round),
    model: entry.model ?? null,
    ended: entry.stopped !== null ? STOPPED_WORDS[entry.stopped] : entry.state === "failed" ? "Failed" : null,
    failed: entry.state === "failed",
    time: spanWords(entry.endedAt - entry.startedAt),
    tokens:
      usage === null || usage.models.length === 0
        ? null
        : {
            input: tokensOf(usage, (model) => model.inputTokens),
            output: tokensOf(usage, (model) => model.outputTokens),
            cacheRead: tokensOf(usage, (model) => model.cacheReadTokens),
            cacheWritten: tokensOf(usage, (model) => model.cacheWriteTokens),
          },
    cost: noTurn ? null : usage === null || usage.costUsd === null ? "none" : { amount: costWords(usage.costUsd), converted: usage.converted, guessed: usage.guessed === true },
    limitUsed: noTurn || entry.windows === undefined || entry.windows === null ? null : limitUsedWords(entry.windows),
    kind,
    round,
    // A round's record is that round's own and names the commit it read. A record that holds every run of its kind, the gate's and the inspection's, names the newest run's commit, so the entry's own head comes first there.
    read: (left !== undefined && left.round === null ? (entry.head ?? left.read) : (left?.read ?? entry.head)) ?? null,
    session: entry.session === undefined || entry.session === null ? null : { id: entry.session, account: entry.account?.name ?? null },
    given: entry.given ?? null,
    record: left === undefined ? [] : [...left.paths],
    outside: false,
  };
}

/** The line of a stage the records say ran and no entry names: its name, the commit its record says it read and the records it left, with no model, time, tokens, cost, limit used, session or thing given. */
function outsideLine(stage: Left): StageLine {
  const round = stage.round ?? 0;
  return { name: STAGE_NAMES[stage.kind](round), model: null, ended: null, failed: false, time: null, tokens: null, cost: null, limitUsed: null, kind: stage.kind, round, read: stage.read, session: null, given: null, record: [...stage.paths], outside: true };
}

/** Each kind's place among the stages of one group of the sheet, the order the chain runs them in, which an outside line takes beside the ledger's lines. */
const KIND_ORDER: Record<ChainStageKind, number> = { route: 0, frame: 1, build: 2, round: 3, "fix-pass": 4, judgment: 5, ruling: 6, gate: 7, inspection: 8, "pull-request": 9 };

/** Sets a line of a stage the records alone name among a group's lines, before the first that the chain runs after it, by its kind and then its round. */
function placed(lines: StageLine[], line: StageLine): StageLine[] {
  const after = (other: StageLine): boolean => KIND_ORDER[other.kind] > KIND_ORDER[line.kind] || (other.kind === line.kind && other.round > line.round);
  const at = lines.findIndex(after);
  return at === -1 ? [...lines, line] : [...lines.slice(0, at), line, ...lines.slice(at)];
}

/** What the entries cost, the converted and the charged apart, each with its word and with how much of it is a guess, or null where none reported a cost. */
function costsOf(entries: readonly LedgerEntry[]): string | null {
  const reported = entries.flatMap(({ usage }) => (usage === null || usage.costUsd === null ? [] : [usage]));
  const converted = reported.filter((usage) => usage.converted);
  const charged = reported.filter((usage) => !usage.converted);
  const says = (usages: readonly Usage[], word: string): string[] => {
    if (usages.length === 0) return [];
    const guess = guessWords(usages, costWords);
    return [`${costWords(usages.reduce((total, usage) => total + (usage.costUsd ?? 0), 0))} ${word}${guess === null ? "" : ` ${guess}`}`];
  };
  const parts = [...says(converted, "converted"), ...says(charged, "charged")];
  return parts.length === 0 ? null : joined(parts);
}

/**
 * An earlier inspection's part. Its way back's sum is of the entries of the
 * chain's stages whose head is a commit of its way back: an entry that names
 * no head, as a line written before entries named it, counts toward none.
 * Where no entry's head is one, the stages ran outside the daemon.
 */
function earlierPart(earlier: NonNullable<BackRecords["earlier"]>[number], chained: readonly LedgerEntry[]): EarlierPart {
  const run = `Run ${String(earlier.run)} cleared \`${shown(earlier.commit)}\``;
  const { lapsedBy } = earlier;
  // Nothing came back where nothing lapsed it, since it had no way back.
  if (lapsedBy === null) return { run, lapsedBy: null, cost: null, cameBack: [] };
  const from = `The stages from \`${shown(lapsedBy.commit)}\` on`;
  const ran = chained.filter(({ head }) => head !== undefined && head !== null && earlier.wayBack.includes(head));
  const cost = costsOf(ran);
  return {
    run,
    lapsedBy: { says: `Lapsed by \`${shown(lapsedBy.commit)}\``, subject: lapsedBy.subject, outside: lapsedBy.outsideChain ? MADE_OUTSIDE_SAYS : null },
    cost: ran.length === 0 ? `${from} ran outside Owlery's daemon, and Owlery read no cost of them.` : cost === null ? `${from} reported no cost.` : `${from} cost ${cost}.`,
    cameBack: (earlier.cameBack ?? []).map(cameBackLine),
  };
}

/** One event that came back on an earlier inspection's way back, as a sentence: the check by its name or the comment by its author, its batch, and its close, with the commit that fixed it; and the crafter's answer apart, which the daemon gives a rejected close alone. */
function cameBackLine({ kind, name, batch, close, commit, answer }: CameBackFix): EarlierPart["cameBack"][number] {
  const what = kind === "check" ? `The check \`${name ?? ""}\`` : name === null ? "A deleted account's comment" : `\`${name}\`'s comment`;
  const closed = close === "open" ? "is open" : close === "fixed" ? (commit === null ? "was fixed" : `was fixed in \`${shown(commit)}\``) : "was rejected";
  return { says: `${what} came back in batch ${String(batch)} and ${closed}.`, answer };
}

/** A finding's close in words. */
function closeWords(close: BackFinding["close"]): string {
  if (close === null) return "Open";
  if (close.verdict === "fixed") return close.commit === null ? "Fixed" : `Fixed in \`${shown(close.commit)}\``;
  if (close.verdict === "rejected") return "Rejected";
  return close.home === null ? "Deferred" : `Deferred to \`${close.home}\``;
}

/** The earlier finding or round a finding names, as a sentence, or null. */
function namesWords(finding: BackFinding): string | null {
  if (finding.reopens !== null) return `It reopens round ${String(finding.reopens.round)}'s finding ${String(finding.reopens.finding)}.`;
  const { regression } = finding;
  if (regression === null) return null;
  return regression.finding === null ? `It is a regression of round ${String(regression.round)}.` : `It is a regression of round ${String(regression.round)}'s finding ${String(regression.finding)}.`;
}

function findingLine(finding: BackFinding): FindingLine {
  return {
    number: finding.number,
    says: finding.says,
    severity: finding.severity,
    places: finding.places.map(({ path, lines }) => (lines === null ? path : `${path}:${lines}`)),
    close: closeWords(finding.close),
    open: finding.close === null,
    names: namesWords(finding),
  };
}

/** The sentence of a round with no finding, which names the earlier findings it confirmed where it confirmed any. */
function noFindingSays(round: BackRound): string {
  if (round.confirms.length === 0) return "No finding.";
  return `No finding. It confirmed ${joined(round.confirms.map(({ round: earlier, finding }) => `round ${String(earlier)}'s finding ${String(finding)}`))}.`;
}

/** The sentences at the back's head: the defects caught and fixed, the findings rejected, deferred and open, and the count of findings of each round. */
function headOf(rounds: readonly BackRound[], cleared: boolean): string[] {
  if (rounds.length === 0) return ["No review round is recorded."];
  const findings = rounds.flatMap((round) => round.findings.map((finding) => ({ round: round.round, finding })));
  if (findings.length === 0) return ["The review rounds caught nothing."];
  const reopened = new Set(findings.flatMap(({ finding }) => (finding.reopens === null ? [] : [`${String(finding.reopens.round)}#${String(finding.reopens.finding)}`])));
  const defects = findings.filter(({ round, finding }) => finding.close?.verdict === "fixed" && !reopened.has(`${String(round)}#${String(finding.number)}`)).length;
  const fixed = defects === 0 ? "no defect that was fixed" : `${counted(defects, "defect")} that ${defects === 1 ? "was" : "were"} fixed`;
  const head = [`The review rounds caught ${fixed}${cleared ? " before the inspection" : ""}.`];
  const rejected = findings.filter(({ finding }) => finding.close?.verdict === "rejected").length;
  const deferred = findings.filter(({ finding }) => finding.close?.verdict === "deferred").length;
  const open = findings.filter(({ finding }) => finding.close === null).length;
  const parts = [...(rejected > 0 ? [[rejected, `${rejected === 1 ? "was" : "were"} rejected`] as const] : []), ...(deferred > 0 ? [[deferred, `${deferred === 1 ? "was" : "were"} deferred`] as const] : []), ...(open > 0 ? [[open, `${open === 1 ? "is" : "are"} open`] as const] : [])];
  if (parts.length > 0) head.push(`${joined(parts.map(([count, said], at) => `${at === 0 ? counted(count, "finding") : String(count)} ${said}`))}.`);
  head.push(`Findings by round: ${rounds.map((round) => String(round.findings.length)).join(", ")}.`);
  return head;
}

/** One line for each stage that was refused a call, in the order of the stages' first rows, with the count for each rule. */
function refusedOf(refusals: BackRecords["refusals"]): string[] {
  const stages = new Map<string, Map<string, number>>();
  for (const { kind, round, rule } of refusals) {
    const name = STAGE_NAMES[kind](round);
    const rules = stages.get(name) ?? new Map<string, number>();
    rules.set(rule, (rules.get(rule) ?? 0) + 1);
    stages.set(name, rules);
  }
  return [...stages].map(([name, rules]) => {
    const total = [...rules.values()].reduce((sum, count) => sum + count, 0);
    return `${name} was refused ${counted(total, "call")}: ${joined([...rules].map(([rule, count]) => `${String(count)} by \`${rule}\``))}.`;
  });
}

/**
 * The inspection sheet from what the records say, the ledger's entries of the
 * work item in the order their stages ended, and the count of the ledger's
 * lines that were not read. An entry whose `chain` is null is a session
 * outside the chain, whatever its pair, and enters no round and no sum of
 * the chain. Each stage the records say ran that no entry names stands as a
 * line outside the daemon, in the group its kind's entries stand in, before
 * the first line of the group the chain runs after it.
 */
export function composeBack(records: BackRecords, entries: readonly LedgerEntry[], unreadLedger: number): Back {
  const chained = entries.filter((entry): entry is LedgerEntry & { chain: NonNullable<LedgerEntry["chain"]> } => entry.chain !== null);
  const byRound = new Map<number, StageLine[]>();
  let before: StageLine[] = [];
  let after: StageLine[] = [];
  const cleared = new Set<number>();
  const named = new Set<Left>();
  for (const entry of chained) {
    const { kind, round } = entry.chain;
    const left = records.left.find((stage) => matches(stage, kind, round));
    if (left !== undefined) named.add(left);
    const line = stageLine(entry, kind, round, left);
    // The frame, the build of each phase and a ruling during the build stand before the rounds, since each ends before round 1 starts; a reframe after a round stands with that round.
    if ((kind === "frame" && round === 0) || kind === "build" || (kind === "ruling" && round === 0)) before.push(line);
    else if (ROUND_KINDS.includes(kind) && !(kind === "ruling" && cleared.has(round))) byRound.set(round, [...(byRound.get(round) ?? []), line]);
    else after.push(line);
    if (kind === "inspection") cleared.add(round);
  }
  // A pane's chain writes the records and no entry, so a stage the records alone name ran outside the daemon.
  for (const stage of records.left) {
    if (named.has(stage)) continue;
    const line = outsideLine(stage);
    if (stage.kind === "frame" || stage.kind === "build") before = placed(before, line);
    else if (ROUND_KINDS.includes(stage.kind)) byRound.set(line.round, placed(byRound.get(line.round) ?? [], line));
    else after = placed(after, line);
  }
  const recorded = new Map(records.rounds.map((round) => [round.round, round]));
  const numbers = [...new Set([...recorded.keys(), ...byRound.keys()])].sort((a, b) => a - b);
  const rounds = numbers.map((number): RoundPart => {
    const round = recorded.get(number);
    const stages = byRound.get(number) ?? [];
    if (round === undefined) return { round: number, title: `Round ${String(number)}`, findings: [], says: `No record of round ${String(number)} is committed.`, unread: null, stages };
    return {
      round: number,
      title: round.target === null ? `Round ${String(number)}` : `Round ${String(number)}, on \`${shown(round.target)}\``,
      findings: round.findings.map(findingLine),
      says: round.findings.length === 0 ? noFindingSays(round) : null,
      unread: round.unread === 0 ? null : `${counted(round.unread, "line")} of round ${String(number)}'s record ${round.unread === 1 ? "was" : "were"} not read.`,
      stages,
    };
  });

  const { record } = records;
  const rows =
    record === null
      ? []
      : [
          { label: "Tree", value: record.branch === null ? `\`${shown(record.commit)}\`` : `\`${shown(record.commit)}\` on \`${record.branch}\`` },
          { label: "Base", value: `\`${record.base}\`` },
          { label: "Item", value: `\`${record.item}\`` },
          ...(record.gate === null ? [] : [{ label: "Gate", value: `\`${shown(record.gate)}\`` }]),
          ...(records.testRunner === undefined ? [] : [{ label: "Test runner", value: testRunnerRow(records.testRunner) }]),
          { label: "Rounds", value: String(record.rounds) },
          ...(record.builtBy.length === 0 ? [] : [{ label: "Built by", value: record.builtBy.join(", ") }]),
          ...(record.inspectedBy === null ? [] : [{ label: "Inspected by", value: record.inspectedBy }]),
          ...(record.model === null ? [] : [{ label: "Model", value: record.model }]),
          ...(record.rules === null ? [] : [{ label: "Rules", value: record.rules }]),
        ];

  const sums: string[] = chained.length === 0 && (records.rounds.length > 0 || record !== null) ? [OUTSIDE_DAEMON_SAYS] : [];
  const chainCost = costsOf(chained);
  if (chainCost !== null) sums.push(`The chain's stages cost ${chainCost}.`);
  const unreported = chained.filter(({ chain, usage }) => !NO_TURN.includes(chain.kind) && (usage === null || usage.costUsd === null)).length;
  if (unreported > 0) sums.push(`${counted(unreported, "stage")} reported no cost.`);

  const outsiders = entries.filter((entry) => entry.chain === null);
  const outsideCost = costsOf(outsiders);
  const asked = `${counted(outsiders.length, "session")} asked outside the chain`;
  const outside = outsiders.length === 0 ? null : outsideCost === null ? `${asked} reported no cost.` : `${asked} cost ${outsideCost}.`;

  const converted = entries.some(({ usage }) => usage !== null && usage.converted && usage.costUsd !== null) ? CONVERTED_SAYS : null;
  const guessed = entries.some(({ usage }) => usage?.guessed === true) ? GUESS_SAYS : null;
  const stopped = entries.some((entry) => entry.stopped !== null && entry.usage !== null && entry.usage.costUsd !== null) ? STOPPED_SAYS : null;
  // A session outside the chain has no line, so only the lines of the chain's stages can show a limit used.
  const limitUsed = [before, ...rounds.map(({ stages }) => stages), after].some((lines) => lines.some((line) => line.limitUsed !== null)) ? LIMIT_USED_SAYS : null;
  const unread = [
    ...(records.unreadRefusals === 0 ? [] : [`${counted(records.unreadRefusals, "row")} of the refused calls ${records.unreadRefusals === 1 ? "was" : "were"} not read.`]),
    ...(unreadLedger === 0 ? [] : [`${counted(unreadLedger, "line")} of the ledger ${unreadLedger === 1 ? "was" : "were"} not read.`]),
  ];
  return {
    earlier: (records.earlier ?? []).map((earlier) => earlierPart(earlier, chained)),
    record: rows,
    lapsedBy: records.lapsedBy === null ? null : { says: `Lapsed by \`${shown(records.lapsedBy.commit)}\``, subject: records.lapsedBy.subject },
    head: headOf(records.rounds, record !== null),
    before,
    rounds,
    after,
    sums,
    outside,
    converted,
    guessed,
    stopped,
    limitUsed,
    refused: refusedOf(records.refusals),
    unread,
  };
}
