// The Changes tab of a work item's view, apart from the page that draws it:
// the choices of its source, the sentence of its bar, the head of a file,
// the words of a file it does not draw, the key whose change reads the tab
// again, the place a finding on the inspection sheet opens, with the words
// of the finding's file and of the fix beside it, and what the tab says and
// marks of the place of a comment on the pull request's diff. Like every
// module of this folder, it draws nothing.
import type { BackRecords } from "../../shared/protocol-back-records";
import type { DiffFileEntry, DiffSide, DiffSource, SubmoduleInside, TurnInfo } from "../../shared/protocol-diff";
import { paneAtWork } from "../../shared/pane-at-work";
import type { CommentPlace } from "../../shared/protocol-github";
import type { SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { lineCounts } from "./facts";
import { ageOf, counted, shortCommit } from "./words";

/** The label of the Changes tab, which stands after the inspection sheet's tab and before the panes' tabs. */
export const CHANGES_TAB = "Changes";

/** What the tab says until the daemon answers its source's list. */
export const CHANGES_READING = "Reading the changes.";

/** What a file's place says until the daemon answers its hunks. */
export const FILE_READING = "Reading the file's changes.";

/** The words of the button that opens a file in the person's editor. */
export const OPEN_IN_EDITOR = "Open in editor";

/** The words of the bar's button that reads the source again. */
export const REFRESH = "Refresh";

/** One choice of the bar's chooser: its value, its words, and the source it shows. */
export interface SourceChoice {
  value: string;
  label: string;
  source: DiffSource;
}

/** A source as one text, which tells two sources apart and is the chooser's value. */
export function sourceKey(source: DiffSource): string {
  return source.kind === "commit" ? `commit ${source.commit}` : source.kind;
}

/** The chooser's choices, in its order: the branch, the staged changes, the changes not staged, the last turn, and the commit opened from the view's commits where one was. */
export function sourceChoices(commit: string | null): SourceChoice[] {
  const sources: [DiffSource, string][] = [
    [{ kind: "branch" }, "Branch"],
    [{ kind: "staged" }, "Staged"],
    [{ kind: "unstaged" }, "Not staged"],
    [{ kind: "turn" }, "Last turn"],
    ...(commit === null ? [] : [[{ kind: "commit", commit }, `Commit ${shortCommit(commit)}`] as [DiffSource, string]]),
  ];
  return sources.map(([source, label]) => ({ value: sourceKey(source), label, source }));
}

/** What ended a turn, as the bar says it. */
const ENDED_BY: Record<NonNullable<TurnInfo["endedBy"]>, string> = {
  stop: "its agent's stop",
  failure: "a failure its agent reported",
  interrupt: "an interruption its session log names",
  "pane-ended": "the end of the pane's process",
};

/** The commit or the tree a side names, in short and in backticks, or null for the index and the worktree. */
function sideCommit(side: DiffSide): string | null {
  if (typeof side === "string") return null;
  return `\`${shortCommit("commit" in side ? side.commit : side.tree)}\``;
}

/**
 * The sentence of the tab's bar for a source's answer: what the source is
 * read between, and for the last turn, which pane's turn it is, whether it
 * runs or what ended it, and whether its start was read late or another
 * pane's turn ran beside it, and the submodules whose inside is not in it.
 * The branch's says whether it is read from the
 * commit the head last shares with the base branch or from the work item's
 * base commit, and that no base branch is recorded where none is. Where a
 * filter failed at the read, the sentence says what that does to the list.
 */
export function sourceSays(answer: { source: DiffSource; sides: { from: DiffSide; to: DiffSide }; turn: TurnInfo | null; leavesOut?: readonly string[]; filterFailed?: string }, workItem: Pick<WorkItem, "baseCommit" | "baseBranch">, now: number): string {
  const { source, sides, turn } = answer;
  const from = sideCommit(sides.from) ?? "";
  switch (source.kind) {
    case "branch":
      if (workItem.baseBranch === null) return `The branch's changes since its base commit ${from}. No base branch is recorded.`;
      if (typeof sides.from !== "string" && "commit" in sides.from && workItem.baseCommit !== null && sides.from.commit === workItem.baseCommit) return `The branch's changes since ${from}, the commit it started from.`;
      return `The branch's changes since ${from}, the commit it last shares with \`${workItem.baseBranch}\`.`;
    case "staged":
      return `The changes staged in the index, against \`HEAD\` at ${from}.`;
    case "unstaged":
      return `The changes not staged, against the index, with each untracked file as added.${filterSays(answer.filterFailed)}`;
    case "commit":
      return typeof sides.from !== "string" && "tree" in sides.from ? `Commit ${sideCommit(sides.to) ?? ""}, the first of its history, against an empty tree.` : `Commit ${sideCommit(sides.to) ?? ""} against its first parent ${from}.`;
    case "turn":
      return `${turnSays(turn, now)}${turn === null ? "" : leavesOutSays(answer.leavesOut ?? [])}`;
  }
}

/** The end of the bar's sentence where a filter failed: what the list then holds, what to do, and the first and the last line of git's words, where the program says why it failed and git says at which file. */
function filterSays(words: string | undefined): string {
  if (words === undefined) return "";
  const lines = words.split("\n").map((line) => line.trim()).filter((line) => line !== "");
  const [first = "", last = ""] = [lines[0], lines.length > 1 ? lines.at(-1) : ""];
  return ` A filter failed, a program that converts some files when git stores them. Those files are compared as they stand on disk, so a file can be listed though it did not change, and none of them can be staged. Install the program, or write its full path in git's configuration. Git says: ${[first, last].filter((line) => line !== "").join(" ... ")}`;
}

/** The bar's sentence for the source `turn`. */
function turnSays(turn: TurnInfo | null, now: number): string {
  if (turn === null) return "No turn of an agent was seen since the daemon started. A pane whose agent reports no hooks gives none.";
  const head = turn.endedAt === null || turn.endedBy === null ? `The turn of ${turn.pane} is still running, started ${ageOf(turn.startedAt, now)} ago: the worktree as it stands now against the turn's start.` : `The last turn, of ${turn.pane}, ended ${ageOf(turn.endedAt, now)} ago at ${ENDED_BY[turn.endedBy]}.`;
  const late = turn.lateStart ? " Its start was read late, so a change made in its first moments may stand outside it." : "";
  const beside = turn.beside ? " Another pane's turn ran beside it, so that pane's changes are in it too." : "";
  return `${head}${late}${beside}`;
}

/** How many submodules the bar names. Of more it says how many there are. */
const LEFT_OUT_NAMED = 3;

/** The end of the bar's sentence for a turn seen in a worktree with submodules: that what changed inside them is not in it. */
function leavesOutSays(submodules: readonly string[]): string {
  if (submodules.length === 0) return "";
  const names = submodules.map((path) => `\`${path}\``);
  const which = names.length === 1 ? `the submodule ${names[0] ?? ""}` : names.length > LEFT_OUT_NAMED ? `the worktree's ${String(names.length)} submodules` : `the submodules ${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
  return ` What changed inside ${which} is not in it.`;
}

/** The count of a source's files and the sums of their lines, or that it changed none, and beside it how many submodules changed inside, whose lines are not counted, and how many of which nothing is known to have changed. */
export function filesSays(files: readonly DiffFileEntry[]): string {
  const of = (state: DiffFileEntry["submodule"]): number => files.filter((file) => file.submodule === state).length;
  const [own, changed, unread] = [of(undefined), of("changed"), of("unread")];
  const sum = (side: "added" | "removed"): number => files.reduce((all, file) => all + (file[side] ?? 0), 0);
  const parts = [
    ...(own + changed > 0 ? [] : [unread === 0 ? "No file changed." : "No file changed"]),
    ...(own === 0 ? [] : [`${counted(own, "file", "files")}, ${lineCounts(sum("added"), sum("removed"))}`]),
    ...(changed === 0 ? [] : [`${counted(changed, "submodule", "submodules")} changed inside`]),
    ...(unread === 0 ? [] : [`${counted(unread, "submodule", "submodules")} not looked inside`]),
  ];
  return parts.join(", ");
}

/** The words of a file's status in its head. */
const STATUS_WORDS: Record<DiffFileEntry["status"], string> = { added: "Added", deleted: "Deleted", modified: "Modified" };

/** A file's head: its path, its status, or that Owlery did not look inside a submodule, and its counts, or that it is binary. */
export function fileHead(file: DiffFileEntry): { path: string; status: string; counts: string } {
  return { path: file.path, status: file.submodule === "unread" ? "Not looked inside" : STATUS_WORDS[file.status], counts: file.binary ? "Binary" : lineCounts(file.added, file.removed) };
}

/** What a submodule's place says of its inside: the sentence over its changed files, each file's status and path, how many more there are than are listed, and each sentence of what Owlery could not look at. A part with nothing to say is null, or empty. */
export function insideSays(inside: SubmoduleInside): { lead: string | null; files: { status: string; path: string }[]; more: string | null; unread: readonly string[] } {
  const more = inside.count - inside.files.length;
  return {
    lead: inside.count === 0 ? null : `Changed inside the submodule. Git stages a submodule's commit alone, so ${inside.count === 1 ? "this file is" : "these files are"} committed inside it.`,
    files: inside.files.map(({ path, status }) => ({ path, status: STATUS_WORDS[status] })),
    more: more > 0 ? `and ${String(more)} more` : null,
    unread: inside.unread,
  };
}

