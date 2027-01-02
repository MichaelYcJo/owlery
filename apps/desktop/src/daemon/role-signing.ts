// What git signs of a role session's work: nothing (docs/architecture.md,
// "Agent adapters"). A person's signature says that the person stands behind a
// commit, no person has read a role's commit when it is made, and the launch
// refuses a role's commands the key and the agent, so a git that signed would
// make no commit there (#2008). The adapter gives the settings to a role's
// launch alone. The daemon's own git runs with the person's settings as they
// are. So where those settings sign, a branch the daemon's chain builds holds
// both kinds of commit, and the first stage that leaves an unsigned one there
// owes the work item's record a decision that says so. That read is made as
// the stage ends, over a repository the session left in the worktree too
// (`planted-gitlinks-kept.ts`): `git config --get` and `git log --format=raw`
// enter no repository inside the worktree, and what the daemon tells every log
// (`git-past-settings.ts`) keeps a `log.showSignature` of the person's from
// starting the program that checks signatures. So what stops the chain there delays no read, and a commit the
// person makes before they continue is told of as no agent's. Where the
// daemon ended before that read, the next one makes it from the kept read
// (`cut-stage-files.ts`), up to the head the session left.
import { join } from "node:path";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { repositoryFileText } from "./repository-file";
import type { LocalDecision } from "./stage-outcome";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The settings by which git signs a commit or a tag that no command line asked it to sign, each of which a role's launch turns off. */
export const SIGNING_SETTINGS = ["commit.gpgsign", "tag.gpgsign", "tag.forceSignAnnotated"] as const;

/**
 * The names a role's launch adds to its environment, by which git in each
 * command reads every one of `SIGNING_SETTINGS` as `false`. Git reads a
 * setting given so above the repository's own config and the person's, and no
 * file of either is written. `more` are the other settings a launch gives its
 * git (`session-commits.ts#recordFilterFor`), since the count is the whole of
 * the session's: its environment is made new and holds none of the daemon's.
 */
export function signingOff(more: readonly (readonly [key: string, value: string])[] = []): Record<string, string> {
  const settings = [...SIGNING_SETTINGS.map((setting) => [setting, "false"] as const), ...more];
  return Object.fromEntries([["GIT_CONFIG_COUNT", String(settings.length)], ...settings.flatMap(([key, value], index) => [[`GIT_CONFIG_KEY_${String(index)}`, key], [`GIT_CONFIG_VALUE_${String(index)}`, value]])]) as Record<string, string>;
}

/** What the decision on a role's unsigned commits decided. A record that holds a decision of the kind `local` in these words holds it already, so another wording is written once more into the record of a work item that was told in this one. */
export const UNSIGNED_DECIDED = "The commits the chain's agents make on this branch are not signed, though git is set to sign commits here. The commits Owlery itself makes are signed by your git.";

/** The grounds of that decision. */
export const UNSIGNED_GROUNDS = "`commit.gpgsign` is on here, and a commit made on the branch since an agent of the chain started its work carries no signature. A signature says that you stand behind a commit, and Owlery gives no agent of the chain your key, so git signs none of their commits.";

/** The `heavy:` line of that decision. */
export const UNSIGNED_HEAVY = "No later commit adds a signature to one of these, and a rule that requires signed commits refuses them. Reversing this decision signs none of them, since no agent of the chain holds your key. Where such a rule stands, signing them yourself, which gives each a new id, or changing the rule is up to you.";

/** Whether the text of a work item's record of decisions holds the decision, whatever its state. */
const holdsIt = (text: string): boolean => readDecisionRecord(text).decisions.some(({ kind, decided }) => kind === "local" && decided === UNSIGNED_DECIDED);

/** Whether git signs a commit made in the worktree that no command line asked it to sign, as its settings for that worktree say. It opens no key and starts no signing program, and throws git's words where a setting does not read. */
async function settingsSign(worktree: string): Promise<boolean> {
  return (await git(worktree, ["config", "--type=bool", "--default=false", "--get", "commit.gpgsign"])).trim() === "true";
}

/** Whether a commit on the own line of `to` after `from` carries no signature, read from each commit's header, so none is checked against a key. Git indents each line of a message there, so no message reads as a header. */
async function unsignedSince(worktree: string, from: string, to: string): Promise<boolean> {
  const commits = (await git(worktree, ["log", "-z", "--first-parent", "--format=raw", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES)).split("\0");
  return commits.some((commit) => commit !== "" && !/^gpgsig(?:-sha256)? /mu.test(commit));
}

/**
 * The decision of the kind `local` a stage owes, by `by` and heavy, where a
 * commit made in the worktree since the head `from`, up to `to`, carries no
 * signature while git's settings sign commits there. It is none where the record of
 * `directory` holds it already, as the worktree holds that record, so one
 * that a refused commit left written counts; where the stage's role writes
 * nothing or the read before its session failed (`from` null); and where git
 * cannot say, which the log then says. A stage that owes none ends as it
 * would without this read.
 */
export async function unsignedDecision(worktree: string, from: string | null, directory: string | null, by: string, to = "HEAD"): Promise<LocalDecision | null> {
  if (from === null) return null;
  try {
    if (directory !== null && holdsIt(repositoryFileText(join(directory, RECORD_FILE)) ?? "")) return null;
    if (!(await settingsSign(worktree)) || !(await unsignedSince(worktree, from, to))) return null;
    return { kind: "local", decided: UNSIGNED_DECIDED, grounds: UNSIGNED_GROUNDS, heavy: UNSIGNED_HEAVY, by };
  } catch (error) {
    console.error(`whether git signs the commits made in ${worktree} was not read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}
