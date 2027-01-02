// A review round whose two open `should` findings a weighing put off, in the
// records Owlery's own writers make of it: the first `exposes` something, and
// the second `loses` something. The cases of each text that can be public
// (`src/daemon/withheld-findings.ts`) read it, so each of them names what the
// text may not say by `HIDDEN` and what it says of both by `PUT_OFF_LINES`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { weighingDecided } from "../src/daemon/chain/own-lines";
import { settlementGrounds, withSettlementCloses } from "../src/daemon/chain/settlement";
import type { Settled } from "../src/daemon/chain/step";
import { stageRulingGrounds } from "../src/daemon/chain/stage-rulings";
import { withAnswer, withAnsweredQuestion, withBatchQuestion, withDecision, withReturned, withReversal, withStageQuestion, withStep } from "../src/daemon/decision-record-text";
import { returnedGrounds } from "../src/shared/returned-step";
import { closeBlock, linedRecord } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";

/** The words that lead to the first finding: of its title, its place and its grounds. */
export const HIDDEN = ["address bar", "secrets.txt", "?key="];

/** The two findings' lines of an inspection sheet posted by a text that may be public, whose decision has the id 1. */
export const PUT_OFF_LINES = ["- 1. This finding is put off to the person, who reads it in Owlery. should. Deferred to `decision 1`.", "- 2. The greeting of line 2 misses its full stop. `feature.txt:2`. should. Deferred to `decision 1`."];

/** The grounds of the decision that put them off, as such a text gives them for round `round`. */
export const putOffGrounds = (round: number): string => `round-${String(round)}#1: put off to the person, who reads it in Owlery; round-${String(round)}#2: Its fix needs a stored field.`;

const WEIGHED: Settled[] = [
  { finding: 1, settles: "follow-up", grounds: "Its fix needs a route of its own, since `?key=` reads the token back.", costs: "exposes" },
  { finding: 2, settles: "follow-up", grounds: "Its fix needs a stored field.", costs: "loses" },
];

/** The texts of the round's record, with both findings closed to the decision 1, and of a `decisions.md` that holds that decision alone. */
function putOffTexts(round: number, heading: string, target: string): { record: string; decisions: string } {
  const open = linedRecord(heading, target, [1, 2], { should: [1, 2] }).replace("### 1. The greeting of line 1 misses its full stop", "### 1. The token stands in the address bar").replaceAll("feature.txt:1`", "secrets.txt:1`");
  return {
    record: withSettlementCloses(open, WEIGHED, "the weighing's")(1),
    decisions: withDecision("# Decisions and questions\n", { kind: "route", decided: weighingDecided(round, WEIGHED), grounds: settlementGrounds(round, WEIGHED), by: "orchestrator" }),
  };
}

/** Writes those two texts into the work item's directory of the folder, which holds no `decisions.md`, and commits them. Gives the record's path. */
export function commitPutOff(folder: string, directory: string, round: number, target: string): string {
  const { record, decisions } = putOffTexts(round, `# Review round ${String(round)}: ${directory.slice(directory.lastIndexOf("/") + 1)}`, target);
  const path = `${directory}/trail/rounds/round-${String(round)}.md`;
  write(folder, path, record);
  write(folder, `${directory}/decisions.md`, decisions);
  commitAll(folder, `chore: record the weighing of round ${String(round)}`);
  return path;
}

/** Commits round `round` with one finding that `reopens:` the first of round `earlier`, fixed by the commit given. */
export function commitMended(folder: string, directory: string, round: number, earlier: number, target: string, fix: string): void {
  const text = linedRecord(`# Review round ${String(round)}: ${directory.slice(directory.lastIndexOf("/") + 1)}`, target, [1], { lines: { 1: `reopens: round-${String(earlier)}#1` } });
  const end = "finding 1 leaves a sentence with no end.\n";
  write(folder, `${directory}/trail/rounds/round-${String(round)}.md`, text.replace(end, `${end}${closeBlock(`fixed ${fix}`)}`));
  commitAll(folder, `chore: record review round ${String(round)}`);
}

/** The words on the withheld finding each record of `commitToldEverywhere` holds, one for each place a role or a person writes one, so that a text that says one names the place it came from. */
export const PLANTED = /planted-[a-z-]+/gu;

/** The words of one place. */
const planted = (place: string): string => `planted-${place}`;

/**
 * Writes one work item in which a role or a person tells of a finding put off
 * as `exposes`, round 1's first, in every record they write, and commits it:
 * the round's own record and another finding's words, the weighing and the
 * person's reversal of it, decisions, a fold, a step, questions of a stage
 * with their rulings where either of the two alone names the finding, a
 * question of the batch and its answer, a row of the frame's questions, a
 * phase of the plan, the changelog and the closing memo. No words name the
 * finding but those that have to, since a text that says a word of any other
 * was given it by a record read past the one that withholds. Round `round` is
 * the one finding's record, and its other finding stands open to no one.
 */
