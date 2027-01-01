// Where a check's command ran, in the words its record and its failure carry:
// the paragraph above the run block of a run that passed
// (`inspection-records.ts#gateText`) and what stands behind the end of a command
// that failed (`gate-outcome.ts#gateOutcome`). The daemon's gate and a pane's
// chain command run each check in the work item's worktree, whether or not a
// setup runs in the repository's new worktrees, so the command loads what
// stands there where git ignores it, which stands in no diff and no round
// reads. Behind the paragraph of a passed run, on its line, stands what the
// daemon's reads of those files around each stage whose session may write came
// to (`ignored-reads.ts#IgnoredSaid`), and the record of decisions holds the
// same line where they name something. The words judge no run
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
import { homedir } from "node:os";
import { dirname } from "node:path";
import type { ChangedFolder, IgnoredIs } from "./ignored-files";
import type { IgnoredSaid } from "./ignored-reads";
import type { LocalDecision } from "./stage-outcome";
import { pathSaid } from "./taken-back-copies";
import { listedWords } from "./chain/says";

/** What opens the paragraph of a passed run, which a reader of `trail/gate.md` knows it by. It is the whole paragraph where the daemon read nothing, as in a pane's chain command and in a work item none of whose sessions could write. */
export const RAN_IN_WORKTREE = "This check ran in the work item's worktree, so any file it loaded at a path git ignores was loaded as it stood there, and no review is shown such a file.";

/** What stands in the failure of a command that ran and failed, right behind the sentence of how it ended: the inbox cuts a long line at its end, and its reader needs the exit code first. */
export const FAILED_IN_WORKTREE = " in the work item's worktree, with the files there that git ignores";

/** What the paragraph says further where each stage whose session may write was read and no such file changed (S29). */
const NONE_CHANGED = "Owlery read the files git ignores before and after each stage whose session may write, and none was new, changed or gone.";

/** What opens and what ends the sentences of the files that changed, and the sentence of the stages that were not read. The reader of the paragraph (`whereTold`) knows them by these. */
const CHANGED_OPENS = "While a stage whose session may write ran, files git ignores changed: ";
const CHANGED_ENDS = ". Owlery compared each file's times, size and number, not its text, so this does not say who wrote a file or whether its text differs.";
const UNREAD_OPENS = "Owlery did not read the files git ignores before and after ";
const UNREAD_ENDS = ", so what changed among them then is not known.";

/** The most folders the paragraph names, those with the fewest changed files first, so one rewritten dependency is named beside a folder of build output. The files of the others are counted together. */
export const FOLDERS_NAMED = 10;
/** The longest path the paragraph names, in characters. */
const PATH_SAID = 200;

const wordsOf = (path: string): string => path.split(/[^\p{L}\p{N}]+/u).filter((part) => part !== "").join(" ");

/** Whether a committed record may name a path of the worktree: one that is short, and that spells none of `machine`, folders of this machine, as the cache of a tool that names its files after a folder's path does. */
function maySay(path: string, machine: readonly string[]): boolean {
  return path.length <= PATH_SAID && machine.map(wordsOf).every((words) => words === "" || !` ${wordsOf(path)} `.includes(` ${words} `));
}

const IS: readonly IgnoredIs[] = ["new", "changed", "gone"];
const countsSaid = (counts: ChangedFolder["counts"]): string => listedWords(IS.filter((is) => counts[is] > 0).map((is) => `${String(counts[is])} ${is}`));
const summed = (folders: readonly ChangedFolder[]): ChangedFolder["counts"] => ({ new: 0, changed: 0, gone: 0, ...Object.fromEntries(IS.map((is) => [is, folders.reduce((sum, { counts }) => sum + counts[is], 0)])) });

