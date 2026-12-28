// Which check runs a repository's suite: the key `Test runner` of the records
// root's `config.json`, `local` for the run of the `Broad gate` command
// Owlery makes on the machine, which an absent key means too, or the name of
// one check as GitHub lists it on a pull request, read as the work item's
// base holds it and never at the branch's head, so a branch cannot name the
// check that judges it. A value that does not read means the local run, and
// the reader says which value it did not read.
//
// `Test runner` is a key of the AgenticSeal plugin's too, in the same
// grammar, and this reader refuses one name beside it: `inspection`, Owlery's
// own check, which runs no suite. The state of the named check at a pull
// request's head is `test-runner-check.ts`'s.
import { INSPECTION_CHECK } from "../shared/protocol-github";
import { ROOT } from "../shared/protocol-repository";
import { jsonType, topKeyCount } from "./accepted-inspectors";
import { pushTarget } from "./github";
import { fileAtName } from "./hotfix-prefix";
import type { StoredWorkItem } from "./repositories";

/** The key of the records root's `config.json` that names the check. */
export const TEST_RUNNER_KEY = "Test runner";

/** The value that means the run of the `Broad gate` command on the machine, as an absent key does. */
export const LOCAL_RUNNER = "local";

/** The records root's `config.json`, from the repository's top. */
const CONFIG_FILE = `${ROOT}/config.json`;

/** Which case of a value that does not read a text is, in the order the reader looks for them: no JSON, no object, the key written twice, a value that is no string, an empty string, a line break in the name, a blank at either end of it, the name of Owlery's own check. */
export type RunnerUnread = "parse" | "object" | "twice" | "value" | "empty" | "lines" | "blank" | "inspection";

/** What a `config.json` says under the key: the local run, by `local` or by no key; the name of a check; or why the value does not read, as a sentence that names the file and the key, which means the local run too. */
export type TestRunner = { is: "local" } | { is: "named"; name: string } | { is: "unread"; unread: RunnerUnread; says: string };

/** The base's answer: what the key reads as there, or that Owlery cannot tell which check the base names, since git could not read a base or two bases name different checks, which `differ` says, with a sentence that says so. A reader that holds a merge holds it on the second. */
export type BaseTestRunner = TestRunner | { is: "unreadable"; says: string; differ?: true };

/** What the value of the key is, as a sentence of a value that does not read says it. */
const WHAT_IT_HOLDS = `and its value is \`${LOCAL_RUNNER}\` or the name of one check, as GitHub lists it on a pull request`;

// The two classes are written out by code point, since JavaScript's `\s` and Python's `str.isspace` differ on U+001C to U+001F, U+0085 and U+FEFF, and a reader in Python of the same key takes the same classes.
/** A character that ends a line. */
const LINE_BREAK = /[\n\v\f\r\u001c-\u001e\u0085\u2028\u2029]/u;
/** A blank at either end of a text. */
const BLANK_END = /^[\t\u001f \u00a0\u1680\u2000-\u200a\u202f\u205f\u3000\ufeff]|[\t\u001f \u00a0\u1680\u2000-\u200a\u202f\u205f\u3000\ufeff]$/u;

/**
 * What the text of a records root's `config.json` says under `Test runner`,
 * read past a byte order mark an editor wrote: `local` for no text, for an
 * object that holds no such key and for the string `local`; `named` with the
 * string the key holds, as it is written; and `unread` for a text that does
 * not parse, that is no object or that names the key twice, and for a value
 * that is no string, an empty string, a string with a line break or a blank
 * at either end, and `inspection`.
 */
