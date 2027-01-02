// The sending of a work item's head and its pull request (*Scope* item 6 of
// #64), which the chain's pull request stage
// (`daemon-pull-request-stage.ts#PullRequestStage.runPullRequest`) and a person's
// press (`daemon-open-pull-request.ts`) both call, so one cleared head is sent
// with one body whichever of them sends it, and the check `inspection` gives
// one verdict on both. The callers decide whether a head may be sent, the
// press through `pull-request-press.ts#pressPlan`; this
// module pushes it and opens or ties its pull request. The watch
// (`pull-request-follow.ts#PullRequestFollow`) rewrites an open
// pull request's sections here too, for a cleared head it did not push, and
// pushes here the commits of marks that part the branch from it (`sendMarks`),
// which opens no pull request.
import { writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { type Back, composeBack } from "../shared/inspection-sheet";
import type { HeavyRead } from "../shared/protocol-decisions";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { ROOT } from "../shared/protocol-repository";
import type { WorkItem } from "../shared/protocol-work-item";
import { branchHead } from "./branch-since-base";
import { ignoredSentSays } from "./chain/says";
import { branchClosings } from "./closing-commits";
import { commitNamed, fileAt, holdsCommit } from "./commit-reads";
import { ROUTING_FILE } from "./decision-record";
import { envSentSays, unsentPaths } from "./env-files";
import { DEFAULT_HOTFIX_PREFIX, HOTFIX_KEY } from "./hotfix-prefix";
import { BODY_LIMIT, type BodyRecords, type GitHubCli, type Listed, type Viewed, bodyRecords, createPullRequest, editPullRequest, openPullRequests, pullRequestBody, pullRequestTitle, pushTarget, remoteBranchHead, viewPullRequest, withSections, writeUpstream } from "./github";
import { backRecords } from "./inspection-sheet-records";
import { backTold } from "./withheld-findings";
import type { SentBranch } from "./merged-meanwhile";
import { pathSectionAt } from "./path-section";
import type { Earlier } from "./pull-request-find";
import { pushFrom, pushPlace } from "./pull-request-push";
import { pushName } from "./push-name";
import type { HookRan } from "./repositories";
import { routeRows } from "./routing-declaration";
import { refuseUnlinked } from "./shot-links";
import { type BaseTestRunner, namedCheck } from "./test-runner";
import type { ItemWrite } from "./work-item-writes";
import { underLook } from "./write-look";

/** What a pull request's body is composed from: a cleared head's records and its inspection sheet, or the prefix of a hotfix branch, whose body holds no inspection section. */
export type SendBody = { under: "cleared"; records: BodyRecords; back: Back } | { under: "hotfix"; prefix: string };

/** What a sending is given: the person's `gh`, the worktree, the branch and the head commit by its id, what git reads the branch's commits from (`from`), the address of the pull request the daemon stores with the work item, whatever its state, or null where it stores none (`follows`), what is asked right before a pull request is opened, with the head, the branch's names on the remote and the base the pull request would merge into, which throws where none may be (`beforeCreate`, `merged-meanwhile.ts#MergedMeanwhile.beforeCreate`), what is asked in the step that starts the push and in the one that starts `gh pr create`, which gives why that may not start, or null once the caller noted it (`begins`, `work-item-writes.ts#WorkItemWrites.begins`), what takes what the push that went tells of the repository's push hook (`pushed`), the work item's base branch and base commit, what tells the names its branch bore before (`earlier`), its title, what the base the chain reads the branch against says under `Test runner`, whose check's state the last read gives (`github.ts#viewPullRequest`) (`testRunner`), the file the body is written to, and what composes the body, asked with that check, or null where the base names none, once the remote is told. */
export interface Sending {
  cli: GitHubCli;
  worktree: string;
  branch: string;
  head: string;
  from: string;
  follows: string | null;
  beforeCreate: (sent: SentBranch) => Promise<void>;
  begins: (write: Exclude<ItemWrite, { is: "merge" }>) => string | null;
  pushed: (ran: HookRan | null) => void;
  baseBranch: string | null;
  baseCommit: string | null;
  earlier: Earlier;
  title: string;
  testRunner: BaseTestRunner;
  bodyFile: string;
  body: (testRunner: string | null) => Promise<SendBody>;
}

/** A sending that `Sending.begins` kept back: its message is why, and names the branch where the head was pushed before. */
export class SendKept extends Error {}

/**
 * The pull requests of a branch's list that are the work item's: each of
 * this repository, and one GitHub lists from another repository's fork
 * (`github.ts#Listed`) only where it is `follows`, the address of the pull
 * request the daemon stores with the work item. Any other fork's pull
 * request of the branch's name is a stranger's, which the sending neither
 * ties nor counts (#1510), as the look adopts none (`pull-request-find.ts#belonging`).
 * The sending and the watch's rewrite both read the list by it.
 */
function workItemsOwn(listed: readonly Listed[], follows: string | null): Listed[] {
  return listed.filter((each) => !each.fromFork || each.url === follows);
}

/** What a sending gives: the pull request as `gh pr view` read it, and whether it opened it (false where it tied the work item's one open pull request of the branch). */
export interface Sent {
  viewed: Omit<Viewed, "inspected">;
  opened: boolean;
}

/**
 * What a cleared head's body is composed from: the records the head commit
 * holds in the work item's directory, a folder of the worktree
 * (`github.ts#bodyRecords`), and the inspection sheet composed from what
 * those records say for it and the ledger's entries of the work item as
 * they stand then, as `readBackRecords` and `readLedger` give them to the
 * window (`../shared/inspection-sheet`). The head holds a cleared
 * inspection, so no commit lapsed it, and the reader is handed no
 * inspection: the body names no commit that lapsed one. `testRunner` is the
 * check that the base the chain reads the branch against names in
 * `Test runner`, which the body's
 * inspection section names, or null where it names none. `unread` tells which
 * heavy decision the merge the person gave Owlery waits for, and is null
 * where they gave it none (`daemon-pull-request.ts#PullRequestSubject.unreadOf`).
 * The body says so of a decision only where the routing at the head leaves
 * the merge to Owlery too, as the watch reads it before it merges. The
 * section of the path is read at the head against `base`, the work item's
 * base branch and base commit, as the window's strip reads it.
 */
export async function clearedBody(worktree: string, directory: string, head: string, ledger: { entries: LedgerEntry[]; unread: number }, testRunner: string | null, unread: ((decision: HeavyRead) => boolean) | null, base: Pick<WorkItem, "baseBranch" | "baseCommit">): Promise<Extract<SendBody, { under: "cleared" }>> {
  const read = await bodyRecords(worktree, head, relative(worktree, directory));
  const routed = unread === null ? null : routeRows((await fileAt(worktree, head, join(relative(worktree, directory), ROUTING_FILE))) ?? "");
  const waits = ({ id, decided, heavy }: BodyRecords["heavy"][number]): boolean => unread !== null && routed?.merge === "Owlery" && unread({ id, says: decided, heavy });
  const records = { ...read, heavy: read.heavy.map((decision) => (waits(decision) ? { ...decision, waits: true as const } : decision)), testRunner, path: await pathSectionAt(base, { folder: worktree, directory }, head) };
  return { under: "cleared", records, back: composeBack(backTold(await backRecords(worktree, directory, head, null), read.withheld), ledger.entries, ledger.unread) };
}

/**
 * The body of a pull request opened on a hotfix branch without a cleared
 * inspection (acceptance row 4 of #64): it says the exception it opened
 * under, names the prefix and the head commit, and holds no section of
 * Owlery's, so no inspection section and no screenshots' links. `closings`,
 * what a body says of the commits whose message closes an issue, stands
 * last (`closing-commits.ts#branchClosings`).
 */
export function hotfixBody(prefix: string, head: string, closings: string | null = null): string {
  return [
    "## Opened under the hotfix exception",
    "",
    `Owlery opened this pull request at \`${head}\` without a cleared inspection, because its branch's name starts with the repository's hotfix prefix \`${prefix}\`, read from \`${HOTFIX_KEY}\` of \`${ROOT}/config.json\` at the base, which gives \`${DEFAULT_HOTFIX_PREFIX}\` where the key is absent.`,
    "",
    "The check `inspection` concludes neutral on it until an inspection is cleared at its head commit.",
    "",
    ...(closings === null ? [] : [closings, ""]),
  ].join("\n");
}

/** Refuses a push of `head` whose commits after `from` carry a file the ignore rules ignore, such as a `.env` added with `--force`, or a `.env` file the base's key does not name, which git need not ignore: neither is ever sent. It throws the second half of a sentence. */
async function refuseUnsent(worktree: string, from: string, head: string, baseBranch: string | null): Promise<void> {
  const unsent = await unsentPaths(worktree, from, head, baseBranch);
  const refused = [...(unsent.ignored.length > 0 ? [ignoredSentSays(unsent.ignored.join(", "))] : []), ...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])];
  if (refused.length > 0) throw new Error(refused.join(" ").replace(/^The/u, "the"));
}

