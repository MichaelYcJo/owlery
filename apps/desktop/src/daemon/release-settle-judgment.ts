// The decisions of a release's settle judgment that read no git, no `gh` and
// no store (issue #1633, `frame/design.md` *Scope* item 2, H2, H3, H5, A1, A2,
// A6, A8, A9 and A16): whether a read of the release's close reads the settle,
// counting a memo the settler is to rewrite, whether the settle owes a
// settler's session before its removal, the prompt that session is handed,
// which of the paths the session changed the judgment's commit takes, which
// memos the session left in no form the reader reads, the body of a settle's
// pull request a settler wrote into, and the sentences of a judgment that
// works, stopped for that, or did not finish (A8). What the tip holds of the release is read from git's
// objects by `release-settle-judgment-git.ts`, and the settle's own decisions
// stand in `release-settle.ts`.
import type { SettleKept } from "../shared/protocol-settle";
import { CLOSING_MEMO_FILE, type MemoReading, memoKeeps } from "./closing-memo";
import { joinedWithAnd } from "./daemon-text";
import { BODY_LIMIT } from "./github";
import { fenced } from "./issue-record";
import { type CloseWorkItem, codeSpan } from "./release-close";
import { settleLists, settleOpening, settleRead, workMerged } from "./release-settle";
import type { UnsettledDirectory } from "./settle";
import type { VersionMove, VersionOwed } from "./version-files";
import { ANY_FINDING, textTold } from "./withheld-findings";

/** The file of a work item's directory that holds its design, whose `## Rule changes` the settler writes into the policy root. */
export const DESIGN_FILE = "frame/design.md";

/** One of the release's directories at the tip, as the judgment reads it (H2). */
export interface ReleaseDirectory {
  /** Its path from the repository's top, such as `agentory/threads/<id>`. */
  directory: string;
  /** Whether it holds a file `frame/design.md`. */
  design: boolean;
  /** How its `gaps.md` reads (`closing-memo.ts#readClosingMemo`), or null where it holds none, or a memo the settle's reader cannot read from git, which `unread` names (`settle.ts#DirectoryAt`). */
  memo: MemoReading | null;
  /** Why the settle's reader cannot read the directory, or null where it reads (`settle.ts#DirectoryAt`). */
  unread: string | null;
}

/** What a commit of the release's branch holds that the judgment reads (`release-settle-judgment-git.ts#readJudgmentTip`). */
export interface JudgmentTip {
  /** The commit's full id. */
  commit: string;
  /** The policy root's path from the repository's top, or null where none stands at the commit. */
  policyRoot: string | null;
  /** The release's directories at the commit, in the order their work merged, oldest first. */
  directories: ReleaseDirectory[];
}

/** The readings of a memo the settler rewrites in the closing memo's form, which a read of the close reads the settle for (`frame/plan.md` *Alternatives considered* row 12). */
const REWRITTEN: readonly MemoReading["is"][] = ["old form", "no block"];

/** Whether the directory's `gaps.md` reads `old form` or `no block`, which the settler rewrites. */
export function rewrites(directory: ReleaseDirectory): boolean {
  return directory.memo !== null && REWRITTEN.includes(directory.memo.is);
}

/**
 * Whether a read of the release's close reads the settle (A1): where
 * `release-settle.ts#settleRead` reads it, and also where the release's work
 * has merged and one of the release's directories at the tip holds a
 * `gaps.md` that reads `old form` or `no block`, though the close waits for no
 * directory, so a repository whose memos another tool wrote is settled too
 * (`frame/plan.md` *Alternatives considered* row 12).
 */
export function judgmentRead({ workItems, unsettled, directories, version }: { workItems: readonly CloseWorkItem[]; unsettled: readonly UnsettledDirectory[]; directories: readonly ReleaseDirectory[]; version: VersionOwed }): boolean {
  return settleRead({ workItems, unsettled, version }) || (workMerged(workItems) && directories.some(rewrites));
}

