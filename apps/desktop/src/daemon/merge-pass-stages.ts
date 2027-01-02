// The pass on a merge of the base that stopped in conflict (#920): the
// crafter's session that resolves the merge the daemon's chain left under way
// in the work item's worktree. Here stand the prompt it is handed
// (`mergeStage`, `mergePrompt`), which names both sides' records
// (`merge-sides.ts`), the reading of its answer (`mergeAccountOf`,
// `noMergeSays`), the judgment of the branch once the pass has ended, however
// its session ended (`afterMergePass`, H2 of #920), and the commit of the
// merge record for a merge it made (`recordMerge`, `merge-record.ts`).
//
// The module runs no session, keeps no stage and no ledger, and reads no
// stored work item: it is given a worktree, the work item's directory and the
// merge that was handed over. Nothing here pushes. Which chain hands a merge
// over, and what it does with the judgment, is the chain's.
import { readFileSync, rmSync } from "node:fs";
import { basename, join, posix, relative, resolve } from "node:path";
import { type StageRefusals, blocksOf, blocksRead } from "./chain/answers";
import { type StagePrompt, TAKES_NO_UNMERGED_WORK, openingLine, stoppedLine } from "./chain/prompts";
import { BUILT_BY_TRAILER, MERGES_FOLDER, mergeFile, mergeNumber, mergePassSubject } from "./chain/record-names";
import { ChainStop, listedWords } from "./chain/says";
import { inFolder } from "./chain/step";
import { fileAt, filesAt, holdsCommit, worktreeHead } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { shellQuote } from "./hooks";
import { type TakenBack, takeMergeBack, takenBackSays } from "./merge-take-back";
import { type MergeAccount, accountFault, accountOf, mergeRecordText } from "./merge-record";
import { type PathSides, mergeSides, programPaths, unmergedPaths } from "./merge-sides";
import { ACCOUNT_BLOCK, NO_MERGE_BLOCK, field, isSessionId } from "./record-blocks";
import { AT_ONCE, CommitKept, type InTurn, type Place, commitRecords, noChangeOutside } from "./stage-commit";
import type { TakenBase } from "./take-base";
import { git, gitIn } from "./worktree-git";
import { underWay } from "./worktree-stands";

/** A merge of the base the chain's run left under way in the worktree: the branch's head before it, whole (`take-base.ts#mergeBase`), and each path the worktree held uncommitted before it began (`commit-reads.ts#uncommittedPaths`), such as a file a pass the usage limit ended wrote, or one the person did. */
export interface LeftMerge {
  onto: string;
  drafts: readonly string[];
}

/** A merge the chain handed to the crafter: the base and the commit of it that was merged, the branch's head before the merge, whole, the number its record takes, and each path git left in conflict, in git's order. */
export interface HandedMerge {
  base: TakenBase;
  onto: string;
  number: number;
  paths: string[];
}

/** The work item's directory as a path from the worktree's top, with `/` between its parts. */
function directoryOf(place: Pick<Place, "worktree" | "directory">): string {
  return relative(place.worktree, place.directory).split("\\").join("/");
}

/** The chain's sentence while the pass on a merge runs, which names the base by its name as the work item stores it, as `chain/says.ts#runningSays` words a stage's. */
export function mergePassSays(base: Pick<TakenBase, "name">): string {
  return `The crafter's pass on the merge of ${base.name}, which stopped in conflict, is running.`;
}

/** The number the next merge record of a work item's directory takes at a commit: one more than the highest number of a record the commit holds in its `trail/merges/` folder, and 1 where it holds none. `directory` is the work item's directory from the worktree's top. */
export async function nextMergeNumber(worktree: string, directory: string, at: string): Promise<number> {
  const numbers = (await filesAt(worktree, at, posix.join(directory, MERGES_FOLDER.split("\\").join("/")))).map((path) => mergeNumber(path.slice(path.lastIndexOf("/") + 1)) ?? 0);
  return Math.max(0, ...numbers) + 1;
}

