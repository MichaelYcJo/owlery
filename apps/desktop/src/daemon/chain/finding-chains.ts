// The chains of findings a work item's round records make, which decide
// where the review rounds stop fixing every finding (issue #801): back from
// an open finding of a round, a run takes at each finding the earlier
// finding its `reopens:` line or its `recurs:` line names, as
// `round-<N>#<n>`. The proofer writes both lines
// (`role-bundle/skills/code-review/SKILL.md` *Earlier rounds*), so this
// reading takes them exactly and guesses nothing from a finding's words. A
// finding located in the work item's records alone is passed over and not
// counted, since the next fix pass corrects the records at every place that
// states the fact (issue #236). A `regression:` line, a `confirms:` line and
// a finding's kind join nothing.
//
// An open finding is at a chain's third finding where its longest run counts
// three or more: then the daemon's chain records that the rounds are not
// converging without asking the orchestrator (`step.ts#gateBefore`), and a
// pane's `owed` names the chain (`chain-command-stages.ts#owed`). One at its
// second finding is named in the fix pass's prompt
// (`prompts.ts#fixPassPrompt`). It reads the records the standing holds and
// no file, and keeps nothing: each step reads it again from the committed
// records. `recurrences.ts` answers another question, the units a fix pass
// owes whole, and follows `recurs:` lines alone.
import type { Finding } from "../round-record";
import { type RoundStanding, inFolder } from "./step";

/**
 * One open finding's longest chain: its number, the chain's findings oldest
 * first as `round-<N>#<n>`, those counted and the open finding last, and how
 * many of them count. The open finding is named last even where it is
 * located in the records alone and so not counted, since the chain stands
 * for it.
 */
export interface FindingChain {
  finding: number;
  findings: string[];
  counts: number;
}

/** A finding of round `round` as a record names it: `round-<N>#<n>`. */
function named(round: number, finding: number): string {
  return `round-${String(round)}#${String(finding)}`;
}

/**
 * Whether a finding is located in the work item's records alone: its
 * `location:` lines or its close block's name a path, and each such path
 * stands in the work item's directory `directory`, as the pull request check
 * reads it (`chain_check.py#located_in_records`). Such a finding counts in no
 * chain, and an open `should` so located is given to the fix pass with no
 * judgment (`should-weighing.ts#weighingSplit`).
 */
export function inRecordsAlone(finding: Pick<Finding, "located" | "close">, directory: string): boolean {
  const located = [...finding.located, ...(finding.close?.located ?? [])];
  return located.length > 0 && located.every((path) => inFolder(path, directory));
}

/**
 * The findings counted on the longest run back from a finding of round
 * `round`, the finding itself among them where it counts, oldest first. A
 * reference that names a round not earlier than `round`, a round no record
 * holds, or a finding that record does not hold ends the run; the reader
 * takes no `reopens:` or `recurs:` line that names a round alone. Where the `reopens:` run and the
 * `recurs:` run are as long, the `reopens:` run is taken. Each step goes to
 * an earlier round, so no run loops.
 */
function runBack(rounds: readonly RoundStanding[], round: number, finding: Finding, directory: string, known: Map<string, string[]>): string[] {
  const name = named(round, finding.number);
  const held = known.get(name);
  if (held !== undefined) return held;
  let longest: string[] = [];
  for (const reference of [finding.reopens, finding.recurs]) {
    if (reference === null || reference.finding === null || reference.round >= round) continue;
    const earlier = rounds.find((each) => each.round === reference.round)?.findings.find((each) => each.number === reference.finding);
    if (earlier === undefined) continue;
    const run = runBack(rounds, reference.round, earlier, directory, known);
    if (run.length > longest.length) longest = run;
  }
  const run = inRecordsAlone(finding, directory) ? longest : [...longest, name];
  known.set(name, run);
  return run;
}

/**
 * The chain of each open finding of round `round`'s record that `open`
 * names, in the order of their numbers. `rounds` are the work item's round
 * records, the lowest round first, and `directory` is the work item's
 * directory from the worktree's top. A finding `open` names that the record
 * does not hold is left out.
 */
export function chainsOf(rounds: readonly RoundStanding[], round: number, open: readonly number[], directory: string): FindingChain[] {
  const findings = rounds.find((each) => each.round === round)?.findings ?? [];
  const known = new Map<string, string[]>();
  return findings
    .filter((finding) => open.includes(finding.number))
    .sort((a, b) => a.number - b.number)
    .map((finding) => {
      const run = runBack(rounds, round, finding, directory, known);
      const name = named(round, finding.number);
      return { finding: finding.number, findings: run.at(-1) === name ? run : [...run, name], counts: run.length };
    });
}

/** The chains whose open finding is at their third finding: three findings or more counted. */
export function atThird(chains: readonly FindingChain[]): FindingChain[] {
  return chains.filter(({ counts }) => counts >= 3);
}

/** The chains whose open finding is at their second finding: two findings counted. */
export function atSecond(chains: readonly FindingChain[]): FindingChain[] {
  return chains.filter(({ counts }) => counts === 2);
}

/** The chains as a line names them: each chain's findings oldest first, joined by `, `, and the chains joined by `; `. */
export function chainsSaid(chains: readonly FindingChain[]): string {
  return chains.map(({ findings }) => findings.join(", ")).join("; ");
}

/** The `grounds:` line of the daemon's own decision that the rounds are not converging after round `round`: each chain at its third finding, its findings oldest first. */
export function unconvergedGrounds(round: number, chains: readonly FindingChain[]): string {
  const one = chains.length === 1;
  return `Owlery counted the chains of findings joined by \`reopens:\` and \`recurs:\` lines, and ${one ? "an open finding" : "open findings"} of round ${String(round)} ${one ? "stands" : "stand"} at a chain's third finding: ${chainsSaid(chains)}.`;
}