/**
 * Whether the settle owes a settler's session before its removal (A1, A2,
 * A16): one of the release's directories at the tip holds a
 * `frame/design.md` while the policy root stands there, or is kept for a
 * reason of its `gaps.md` (`closing-memo.ts#memoKeeps`), an open row, a memo
 * that does not read, one of the form before this one and one with no block
 * among them. Where it does not hold, the settle is the removal alone, with
 * the move of the version files where one is owed (#1698's
 * `frame/design.md` H4).
 */
export function judgmentOwed({ policyRoot, directories }: Pick<JudgmentTip, "policyRoot" | "directories">): boolean {
  return directories.some(({ design, memo }) => (design && policyRoot !== null) || (memo !== null && memoKeeps(memo).length > 0));
}

/** How the directory's `gaps.md` reads, in the settle reader's words, and the reasons it gives under them (`closing-memo.ts#memoKeeps`). */
function memoWords({ memo, unread }: ReleaseDirectory): { says: string; under: string[] } {
  if (memo === null) return { says: unread === null ? `it holds no ${codeSpan(CLOSING_MEMO_FILE)}` : `Owlery's reader reads no ${codeSpan(CLOSING_MEMO_FILE)} of it`, under: [] };
  const reads = `its ${codeSpan(CLOSING_MEMO_FILE)} reads ${codeSpan(memo.is)}`;
  const under = memoKeeps(memo);
  if (memo.is === "rows" && under.length === 0) return { says: `${reads}, and each of its rows is closed`, under };
  return { says: under.length === 0 ? reads : `${reads}:`, under };
}

/**
 * The prompt of the settler's session (H2), in this order: the release's
 * version and its branch, with the worktree the session runs in, whose top
 * each path is read from; the tip's full id; the policy root's path, or that
 * none stands, and then that the session writes no rule change; each of the
 * release's directories at the tip, in the order of `tip`, with whether it
 * holds a `frame/design.md` where the policy root stands, and how its
 * `gaps.md` reads, each reason it gives under it, and why the settle's
 * reader cannot read the directory where it cannot; and the kinds of path
 * the judgment's commit takes (H3). Where no policy root stands, it names no
 * design (A16).
 */
export function judgmentPrompt({ version, branch, worktree, tip }: { version: string; branch: string; worktree: string; tip: JudgmentTip }): string {
  const root = tip.policyRoot;
  const directories = tip.directories.flatMap((directory) => {
    const memo = memoWords(directory);
    const design = root === null ? [] : [`it holds ${directory.design ? "a" : "no"} ${codeSpan(DESIGN_FILE)}`];
    const said = [...design, memo.says].join(", and ");
    const under = [...memo.under, ...(directory.unread === null ? [] : [`Owlery's reader cannot read part of it: ${directory.unread}`])];
    return [`- ${codeSpan(directory.directory)}: ${said}${memo.says.endsWith(":") || under.length === 0 ? "" : ":"}`, ...under.map((line) => `  - ${line}`)];
  });
  return [
    `Settle release ${version} of the repository, by the order of work of your definition: a judgment made for the repository, which belongs to no work item. Your worktree's top is ${codeSpan(worktree)}, and every path below is from that top.`,
    "",
    `- The release: ${version}, whose branch is ${codeSpan(branch)}.`,
    `- The tip of that branch, which your worktree holds: ${codeSpan(tip.commit)}.`,
    root === null
      ? "- The policy root: none. The tip holds no directory at the path the records root's `config.json` names under `Policy root`, or at `docs` where it names none, so write no rule change."
      : `- The policy root: ${codeSpan(root)}.`,
    "",
    ...(directories.length === 0 ? ["The release holds no directory at the tip."] : ["The release's directories at the tip, oldest first, in the order their work merged:", "", ...directories]),
    "",
    root === null
      ? `Owlery's commit takes, of what you change, only the file ${codeSpan(CLOSING_MEMO_FILE)} at the top of each directory above. It leaves every other path out and names it in the pull request.`
      : `Owlery's commit takes, of what you change, only the paths under the policy root ${codeSpan(`${root}/`)} and the file ${codeSpan(CLOSING_MEMO_FILE)} at the top of each directory above. It leaves every other path out and names it in the pull request.`,
    "",
  ].join("\n");
}