/** Each path between backticks, as a sentence lists them. */
function pathsSaid(paths: readonly string[]): string {
  return listedWords(paths.map((path) => `\`${path}\``));
}

/** The lines of the prompt that name one path in conflict, the commits of the base's side that changed it and the records those commits changed, read at the base's commit. */
function sideLines(side: PathSides, commit: string): string[] {
  const records = side.records.length === 0 ? "The base's side names no record for it." : `The records of the base's side: ${side.records.map((record) => `\`${record}\``).join(", ")}, read at \`${commit}\`.`;
  const commits = side.commits.length === 0 ? ["  - No commit of the base's side changed it in its own diff."] : side.commits.map(({ commit: each, subject }) => `  - \`${each}\` ${subject}`);
  return [`- \`${side.path}\``, ...commits, `  - ${records}`];
}

/** The lines of the prompt on the paths in conflict that git's attributes give a merge program, none where there is none: the daemon's merge starts such a program outside the worktree (`git-programs.ts`), and the pass's own git, which its session runs under the sandbox, starts it in the worktree. */
function programLines(paths: readonly string[]): string[] {
  if (paths.length === 0) return [];
  const one = paths.length === 1;
  return ["", `Git's attributes give ${pathsSaid(paths)} a program that merges ${one ? "it" : "them"}, which Owlery starts outside the worktree. Where the program is a file of this repository, or needs one, it did not merge there, and the file holds git's own merge of the text. \`git checkout --merge -- <path>\` has git merge ${one ? "the path" : "one of them"} again with the program started in the worktree.`];
}

/**
 * The prompt of the pass on a merge (A2 of #920): the base, the commit that
 * was merged and the head it was merged into, the work item's own directory
 * and its record of decisions, and where the daemon's chain gives one the
 * sentence the chain's last pass stopped with (`prompts.ts#stoppedLine`), and
 * each path given in `drafts`, as one an earlier stage or the person may have
 * left and no party has read: to commit where it belongs to the merge, to undo
 * where it is plainly a stage's draft, and otherwise to leave and name (#1738).
 * Then each path in conflict with each commit of the base's side that changed
 * it, by its whole id and its subject, and the work items' directories those
 * commits changed with the commit they are read at, or that the base's side
 * names no record (`merge-sides.ts#mergeSides`), and the paths of them that
 * have a merge program, with how the pass has it run. Then what the pass does: it
 * resolves each conflict so that both sides' behaviour holds, adds a case
 * where the two works meet, concludes the merge with `git commit --no-edit`
 * with `git -C` and the worktree's path quoted for a POSIX shell
 * (`hooks.ts#shellQuote`), rewrites no commit, with `TAKES_NO_UNMERGED_WORK`
 * after that sentence, runs the typecheck contract rule 2 of the bundle owes
 * and the test files the repository's listing names for what it changed, and
 * writes no merge record; the form of the account it hands back
 * (`record-blocks.ts#ACCOUNT_BLOCK`), and the form of the answer of a pass
 * that makes no merge (`record-blocks.ts#NO_MERGE_BLOCK`), with what Owlery
 * does after each. The agent is given nothing after what a window shows.
 */
