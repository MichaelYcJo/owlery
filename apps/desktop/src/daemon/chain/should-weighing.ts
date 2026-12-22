// The weighing of a round's open `should` findings, before the fix pass on
// its record and while the rounds go on: which of them the pass fixes and
// which go to a follow-up issue, since a round is then owed only by a fix
// that was made and is not small (issue #1790). It holds the orchestrator's
// prompt (`weighingPrompt`), the reading of its answer (`weighingOf`) and
// what the daemon records of it: one decision (`weighingDecided`), read back
// by `weighingsOf`. The decision's grounds, the close block of each finding
// sent to a follow-up issue, the step that files those issues and whether
// the decision stands at the head are the settlement's own
// (`settlement.ts#settlementGrounds`, `#withSettlementCloses`,
// `#followUpStep`, `#settlementStands`), since a weighing has a settlement's
// shape. A weighing is no settlement: its decision has a sentence of its
// own, so it ends no round. The order that owes it stands in
// `step.ts#gateBefore`, and the run of its stage in
// `daemon-chain-run.ts#ChainRunSubject.runWeighing`. This module starts no
// process and reads no file.
import { RECORD_FILE } from "../decision-record";
import type { DecisionBlock } from "../decision-record-text";
import { SETTLEMENT_BLOCK, field } from "../record-blocks";
import { SMALL_CHANGE_KEY, type SmallChangeBound } from "../small-change";
import { blocksOf } from "./answers";
import { type StagePrompt, openingLine } from "./prompts";
import { FRAME_FOLDER, PHASES_FOLDER, roundFile } from "./record-names";
import { ChainStop, listed } from "./says";
import { settledItems, settlementsBy } from "./settlement";
import type { Settled, Settles, Weighing } from "./step";

/** The values a weighing answers, in the order its prompt names them: fixed by the fix pass, or sent to a follow-up issue the person files. */
export const WEIGHS: readonly Settles[] = ["fix", "follow-up"];

/** What the prompt says of when a fix owes a round: always where the route takes no inspection, and always outside the work item's directory where the key does not read, and otherwise where the whole pass is not small by the key's bound, which it names wherever the key reads. */
function roundSays(inspects: boolean, bound: SmallChangeBound, others: readonly number[]): string {
  if (bound.lines === null) return `Every fix${inspects ? " outside the work item's directory" : ""} owes a review round, since no fix is small by count: ${bound.why}.`;
  const small = `change one path or none outside the tests and the work item's directory, with fewer than ${String(bound.lines)} added and deleted lines in it`;
  if (!inspects) return `The work item's route takes no inspection, so no inspector confirms a small fix, and every fix owes a review round. By the count of \`${SMALL_CHANGE_KEY}\`, the commits of a small fix together ${small}.`;
  const sum = others.length === 0 ? "the fixes of the findings you answer `fix`" : "the fixes of the other open findings and of those you answer `fix`";
  return `A fix pass owes no review round where it is small: by the count of \`${SMALL_CHANGE_KEY}\`, its commits together ${small}. So weigh the sum of ${sum}.`;
}

/**
 * The prompt of the orchestrator's weighing of a round's open `should`
 * findings: the round, the work item's worktree and directory, the path of
 * every round record, the round's record with the findings it weighs,
 * `asked`, and the round's other open findings, `others`, which the fix pass
 * takes whatever it answers, the folders of the frame and of the phase
 * records, the path of the record of decisions where one stands, when a fix
 * owes a round, by whether the route takes an inspection (`inspects`) and by
 * the bound of a small change (`bound`), and the form of the answer, read by
 * `weighingOf`. No line of it opens with a number and a full stop, as a
 * question of a ruling's does.
 */