/** What a file's place says where the tab draws no lines of it: binary, too large with its counts, or no longer changed by the source. */
export function fileNotDrawnSays(body: { kind: "binary" } | { kind: "too-large"; added: number | null; removed: number | null } | { kind: "gone" }): string {
  if (body.kind === "binary") return "This file is binary, so the tab draws no lines of it.";
  if (body.kind === "gone") return "The source no longer changes this file. Refresh to read it again.";
  const counts = lineCounts(body.added, body.removed);
  return `This file's diff is too large to draw here${counts === "" ? "" : ` (${counts})`}.`;
}

/**
 * The key of what the tab shows that the lists can move: the branch's head
 * and its changes, and of each pane of the work item its state, whose end of
 * a turn changes it, and whether the pane is at work, which ends later where
 * an agent of the session outlives the turn. The tab reads its source again
 * where the key moves.
 */
export function changesKey(workItem: WorkItem, sessions: readonly SessionInfo[]): string {
  return JSON.stringify({ head: workItem.commits?.[0]?.hash ?? null, changes: workItem.changes ?? null, panes: sessions.filter((session) => session.workItemId === workItem.id).map((session) => [session.id, session.state, session.stateSince, paneAtWork(session)]) });
}

/** The lines a finding's place names, first and last, from the line or the span its record writes after the colon, or null for a place with no line or one the window cannot read as lines. */
export function placeLines(lines: string | null): { first: number; last: number } | null {
  const read = lines === null ? null : /^(\d+)(?:-(\d+))?$/.exec(lines.trim());
  if (read === null) return null;
  const first = Number(read[1]);
  const last = read[2] === undefined ? first : Number(read[2]);
  return first < 1 || last < first ? null : { first, last };
}