export function mergePrompt(given: { worktree: string; directory: string; merge: HandedMerge; sides: readonly PathSides[]; programs: readonly string[]; drafts: readonly string[]; stopped?: string | null }): StagePrompt {
  const { merge } = given;
  const workItem = given.directory.slice(given.directory.lastIndexOf("/") + 1);
  const record = `${given.directory}/${MERGES_FOLDER.split("\\").join("/")}/${mergeFile(merge.number)}`;
  const shown = [
    openingLine(`The merge of the base \`${merge.base.name}\` into the work item \`${workItem}\``, given.worktree),
    "",
    `- The base: \`${merge.base.name}\`, at the commit \`${merge.base.commit}\`, which Owlery started to merge into the branch's head \`${merge.onto}\`. Git stopped in conflict, and the merge stands under way in the worktree, each path in conflict as git marked it.`,
    `- The work item's own directory: \`${given.directory}\`, whose records say what this branch's work means.`,
    `- The decisions and the answers to hold to: \`${given.directory}/${RECORD_FILE}\``,
    ...stoppedLine(given.stopped ?? null),
    "",
    ...(given.drafts.length === 0 ? [] : ["These paths outside the work item's own directory held a change no commit holds before this merge began. An earlier stage of this chain may have left them, and so may the person, and no party has read them. Read each. Commit the change where it belongs to this merge, in the merge commit or in a commit after it, and undo it where it is plainly a stage's draft you do not keep. Leave any other as it stands, delete no file you cannot tell is a stage's, and name it in your final message: the chain then stops on it for the person.", ...given.drafts.map((path) => `- \`${path}\``), ""]),
    "Each path git left in conflict, with each commit of the base's side that changed it since the branch last shared a commit with the base, the oldest first:",
    "",
    ...given.sides.flatMap((side) => sideLines(side, merge.base.commit)),
    ...programLines(given.programs),
    "",
    `Read what each side's records say its work means, then resolve each conflict so that the behaviour of both sides holds. Add a case where the two works meet, one that fails where either side's behaviour is lost, in the merge commit or in a commit after it. Conclude the merge with \`git -C ${shellQuote(given.worktree)} commit --no-edit\`, which keeps git's message with the routing trailer in it, so that the merge commit's first parent is \`${merge.onto}\` and its second \`${merge.base.commit}\`. Rewrite no commit: no amend, no rebase, no reset, and no merge of another commit. ${TAKES_NO_UNMERGED_WORK} Run the typecheck contract rule 2 owes over each project a file you changed belongs to, and the test files that \`Tests reading paths\` of the records root's \`config.json\` names for the paths you resolved and the cases you added, where it names a command. Write no file of \`${given.directory}\`: Owlery writes the merge record.`,
    "",
    "Then hand back, in your final message, one account block for the merge, in this form:",
    "",
    "```aicd",
    `account: ${String(merge.number)}`,
    "resolved: <a path in conflict>",
    "how: <what of each side the resolution keeps at that path, on one line>",
    "case: <the case's file from the worktree's top, then the case's name>",
    "```",
    "",
    `The block holds one \`resolved:\` line for each path in conflict, in the order above, each with its \`how:\` line under it, then one \`case:\` line for each case you added where the two works meet, or in their place one \`no-case:\` line with the reason no case holds there, as where each path in conflict is a document. Owlery writes the account into the merge record \`${record}\` and commits it after the pass, naming your session, and a review round then reads your resolution against it.`,
    "",
    "Where you find that no resolution keeps both sides' behaviour, make no merge commit, leave the merge as it stands, and hand back one block in its place:",
    "",
    "```aicd",
    "no-merge: <why the pass made no merge, on one line>",
    "```",
    "",
    "Owlery then takes the merge back, the chain stops with your reason, and the merge waits for the person.",
  ].join("\n");
  return { shown, diff: "" };
}

/**
 * The merge the chain left under way in the worktree, as the pass is handed
 * it, and the pass's prompt (`mergePrompt`): each path git left unmerged
 * (`merge-sides.ts#unmergedPaths`), the number the head before the merge
 * gives the next merge record (`nextMergeNumber`), the two sides of each
 * path (`merge-sides.ts#mergeSides`), the folder that holds the work items'
 * directories being the one that holds the work item's, and which of the paths
 * have a merge program (`merge-sides.ts#programPaths`). The prompt names each
 * path outside the work item's directory that the worktree held uncommitted
 * before the merge began, in the order of their names: the chain stops on such
 * a path and on none inside the directory. It throws a
 * `ChainStop` where no merge stands under way in the worktree, or where none
 * of its paths is unmerged, with nothing changed.
 */