/** Whether the clone's branch still holds the commit, read right before a push, since the person can amend the branch while git and GitHub answer. */
async function stillHeld(worktree: string, branch: string, commit: string): Promise<boolean> {
  const stands = await branchHead(worktree, branch);
  return stands !== null && (await holdsCommit(worktree, stands, commit));
}

/**
 * Sends the head and its pull request. It refuses a head where a commit of
 * the branch after `from` adds or changes a path the repository's ignore
 * rules ignore, or a `.env` file the base's `Committed env files` does not
 * name, whether or not git ignores it (`env-files.ts#unsentPaths`), and
 * where no remote can be
 * told (`github.ts#pushTarget`). It then composes the body and reads the
 * branch the remote holds the work item's branch under by the rule the
 * Changes tab's push reads too (`push-name.ts#pushName`), which may list that
 * branch's open pull requests before the push. Where the branch then holds
 * the head no more, as one the person amended meanwhile, it pushes nothing.
 * It asks the remote where that branch stands, and pushes nothing and runs no
 * hook where it stands at the head already. Otherwise it pushes the head by
 * its id to that branch with the person's git. Both start in the place
 * `pull-request-push.ts#pushPlace` gives. It writes that branch as the local
 * branch's upstream where the repository's `config` does not name it yet
 * (`github.ts#writeUpstream`), at once, or, where the upstream names another
 * branch, one the clone pruned among them, only right before it opens or ties a pull request, so a sending
 * that failed before then leaves the next one that name to ask for. It
 * takes that branch's open pull requests, the list made
 * before the push or one made after it, of which it keeps the work item's
 * (`workItemsOwn`): a pull request another repository's fork has open under
 * the branch's name, other than the one the work item stores, it neither
 * counts, ties nor edits. More than one kept is refused. Where it
 * keeps none, it opens one, ready, with the title
 * `github.ts#pullRequestTitle` makes of the work item's, its base and the body: for a cleared head
 * the one `github.ts#pullRequestBody` composes, for a hotfix branch
 * `hotfixBody`, once `beforeCreate` and then, in the step that starts the
 * call, `begins` let it. `beforeCreate` is asked with the head,
 * the branch it was pushed to, the one the upstream names, one it still names
 * though the clone pruned it, and the base the pull request opens against
 * (`github.ts#pushTarget`), with the body
 * written and nothing asked of GitHub between it and `gh pr create`. The push
 * and `gh pr create` each start only where `begins` lets them, and otherwise
 * it throws a `SendKept`. Where it keeps one, it ties it: for a cleared head it
 * replaces that body's inspection section, its section of the screenshots'
 * links, its back's section and its path's section and sends it with `gh pr edit`; for a hotfix
 * branch it changes no body. Every body it writes names the commits of the
 * branch whose message closes an issue (`closing-commits.ts#branchClosings`). Every body of a cleared head it sends has its
 * screenshots' links counted first (`shot-links.ts#refuseUnlinked`). It
 * reads the pull request with `gh pr view` last. It throws, with the second
 * half of a sentence, where any of those fails.
 */