/**
 * Of the paths the session changed, the ones the judgment's commit takes and
 * the ones it leaves out (H3, A9), each in text order once: it takes a path
 * under the policy root, where one stands, and the `gaps.md` at the top of
 * each of the release's directories, and leaves every other path, a `gaps.md`
 * deeper in a directory and one of a directory that is not the release's
 * among them.
 */
export function judgmentPaths({ changed, policyRoot, directories }: { changed: readonly string[]; policyRoot: string | null; directories: readonly ReleaseDirectory[] }): { takes: string[]; leaves: string[] } {
  const memos = new Set(directories.map(({ directory }) => `${directory}/${CLOSING_MEMO_FILE}`));
  const taken = (path: string): boolean => memos.has(path) || (policyRoot !== null && path.startsWith(`${policyRoot}/`));
  const paths = [...new Set(changed)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return { takes: paths.filter(taken), leaves: paths.filter((path) => !taken(path)) };
}

/**
 * The `gaps.md` of each directory whose memo the settler was to rewrite, one
 * that read `old form` or `no block` at the tip, and that reads neither
 * `rows` nor `none` at the judgment's commit, or is gone there, in the order
 * of `atTip` (A6). Where it names one, nothing is pushed.
 */
export function memosLeftUnread(atTip: readonly ReleaseDirectory[], atCommit: readonly ReleaseDirectory[]): string[] {
  const after = new Map(atCommit.map((directory) => [directory.directory, directory.memo]));
  return atTip.filter((directory) => rewrites(directory) && !["rows", "none"].includes(after.get(directory.directory)?.is ?? "")).map(({ directory }) => `${directory}/${CLOSING_MEMO_FILE}`);
}

/** The subject of the judgment's commit (H3): `docs: settle the rule changes and the open rows of release <version>`. */
export function judgmentSubject(version: string): string {
  return `docs: settle the rule changes and the open rows of release ${version}`;
}

/** The sentences of a settle's judgment that the release's row shows in the place of the close's. */
export const judgmentSays = {
  /** A settler's session judges the tip `tip` of release `version`, and the settle's pull request opens once it ends (*Scope* item 5). */
  working: (version: string, tip: string): string => `A settler's session writes the rule changes and decides the open rows of release ${version} at the tip ${tip.slice(0, 7)}, and Owlery opens the settle's pull request once it ends.`,
  /** The session left the memos `memos` it was to rewrite in no form the reader reads as rows or as `none`, so nothing is pushed for the tip `tip` (A6). */
  unread: (memos: readonly string[], tip: string): string =>
    `The settler's session left ${joinedWithAnd(memos.map(codeSpan))} in no form Owlery's reader of a closing memo reads as rows or as \`none\`, so Owlery pushed nothing and the settle stopped for the tip ${tip.slice(0, 7)}.`,
  /** The settle's judgment of the tip `tip` of release `version` did not finish, with the words of what ended it: the session failed or was stopped, at its limit or at a request, or could not begin, or git made no worktree or no commit (A8). Nothing is pushed, and the daemon judges that tip again only once the tip moves, the daemon restarts, or the setting is turned off and on (A7). */
  unfinished: (version: string, tip: string, words: string): string =>
    `The settle's judgment of release ${version} at the tip ${tip.slice(0, 7)} did not finish, so Owlery pushed nothing, and judges again once the branch moves, Owlery restarts, or the setting is turned off and on: ${words.trim().replace(/\.+$/u, "")}.`,
};

/** The line under the settler's account where it was cut. */
export const ACCOUNT_CUT_SAYS = "Owlery cut the settler's account here, so the body stays within the length GitHub takes for a pull request's body.";

/** The line in the place of the settler's account where Owlery took a settle's branch it did not push in this run, and so holds no account of the session that wrote it (A12). */
export const NO_ACCOUNT_SAYS = "Owlery found this settle's branch already pushed, by another daemon or by this one before it restarted, so it holds no account of the session that wrote it: the first commit of this pull request shows what it wrote.";

/**
 * The body of the pull request of a settle a settler wrote into (H5), in this
 * order: the opening paragraph of every settle's body
 * (`release-settle.ts#settleOpening`); a paragraph that says a settler's
 * session judged the release's rule changes and open rows before the removal,
 * in the pull request's first commit, that no party read it so Owlery does
 * not merge it, and that the person does, and, where no policy root stands,
 * that the session wrote no rule change (A16); the heading
 * `## What the settler wrote and decided` and the session's account in one
 * fenced block, its fence longer than each run of backticks the account
 * holds, without each part that names a finding of a review round
 * (`withheld-findings.ts#textTold`), or `NO_ACCOUNT_SAYS` where `account` is null, as for a branch Owlery
 * took and did not push (A12); where the commit left a path out, the heading
 * `## Paths the session changed that this pull request does not hold` and a
 * line for each as a code span (A9); and the files whose version the
 * settle's commit moves to the release's version, the number, and the
 * directories the removal takes out and keeps (`release-settle.ts#settleLists`,
 * #1698's `frame/design.md` H4). Where the body would
 * pass `limit` UTF-16 code units, the account is cut to fit, with
 * `ACCOUNT_CUT_SAYS` under its block.
 */
export function judgedBody(given: { release: { version: string; branch: string }; account: string | null; left: readonly string[]; policyRoot: string | null; removes: readonly string[]; keeps: readonly SettleKept[]; moves?: readonly VersionMove[] }, limit = BODY_LIMIT): string {
  const judged =
    given.policyRoot === null
      ? "The tip holds no policy root, so a settler's session wrote no rule change: it decided the open rows of the release's closing memos before the removal, in this pull request's first commit."
      : "A settler's session wrote the release's rule changes into the policy documents and decided the open rows of its closing memos before the removal, in this pull request's first commit.";
  const head = [
    settleOpening(given.release),
    "",
    `${judged} No party has read what the settler wrote, so Owlery does not merge this pull request, whatever the release's answer on its merge: you read it and merge it into ${codeSpan(given.release.branch)}.`,
    "",
    "## What the settler wrote and decided",
    "",
  ];
  const left = given.left.length === 0 ? [] : ["## Paths the session changed that this pull request does not hold", "", ...given.left.map((path) => `- ${codeSpan(path)}`)];
  const directories = settleLists(given.release, given.moves ?? [], given.removes, given.keeps);
  const tail = [...left, ...(left.length > 0 && directories.length > 0 ? [""] : []), ...directories];
  if (given.account === null) return [...head, NO_ACCOUNT_SAYS, ...(tail.length === 0 ? [] : ["", ...tail])].join("\n");
  const account = textTold(given.account, ANY_FINDING).replace(/\r\n|\r/gu, "\n").trimEnd();
  // The fence is the whole account's, so a cut account keeps it.
  const fence = fenced(account, "").split("\n")[0] ?? "```";
  const body = (text: string, cut: boolean): string => [...head, `${fence}text`, ...(text === "" ? [] : [text]), fence, ...(cut ? ["", ACCOUNT_CUT_SAYS] : []), ...(tail.length === 0 ? [] : ["", ...tail])].join("\n");
  const whole = body(account, false);
  if (whole.length <= limit) return whole;
  let end = Math.min(Math.max(0, limit - body("", true).length - 1), account.length);
  // A cut between the two code units of one character keeps neither.
  const last = account.charCodeAt(end - 1);
  if (end > 0 && last >= 0xd800 && last <= 0xdbff) end -= 1;
  return body(account.slice(0, end), true);
}
