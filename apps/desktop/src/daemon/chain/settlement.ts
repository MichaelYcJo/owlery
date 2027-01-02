// The settlement of a round's open findings, where the rounds stop fixing
// every finding: why the order asks it and which values it offers after
// which round, the open `should` findings Owlery settles `follow-up` itself
// (`followUpsOf`) and the steps it leaves the person for them, by what each
// costs (`putOffSteps`), the split of the open findings between Owlery
// and the orchestrator and the whole settled in the order of the findings
// (`settlementSplit`, `settledWhole`), the orchestrator's prompt for the others with
// what the work item's stages have cost so far by the ledger, the reading of
// its answer (`settlementOf`), and what the daemon records of it: one
// decision, read back by `settlementsOf`, and the close blocks of the
// findings it rejects, defers or puts off as `follow-up`
// (`withSettlementCloses`), which `settlementStands` reads at the branch's
// head. What a finding put off costs is asked and read by
// `put-off-costs.ts`. The weighing of a round's open `should` findings, before
// the rounds stop, takes the grounds, the closes, the steps and that reading
// from here (`should-weighing.ts`). The run of the stage and its commit stand in
// `daemon-chain-run.ts#ChainRunSubject.runSettlement`. It starts no process
// and reads no file.
import { FILING_STEP_OPENS } from "../../shared/filing-step";
import { KEPT_OPENS } from "../../shared/finding-step";
import type { LedgerEntry } from "../../shared/protocol-ledger";
import { STATE_TEXT_CHARS } from "../daemon-text";
import { RECORD_FILE } from "../decision-record";
import type { DecisionBlock } from "../decision-record-text";
import { stripped } from "../markdown-walk";
import { SETTLEMENT_BLOCK, field } from "../record-blocks";
import { type FindingsRecord, withCloses } from "../record-closes";
import { type Finding, readRoundRecord } from "../round-record";
import { blocksOf } from "./answers";
import { COSTS_TOLD, costsTaken } from "./costs-told";
import { publicWarning } from "./exposes-cost";
import { type FindingChain, chainsSaid } from "./finding-chains";
import { costsOf } from "./judgments";
import { type StagePrompt, openingLine } from "./prompts";
import { GROUNDS_KEEP, LEFT_BY_COST, PUT_OFF_SAYS, costOf, costsLine } from "./put-off-costs";
import { FRAME_FOLDER, PHASES_FOLDER, roundFile } from "./record-names";
import { ChainStop, listed, listedWords } from "./says";
import type { Settled, Settlement, Settles } from "./step";

/** The values the orchestrator's settlement offers after a round the rounds may still follow, in the order its prompt names them. `follow-up` is none of them: Owlery alone writes it (`followUpsOf`). */
export const SETTLES: readonly Settles[] = ["fix", "reject", "defer"];

/** The value Owlery settles each open `should` with. */
const FOLLOW_UP: Settles = "follow-up";

/**
 * The open findings of a round that Owlery settles `follow-up` itself: each
 * of `open` whose `severity:` reads `should`, the lowest first. Each other
 * open finding, a `must` or a finding whose severity reads another word, is
 * the orchestrator's to settle. Once the rounds stop fixing every finding,
 * an open `should` is put off to the person (issue #801), sorted by what it
 * costs (issue #2015).
 */
export function followUpsOf(findings: readonly Pick<Finding, "number" | "severity">[], open: readonly number[]): number[] {
  return findings.filter(({ number, severity }) => severity === "should" && open.includes(number)).map(({ number }) => number).sort((a, b) => a - b);
}

/** Owlery's settlement of each open `should` of `followUp`, with its grounds, which the decision's `grounds:` line and the close block's `answer:` carry. */
export function followUpSettled(followUp: readonly number[]): Settled[] {
  return followUp.map((finding) => ({ finding, settles: FOLLOW_UP, grounds: `a \`should\`, which is put off once the rounds stop fixing every finding; ${PUT_OFF_SAYS}` }));
}

/** How a round's open findings are split before its settlement: the findings Owlery settles `follow-up` itself, its settlement of them, the findings the orchestrator is asked to settle in the order `open` gives them, and whether Owlery settles the round alone, which asks the orchestrator the cost of each alone (`put-off-costs.ts#costsPrompt`). */
export interface SettlementSplit {
  followUp: number[];
  owlery: Settled[];
  asked: number[];
  alone: boolean;
}