export function testRunner(text: string | null): TestRunner {
  if (text === null) return { is: "local" };
  const bare = text.replace(/^\ufeff/u, "");
  const unread = (kind: RunnerUnread, says: string): TestRunner => ({ is: "unread", unread: kind, says });
  let parsed: unknown;
  try {
    parsed = JSON.parse(bare);
  } catch {
    return unread("parse", `\`${CONFIG_FILE}\` does not parse as JSON, so \`${TEST_RUNNER_KEY}\` cannot be read`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return unread("object", `\`${CONFIG_FILE}\` holds a JSON ${jsonType(parsed)} where the config is one object of keys, so \`${TEST_RUNNER_KEY}\` cannot be read`);
  if (!Object.hasOwn(parsed, TEST_RUNNER_KEY)) return { is: "local" };
  const count = topKeyCount(bare, TEST_RUNNER_KEY);
  if (count > 1) return unread("twice", `\`${TEST_RUNNER_KEY}\` is written ${String(count)} times in \`${CONFIG_FILE}\`, and it holds one value`);
  const value = (parsed as Record<string, unknown>)[TEST_RUNNER_KEY];
  const holds = (what: string): string => `\`${TEST_RUNNER_KEY}\` of \`${CONFIG_FILE}\` holds ${what}, ${WHAT_IT_HOLDS}`;
  if (typeof value !== "string") return unread("value", holds(`a JSON ${jsonType(value)}`));
  if (value === LOCAL_RUNNER) return { is: "local" };
  if (value === "") return unread("empty", holds("an empty string"));
  if (LINE_BREAK.test(value)) return unread("lines", holds(`${JSON.stringify(value)}, which holds a line break`));
  if (BLANK_END.test(value)) return unread("blank", holds(`${JSON.stringify(value)}, which has a blank at an end`));
  if (value === INSPECTION_CHECK) return unread("inspection", holds(`\`${INSPECTION_CHECK}\`, Owlery's own check, which runs no suite`));
  return { is: "named", name: value };
}

/** The name of the check an answer names, or null where it names none. */
export function namedCheck(answer: BaseTestRunner): string | null {
  return answer.is === "named" ? answer.name : null;
}

/**
 * The answer a merge of a work item's pull request is held on, for the press
 * of "Merge", the watch and the daemon's merge: the key as the base the work
 * item stores holds it, and as the branch `merges` holds it, the one the
 * pull request merges into as GitHub names it, where that is another base.
 * The stored base is read at the base branch as git resolves that name in the
 * worktree (`WorkItem.baseBranch`), and at the commit the work starts from
 * (`baseCommit`) where the name gives no commit. `merges` is that base where
 * it is the stored base's name on GitHub (`github.ts#pushTarget`), and is
 * otherwise read at the remote-tracking branch of its name, on the remote
 * the daemon pushes to. The branch's head is never read. A base that names a
 * check gives the answer, whatever the other says. Where the two name
 * different checks, the answer is `unreadable`, as it is where git gives no
 * commit for one of them or fails, and where git cannot read `merges` its
 * sentence says to fetch that branch. A work item that stores no base has none that names a check, so the
 * stored base then reads `local`. `merges` is left out by a caller that has
 * read no pull request. It throws nothing.
 */
export async function baseTestRunner(item: Pick<StoredWorkItem, "worktree" | "baseBranch" | "baseCommit">, merges?: string): Promise<BaseTestRunner> {
  const { worktree, baseBranch, baseCommit } = item;
  const stored = await testRunnerAt(worktree, [baseBranch, baseCommit]);
  if (merges === undefined || stored.is === "unreadable") return stored;
  const into = `${merges}, the branch the pull request merges into on GitHub`;
  let target: Awaited<ReturnType<typeof pushTarget>>;
  try {
    target = await pushTarget(worktree, baseBranch);
  } catch (error) {
    // No remote can be told only where the stored base names no remote's branch, so its own name is the one GitHub holds it under.
    if (merges === baseBranch) return stored;
    return { is: "unreadable", says: `Owlery could not read \`${TEST_RUNNER_KEY}\` of \`${CONFIG_FILE}\` at ${into}, so it cannot tell which check runs the repository's suite and does not merge the pull request: ${error instanceof Error ? error.message : String(error)}.` };
  }
  if (merges === target.base) return stored;
  const other = await testRunnerAt(worktree, [`refs/remotes/${target.remote}/${merges}`], into);
  if (other.is === "unreadable") return { ...other, says: `${other.says} Fetch ${merges} from ${target.remote}, and Owlery reads it there.` };
  if (stored.is === "named" && other.is === "named" && stored.name !== other.name) return { is: "unreadable", differ: true, says: `The work item's base names the check ${stored.name} in \`${TEST_RUNNER_KEY}\`, and ${into}, names ${other.name}, so Owlery cannot tell which check runs the repository's suite and does not merge the pull request.` };
  return stored.is === "named" ? stored : other;
}

/**
 * The key as the first of `bases` git gives a commit for in the worktree
 * holds it, each a branch's name or a commit, or null for one that is not
 * stored. The order, which owes no run of the broad gate on the machine under
 * a named check (`chain/standing.ts#standingOf`), and a caller that writes
 * the check into the pull request's body or the inspection sheet give the
 * bases the chain reads the branch against, in their order
 * (`daemon-chain-run.ts#ChainRunSubject.chainBase`): the one git reads for round
 * 1's record (`chain/standing.ts#recordedRead`), then the stored ones. No base at all names no
 * check and reads `local`. None that gives a commit, and a read git fails,
 * read `unreadable`, `at` naming the base in the sentence. `asked`, where it
 * is given, takes each base this read asked git for and git answered, with
 * the commit it gave, whole, or null where it gave none, so a caller that
 * reads that commit too starts no git of its own for it. It throws nothing.
 */
export async function testRunnerAt(worktree: string, bases: readonly (string | null)[], at = "the work item's base", asked?: Map<string, string | null>): Promise<BaseTestRunner> {
  const named = bases.filter((base) => base !== null);
  if (named.length === 0) return { is: "local" };
  let why = `git gives no commit for ${named.join(" or ")}`;
  try {
    for (const base of named) {
      const read = await fileAtName(worktree, base, CONFIG_FILE);
      asked?.set(base, read?.commit ?? null);
      if (read !== null) return testRunner(read.text);
    }
  } catch (error) {
    why = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
  }
  return { is: "unreadable", says: `Owlery could not read \`${TEST_RUNNER_KEY}\` of \`${CONFIG_FILE}\` at ${at}, so it cannot tell which check runs the repository's suite and does not merge the pull request: ${why}.` };
}
