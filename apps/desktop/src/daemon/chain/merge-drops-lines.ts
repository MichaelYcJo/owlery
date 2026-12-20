// What a round's prompt says of the runs of lines each merge among its
// commits dropped (`frame/design.md` *Scope* item 4 of #825, A8 to A11):
// under each merge that dropped a run, each run as the chain command's
// `drops` names it, with its path, its lines' numbers in the merged commit's
// file, its lines and the commits that added them, and the merge commit's
// message, where the resolver says where each run went. The proofer judges
// each run against that message and the head; no code reads the message, and
// a named run is no finding by itself. A path the reading cannot read, and a
// merge whose runs cannot be read, are named with the command that shows
// them. A merge that dropped nothing gives no line. The round's stage reads
// the runs (`build-stages.ts#roundStage`) and the prompt places these lines
// (`prompts.ts#roundPrompt`).
import { shellQuote } from "../hooks";
import type { Drops, PathNotRead } from "../merge-drops";
import { listedWords } from "./says";

/** A merge among a round's commits, whole, with what it dropped (`merge-drops.ts#mergeDrops`) and its commit's message as git gives it. */
export interface MergeDropped {
  merge: string;
  message: string;
  drops: Drops;
}

/** How many lines of one run the prompt quotes. A longer run's other lines are left out with their count, and its path, its lines' numbers and its commits stay. */
export const RUN_LINES_QUOTED = 40;

/** What opens the lines, and asks the proofer to judge each run: what a run is, where its resolver's account stands, and what a finding is. */
export const DROPS_OPEN =
  "Merges among these commits dropped lines that the side they merged inserted. Each run below is a run of consecutive lines the merged commit inserted since the commit the two sides last shared that the merge's result does not hold, numbered in the merged commit's file, with each commit of the merged side that added one of its lines. Where each run went is the resolver's to say, in the merge commit's message quoted above its runs. Judge each run against that message and the head: a run the head holds nowhere, and that the message does not say was dropped on purpose, is a finding.";

/** The command that shows a merge's resolution, or one path of it, as the proofer reads what the reading could not. */
const remergeDiff = (merge: string, path?: string): string => `\`git show --remerge-diff ${merge}${path === undefined ? "" : ` -- ${shellQuote(path)}`}\``;

/** A run's line numbers as a sentence names them. */
const numbered = (first: number, last: number): string => (first === last ? `line ${String(first)}` : `lines ${String(first)} to ${String(last)}`);

/** Why a path was not read, as the line under its merge says it. */
const NOT_READ: Readonly<Record<PathNotRead["why"], string>> = {
  "in neither side": "neither the commit the two sides last shared nor the merged commit holds it, as a path the branch added or renamed",
  "no lines": "git prints no lines for its content, as for a binary file",
};

/** The lines under one merge that dropped a run, holds a path not read, or cannot be read. */
function mergeLines({ merge, message, drops }: MergeDropped): string[] {
  const short = `\`${merge.slice(0, 7)}\``;
  if (drops.why !== null) return [`- merge ${short}: its dropped runs cannot be read (${drops.why}). Read what its resolution changed with ${remergeDiff(merge)}.`];
  const quoted = message.replace(/\s+$/u, "");
  const lines = [quoted === "" ? `- merge ${short}, of \`${(drops.merged ?? "").slice(0, 7)}\`, whose message is empty` : `- merge ${short}, of \`${(drops.merged ?? "").slice(0, 7)}\`, whose message reads:`, ...(quoted === "" ? [] : quoted.split("\n").map((line) => `  > ${line}`.trimEnd()))];
  for (const run of drops.runs) {
    const by = run.commits.length === 0 ? "" : `, added by ${listedWords(run.commits.map((commit) => `\`${commit.slice(0, 7)}\``))}`;
    const left = run.lines.length - RUN_LINES_QUOTED;
    lines.push(`  - \`${run.path}\`, ${numbered(run.first, run.last)}${by}:`, ...run.lines.slice(0, RUN_LINES_QUOTED).map((line) => `    | ${line}`), ...(left > 0 ? [`    (and ${String(left)} more ${left === 1 ? "line" : "lines"} of the run, left out here)`] : []));
  }
  for (const { path, why } of drops.notRead) lines.push(`  - \`${path}\` was not read: ${NOT_READ[why]}. Read it with ${remergeDiff(merge, path)}.`);
  return lines;
}

/**
 * The lines a round's prompt holds of the runs `dropped` names: `DROPS_OPEN`,
 * then each merge that dropped a run, holds a path not read or cannot be
 * read, in the order given, with its lines, and an empty line after them.
 * None where no merge given did any of these, so a round whose merges
 * dropped nothing holds no line of this work.
 */
export function droppedLines(dropped: readonly MergeDropped[]): string[] {
  const named = dropped.filter(({ drops }) => drops.why !== null || drops.runs.length > 0 || drops.notRead.length > 0);
  if (named.length === 0) return [];
  return [DROPS_OPEN, ...named.flatMap(mergeLines), ""];
}