/** What a press of a finding's place opens: the file, the lines it names, the commit the file is read at and whether that is the records' head for a round that names no target, and the finding's close with the commit that fixed it. */
export interface FindingOpening {
  round: number;
  finding: number;
  path: string;
  lines: { first: number; last: number } | null;
  commit: string;
  atHead: boolean;
  close: "open" | "fixed" | "rejected" | "deferred";
  fixedIn: string | null;
}

/** What a press of a finding's place opens, read from the records the sheet holds: the round's finding of that number and its place at that index, or null where the records hold none. */
export function findingOpening(records: BackRecords, round: number, finding: number, place: number): FindingOpening | null {
  const held = records.rounds.find((each) => each.round === round);
  const found = held?.findings.find((each) => each.number === finding);
  const at = found?.places[place];
  if (held === undefined || found === undefined || at === undefined) return null;
  const close = found.close;
  return {
    round,
    finding,
    path: at.path,
    lines: placeLines(at.lines),
    commit: held.target ?? records.head,
    atHead: held.target === null,
    close: close === null ? "open" : close.verdict,
    fixedIn: close?.verdict === "fixed" ? close.commit : null,
  };
}

/** The head of the finding's file: the path, the round and finding, and the commit it is read at, or the records' head for a round that names no commit it read. */
export function findingFileSays(opening: FindingOpening): string {
  const where = opening.atHead ? `at the records' head \`${shortCommit(opening.commit)}\`, since round ${String(opening.round)}'s record names no commit it read` : `as round ${String(opening.round)} read it at \`${shortCommit(opening.commit)}\``;
  const lines = opening.lines === null ? "" : opening.lines.first === opening.lines.last ? `, line ${String(opening.lines.first)}` : `, lines ${String(opening.lines.first)} to ${String(opening.lines.last)}`;
  return `Finding ${String(opening.finding)} of round ${String(opening.round)}: \`${opening.path}\`${lines}, ${where}.`;
}