/** The split of a round's open findings `open`, from the round's findings as its record holds them: each open `should` to Owlery (`followUpsOf`, `followUpSettled`), and each other open finding to the orchestrator. */
export function settlementSplit(findings: readonly Pick<Finding, "number" | "severity">[], open: readonly number[]): SettlementSplit {
  const followUp = followUpsOf(findings, open);
  const asked = open.filter((finding) => !followUp.includes(finding));
  return { followUp, owlery: followUpSettled(followUp), asked, alone: asked.length === 0 };
}

/** The whole settlement of a round, from the orchestrator's part and Owlery's, in the order of the findings' numbers. */
export function settledWhole(orchestrator: readonly Settled[], owlery: readonly Settled[]): Settled[] {
  return [...orchestrator, ...owlery].sort((a, b) => a.finding - b.finding);
}

/**
 * Why the order asks the settlement after a round
 * (`step.ts#gateBefore`): the rounds are not converging, by the
 * orchestrator's judgment or by Owlery's count at a chain's third finding,
 * a settlement stands after an earlier round, the round is the ceiling of
 * rounds, or it comes after the ceiling.
 */
export type SettlementWhy = "unconverged" | "settled" | "ceiling" | "past";

/** Why the settlement after round `round` is asked, of a chain whose ceiling of rounds is `ceiling`, where `settledBefore` says that a settlement stands after an earlier round. */
export function settlementWhy(round: number, ceiling: number, settledBefore: boolean): SettlementWhy {
  if (round > ceiling) return "past";
  if (round === ceiling) return "ceiling";
  return settledBefore ? "settled" : "unconverged";
}

/** The values a settlement offers: `defer` alone after a round past the ceiling, since no round after it would read a fix or a rejection, and all three otherwise. */
export function settlementOffers(why: SettlementWhy): Settles[] {
  return why === "past" ? ["defer"] : [...SETTLES];
}

/** The values as the prompt and a refusal name them: `defer`, or `fix`, `reject` or `defer`. */
function offeredWords(offered: readonly Settles[]): string {
  const quoted = offered.map((value) => `\`${value}\``);
  return quoted.length < 2 ? quoted.join("") : `${quoted.slice(0, -1).join(", ")} or ${quoted[quoted.length - 1] ?? ""}`;
}

/** What the settlement's prompt says of why it is asked: where the rounds are not converging, the chains at their third finding where Owlery decided it (`chains`), and the orchestrator's judgment where none is given. */
function whySays(why: SettlementWhy, round: number, ceiling: number, chains: readonly FindingChain[]): string {
  const after = `round ${String(round)}`;
  if (why === "unconverged" && chains.length > 0) return `Owlery counted the chains of findings after ${after}, and ${chains.length === 1 ? "an open finding stands" : "open findings stand"} at a chain's third finding: ${chainsSaid(chains)}. So the review rounds are not converging, and the rounds end in your settlement of its open findings, before any fix pass.`;
  if (why === "unconverged") return `You judged after ${after} that the review rounds are not converging, so the rounds end in your settlement of its open findings, before any fix pass.`;
  if (why === "settled") return `A settlement stands after an earlier round, so each later round that leaves a finding open is settled, before any fix pass, and the judgment of convergence is not asked again.`;
  if (why === "ceiling") return `Round ${String(round)} is the ceiling of rounds, ${String(ceiling)}, so the rounds end in your settlement of its open findings: a fix or a rejection is read by one more round, which is settled with \`defer\` alone.`;
  return `Round ${String(round)} comes after the ceiling of rounds, ${String(ceiling)}, and no round after it would read a fix or a rejection, so each open finding is deferred to the person, and the chain then goes on to each check owed on this machine and the inspection.`;
}

/**
 * What the work item's own stages have cost so far, by the ledger's
 * entries of the repository `repo`: its rounds, fix passes and judgments,
 * and its broad gate and inspection, one line as `judgments.ts#costsOf`
 * gives it, from the entries of the work item `workItemId` that name a
 * chain's stage. Null where the ledger holds none of them. Another work
 * item's entries are not counted.
 */
export function workItemCost(entries: readonly LedgerEntry[], repo: string, workItemId: number): string | null {
  const held = entries.filter((entry) => entry.repo === repo && entry.workItemId === workItemId && entry.chain !== null);
  return held.length === 0 ? null : costsOf(held);
}