/** The folders with what changed in each: a file by its path where the read gives it and a record may name it, and otherwise how many. */
function foldersSaid(folders: readonly ChangedFolder[], machine: readonly string[]): string {
  const named = folders.filter(({ folder }) => maySay(folder, machine)).slice(0, FOLDERS_NAMED);
  const others = folders.filter((folder) => !named.includes(folder));
  const said = named.map(({ folder, counts, paths }) => {
    const files = paths !== null && paths.every(([path]) => maySay(path, machine)) ? listedWords(paths.map(([path, is]) => `${pathSaid(path)} ${is}`)) : countsSaid(counts);
    return folder === "" ? `in no folder that git ignores whole, ${files}` : `in ${pathSaid(folder)}, ${files}`;
  });
  return [...said, ...(others.length === 0 ? [] : [`in ${String(others.length)} ${said.length === 0 ? "" : "more "}${others.length === 1 ? "folder" : "folders"}, ${countsSaid(summed(others))}`])].join("; ");
}

/** The stages as a sentence names them, the first five by their names. */
function stagesSaid(stages: readonly string[]): string {
  const rest = stages.length - 5;
  return listedWords([...stages.slice(0, 5).map((stage) => stage.replace(/^[A-Z]/u, (letter) => letter.toLowerCase())), ...(rest > 0 ? [`${String(rest)} more`] : [])]);
}

/**
 * What the reads of the files git ignores came to, in one line: what changed
 * while a stage whose session may write ran (S27), that nothing did (S29) and
 * which stages were not read (S30, S31), or nothing where no such stage ran.
 * No path in it spells the person's home folder or the one `worktree` stands
 * in. A failed check's crafter is handed it too (`gate-failure-stages.ts`).
 */
export function ignoredSays({ folders, unread, read }: IgnoredSaid, worktree: string): string {
  const changed = folders.length === 0 ? "" : `${CHANGED_OPENS}${foldersSaid(folders, [homedir(), dirname(worktree)])}${CHANGED_ENDS}`;
  const missed = unread.length === 0 ? "" : `${UNREAD_OPENS}${stagesSaid(unread)}${UNREAD_ENDS}`;
  return [changed, missed].filter((each) => each !== "").join(" ") || (read ? NONE_CHANGED : "");
}

/** The paragraph of a check that ran in the work item's worktree and passed, one line: where it ran, and behind it what the reads came to (`ignoredSays`). */
export const ranWhere = (says: string): string => (says === "" ? RAN_IN_WORKTREE : `${RAN_IN_WORKTREE} ${says}`);

/** Whether a line of a gate record is the paragraph of where its check ran and names nothing: no file that changed and no stage that was not read. Such a line says the same of every run, so it is no note of a run (`inspection-records.ts#holdsNotes`). */
export const namesNothing = (line: string): boolean => line === RAN_IN_WORKTREE || line === ranWhere(NONE_CHANGED);

/**
 * What a line of a gate record tells where it is the paragraph of where its
 * check ran: whether it names files git ignores that changed, and whether it
 * names stages that were not read, for the path of the work item
 * (`gate-lines.ts`). Null for any other line, one that holds the paragraph
 * and more, or a part of it, among them. The committed records hold these
 * words, so a build that words the paragraph anew still reads them.
 */
export function whereTold(line: string): { changed: boolean; unread: boolean } | null {
  if (namesNothing(line)) return { changed: false, unread: false };
  const says = line.startsWith(`${RAN_IN_WORKTREE} `) ? line.slice(RAN_IN_WORKTREE.length + 1) : "";
  const changed = says.startsWith(CHANGED_OPENS);
  const unread = says.endsWith(UNREAD_ENDS) && (changed ? says.includes(`${CHANGED_ENDS} ${UNREAD_OPENS}`) : says.startsWith(UNREAD_OPENS));
  return unread || (changed && says.endsWith(CHANGED_ENDS)) ? { changed, unread } : null;
}

/** The decision the record of a work item holds of a check's paragraph that names something, the paragraph's own words, with no `heavy:` line, so no merge waits for it. Null where it names nothing. */
export function whereDecision(line: string, by: string): LocalDecision | null {
  if (namesNothing(line)) return null;
  return { kind: "local", decided: line, grounds: "A check loads the files git ignores as they stand in the worktree, and no diff and no review shows them.", by };
}
