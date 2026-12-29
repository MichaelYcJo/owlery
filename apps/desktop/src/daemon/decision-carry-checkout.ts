// The carry of a decision the person reversed in a checkout: a repository's main checkout
// (issue #139), or the worktree of a merged work item whose merged commit
// does not hold the reversal, or may not hold it (issue #1842), which `carry-place.ts` chooses. It
// holds the read of the decision's record at the commit the checkout stands
// at, what blocks a carry there, and the write of the decision's state as
// `carried #<number>`, whose commit is `record-in-checkout.ts#commitRecord`'s.
// What blocks a carry, the draft and the sentences are `decision-carry.ts`'s.
// No `gh` is called here: the caller calls `checkCarry` before it reaches
// GitHub, and `writeCarried`, which checks again, once it has the issue's
// number.
import { join } from "node:path";
import type { CarryDraft, DecisionCarry } from "../shared/protocol-carry";
import { ROOT } from "../shared/protocol-repository";
import type { CommitBounds } from "./bounded-git";
import { type MergedWithout, WORD_OWED_SAYS, carryDraft, carryHome, carrySubject, whyNotHere, whyNotThis } from "./decision-carry";
import { RECORD_FILE } from "./decision-record";
import { type DecisionBlock, type StepBlock, decisionLines, owedWords, readDecisionRecord, withCarried } from "./decision-record-text";
import { NO_IDENTITY_SAYS, changedInCheckout, commitRecord, knowsIdentity, recordAt, recordDiffers, recordIn } from "./record-in-checkout";
import { git } from "./records-place";
import { repositoryFileText } from "./repository-file";
import { SETTLE_TRAILER } from "./settle-removal";
import { standsAt } from "./worktree-stands";

/** What a carry in a work item's worktree has that one in a main checkout does not: the branch its commit lands on, its commit's trailer, why a person's hand act is held in the work item now or null, and what the merged commit says of the reversal. */
export interface InWorktree {
  branch: string;
  trailer: string;
  held: () => string | null;
  merged: MergedWithout;
}

/** The commit the checkout stands at, the branch it stands on or null, and what is under way there or null. It throws git's words where the checkout has no commit or cannot be read. */
async function standing(folder: string): Promise<{ commit: string; branch: string | null; under: string | null }> {
  const stands = await standsAt(folder);
  if (stands !== null) return { commit: stands.head, branch: stands.short, under: stands.under };
  const head = await git(folder, ["rev-parse", "--verify", "HEAD^{commit}"]);
  throw new Error(head.stderr.trim() || `git could not say where ${folder} stands`);
}

/** The path of the record of a work item's directory, given as the settle's plan names one. It throws where the text names no such directory, since a client sent it and the path is written to. */
function recordPath(directory: string): string {
  const [root, threads, name = "", ...deeper] = directory.split("/");
  if (root !== ROOT || threads !== "threads" || ["", ".", ".."].includes(name) || deeper.length > 0) throw new Error(`${directory} is no work item's directory`);
  return `${directory}/${RECORD_FILE}`;
}

/** Whether the record in a work item's worktree holds a word of the person's that the record at its commit does not, null where the commit holds none, which Owlery commits itself (`decision-record-text.ts#owedWords`). A record that cannot be read owes none. */
function owesWord(folder: string, path: string, committed: string | null): boolean {
  try {
    const written = repositoryFileText(join(folder, path));
    return written !== null && Object.values(owedWords(committed, written)).some((ids: number[]) => ids.length > 0);
  } catch {
    return false;
  }
}

/** The decision of that id the record's text holds, with the record's steps, which say whether a returned one is ended. It throws where the reader returns no such decision. */
function decisionIn(text: string, path: string, id: number): DecisionBlock & { steps: StepBlock[] } {
  const { decisions, steps } = readDecisionRecord(text);
  const decision = decisions.find((each) => each.id === id);
  if (decision === undefined) throw new Error(`The commit this checkout stands at holds no decision ${String(id)} that Owlery's reader reads in ${path}.`);
  return { ...decision, steps };
}