/**
 * The prompt of the orchestrator's settlement of a round's open findings:
 * the round, the work item's worktree and directory, the path of every
 * round record, whose close blocks hold the fix passes' answers, the
 * round's record with the open findings it asks the orchestrator to settle,
 * `open`, each open `should` Owlery settled `follow-up` itself where
 * `followUp` names any, with the block that says what each costs, the folders of the frame and of the phase records,
 * the path of the record of decisions where one stands, why the settlement
 * is asked, with each chain at its third finding where Owlery decided that
 * the rounds are not converging (`chains`), what the work item's stages
 * have cost so far (`workItemCost`) or that the ledger holds none of them,
 * the values it offers, and the form of the answer, read by `settlementOf`.
 * No line of it opens with a number and a full stop, as a question of a
 * ruling's does.
 */
export function settlementPrompt(given: { round: number; worktree: string; directory: string; rounds: readonly number[]; open: readonly number[]; followUp?: readonly number[]; chains?: readonly FindingChain[]; why: SettlementWhy; ceiling: number; cost: string | null; decisions: boolean }): StagePrompt {
  const followUp = given.followUp ?? [];
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const offered = settlementOffers(given.why);
  const rounds = `${given.directory}/trail/rounds`;
  const shown = [
    openingLine(`The settlement after review round ${String(given.round)} of the work item \`${workItem}\``, given.worktree),
    "",
    `- The work item's directory: \`${given.directory}\``,
    `- The round records, the oldest first, each fix pass's answer in their close blocks: ${given.rounds.map((round) => `\`${rounds}/${roundFile(round)}\``).join(", ")}`,
    `- The round's record: \`${rounds}/${roundFile(given.round)}\`, whose open ${given.open.length === 1 ? "finding you settle is" : "findings you settle are"} ${listed(given.open)}`,
    ...(followUp.length === 0 ? [] : [`- Its open \`should\` ${followUp.length === 1 ? "finding" : "findings"}, which Owlery settled \`follow-up\` itself, so you settle none of ${followUp.length === 1 ? "it" : "them"}: ${listed(followUp)}`]),
    `- The frame and the phase records, where they stand: \`${given.directory}/${FRAME_FOLDER}/\`, \`${given.directory}/${PHASES_FOLDER}/\``,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``] : []),
    "",
    whySays(given.why, given.round, given.ceiling, given.chains ?? []),
    "",
    given.cost === null ? "Owlery's ledger holds no cost of this work item's stages." : `What this work item's stages have cost so far, by Owlery's ledger: ${given.cost}.`,
    "",
    `Settle each open finding from the code and the policy, by the rule of your definition, as ${offeredWords(offered)}. Your answer holds one \`aicd\` block for each open finding, written so:`,
    "",
    "```aicd",
    `settles: <the finding's number> <${offered.join(", ").replace(/, (?=[a-z]+$)/u, " or ")}>`,
    `grounds: <on one line: under fix, what the code or a policy says and how the finding is fixed; under reject, why the finding does not hold; under defer, why neither the code nor a policy settles it; ${GROUNDS_KEEP}>`,
    costsLine("under defer alone, "),
    "```",
    "",
    ...(followUp.length === 0
      ? []
      : [
          `Say too from the code what ${followUp.length === 1 ? "the `should` finding" : "each `should` finding"} Owlery settled costs, in one more block for ${followUp.length === 1 ? "it" : "each"}, written so:`,
          "",
          "```aicd",
          `settles: <the finding's number> ${FOLLOW_UP}`,
          "grounds: <on one line: what happens to that person, and where the code shows it>",
          costsLine(),
          "```",
          "",
        ]),
    `Owlery records your settlement as one decision made without asking, closes each rejected finding \`rejected\` and each deferred one \`deferred decision <id>\` in the round's record, shows the deferred ones to the person at the top of the pull request as a heavy decision, and gives the fix pass the findings left to fix with your grounds.${followUp.length === 0 ? "" : ` The same decision holds Owlery's \`follow-up\` of each \`should\`, which it closes \`deferred decision <id>\` too, and ${LEFT_BY_COST}.`} Write no file and run no command: read the files of that worktree.`,
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The orchestrator's settlement of the open findings `open`, from its
 * answer's `settles:` blocks, the lowest finding first, each `defer` with the
 * cost its block says (`put-off-costs.ts#costOf`), which refuses nothing where
 * it does not read, and a `costs:` line under another value read as nothing. A block that gives
 * a `should` Owlery settled `follow-up` itself (`followUp`) that same value
 * says no more than what the finding costs, and `put-off-costs.ts#costed` reads it,
 * so nothing of it refuses the answer, one the reader refuses among them. It
 * throws a `ChainStop` where the reader refuses any other such block, where a block
 * settles another finding as `follow-up`, which Owlery alone writes, as a value none of
 * `SETTLES` or as one that is not among `offered`, where two settle one
 * finding, where one gives such a `should` another value, where one settles another finding that is not among
 * `open`, and where a finding of `open` is settled by none.
 */