export async function mergeStage(place: Pick<Place, "worktree" | "directory">, base: TakenBase, { onto, drafts }: LeftMerge, stopped: string | null = null): Promise<{ prompt: StagePrompt; merge: HandedMerge }> {
  const { worktree } = place;
  const directory = directoryOf(place);
  if ((await underWay(worktree)) !== "a merge") throw new ChainStop(`no merge of \`${base.name}\` stands under way in the worktree to hand to the crafter`);
  const paths = await unmergedPaths(worktree);
  if (paths.length === 0) throw new ChainStop(`the merge of \`${base.name}\` under way in the worktree leaves no path in conflict to hand to the crafter`);
  const merge: HandedMerge = { base, onto, number: await nextMergeNumber(worktree, directory, onto), paths };
  const sides = await mergeSides(worktree, onto, base.commit, paths, posix.dirname(directory));
  const programs = await programPaths(worktree, paths);
  return { prompt: mergePrompt({ worktree, directory, merge, sides, programs, drafts: drafts.filter((path) => !inFolder(path, directory)).sort(), stopped }), merge };
}

/**
 * The account a pass's answer hands back for the merge: the one block of
 * the answer opened by `account:` (`record-blocks.ts#ACCOUNT_BLOCK`). It
 * throws a `ChainStop` where the answer holds no such block, where it holds
 * a second, where the reader refuses a line of one, naming the line, and
 * where the block does not account for the merge
 * (`merge-record.ts#accountFault`), saying why.
 */
export function mergeAccountOf(answer: string, merge: Pick<HandedMerge, "number" | "paths">): MergeAccount {
  const [block, second] = blocksOf(answer, ACCOUNT_BLOCK, "its answer's account");
  if (block === undefined) throw new ChainStop("its answer holds no account block");
  if (second !== undefined) throw new ChainStop(`its answer holds a second account block, at line ${String(second.line)}`);
  const account = accountOf(block);
  const fault = accountFault({ number: Number(field(block, "account:")?.value), ...account }, merge);
  if (fault !== null) throw new ChainStop(`its answer's account does not account for the merge: ${fault}`);
  return account;
}

/** The clause that gives the reason a pass's answer says it made no merge for: the `no-merge:` line of its first such block that reads (`record-blocks.ts#NO_MERGE_BLOCK`), with any full stop at its end taken off, else that its reason did not read, with the line of the answer and why. It is empty where the answer holds no such block. */
export function noMergeSays(answer: string): string {
  const { blocks: [block], refused: [refused] } = blocksRead(answer, NO_MERGE_BLOCK, "its answer's reason");
  const reason = block === undefined ? undefined : field(block, "no-merge:")?.value.replace(/\.+$/u, "");
  if (reason !== undefined) return `; the crafter's answer gives as its reason: ${reason}`;
  return refused === undefined ? "" : `; the crafter's answer gives a reason that did not read: ${refused}`;
}

/** Each commit the merge under way in the worktree merges, in git's order, or null where no merge stands under way. The merge the chain handed over merges the base's commit alone. It throws where that cannot be read. */
export async function mergesNow(worktree: string): Promise<string[] | null> {
  if ((await underWay(worktree)) !== "a merge") return null;
  const at = await gitIn(worktree, ["rev-parse", "--git-path", "MERGE_HEAD"]);
  if (at.failed) throw new Error(at.said);
  // Git writes each commit the merge takes on a line of its own.
  return readFileSync(resolve(worktree, at.printed[0] ?? ""), "utf8").trim().split("\n");
}

