// What a finding of a review round costs a person once a judgment puts it
// off, a `should` as `follow-up` and another as `defer`, as the orchestrator
// says it in one word of `record-blocks.ts#COSTS`: the `costs:` line each
// prompt that puts a finding off asks for, the word read out of an answer,
// and the prompt that asks for the costs alone, where Owlery put the
// findings off with nothing left to judge of them. The word sorts a
// `follow-up` into its step, and `exposes` keeps the words on a finding of
// either value out of a public text (`../withheld-findings.ts`). A
// `convenience` is kept in the work item's list, and each other word files
// an issue, as for a finding met outside the work item (`met-findings.ts`);
// so does a finding whose cost nobody said, since what nobody weighed is not
// dropped (`settlement.ts#putOffSteps`). A cost Owlery cannot read is one
// nobody said, so no answer fails a stage over the cost of a finding Owlery
// put off. A weighing's block holds the word on the fix too, so one the
// reader refuses fails its stage (`should-weighing.ts#weighingOf`).
// This module starts no process and reads no file.
import { RECORD_FILE } from "../decision-record";
import { stripped } from "../markdown-walk";
import { type Block, COSTS, type Cost, SETTLEMENT_BLOCK, field } from "../record-blocks";
import { answerText } from "./answer-blocks";
import { blocksRead } from "./answers";
import { type StagePrompt, openingLine } from "./prompts";
import { FRAME_FOLDER, PHASES_FOLDER, roundFile } from "./record-names";
import { listed } from "./says";
import type { Settled } from "./step";

/** The `costs:` line of the block a prompt asks for, whose `costs:` value it opens with `when`, as `under follow-up alone, `. */
export function costsLine(when = ""): string {
  return `costs: <${when}what the finding costs a person who meets it as it stands, in one word as contract rule 25 says them: ${COSTS.slice(0, -1).join(", ")} or ${COSTS.at(-1) ?? ""}>`;
}

/** What a prompt says of the grounds of a finding it lets the orchestrator put off, which a public text may hold (`../withheld-findings.ts`). */
export const GROUNDS_KEEP = "where the finding costs `exposes`, name in the grounds neither what it exposes nor how one reaches it, since the pull request that shows them may be public";

/** What a prompt says Owlery leaves the person for the findings put off, as the half of a sentence. */
export const LEFT_BY_COST = "leaves the person one step that files an issue for each, but for those that cost a `convenience`, which a step of their own keeps in the work item's list";

/** A `costs:` value that says `exposes` in any spelling that keeps its root, as `Exposes`, "`exposes`" or `exposes, loses`. */
const EXPOSES = /expos/iu;

/**
 * The cost a block says, or undefined where it holds no `costs:` line, more
 * than one, or one that reads another word. `exposes` alone is read in any
 * spelling, and beside another word or line: it keeps the words on the finding
 * out of a public text (`../withheld-findings.ts`), so a mark that was meant
 * and is missed would post them.
 */
export function costOf(block: Block): Cost | undefined {
  const said = block.fields.get("costs:") ?? [];
  if (said.some(({ value }) => EXPOSES.test(value))) return "exposes";
  return said.length === 1 ? COSTS.find((word) => word === stripped(said[0]?.value ?? "")) : undefined;
}

/** The opening line of each block of the answer that says `exposes` at or below its `costs:` line, read from the lines as they stand, so a block the reader refuses and one of two that name a finding are among them. */
function exposed(answer: string): string[] {
  return answerText(answer).blocks.flatMap(({ lines: [opens = "", ...under] }) => {
    const from = under.findIndex((line) => line.trimStart().startsWith("costs:"));
    return from !== -1 && under.slice(from).some((line) => EXPOSES.test(line)) ? [stripped(opens)] : [];
  });
}

/** What the grounds of a finding Owlery put off itself end with: that it is the person's, and by what it is sorted. */
export const PUT_OFF_SAYS = "Owlery leaves it to the person, sorted by what it costs.";