export function settlementOf(answer: string, open: readonly number[], offered: readonly Settles[], followUp: readonly number[] = []): Settled[] {
  const settled = new Map<number, Settled>();
  for (const block of blocksOf(answer, SETTLEMENT_BLOCK, "its settlement", (opens) => followUp.some((finding) => stripped(opens) === `settles: ${String(finding)} ${FOLLOW_UP}`))) {
    const { finding: digits = "", settles: value = "" } = field(block, "settles:")?.groups ?? {};
    const finding = Number(digits);
    if (value === FOLLOW_UP && followUp.includes(finding)) continue;
    if (value === FOLLOW_UP) throw new ChainStop(`its answer settles finding ${digits} as \`${value}\`, and Owlery alone settles a finding \`${FOLLOW_UP}\`: each open \`should\``);
    const settles = SETTLES.find((known) => known === value);
    if (settles === undefined) throw new ChainStop(`its answer settles finding ${digits} as \`${value}\`, and a finding is settled as ${offeredWords(SETTLES)}`);
    if (!offered.includes(settles)) throw new ChainStop(`its answer settles finding ${digits} as \`${value}\`, and this settlement offers ${offeredWords(offered)} alone`);
    if (settled.has(finding)) throw new ChainStop(`its answer settles finding ${digits} twice`);
    if (followUp.includes(finding)) throw new ChainStop(`its answer settles finding ${digits}, a \`should\` that Owlery settled \`${FOLLOW_UP}\` itself`);
    if (!open.includes(finding)) throw new ChainStop(`its answer settles finding ${digits}, and the round leaves open ${open.length === 1 ? "finding" : "findings"} ${listed(open)} alone`);
    const costs = settles === "defer" ? costOf(block) : undefined;
    settled.set(finding, { finding, settles, grounds: field(block, "grounds:")?.value ?? "", ...(costs === undefined ? {} : { costs }) });
  }
  const unsettled = open.filter((finding) => !settled.has(finding));
  if (unsettled.length > 0) throw new ChainStop(`its answer settles no ${unsettled.length === 1 ? "finding" : "findings"} ${listed(unsettled)}: no \`aicd\` block of it opens with \`settles: ${String(unsettled[0] ?? 0)} \``);
  return [...settled.values()].sort((a, b) => a.finding - b.finding);
}

/** A finding of round `round` as a record names it: `round-<N>#<n>`. */
function named(round: number, finding: number): string {
  return `round-${String(round)}#${String(finding)}`;
}

/** What the daemon records of a settlement, as a decision's `decided:` line, which `settlementsOf` reads back: the round and each finding it settled with its value. */
export function settlementDecided(round: number, settled: readonly Pick<Settled, "finding" | "settles">[]): string {
  return `Round ${String(round)}'s open findings are settled: ${settledItems(round, settled)}.`;
}

/** Each finding with its value, as a `decided:` line lists them, which `settlementsBy` reads back. */
export function settledItems(round: number, settled: readonly Pick<Settled, "finding" | "settles">[]): string {
  return listedWords(settled.map(({ finding, settles }) => `${named(round, finding)} ${settles}`));
}

/** What the `grounds:` line of a settlement and of a weighing opens with: the round, and the short id of the blob its record had at the branch's head when it was judged (`commit-reads.ts#blobIdAt`). A round's number starts again once a person takes the round's commit off the branch, and the text of another round's record has another id. */
export function settlementOpens(round: number, blob: string): string {
  return `On round ${String(round)}'s record at blob ${blob}: `;
}