/** Why that decision, as the commit holds it, cannot be carried in the checkout, or null. */
async function whyNot(folder: string, path: string, decision: ReturnType<typeof decisionIn>): Promise<string | null> {
  const why = whyNotThis(path, await recordDiffers(folder, path), decision, decision.steps);
  if (why !== null) return why;
  if (!(await knowsIdentity(folder))) return NO_IDENTITY_SAYS;
  try {
    // The change is made once and not written, so a file the write would refuse, one git was told not to compare among them, is refused before an issue is opened.
    changedInCheckout(folder, path, (text) => withCarried(text, decision.id, carryHome(1)));
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/**
 * The draft of the issue a decision is carried to, read from the record as
 * the commit the checkout stands at holds it, with why the carry cannot
 * now be made where it cannot. Nothing is written. It reads no remote, so
 * its `repository` is null, which the caller fills. It throws where the
 * checkout, the commit or the record cannot be read, and where the record
 * holds no such decision, but in a work item's worktree where the branch, a
 * commit of the person's word or a session is waited for: what is waited for
 * can bring the decision, so the draft is then blocked with an empty title
 * and an empty body.
 */
export async function readCarryDraft(folder: string, directory: string, id: number, worktree: InWorktree | null = null): Promise<CarryDraft> {
  const path = recordPath(directory);
  const stands = await standing(folder);
  const held = worktree === null ? await recordAt(folder, stands.commit, path) : await recordIn(folder, stands.commit, path);
  const waits = whyNotHere(stands, null, worktree?.branch) ?? (worktree !== null && owesWord(folder, path, held) ? WORD_OWED_SAYS : null) ?? worktree?.held() ?? null;
  const draft = { commit: stands.commit, directory, decision: id, repository: null };
  if (worktree !== null && waits !== null && (held === null || !readDecisionRecord(held).decisions.some((each) => each.id === id))) return { ...draft, title: "", body: "", blocked: waits };
  const text = held ?? (await recordAt(folder, stands.commit, path));
  const decision = decisionIn(text, path, id);
  return { ...draft, ...carryDraft({ path, commit: stands.commit, decision, lines: decisionLines(text, id), merged: worktree?.merged ?? null }), blocked: waits ?? (await whyNot(folder, path, decision)) };
}

/** Reads the checkout again for a carry, and throws the one sentence of why it cannot be made there, which `readCarryDraft` gives, or that the checkout moved since the draft, or what `readCarryDraft` throws. Where it can, gives the branch the commit lands on and the record's path. Nothing is written. */
export async function checkCarry(folder: string, carry: DecisionCarry, worktree: InWorktree | null = null): Promise<{ branch: string; path: string }> {
  const path = recordPath(carry.directory);
  const stands = await standing(folder);
  // The commit is compared first, since another commit may hold no such record.
  const here = whyNotHere(stands, carry.commit, worktree?.branch);
  if (here !== null) throw new Error(here);
  const text = await recordAt(folder, stands.commit, path);
  const waits = (worktree !== null && owesWord(folder, path, text) ? WORD_OWED_SAYS : null) ?? worktree?.held() ?? null;
  if (waits !== null) throw new Error(waits);
  const why = await whyNot(folder, path, decisionIn(text, path, carry.decision));
  if (why !== null) throw new Error(why);
  return { branch: stands.branch ?? "", path };
}

/**
 * Writes the decision's state as `carried #<issue>` into the record in the
 * checkout and commits that file alone on the checkout's branch, with
 * `carrySubject` and the settle's trailer, or the work item's own in its
 * worktree, under `bounds`, and puts the record back where no commit is made,
 * as `record-in-checkout.ts#commitRecord` states. The checkout is checked again
 * first (`checkCarry`), since it may have changed while the issue was opened,
 * but not for what holds a hand act in the work item: a session that began
 * meanwhile leaves the commit to be tried, since the issue stands.
 */
export async function writeCarried(folder: string, carry: DecisionCarry, issue: number, bounds: CommitBounds = {}, worktree: InWorktree | null = null): Promise<void> {
  const { branch, path } = await checkCarry(folder, carry, worktree === null ? null : { ...worktree, held: () => null });
  const home = carryHome(issue);
  const holds = (text: string): boolean => {
    const { state } = decisionIn(text, path, carry.decision);
    return state.is === "carried" && state.home === home;
  };
  await commitRecord(folder, { branch, path, change: (text) => withCarried(text, carry.decision, home), holds, subject: carrySubject(issue), trailer: worktree?.trailer ?? SETTLE_TRAILER }, bounds);
}
