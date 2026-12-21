// The record of one merge of the base that a work item's crafter resolved:
// the file `trail/merges/merge-<N>.md` of a work item's directory
// (`chain/record-names.ts#MERGES_FOLDER`), `<N>` one more than the highest
// number the head holds there, and 1 where it holds none (H1 of #920). The
// daemon's chain writes it once the crafter's pass has made the merge
// (`merge-pass-stages.ts#recordMerge`), in a commit that names the crafter's
// session, and never edits it. It holds two blocks and no other text: the
// merge (`record-blocks.ts#MERGE_BLOCK`), and the crafter's account of it as
// its pass handed it back (`record-blocks.ts#ACCOUNT_BLOCK`). The round that
// reads the merge is owed by the merge commit and not by the record. The pull
// request check does not read the folder.
//
// It reads no file, so a test and the daemon read alike.
import { ACCOUNT_BLOCK, MERGE_BLOCK, type Block, type Kind, assemble, field, read } from "./record-blocks";

/** The kinds a merge record holds. */
const MERGE_RECORD: readonly Kind[] = [MERGE_BLOCK, ACCOUNT_BLOCK];

/** One merge as its record's first block names it: the record's number, the base's name as the work item stores it, the base's commit that was merged, the branch's head before the merge and the merge commit, each whole, and each path git left in conflict, in git's order. */
export interface Merge {
  number: number;
  base: string;
  commit: string;
  onto: string;
  merged: string;
  paths: string[];
}

/** The crafter's account of a merge: for each path in conflict, in the merge's order, what of each side the resolution keeps there, then each case the pass added where the two works meet, from the worktree's top with its name, or in their place the reason no case holds. */
export interface MergeAccount {
  resolved: { path: string; how: string }[];
  cases: string[];
  noCase: string | null;
}

/** What a merge record holds: its merge and its account, each null where no block of it reads, and the refusals and notices of the reader. */
export interface MergeRecord {
  merge: Merge | null;
  account: MergeAccount | null;
  refusals: { line: number; why: string }[];
  notices: { line: number; why: string }[];
}

/** The heading of a merge record. */
export function mergeHeading(merge: number, workItem: string): string {
  return `# Merge ${String(merge)}: ${workItem}`;
}

const NO_MERGE_BLOCK = "no merge block: a merge record opens with one `aicd` block that holds `merge:`, `base:`, `commit:`, `onto:`, `merged:` and a `path:` line for each path in conflict";
const NO_ACCOUNT = "no account block: a merge record holds the crafter's account under its merge block";
const SECOND_MERGE = "a second merge block: a merge record holds one";
const ACCOUNT_FIRST = "an account block before the merge block: a merge record's account stands under its merge block";
const SECOND_ACCOUNT = "a second account block: a merge record holds one account";

/** The account an account block gives. */
export function accountOf(block: Block): MergeAccount {
  const paths = block.fields.get("resolved:") ?? [];
  const hows = block.fields.get("how:") ?? [];
  return {
    resolved: paths.map(({ value }, at) => ({ path: value, how: hows[at]?.value ?? "" })),
    cases: (block.fields.get("case:") ?? []).map(({ value }) => value),
    noCase: field(block, "no-case:")?.value ?? null,
  };
}

/**
 * Why an account does not account for a merge, or null where it does: its
 * number is the merge's, and its `resolved:` lines name the merge's paths in
 * conflict, each once, in the merge's order.
 */
export function accountFault(account: { number: number; resolved: readonly { path: string }[] }, merge: Pick<Merge, "number" | "paths">): string | null {
  if (account.number !== merge.number) return `the account is opened by \`account: ${String(account.number)}\`, and the merge is merge ${String(merge.number)}`;
  const named = account.resolved.map(({ path }) => path);
  if (named.length === merge.paths.length && named.every((path, at) => path === merge.paths[at])) return null;
  return `its \`resolved:\` lines name ${named.map((path) => `\`${path}\``).join(", ")}, and the paths in conflict are ${merge.paths.map((path) => `\`${path}\``).join(", ")}, in that order`;
}

/**
 * What a merge record holds, as `mergeRecordText` writes it: the one merge
 * block, and the one account block under it. A record with no merge block,
 * and one with a merge block and no account block, are refused at line 0
 * where nothing else is refused; a second merge block, an account block above
 * the merge block and a second account block are each refused at their line
 * and not read, and an account that does not account for its merge
 * (`accountFault`) is refused at its block's line.
 */
export function readMergeRecord(text: string): MergeRecord {
  const got = read(text, MERGE_RECORD);
  const refusals = got.refusals.map(({ line, why }) => ({ line, why }));
  let merge: Merge | null = null;
  let account: MergeAccount | null = null;
  for (const block of got.blocks) {
    if (block.kind === MERGE_BLOCK) {
      if (merge !== null) {
        refusals.push({ line: block.line, why: SECOND_MERGE });
        continue;
      }
      const whole = (key: string): string => field(block, key)?.value ?? "";
      merge = { number: Number(whole("merge:")), base: whole("base:"), commit: whole("commit:"), onto: whole("onto:"), merged: whole("merged:"), paths: (block.fields.get("path:") ?? []).map(({ value }) => value) };
    } else if (merge === null) refusals.push({ line: block.line, why: ACCOUNT_FIRST });
    else if (account !== null) refusals.push({ line: block.line, why: SECOND_ACCOUNT });
    else {
      const fault = accountFault({ number: Number(field(block, "account:")?.value), ...accountOf(block) }, merge);
      if (fault === null) account = accountOf(block);
      else refusals.push({ line: block.line, why: `an account that does not account for its merge: ${fault}` });
    }
  }
  if (refusals.length === 0 && merge === null) refusals.push({ line: 0, why: NO_MERGE_BLOCK });
  else if (refusals.length === 0 && account === null) refusals.push({ line: 0, why: NO_ACCOUNT });
  refusals.sort((a, b) => a.line - b.line);
  return { merge, account, refusals, notices: got.notices };
}

/**
 * The text of a merge record: its heading with the work item's directory's
 * name, a blank line, the merge block, a blank line and the account block.
 * It throws where the reader would refuse it, as it refuses a commit that is
 * not whole, a merge with no path, an account with no case and no reason, and
 * an account whose paths are not the merge's, each with the reader's words.
 */
export function mergeRecordText(given: { workItem: string; merge: Merge; account: MergeAccount }): string {
  const { merge, account } = given;
  const first = assemble(
    [
      ["merge:", String(merge.number)],
      ["base:", merge.base],
      ["commit:", merge.commit],
      ["onto:", merge.onto],
      ["merged:", merge.merged],
      ...merge.paths.map((path): [string, string] => ["path:", path]),
    ],
    MERGE_RECORD,
  );
  const second = assemble(
    [
      ["account:", String(merge.number)],
      ...account.resolved.flatMap(({ path, how }): [string, string][] => [
        ["resolved:", path],
        ["how:", how],
      ]),
      ...account.cases.map((name): [string, string] => ["case:", name]),
      ...(account.noCase === null ? [] : [["no-case:", account.noCase] as [string, string]]),
    ],
    MERGE_RECORD,
  );
  const text = [mergeHeading(merge.number, given.workItem), "", first, second].join("\n");
  const [refused] = readMergeRecord(text).refusals;
  if (refused !== undefined) throw new Error(`the reader refuses line ${String(refused.line)} of the merge record: ${refused.why}`);
  return text;
}