export function weighingPrompt(given: { round: number; worktree: string; directory: string; rounds: readonly number[]; asked: readonly number[]; others: readonly number[]; inspects: boolean; bound: SmallChangeBound; decisions: boolean }): StagePrompt {
  const { round, directory, asked, others } = given;
  const rounds = `${directory}/trail/rounds`;
  const one = asked.length === 1;
  const shown = [
    openingLine(`The weighing after review round ${String(round)} of the work item \`${directory.slice(directory.lastIndexOf("/") + 1)}\``, given.worktree),
    "",
    `- The work item's directory: \`${directory}\``,
    `- The round records, the oldest first, each fix pass's answer in their close blocks: ${given.rounds.map((each) => `\`${rounds}/${roundFile(each)}\``).join(", ")}`,
    `- The round's record: \`${rounds}/${roundFile(round)}\`, whose open \`should\` ${one ? "finding you weigh is" : "findings you weigh are"} ${listed(asked)}`,
    ...(others.length === 0 ? [] : [`- Its other open ${others.length === 1 ? "finding" : "findings"}, which the fix pass takes whatever you answer: ${listed(others)}`]),
    `- The frame and the phase records, where they stand: \`${directory}/${FRAME_FOLDER}/\`, \`${directory}/${PHASES_FOLDER}/\``,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${directory}/${RECORD_FILE}\``] : []),
    "",
    roundSays(given.inspects, given.bound, others),
    "",
    `Weigh each of those \`should\` findings by the rule of your definition, as \`fix\` or \`follow-up\`. Your answer holds one \`aicd\` block for each, written so:`,
    "",
    "```aicd",
    `settles: <the finding's number> <${WEIGHS.join(" or ")}>`,
    "grounds: <on one line: under fix, how the finding is fixed and why that fix buys no round of its own; under follow-up, what its fix would take and which clause of a small change it does not meet>",
    "```",
    "",
    "Owlery records your weighing as one decision made without asking. It closes each `follow-up` finding `deferred decision <id>` in the round's record and leaves the person one step that files a follow-up issue for each, and the fix pass takes each `fix` finding. Write no file and run no command: read the files of that worktree.",
    "",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The orchestrator's weighing of the open `should` findings `asked`, from
 * its answer's `settles:` blocks, the lowest finding first. It throws a
 * `ChainStop` where the reader refuses such a block, where a block weighs a
 * finding as a value none of `WEIGHS`, where two weigh one finding, where
 * one weighs a finding that is not among `asked`, and where a finding of
 * `asked` is weighed by none.
 */
export function weighingOf(answer: string, asked: readonly number[]): Settled[] {
  const weighed = new Map<number, Settled>();
  for (const block of blocksOf(answer, SETTLEMENT_BLOCK, "its weighing")) {
    const { finding: digits = "", settles: value = "" } = field(block, "settles:")?.groups ?? {};
    const finding = Number(digits);
    const settles = WEIGHS.find((known) => known === value);
    if (settles === undefined) throw new ChainStop(`its answer weighs finding ${digits} as \`${value}\`, and a finding is weighed as \`fix\` or \`follow-up\``);
    if (weighed.has(finding)) throw new ChainStop(`its answer weighs finding ${digits} twice`);
    if (!asked.includes(finding)) throw new ChainStop(`its answer weighs finding ${digits}, and its prompt asks it to weigh ${asked.length === 1 ? "finding" : "findings"} ${listed(asked)} alone`);
    weighed.set(finding, { finding, settles, grounds: field(block, "grounds:")?.value ?? "" });
  }
  const left = asked.filter((finding) => !weighed.has(finding));
  if (left.length > 0) throw new ChainStop(`its answer weighs no ${left.length === 1 ? "finding" : "findings"} ${listed(left)}: no \`aicd\` block of it opens with \`settles: ${String(left[0] ?? 0)} \``);
  return [...weighed.values()].sort((a, b) => a.finding - b.finding);
}

/** What the daemon records of a weighing, as a decision's `decided:` line, which `weighingsOf` reads back: the round and each finding it weighed with its value. No reader of a settlement takes it for one (`settlement.ts#settlementsOf`). */
export function weighingDecided(round: number, weighed: readonly Pick<Settled, "finding" | "settles">[]): string {
  return `Round ${String(round)}'s open \`should\` findings are weighed: ${settledItems(round, weighed)}.`;
}

/** The weighings a record of decisions holds: each decision of the kind `route` whose `decided:` line is in the shape `weighingDecided` writes, each finding of its list named with one of the values of `WEIGHS`, with each finding's grounds, in the record's order. A decision of another sentence is none. */
export function weighingsOf(decisions: readonly Pick<DecisionBlock, "id" | "kind" | "decided" | "grounds">[]): Weighing[] {
  return settlementsBy(/^Round ([1-9][0-9]*)'s open `should` findings are weighed: (.+)\.$/u, decisions).filter(({ settled }) => settled.every(({ settles }) => WEIGHS.includes(settles)));
}