/** What the branch holds once a merge pass ended, by the first of H2's cases of #920 that holds, with a merge under way that is not the one handed over (`another merge`) judged after the handed one: the sentence each case but the last stops the chain with, which names the base, the commit and each path in conflict, and for the last the merge commit and the account. A merge still under way carries how its take-back ended (`back`), with the copies that stand. */
export type MergeJudgment =
  | { case: "rewritten"; says: string }
  | { case: "under way"; says: string; back: TakenBack }
  | { case: "another merge"; says: string }
  | { case: "no merge"; made: string[]; says: string }
  | { case: "loose"; says: string }
  | { case: "no account"; merged: string; says: string }
  | { case: "made"; merged: string; account: MergeAccount };

/**
 * Judges the branch once the pass on `merge` ended, however its session
 * ended, by the first case of H2 of #920 that holds, with `answer` the pass's
 * final message, empty where it gave none:
 *
 * 1. `rewritten`: the worktree's head does not hold the head before the
 *    merge, and nothing is changed.
 * 2. `under way`: the merge handed over stands under way, which merges the
 *    base's commit and no other (`mergesNow`), and it is taken back, with a
 *    copy of what was written in it kept in `kept`, the work item's folder of
 *    copies, first (`merge-take-back.ts#takeMergeBack`, #1875). The sentence
 *    names the copy where one stands, and says why where the merge could not
 *    be taken back, as on a lock another git held.
 *    `another merge`: a merge of another commit stands under way, which Owlery
 *    did not begin. It is left as it is, and the sentence names what it
 *    merges, after the merge commit of case 6 where the branch holds it, and
 *    otherwise after the words that it holds none.
 * 3. `no merge`: the head's first-parent line after the head before the
 *    merge holds no commit whose first parent is that head and whose second
 *    is the base's commit; each commit on that line stays, and is named.
 * 4. `loose`: the worktree holds a change no commit holds outside the work
 *    item's directory (`stage-commit.ts#noChangeOutside`).
 * 5. `no account`: the answer holds no account that reads for the merge
 *    (`mergeAccountOf`), and the merge commit stays.
 * 6. `made`: the merge commit is the one case 3 looks for, with the account.
 *
 * In cases 2 and 3, and where another merge stands and the branch holds no
 * merge commit, the sentence carries the reason the answer gives, or
 * that it did not read (`noMergeSays`), where it gives one. It throws where git cannot read the head
 * or the merge under way.
 */
export async function afterMergePass(place: Pick<Place, "worktree" | "directory">, merge: HandedMerge, answer: string, kept: string | null): Promise<MergeJudgment> {
  const { worktree, directory } = place;
  const short = (commit: string): string => commit.slice(0, 7);
  const said = (why: string): string => `the crafter's pass on the merge of \`${merge.base.name}\` at ${short(merge.base.commit)}, which stopped in conflict at ${pathsSaid(merge.paths)}, ended so: ${why}`;
  const because = noMergeSays(answer);
  const head = await worktreeHead(worktree);
  if (!(await holdsCommit(worktree, head, merge.onto))) return { case: "rewritten", says: said(`the branch's head ${short(head)} no longer holds ${short(merge.onto)}, the head before the merge, so a commit of the branch was rewritten, and Owlery changed nothing`) };
  const merges = await mergesNow(worktree);
  if (merges?.join() === merge.base.commit) {
    const back = await takeMergeBack(worktree, kept);
    return { case: "under way", back, says: said(`the merge was still under way, and Owlery ${takenBackSays(back)}${because}`) };
  }
  const line = (await git(worktree, ["rev-list", "--first-parent", "--parents", `${merge.onto}..${head}`])).split("\n").filter((each) => each !== "");
  const found = line.map((each) => each.split(" ")).find(([, first, second, third]) => first === merge.onto && second === merge.base.commit && third === undefined);
  if (merges !== null) {
    const holds = found?.[0] === undefined ? `the branch holds no merge commit whose parents are ${short(merge.onto)} and ${short(merge.base.commit)}` : `the pass made the merge commit ${short(found[0])}, which stays on the branch`;
    return { case: "another merge", says: said(`${holds}, and a merge of ${listedWords(merges.map(short))}, which Owlery did not begin, stands under way in the worktree, left as it is${found?.[0] === undefined ? because : ""}`) };
  }
  if (found?.[0] === undefined) {
    const made = line.map((each) => each.split(" ")[0] ?? "").reverse();
    const stays = made.length === 0 ? "the pass made no commit" : `the commits the pass made stay on the branch: ${made.map(short).join(", ")}`;
    return { case: "no merge", made, says: said(`the branch holds no merge commit whose parents are ${short(merge.onto)} and ${short(merge.base.commit)}, and ${stays}${because}`) };
  }
  const merged = found[0];
  try {
    await noChangeOutside(worktree, directory);
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return { case: "loose", says: said(error.message) };
  }
  try {
    return { case: "made", merged, account: mergeAccountOf(answer, merge) };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return { case: "no account", merged, says: said(`the pass made the merge commit ${short(merged)}, which stays on the branch, and Owlery wrote no merge record, since ${error.message}`) };
  }
}

