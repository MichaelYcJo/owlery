// A review round whose two open `should` findings a weighing put off, in the
// records Owlery's own writers make of it: the first `exposes` something, and
// the second `loses` something. The cases of each text that can be public
// (`src/daemon/withheld-findings.ts`) read it, so each of them names what the
// text may not say by `HIDDEN` and what it says of both by `PUT_OFF_LINES`.
import { weighingDecided } from "../src/daemon/chain/should-weighing";
import { settlementGrounds, withSettlementCloses } from "../src/daemon/chain/settlement";
import type { Settled } from "../src/daemon/chain/step";
import { withDecision } from "../src/daemon/decision-record-text";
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
export function putOffTexts(round: number, heading: string, target: string): { record: string; decisions: string } {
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