/**
 * The findings Owlery put off, `putOff`, each with the cost that a
 * `settles: <finding> follow-up` block of the answer says, and why. One comes
 * back as it was given where Owlery cannot read what it costs: the answer
 * holds no such block for it, more than one, or one that says no cost, or the
 * reader refuses the block, but for a finding that any such block says
 * `exposes` of (`exposed`). A block that names another finding or another
 * value is passed over, so nothing of an answer is refused here. The
 * finding's own grounds stay as they were: a pull request's body holds those of
 * each finding it does not withhold (`../withheld-findings.ts`), and why it
 * costs what it does may tell of a hole nobody has mended, so the steps alone
 * hold that.
 */
export function costed(answer: string, putOff: readonly Settled[]): Settled[] {
  const { blocks } = blocksRead(answer, SETTLEMENT_BLOCK, "its costs");
  const marks = exposed(answer);
  return putOff.map((settled) => {
    const [block, second] = blocks.filter((each) => {
      const { finding, settles } = field(each, "settles:")?.groups ?? {};
      return Number(finding) === settled.finding && settles === "follow-up";
    });
    const exposes = marks.includes(`settles: ${String(settled.finding)} follow-up`);
    const costs = exposes ? "exposes" : block === undefined || second !== undefined ? undefined : costOf(block);
    const why = second !== undefined && costOf(second) === "exposes" ? second : block;
    return costs === undefined ? settled : { ...settled, costs, ...(why === undefined ? {} : { costsWhy: field(why, "grounds:")?.value ?? "" }) };
  });
}

/**
 * The prompt that asks the orchestrator what each finding Owlery put off
 * costs, and nothing else: the round, the work item's worktree and
 * directory, the round's record with the findings, `putOff`, the folders of
 * the frame and of the phase records, the path of the record of decisions
 * where one stands, why Owlery put them off, by whether it settled the round
 * (`settles`) or weighed it, and the form of the answer, read by
 * `costed`. Its first line is that of no weighing and of no settlement,
 * and no line of it opens with a number and a full stop, as a question of a
 * ruling's does.
 */
export function costsPrompt(given: { round: number; worktree: string; directory: string; putOff: readonly number[]; settles: boolean; decisions: boolean }): StagePrompt {
  const { directory, putOff } = given;
  const one = putOff.length === 1;
  const shown = [
    openingLine(`The cost of what Owlery put off after review round ${String(given.round)} of the work item \`${directory.slice(directory.lastIndexOf("/") + 1)}\``, given.worktree),
    "",
    `- The work item's directory: \`${directory}\``,
    `- The round's record: \`${directory}/trail/rounds/${roundFile(given.round)}\`, whose open \`should\` ${one ? "finding Owlery put off is" : "findings Owlery put off are"} ${listed(putOff)}`,
    `- The frame and the phase records, where they stand: \`${directory}/${FRAME_FOLDER}/\`, \`${directory}/${PHASES_FOLDER}/\``,
    ...(given.decisions ? [`- The decisions and the answers to hold to: \`${directory}/${RECORD_FILE}\``] : []),
    "",
    `The round leaves no other finding open${given.settles ? ", and the rounds have stopped fixing every finding" : ", and the work item's route takes no inspection, so every fix would owe a review round"}. So Owlery put ${one ? "it" : "each"} off as \`follow-up\` itself, and no fix pass takes ${one ? "it" : "them"}.`,
    "",
    `Say from the code what ${one ? "it" : "each"} costs. Your answer holds one \`aicd\` block for each finding, written so:`,
    "",
    "```aicd",
    "settles: <the finding's number> follow-up",
    "grounds: <on one line: what happens to that person, and where the code shows it>",
    costsLine(),
    "```",
    "",
    "A `met:` block for each finding you met outside the work item may stand beside them (contract rule 25).",
    "",
    `Owlery records what it put off as one decision made without asking, closes each finding \`deferred decision <id>\` in the round's record, and ${LEFT_BY_COST}. Write no file and run no command: read the files of that worktree.`,
    "",
  ].join("\n");
  return { shown, diff: "" };
}