export function commitToldEverywhere(folder: string, directory: string, target: string): void {
  const name = directory.slice(directory.lastIndexOf("/") + 1);
  const { record, decisions } = putOffTexts(1, `# Review round 1: ${name}`, target);
  write(
    folder,
    `${directory}/trail/rounds/round-1.md`,
    record
      .replace("The token stands in the address bar", `The ${planted("title")} stands open`)
      .replaceAll("secrets.txt", `${planted("place")}.txt`)
      .replace("### 2. The greeting of line 2 misses its full stop", `### 2. The ${planted("other-title")} beside round-1#1 is open too`),
  );
  const role = { by: "orchestrator" };
  const asked = { by: "crafter" as const, at: { stage: "round" as const, number: 1 }, grounds: "The frame names none.", options: [], default: null };
  let text = decisions.replace("since `?key=` reads the token back", planted("grounds"));
  const steps: ((held: string) => string)[] = [
    (held) => withDecision(held, { kind: "chosen", decided: `The ${planted("decided")} stays.`, grounds: "round-1#1 needs it.", heavy: `Whoever has the ${planted("heavy")} gets in.`, ...role }),
    (held) => withDecision(held, { kind: "fold", decided: "Finding 1 of round 1 changes the design, so the framer reframes it.", grounds: `The ${planted("fold")} is the design's.`, ...role }),
    (held) => withStep(held, { does: `Turn the ${planted("does")} off.`, how: `Open ${planted("how")}.`, grounds: "round-1#1 answers until then.", by: "crafter" }),
    // A question that names the finding, whose ruling does not.
    (held) => withStageQuestion(held, { ...asked, asks: `Does round-1#1 keep the ${planted("asks")}?`, options: [{ label: planted("label"), implies: planted("implies") }, { label: "No", implies: "It goes." }], default: planted("label") }),
    (held) => withDecision(held, { kind: "chosen", decided: `It keeps the ${planted("ruled")}.`, grounds: stageRulingGrounds(5, "No policy says so."), ...role }),
    // A question that does not, whose ruling's grounds do.
    (held) => withStageQuestion(held, { ...asked, asks: `Which store holds the ${planted("asks-alone")}?` }),
    (held) => withDecision(held, { kind: "chosen", decided: `The ${planted("ruled-alone")} file.`, grounds: stageRulingGrounds(7, "round-1#1 reads it."), ...role }),
    (held) => withAnswer(withBatchQuestion(held, { asks: `May the ${planted("batch")} stand?`, grounds: "round-1#1 is put off.", by: "orchestrator", options: [{ label: planted("batch-label"), implies: "It stays." }, { label: "No", implies: "It goes." }], default: "No" }), 9, `Yes, ${planted("answer")}.`),
    (held) => withStageQuestion(held, { ...asked, asks: `Who closes the ${planted("asks-settle")}?` }),
    (held) => withAnsweredQuestion(held, { asks: `Who closes the ${planted("asks-settle")}?`, grounds: stageRulingGrounds(10, "the person answered round-1#1 at a settle.") }, `The ${planted("settle-answer")} owner.`),
    (held) => withReturned(withReversal(withDecision(held, { kind: "default", decided: "No signature.", grounds: "None asked.", ...role }), 12, `Mend round-1#1 by the ${planted("reversal")} key.`), 12, `The ${planted("why-not")} key is none.`),
    (held) => withStep(held, { does: `Hand over the ${planted("returned")} key.`, how: `In ${planted("returned-how")}.`, grounds: returnedGrounds(12, "no key."), by: "crafter" }),
  ];
  for (const step of steps) text = step(text);
  write(folder, `${directory}/decisions.md`, text);
  const table = ["| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|"];
  write(folder, `${directory}/frame/questions.md`, ["# Questions for the planner: x", "", ...table, `| Q1 | The ${planted("row")} | Does round-1#1 stay? | a person | **${planted("row-option")}** / **No** | **No** | answered: **${planted("row-answer")}** |`, ""].join("\n"));
  write(folder, `${directory}/changelog.md`, ["# Changelog: the greeting ends", "", "- The greeting ends with a full stop.", `- The ${planted("list-item")} of round-1#1 stays.`, "", `  It reads the ${planted("list-held")} back.`, "", "## The door", "", `One comes to it by the ${planted("section")}.`, "", "It is round-1#1.", "", `### By ${planted("under-section")}`, "", "Open it.", "", "## The page", "", "The page greets.", ""].join("\n"));
  write(folder, `${directory}/gaps.md`, ["# Closing memo: x", "", "```aicd", "unverified: 1", `item: round-1#1 opens the ${planted("memo")}.`, "answerer: a later part: once the first one merged", "state: open", "```", ""].join("\n"));
  commitAll(folder, "chore: record the round and what the roles said of it");
}

/** A word on the finding in a line of the newest verdict and of the newest gate run, in the reason of an earlier verdict, and in a line of the closing memo that does not read, written into the records that stand and committed. */
export function commitToldBlocks(folder: string, directory: string): void {
  const told = (path: string, line: RegExp, by: string): void => write(folder, `${directory}/${path}`, readFileSync(join(folder, directory, path), "utf8").replace(line, by));
  const before = `\`\`\`aicd\ntarget: ${"c".repeat(40)} against main\nVerdict: withheld reason: round-1#1 opens the ${planted("withheld")}.\n\`\`\`\n\n`;
  told("inspection.md", /^```aicd$/mu, `${before}$&`);
  told("inspection.md", /^model: .*$/mu, `model: owl ${planted("verdict")} of round-1#1`);
  told("trail/gate.md", /^run: .*$/mu, `$&\non-base: \`${planted("gate")} of round-1#1\``);
  told("gaps.md", /^state: open$/mu, `state: round-1#1 by the ${planted("memo-state")}`);
  commitAll(folder, "chore: name the finding in the blocks");
}

/** The person's reversal of the weighing that put the finding off, written and committed, in words that do not name it. */
export function commitReversedWeighing(folder: string, directory: string): void {
  const path = `${directory}/decisions.md`;
  write(folder, path, withReversal(readFileSync(join(folder, path), "utf8"), 1, `Close the ${planted("weighing-reversal")} now.`));
  commitAll(folder, "chore: record the person's reversal");
}