/** What the finding's file says where the commit gives no text of it: no such file, binary, or too large. */
export function findingFileNotDrawnSays(opening: FindingOpening, file: { text: string | null; binary: boolean; tooLarge: boolean }): string | null {
  if (file.binary) return `\`${opening.path}\` is binary at \`${shortCommit(opening.commit)}\`, so the tab draws no lines of it.`;
  if (file.tooLarge) return `\`${opening.path}\` is too large to draw here at \`${shortCommit(opening.commit)}\`.`;
  if (file.text === null) return `\`${shortCommit(opening.commit)}\` holds no file \`${opening.path}\`.`;
  return null;
}

/** What stands beside the finding's file where no fix's diff does: why, by the finding's close. Null where the finding was fixed in a commit, whose diff stands there. */
export function fixSays(opening: FindingOpening): string | null {
  if (opening.close === "fixed") return opening.fixedIn === null ? "The finding was closed as fixed, and its close names no commit, so no fix stands beside it." : null;
  if (opening.close === "open") return "The finding is open, so it was not fixed and no fix stands beside it.";
  if (opening.close === "rejected") return "The finding was rejected, so it was not fixed and no fix stands beside it.";
  return "The finding was deferred, so it was not fixed and no fix stands beside it.";
}

/** The head of the fix's diff beside the finding's file. */
export function fixHeadSays(commit: string): string {
  return `The fix, \`${shortCommit(commit)}\`, as it changed this file.`;
}

/** What stands beside the finding's file where the commit that fixed it did not change the file: that it did not, and the files it changed. */
export function fixElsewhereSays(opening: FindingOpening, commit: string, files: readonly DiffFileEntry[]): string {
  const changed = files.length === 0 ? "It changed no file." : `It changed ${files.map((file) => `\`${file.path}\``).join(", ")}.`;
  return `The fix, \`${shortCommit(commit)}\`, did not change \`${opening.path}\`. ${changed}`;
}

/** The lines of one side of a file that the Changes tab marks and scrolls to: the side, `old` or `new`, and the first and the last line's numbers there. */
export interface MarkedLines {
  side: "old" | "new";
  first: number;
  last: number;
}

/**
 * What the source `branch` shows of the place of a comment on the pull
 * request's diff (`frame/design.md` C7 of #71), read from the list the
 * daemon answered: the sentence the tab says above the files, and the lines
 * it marks and scrolls to, or null where it stands at the file alone. Where
 * the list holds no change of the comment's file, the tab says so. A comment
 * on a file with no line says nothing. Where GitHub reads the comment as
 * outdated, or the branch's head is not the commit the comment was written
 * at, the tab says which, naming that commit. Otherwise it marks the
 * comment's lines on its side.
 */
export function commentPlaceSays(place: CommentPlace, answer: { files: readonly DiffFileEntry[]; sides: { to: DiffSide } }): { says: string; lines: MarkedLines | null } {
  const written = `\`${shortCommit(place.commit)}\``;
  if (!answer.files.some((file) => file.path === place.path)) return { says: `The branch holds no change of \`${place.path}\`.`, lines: null };
  if (place.lines === null) return { says: "", lines: null };
  if (place.outdated) return { says: `GitHub reads this comment as outdated. It was written at ${written}.`, lines: null };
  const head = typeof answer.sides.to === "object" && "commit" in answer.sides.to ? answer.sides.to.commit : null;
  if (head !== place.commit) return { says: `The branch moved since this comment, which was written at ${written}.`, lines: null };
  return { says: "", lines: { side: place.side, ...place.lines } };
}