/**
 * Writes the merge record of a merge the pass made (`merge-record.ts#mergeRecordText`)
 * at `trail/merges/merge-<N>.md` of the work item's directory and commits it
 * alone in the worktree's turn (`stage-commit.ts#commitRecords`), with the
 * subject `chain/record-names.ts#mergePassSubject`, the routing's trailer, and
 * the trailer `AICD-Built-By:` with `builtBy` where that is an id a verdict
 * block can name (`record-blocks.ts#isSessionId`). It throws a `ChainStop`
 * where the head already holds a record at that path, since Owlery never
 * edits one, and where the record does not read, with nothing written. Where
 * the commit is refused, by git among the causes, and the daemon's
 * chain keeps that commit, the record stays as written, and it throws the
 * `stage-commit.ts#CommitKept` that says the chain's next start makes the
 * commit again. Where none is kept, since the run folder took no file, it
 * removes the file it wrote and throws a `ChainStop` that gives git's first
 * words and says that the merge commit stays with no record. It gives the
 * record's path from the worktree's top.
 */
export async function recordMerge(place: Place, merge: HandedMerge, given: { merged: string; account: MergeAccount; answer: string; builtBy: string | null; refused?: StageRefusals }, inTurn: InTurn = AT_ONCE): Promise<{ path: string }> {
  const { worktree } = place;
  const directory = directoryOf(place);
  const path = posix.join(directory, MERGES_FOLDER.split("\\").join("/"), mergeFile(merge.number));
  const file = join(worktree, path);
  if ((await fileAt(worktree, "HEAD", path)) !== null) throw new ChainStop(`the branch already holds the merge record ${path}, and Owlery writes a merge record once and never edits it`);
  let text: string;
  try {
    text = mergeRecordText({ workItem: basename(directory), merge: { number: merge.number, base: merge.base.name, commit: merge.base.commit, onto: merge.onto, merged: given.merged, paths: merge.paths }, account: given.account });
  } catch (error) {
    throw new ChainStop(`Owlery writes no merge record at ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const trailers = given.builtBy !== null && isSessionId(given.builtBy) ? [`${BUILT_BY_TRAILER}: ${given.builtBy}`] : [];
  await inTurn(async () => {
    try {
      await commitRecords(place, [file], mergePassSubject(merge.number), { texts: [[file, text]], refused: given.refused, trailers, swept: true });
    } catch (error) {
      // A commit the daemon keeps is made again by the chain's next start, from the record as it stands.
      if (!(error instanceof ChainStop) || error instanceof CommitKept) throw error;
      rmSync(file, { force: true });
      throw new ChainStop(`${error.message}; Owlery took the merge record back, and the merge commit ${given.merged.slice(0, 7)} stays on the branch with no record`);
    }
  });
  return { path };
}