export async function sendHead(sending: Sending): Promise<Sent> {
  const { cli, worktree, branch, head } = sending;
  await refuseUnsent(worktree, sending.from, head, sending.baseBranch);
  const target = await pushTarget(worktree, sending.baseBranch);
  const body = await sending.body(namedCheck(sending.testRunner));
  const named = await pullRequestTitle(worktree, sending.title, sending.baseCommit, head);
  const { name: sentTo, upstream, pruned, listed: there } = await pushName({ worktree, branch, baseBranch: sending.baseBranch, earlier: sending.earlier, cli: () => cli });
  // An upstream of another name whose merged pull requests are asked for, one the clone pruned among them, is written over only right before the pull request is opened or tied, so a sending that fails before then leaves the next one that name to ask for.
  const renames = upstream !== sentTo || pruned !== null;
  // What the clone holds of the remote's branch before the push writes it, by which a delete of the work item reads its loss without that push (`worktree-loss.ts#readLossToRemove`).
  const before = await commitNamed(worktree, `refs/remotes/${target.remote}/${sentTo}`);
  // A branch that stands at the head there, as after the person's own push, takes none of Owlery's and runs no hook. Where the remote does not answer, the push says why.
  const place = await pushPlace(cli, target.remote);
  const stands = (await remoteBranchHead(place.cli, target.remote, sentTo).catch(() => null)) === head;
  if (!(await stillHeld(worktree, branch, head))) throw new Error(`the branch ${branch} moved off ${head.slice(0, 7)} while Owlery read what to send, and Owlery pushes no commit the branch holds no more`);
  if (!stands) {
    let ran: HookRan | null = null;
    const unpushed = await underLook(cli, () => sending.begins({ is: "push", branch: sentTo, remote: target.remote, before }), async (looks) => (ran = await pushFrom(place, looks, target.remote, head, sentTo, ", and then have Owlery go on")));
    if (unpushed !== null) throw new SendKept(unpushed);
    sending.pushed(ran);
  }
  if (!renames) await writeUpstream(cli, target.remote, branch, sentTo);
  // The list of the upstream's branch, read before the push, is that branch's list: the sending lists it once.
  const listed = workItemsOwn(there ?? (await openPullRequests(cli, branch)), sending.follows);
  if (listed.length > 1) throw new Error(`the branch has the open pull requests ${listed.map(({ number }) => `#${String(number)}`).join(", ")}, and Owlery opens or updates one`);
  const [open] = listed;
  let url: string;
  if (open === undefined) {
    let text: string;
    if (body.under === "cleared") {
      text = pullRequestBody(body.records, body.back, BODY_LIMIT, await branchClosings(worktree, sending.from, head));
      await refuseUnlinked(worktree, head, body.records.directory, text);
    } else {
      text = hotfixBody(body.prefix, head, await branchClosings(worktree, sending.from, head));
    }
    writeFileSync(sending.bodyFile, text, { mode: 0o600 });
    // The last call of gh before the create, so a pull request a person merged while the head was pushed and listed is met here.
    await sending.beforeCreate({ head, names: [...new Set([sentTo, upstream])], pruned, base: target.base });
    if (renames) await writeUpstream(cli, target.remote, branch, sentTo);
    let created = "";
    const unopened = await underLook(cli, () => sending.begins({ is: "open" }), async (looks) => (created = await createPullRequest(looks, { branch: sentTo, base: target.base, title: named, bodyFile: sending.bodyFile })));
    if (unopened !== null) throw new SendKept(`${unopened}. Its commit ${head.slice(0, 7)} was pushed to the branch ${sentTo} on ${target.remote} before that, and stays there`);
    url = created;
  } else {
    if (renames) await writeUpstream(cli, target.remote, branch, sentTo);
    if (body.under === "cleared") await replaceSections(cli, worktree, sending.from, head, open, body, sending.bodyFile);
    url = open.url;
  }
  const { inspected: _, ...viewed } = await viewPullRequest(cli, url, () => Promise.resolve(sending.testRunner));
  return { viewed, opened: open === undefined };
}

/**
 * An open pull request's body with its inspection section, its section of the
 * screenshots' links, its back's section and its path's section replaced by
 * those of a cleared head's body, the back's naming the commits after `from` whose message closes
 * an issue (`closing-commits.ts#branchClosings`), its links counted
 * (`shot-links.ts#refuseUnlinked`). Every other line stays as the person wrote
 * it. It throws, with the second half of a sentence, where the body holds the
 * markers of any of those sections otherwise than once each, or where a step
 * fails; the error of the first, which only the person's edit of the body
 * ends, holds `heldForPerson`, as one of `refuseUnlinked` does.
 */
async function replacedBody(worktree: string, from: string, head: string, open: Listed, body: Extract<SendBody, { under: "cleared" }>): Promise<string> {
  const closings = await branchClosings(worktree, from, head);
  let text: string;
  try {
    text = withSections(open.body, body.records, body.back, BODY_LIMIT, closings);
  } catch (error) {
    throw Object.assign(new Error((error instanceof Error ? error.message : String(error)).replace(/^the body/u, `the body of pull request #${String(open.number)}`)), { heldForPerson: true as const });
  }
  await refuseUnlinked(worktree, head, body.records.directory, text);
  return text;
}

/** Sends an open pull request the body `replacedBody` gives for the head, with `gh pr edit`, and throws as that does, and where the call fails. */
async function replaceSections(cli: GitHubCli, worktree: string, from: string, head: string, open: Listed, body: Extract<SendBody, { under: "cleared" }>, bodyFile: string): Promise<void> {
  writeFileSync(bodyFile, await replacedBody(worktree, from, head, open, body), { mode: 0o600 });
  await editPullRequest(cli, open.url, bodyFile);
}

/** The work item's own open pull requests (`workItemsOwn`) of the first of `branches`, the names the remote holds the branch under, whose list holds `url`, the pull request the watch follows, with that name, or those of the first name where none holds it. */
async function followedOn(cli: GitHubCli, branches: readonly [string, ...string[]], url: string): Promise<{ branch: string; listed: Listed[] }> {
  let first: { branch: string; listed: Listed[] } | null = null;
  for (const branch of branches) {
    const found = { branch, listed: workItemsOwn(await openPullRequests(cli, branch), url) };
    if (found.listed.some((each) => each.url === url)) return found;
    first ??= found;
  }
  return first ?? { branch: branches[0], listed: [] };
}

/**
 * Rewrites the sections of the branch's open pull request for the cleared
 * head `head`, which its head on GitHub already is, and pushes nothing: the
 * watch's answer to a head the person pushed. It lists the open pull
 * requests of each of `branches` in turn, the names the watch gives as the
 * remote holds the branch (`pull-request-follow.ts#PullRequestFollow.follow`),
 * for the body, up to the first whose list holds `url`, the pull request the
 * watch follows, and goes by that list, or by the first name's where none
 * holds it. It keeps the work item's of that list (`workItemsOwn`), as
 * `sendHead` keeps them, so a fork's pull request of that
 * name other than `url` is set aside and a person who works from a fork
 * follows their own. It rewrites only where one is left, as `sendHead` ties
 * no more than one, and answers how many are left and of which name, so it
 * sent a body where that is one, and the watch says how many where it is not
 * (`pull-request-watch.ts#rewriteFailureSays`). It throws, with the second
 * half of a sentence, where a step fails. `from` is what git reads the
 * branch's commits from, as in a `Sending`.
 */
export async function followCleared(given: { cli: GitHubCli; worktree: string; branches: readonly [string, ...string[]]; url: string; from: string; head: string; bodyFile: string; body: () => Promise<Extract<SendBody, { under: "cleared" }>> }): Promise<{ listed: number; branch: string }> {
  const { branch, listed } = await followedOn(given.cli, given.branches, given.url);
  const [open] = listed;
  if (listed.length !== 1 || open === undefined) return { listed: listed.length, branch };
  await replaceSections(given.cli, given.worktree, given.from, given.head, open, await given.body(), given.bodyFile);
  return { listed: 1, branch };
}

/** How a send of marks ended: they stand on GitHub with the body written for them; they stand there and the body was not written, with why; or the branch held the commit no more or another `routing.md`, or something the caller names kept the push back, and nothing was sent. */
export type MarksSent<W> = { is: "sent" } | { is: "unwritten"; error: unknown } | { is: "moved" } | { is: "in-the-way"; by: W };

/**
 * Pushes `head`, a commit of the branch that holds GitHub's head `at` and
 * whose commits after it the caller judged (`unsent-marks.ts#marksAlone`), to
 * the branch the open pull request at `url` is of, and writes the sections of
 * a cleared head into its body. The push names that commit by its id, so it
 * carries the commits after `at` up to it and no other, and is never forced.
 * It refuses what `sendHead` refuses of the branch's paths (`refuseUnsent`).
 * It opens no pull request: it goes only where GitHub lists `url`, and that
 * pull request alone of the work item's, open from a branch of this
 * repository under one of `branches`, and where the remote's branch still
 * stands at `at`, so it brings back no branch that was deleted and passes over
 * no commit another put there. Where that branch stands at `head` already, as
 * after the person's own push, it pushes nothing and writes the body alone.
 * The body is composed before the push, so one Owlery cannot write into keeps
 * the push back, and again after it from what GitHub then holds, so an edit
 * the person made meanwhile stays. A commit the branch `local` of the clone
 * holds no more, as one the person amended meanwhile, is not pushed. Nor is
 * one after which the branch took another text of `routing`, the path of the
 * work item's `routing.md` from the worktree's top: the caller judged the
 * routing at `head`, and a change of the route whose commit has landed waits
 * no more, so `inTheWay` cannot say it. Any other commit that landed after it
 * leaves the push as it is. It asks the remote and pushes from the place
 * `pull-request-push.ts#pushPlace` gives. `inTheWay` is asked right before the call of the
 * push, which reads the environment git runs with and then starts it. It
 * throws, with the second half of a sentence, where a step before the push or
 * the push itself fails.
 */
export async function sendMarks<W>(given: { cli: GitHubCli; worktree: string; branches: readonly [string, ...string[]]; url: string; number: number; local: string; routing: string; baseBranch: string | null; from: string; at: string; head: string; bodyFile: string; body: () => Promise<Extract<SendBody, { under: "cleared" }>>; pushed: (ran: HookRan | null) => void; inTheWay: () => W | null }): Promise<MarksSent<W>> {
  const { cli, worktree, at, head } = given;
  await refuseUnsent(worktree, given.from, head, given.baseBranch);
  const { branch, listed } = await followedOn(cli, given.branches, given.url);
  const open = listed.find(({ url }) => url === given.url);
  if (open === undefined) throw new Error(`GitHub lists pull request #${String(given.number)} no more as open from the branch ${branch}`);
  if (listed.length > 1) throw new Error(`the branch has the open pull requests ${listed.map(({ number }) => `#${String(number)}`).join(", ")}, and Owlery updates one`);
  if (open.fromFork) throw new Error(`the branch of pull request #${String(given.number)} stands in a fork, and Owlery pushes to this repository alone`);
  const body = await given.body();
  await replacedBody(worktree, given.from, head, open, body);
  const { remote } = await pushTarget(worktree, given.baseBranch);
  const place = await pushPlace(cli, remote);
  const there = await remoteBranchHead(place.cli, remote, branch);
  if (there !== at && there !== head) throw new Error(there === null ? `${remote} holds no branch ${branch} now` : `the branch ${branch} on ${remote} moved to ${there.slice(0, 7)}, and Owlery forces no push`);
  const stands = await branchHead(worktree, given.local);
  if (stands === null || !(await holdsCommit(worktree, stands, head))) return { is: "moved" };
  if (stands !== head && (await fileAt(worktree, stands, given.routing)) !== (await fileAt(worktree, head, given.routing))) return { is: "moved" };
  const by = given.inTheWay();
  if (by !== null) return { is: "in-the-way", by };
  if (there !== head) given.pushed(await pushFrom(place, cli, remote, head, branch));
  try {
    // The person can edit the body on GitHub while the push and its hooks run, so the body written is the one GitHub gives after it.
    const now = (await followedOn(cli, [branch], given.url)).listed.find(({ url }) => url === given.url);
    if (now === undefined) throw new Error(`GitHub lists pull request #${String(given.number)} no more as open from the branch ${branch}`);
    await replaceSections(cli, worktree, given.from, head, now, body, given.bodyFile);
  } catch (error) {
    return { is: "unwritten", error };
  }
  return { is: "sent" };
}