/**
 * The decision's `grounds:` line: `settlementOpens` for the blob the record
 * was judged at, then each finding's grounds under its name,
 * joined by `; `, then what each finding put off costs, where it was said
 * (`costsTold`). No `blob` gives the line an earlier build wrote, with no
 * opening. Where the line would pass what the record of decisions
 * keeps of a text (`daemon-text.ts#STATE_TEXT_CHARS`), each finding's grounds
 * are cut to an even share of the room the opening, the names and the costs leave, so the record's cut
 * takes no finding's name and no cost off the line.
 */
export function settlementGrounds(round: number, settled: readonly Settled[], blob?: string): string {
  const opens = blob === undefined ? "" : settlementOpens(round, blob);
  const names = settled.map(({ finding }) => `${named(round, finding)}: `);
  const told = costsTold(round, settled);
  const room = STATE_TEXT_CHARS - opens.length - told.length - names.reduce((sum, name) => sum + name.length, 0) - "; ".length * Math.max(0, settled.length - 1);
  const share = Math.max(0, Math.floor(room / Math.max(1, settled.length)));
  return `${opens}${settled.map(({ grounds }, at) => `${names[at] ?? ""}${grounds.length > share ? `${grounds.slice(0, Math.max(0, share - 1))}…` : grounds}`).join("; ")}${told}`;
}

/** The end of a `grounds:` line that says what the findings put off cost, ` What each finding put off costs a person: round-<N>#<n> \`<word>\`, ...`, which `costs-told.ts#costsTaken` reads back, so a run that finds the decision and no step sorts the findings as the one that wrote it would have. Empty where no cost was said, as in a line an earlier build wrote. */
function costsTold(round: number, settled: readonly Settled[]): string {
  const said = settled.flatMap(({ finding, costs }) => (costs === undefined ? [] : [`${named(round, finding)} \`${costs}\``]));
  return said.length === 0 ? "" : `${COSTS_TOLD}${said.join(", ")}.`;
}

/** The decision's `heavy:` line, naming each finding the settlement defers, or null where it defers none. A `follow-up` finding is named on no such line: what becomes of it changes nothing of the pull request, so a delegated merge waits for neither of its steps (`putOffSteps`). */
export function settlementHeavy(round: number, settled: readonly Pick<Settled, "finding" | "settles">[]): string | null {
  const deferred = settled.filter(({ settles }) => settles === "defer").map(({ finding }) => named(round, finding));
  if (deferred.length === 0) return null;
  const one = deferred.length === 1;
  return `${one ? "Finding" : "Findings"} ${listedWords(deferred)} ${one ? "stands" : "stand"} open in the merged code unless the person acts on ${one ? "it" : "them"}: neither the code nor a policy settles ${one ? "it" : "them"}.`;
}

/** The findings and values a `decided:` line names, as `settledItems` writes them for the round, or null where the line is no such list. */
function decidedItems(round: number, list: string): Pick<Settled, "finding" | "settles">[] | null {
  const and = list.lastIndexOf(" and ");
  const items = and === -1 ? [list] : [...list.slice(0, and).split(", "), list.slice(and + " and ".length)];
  const read: Pick<Settled, "finding" | "settles">[] = [];
  for (const item of items) {
    const said = /^round-([1-9][0-9]*)#([1-9][0-9]*) (fix|reject|defer|follow-up)$/u.exec(item);
    if (said === null || Number(said[1]) !== round) return null;
    read.push({ finding: Number(said[2]), settles: said[3] as Settles });
  }
  return read;
}

/** Each finding's grounds from a decision's `grounds:` line, as `settlementGrounds` writes it, by the findings' order: the text after the finding's name up to the next one's, and an empty text where the line holds no such name. The opening that names the record's blob is none of them, and a line an earlier build wrote has none. */
function groundsOf(round: number, findings: readonly number[], line: string): string[] {
  const opened = /^On round ([1-9][0-9]*)'s record at blob [0-9a-f]+: /u.exec(line);
  const grounds = opened !== null && Number(opened[1]) === round ? line.slice(opened[0].length) : line;
  const starts = findings.map((finding, at) => {
    const opener = `${named(round, finding)}: `;
    return at === 0 ? (grounds.startsWith(opener) ? 0 : -1) : grounds.indexOf(`; ${opener}`);
  });
  return findings.map((finding, at) => {
    const start = starts[at] ?? -1;
    if (start === -1) return "";
    const from = start + (at === 0 ? 0 : 2) + `${named(round, finding)}: `.length;
    const next = starts.slice(at + 1).find((each) => each > start) ?? grounds.length;
    return grounds.slice(from, next);
  });
}

