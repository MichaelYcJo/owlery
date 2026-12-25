// What git signs of a role session's work: nothing (docs/architecture.md,
// "Agent adapters"). A person's signature says that the person stands behind a
// commit, no person has read a role's commit when it is made, and the launch
// refuses a role's commands the key and the agent, so a git that signed would
// make no commit there (#2008). The adapter gives the settings to a role's
// launch alone. The daemon's own git runs with the person's settings as they
// are. So where those settings sign, a branch the daemon's chain builds holds
// both kinds of commit, and the first stage that leaves an unsigned one there
// owes the work item's record a decision that says so. Which commits a stage
// left is read from the head before its session. That head is kept in the
// daemon's run folder until the read is made and what it found is recorded,
// so a stage the daemon's end cut, and one that stopped on a repository it
// left in the worktree (`planted-gitlinks-kept.ts`), where no git of this
// module runs, leave the read to the work item's next stage.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import { isRecord } from "./json-values";
import { repositoryFileText } from "./repository-file";
import type { ReadOf } from "./run-files-kept";
import type { LocalDecision } from "./stage-outcome";
import { writeWholeFile } from "./whole-file";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The settings by which git signs a commit or a tag that no command line asked it to sign, each of which a role's launch turns off. */
export const SIGNING_SETTINGS = ["commit.gpgsign", "tag.gpgsign", "tag.forceSignAnnotated"] as const;

/**
 * The names a role's launch adds to its environment, by which git in each
 * command reads every one of `SIGNING_SETTINGS` as `false`. Git reads a
 * setting given so above the repository's own config and the person's, and no
 * file of either is written. The count is the whole of the session's, since
 * its environment is made new and holds none of the daemon's.
 */
export function signingOff(): Record<string, string> {
  return Object.fromEntries([["GIT_CONFIG_COUNT", String(SIGNING_SETTINGS.length)], ...SIGNING_SETTINGS.flatMap((setting, index) => [[`GIT_CONFIG_KEY_${String(index)}`, setting], [`GIT_CONFIG_VALUE_${String(index)}`, "false"]])]) as Record<string, string>;
}

/** What the decision on a role's unsigned commits decided. A record that holds a decision of the kind `local` in these words holds it already, so another wording is written once more into the record of a work item that was told in this one. */
export const UNSIGNED_DECIDED = "The commits the agents make on this branch are not signed, though git is set to sign commits here. The commits Owlery itself makes are signed by your git.";

/** The grounds of that decision. */
export const UNSIGNED_GROUNDS = "`commit.gpgsign` is on here, and a commit made on the branch since an agent started its work carries no signature. A signature says that you stand behind a commit, and Owlery gives no agent your key, so git signs none of the agents' commits.";

/** The `heavy:` line of that decision. */
export const UNSIGNED_HEAVY = "No later commit adds a signature to one of these, and a rule that requires signed commits refuses them. Reversing this decision signs none of them, since no agent holds your key. Where such a rule stands, signing them yourself, which gives each a new id, or changing the rule is up to you.";

/** Whether the text of a work item's record of decisions holds the decision, whatever its state. */
const holdsIt = (text: string): boolean => readDecisionRecord(text).decisions.some(({ kind, decided }) => kind === "local" && decided === UNSIGNED_DECIDED);

/** Whether git signs a commit made in the worktree that no command line asked it to sign, as its settings for that worktree say. It opens no key and starts no signing program, and throws git's words where a setting does not read. */
async function settingsSign(worktree: string): Promise<boolean> {
  return (await git(worktree, ["config", "--type=bool", "--default=false", "--get", "commit.gpgsign"])).trim() === "true";
}

/** Whether a commit on the head's own line after `from` carries no signature, read from each commit's header, so none is checked against a key. Git indents each line of a message there, so no message reads as a header. */
async function unsignedSince(worktree: string, from: string): Promise<boolean> {
  const commits = (await git(worktree, ["log", "-z", "--first-parent", "--no-show-signature", "--format=raw", `${from}..HEAD`, "--"], BRANCH_OUTPUT_BYTES)).split("\0");
  return commits.some((commit) => commit !== "" && !/^gpgsig(?:-sha256)? /mu.test(commit));
}

/**
 * The decision of the kind `local` a stage owes, by `by` and heavy, where a
 * commit made in the worktree since the head `from` carries no signature
 * while git's settings sign commits there. It is none where the record of
 * `directory` holds it already, as the worktree holds that record, so one
 * that a refused commit left written counts; where no head is known
 * (`from` null), as after a stage whose role writes nothing; and where git
 * cannot say, which the log then says. A stage that owes none ends as it
 * would without this read.
 */
export async function unsignedDecision(worktree: string, from: string | null, directory: string | null, by: string): Promise<LocalDecision | null> {
  if (from === null) return null;
  try {
    if (directory !== null && holdsIt(repositoryFileText(join(directory, RECORD_FILE)) ?? "")) return null;
    if (!(await settingsSign(worktree)) || !(await unsignedSince(worktree, from))) return null;
    return { kind: "local", decided: UNSIGNED_DECIDED, grounds: UNSIGNED_GROUNDS, heavy: UNSIGNED_HEAVY, by };
  } catch (error) {
    console.error(`whether git signs the commits made in ${worktree} was not read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** The folder of the run folder that holds the kept heads, one file for each work item. */
const STARTS_FOLDER = "unsigned-since";

const startFile = (runDir: string, workItemId: number): string => join(runDir, STARTS_FOLDER, `${String(workItemId)}.json`);

/** Keeps the head before a stage's session, in place of any before it. Where the run folder refuses it, or the daemon was given none, nothing is kept and the log says why. */
export function keepStart(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, head: string): void {
  if (runDir === undefined) return;
  try {
    const file = startFile(runDir, id);
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    writeWholeFile(file, JSON.stringify({ createdAt, worktree, head }));
  } catch (error) {
    console.error(`the head of ${worktree} before the stage was not kept, so an end of the daemon during the stage leaves its unsigned commits untold: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** The kept head of a work item, or null where none is, or it does not read, or is that of another work item an earlier list gave the same id. */
export function keptStart(runDir: string | undefined, { id, createdAt, worktree }: ReadOf): string | null {
  if (runDir === undefined) return null;
  try {
    const value: unknown = JSON.parse(readFileSync(startFile(runDir, id), "utf8"));
    return isRecord(value) && value.createdAt === createdAt && value.worktree === worktree && typeof value.head === "string" ? value.head : null;
  } catch {
    return null;
  }
}

/** Removes the kept head of a work item, where one stands. A removal that fails is logged. */
export function dropStart(runDir: string | undefined, workItemId: number): void {
  if (runDir === undefined) return;
  try {
    rmSync(startFile(runDir, workItemId), { force: true });
  } catch (error) {
    console.error(`the kept head of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
