// What a stage's session left in the work item's records and Owlery has not
// given back yet, and what waits for it (#2037). Three states hold it. Where
// Owlery put nothing back as the stage ended, since the worktree stood
// elsewhere than on the work item's branch or a record could not be put back,
// the stored stage says so (`ChainStage.recordsLeft`) until the chain's next
// start has looked at the records (`cut-commit.ts#finishCut`). So does a stage
// that the daemon's end cut, from the next daemon's start until what its
// session changed is put back and told (`cut-session-records.ts`), before a
// merge too. Where a commit
// of Owlery's that gives a record back is kept (`stage-commit-kept.ts`), the
// worktree can hold that record as the session committed it, once a person
// took Owlery's text out of it again. A word of the person's committed over
// either text would make it theirs, so the word, the change of the route and a
// merge ask here first (`daemon-word.ts`, `daemon-route.ts`,
// `cut-stage-files.ts`). The chain's next start gives the worktree Owlery's
// text of such a record first (`givesWorktree`), and so do each look at what a
// cut stage's session left (`cut-session-records.ts`), whose commit takes the
// record as the worktree holds it, and the act that tells what a stage left once
// the work merged, after which no start comes.
import { lstatSync } from "node:fs";
import { join } from "node:path";
import type { Chain, ChainStage } from "../shared/protocol-chain";
import { stageName } from "./chain/says";
import { uncommittedPaths } from "./commit-reads";
import { ROUTING_FILE } from "./decision-record";
import { type GivenBack, entryText, isFileEntry, stillOwed } from "./given-back";
import { removeRecordFile, writeRecordFile } from "./record-writer";
import { isStage, readKept } from "./stage-commit-kept";

/** What the acts that wait read of a work item. */
interface LeftItem {
  id: number;
  worktree: string;
  chain?: Chain | null;
  pullRequest?: { state: string } | null;
}

/** Whether the chain's next start still has the records to look at, as its newest stage left them. A merged pull request ends it: no start of the chain follows one, and no settle of the records reads the worktree. */
export function recordsLeft({ chain, pullRequest }: Pick<LeftItem, "pullRequest"> & { chain?: { stages: readonly Pick<ChainStage, "recordsLeft">[] } | null }): boolean {
  return chain?.stages.at(-1)?.recordsLeft === true && pullRequest?.state !== "merged";
}

/** Why a commit of the person's word or of their change of the route waits then, as the second half of a sentence. */
export const RECORDS_LEFT_WAITS = "Owlery did not put back what the chain's last stage left in the work item's records, which the chain looks at first when you start it again";

/** What of the stage nothing was put back of, in the words the chain's stop and the refusal of its start say it in. */
export function recordsLeftOf({ kind, round }: Pick<ChainStage, "kind" | "round">): string {
  return `Owlery did not put back what ${stageName(kind, round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase())} left in the work item's records`;
}

/** Why the chain does not start where such a stage left no directory that names the branch, as where its session took the name out of the routing: no read then finds the records to look at. */
export function unplacedSays(branch: string, stage: Pick<ChainStage, "kind" | "round">): string {
  return `The worktree holds no one directory of records that names the branch ${branch}, and ${recordsLeftOf(stage)}: put the work item's ${ROUTING_FILE} right, and start the chain again`;
}

/** What a word of the person's is refused with then, with nothing written. */
export const RECORDS_LEFT_REFUSED = "Nothing was written: Owlery did not put back what the chain's last stage left in the work item's records. Start the chain again, which looks at them first, and then send this again.";

/** Those of the records a kept commit gives back that the worktree holds as the session committed them: the head still owes each, and no change stands over it. */
export async function asCommitted(worktree: string, back: readonly GivenBack[]): Promise<GivenBack[]> {
  const owed = await stillOwed(worktree, back);
  if (owed.length === 0) return [];
  const loose = new Set(await uncommittedPaths(worktree));
  return owed.filter(({ path }) => !loose.has(path));
}

/** Gives the worktree the entry that the head is given back of each of those records it holds as the session committed them, a folder or a file in its place removed, and says whether it gave any. It throws where one cannot be written. */
export async function givesWorktree(worktree: string, back: readonly GivenBack[]): Promise<boolean> {
  const owed = (await asCommitted(worktree, back)).map(({ path, entry }) => ({ file: join(worktree, path), entry }));
  for (const { file, entry } of owed) if (entry === null || lstatSync(file, { throwIfNoEntry: false })?.isFile() === false) removeRecordFile(worktree, file);
  for (const { file, entry } of owed) if (entry !== null && isFileEntry(entry)) writeRecordFile(worktree, file, await entryText(worktree, entry));
  return owed.length > 0;
}

/** Why no word of the person's is written over a record that the worktree holds as the session committed it (`asCommitted`), as the second half of a sentence, or null where it holds none so. A git that cannot say holds nothing back. */
export async function overCommitted(runDir: string | undefined, { id, worktree, chain, pullRequest }: LeftItem): Promise<string | null> {
  const read = readKept(runDir, id);
  if (read.is !== "kept" || pullRequest?.state === "merged" || !isStage(chain?.stages.at(-1), read.kept)) return null;
  const [first] = await asCommitted(worktree, read.kept.back ?? []).catch(() => []);
  return first === undefined ? null : `${first.path} stands as the chain's last stage committed it, and the chain gives it back first when you start it again`;
}