/**
 * The settlements a record of decisions holds: each decision of the kind
 * `route` whose `decided:` line is in the shape `settlementDecided` writes,
 * each finding of its list named under the sentence's round with one of the
 * three values of `SETTLES` or `follow-up`, with each finding's grounds, and the cost of one put off, read from its
 * `grounds:` line, in the record's order. The order of the list is not read. A decision of
 * another sentence is none.
 */
export function settlementsOf(decisions: readonly Pick<DecisionBlock, "id" | "kind" | "decided" | "grounds">[]): Settlement[] {
  return settlementsBy(/^Round ([1-9][0-9]*)'s open findings are settled: (.+)\.$/u, decisions);
}

/** The decisions of the kind `route` whose `decided:` line `sentence` matches whole, its first group the round and its second the list `settledItems` writes, each read as a settlement is, in the record's order. */
export function settlementsBy(sentence: RegExp, decisions: readonly Pick<DecisionBlock, "id" | "kind" | "decided" | "grounds">[]): Settlement[] {
  return decisions.flatMap(({ id, kind, decided, grounds }): Settlement[] => {
    const said = sentence.exec(decided);
    if (kind !== "route" || said === null) return [];
    const round = Number(said[1]);
    const items = decidedItems(round, said[2] ?? "");
    if (items === null) return [];
    const { line, costs } = costsTaken(grounds);
    const each = groundsOf(round, items.map(({ finding }) => finding), line);
    return [
      {
        id,
        round,
        settled: items.map((item, at) => {
          const cost = item.settles === FOLLOW_UP || item.settles === "defer" ? costs.get(named(round, item.finding)) : undefined;
          return { ...item, grounds: each[at] ?? "", ...(cost === undefined ? {} : { costs: cost }) };
        }),
      },
    ];
  });
}

/** The verdict of the close block a settled finding takes, or null for one left to fix, which the fix pass closes: a deferred finding and a `follow-up` one are both closed to the decision that settled or weighed it. */
function verdictOf(settled: Pick<Settled, "settles">, id: number): string | null {
  if (settled.settles === "reject") return "rejected";
  return settled.settles === "defer" || settled.settles === FOLLOW_UP ? `deferred decision ${String(id)}` : null;
}

/**
 * Whether a settlement stands on the round's findings as a record holds
 * them: each finding it rejects is closed `rejected`, and each it defers or
 * puts off as `follow-up` is closed `deferred decision <id>` with the
 * settlement's id.
 */
export function settlementStands(settlement: Settlement, findings: readonly Pick<Finding, "number" | "close">[]): boolean {
  return settlement.settled.every((settled) => {
    const verdict = verdictOf(settled, settlement.id);
    if (verdict === null) return true;
    const close = findings.find(({ number }) => number === settled.finding)?.close ?? null;
    return close !== null && (verdict === "rejected" ? close.verdict === "rejected" : close.verdict === "deferred" && close.home === `decision ${String(settlement.id)}`);
  });
}

/**
 * The writer of a round record's text with a close block under each finding
 * the settlement `settled` rejects, defers or puts off as `follow-up`,
 * or each a weighing puts off, whose close blocks a refusal names as
 * `whose`, given the id of the settlement's decision, through the one writer of close
 * blocks (`record-closes.ts#withCloses`): at the end of the finding's
 * section after its last line that is not blank, `verdict: rejected` or
 * `verdict: deferred decision <id>`, with `answer:` the finding's grounds.
 * A finding left to fix gains none. Each other line stays as it stood. It
 * throws a `ChainStop`, before it gives the writer and so before any
 * decision is written, where the record holds no section of such a finding,
 * where such a finding holds a close block already, and where the reader
 * refuses a line of the record with the close blocks, which it reads once
 * with a decision's id that no record names, `1`. The writer reads the text
 * it writes the same way, so an id other than `1` changes no reading.
 */
export function withSettlementCloses(text: string, settled: readonly Settled[], whose = "the settlement's"): (id: number) => string {
  const closing = settled.filter(({ settles }) => settles !== "fix");
  const closedAt = (id: number): string =>
    withCloses(
      text,
      closing.map(({ finding, settles, grounds }) => ({ finding, verdict: verdictOf({ settles }, id) ?? "", answer: grounds, location: null })),
      SETTLED_RECORD,
      whose,
    );
  closedAt(1);
  return closedAt;
}

/** The round's record as the settlement's writer reads it, and what its sentences call the record and a finding. */
const SETTLED_RECORD: FindingsRecord = { read: readRoundRecord, record: "the round's record", item: "finding" };

/** A step left for the person, as the record takes it but for who left it. */
type PutOffStep = { does: string; how: string; grounds: string };

/**
 * The steps a settlement or a weighing leaves the person for the findings of
 * round `round` it puts off, those of `settled` whose value is `follow-up`,
 * sorted by what each costs (`Settled.costs`): `files`, the one that files an
 * issue for each finding but those that cost a `convenience`, one whose cost
 * nobody said among them, and `keeps`, the one that keeps the others in the
 * work item's list, each null where it would name no finding. Each names its
 * findings as `round-<N>#<n>` in its `does:`, and in its `how:` each finding's
 * heading, the path of the round's record from the worktree's top (`record`),
 * the branch, and in that of `files`, whose wording a run after an
 * earlier build's compares, that the record stands on the base once the pull
 * request merged, and in its `grounds:` what the orchestrator said each costs, which
 * no reader compares. The `how:` of `files` opens with what to do in a public
 * repository for a finding that `exposes` something
 * (`exposes-cost.ts#publicWarning`). No code of Owlery writes an issue, since an action that leaves the
 * machine is the person's. The `does:` of `files` opens with
 * `shared/filing-step.ts#FILING_STEP_OPENS`, by which `isFilingStep` tells it
 * from every other step, and that of `keeps` with
 * `shared/finding-step.ts#KEPT_OPENS`. A delegated merge waits for neither.
 */
export function putOffSteps(round: number, settled: readonly Omit<Settled, "grounds">[], findings: readonly Pick<Finding, "number" | "heading">[], record: string, branch: string): { files: PutOffStep | null; keeps: PutOffStep | null } {
  const putOff = settled.filter(({ settles }) => settles === FOLLOW_UP);
  const names = (of: typeof putOff): string => listedWords(of.map(({ finding }) => named(round, finding)));
  const headings = (of: typeof putOff): string => of.map(({ finding }) => `${named(round, finding)}, ${JSON.stringify(findings.find(({ number }) => number === finding)?.heading ?? "")}`).join("; ");
  const each = (of: typeof putOff): string => (of.length === 1 ? "the finding" : "each finding");
  const said = (of: typeof putOff): string => of.map(({ finding, costs, costsWhy }) => `${named(round, finding)} ${costs === undefined ? "with no word" : `\`${costs}\``}${costsWhy === undefined ? "" : `: ${costsWhy}`}`).join("; ");
  const filed = putOff.filter(({ costs }) => costs !== "convenience");
  const kept = putOff.filter(({ costs }) => costs === "convenience");
  const warns = publicWarning(filed.flatMap(({ finding, costs }) => (costs === "exposes" ? [named(round, finding)] : [])));
  return {
    files:
      filed.length === 0
        ? null
        : {
            does: `${FILING_STEP_OPENS} of round ${String(round)} that goes to one: ${names(filed)}.`,
            how: `${warns === "" ? "For" : `${warns}Otherwise, for`} ${each(filed)}, file an issue in the repository from its section of \`${record}\` on the branch \`${branch}\`, which the issue names, and which stands on the base once the pull request merged, with the finding's heading as its title: ${headings(filed)}. Then mark this step taken.`,
            grounds: `An open \`should\` is put off where its fix is not small, or once the rounds stop fixing every finding, and goes to an issue unless the orchestrator said that it costs a \`convenience\`. Filing an issue leaves the machine, which is the person's (docs/architecture.md, "Code runs the order, the orchestrator judges"). The orchestrator on what ${each(filed)} costs a person: ${said(filed)}`,
          },
    keeps:
      kept.length === 0
        ? null
        : {
            does: `${KEPT_OPENS}each open \`should\` of round ${String(round)} that costs a convenience: ${names(kept)}.`,
            how: `Read ${each(kept)} in its section of \`${record}\` on the branch \`${branch}\`: ${headings(kept)}. A settle after the merge can remove the record from the base, and git's history then keeps it. File an issue for any you want done, and mark this step taken once you have read it.`,
            grounds: `Owlery sorted ${each(kept)} to the list on the word of the orchestrator on what it costs a person: ${said(kept)}`,
          },
  };
}
