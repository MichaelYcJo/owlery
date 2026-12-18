// The sending of a work item's head and its pull request (*Scope* item 6 of
// #64), which the chain's pull request stage
// (`daemon-pull-request.ts#PullRequestSubject.runPullRequest`) and a person's
// press (`daemon-open-pull-request.ts`) both call, so one cleared head is sent
// with one body whichever of them sends it, and the check `inspection` gives
// one verdict on both. The callers decide whether a head may be sent, the
// press through `pull-request-press.ts#pressPlan`; this
// module pushes it and opens or ties its pull request. The watch
// (`daemon-pull-request.ts#PullRequestSubject.followHead`) rewrites an open
// pull request's sections here too, for a cleared head it did not push, and
// stores why with the pull request where that rewrite did not go.
import { writeFileSync } from "node:fs";
import { relative } from "node:path";
import { type Back, composeBack } from "../shared/inspection-sheet";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { ROOT } from "../shared/protocol-repository";
import { ignoredSentSays } from "./chain/says";
import { envSentSays, unsentPaths } from "./env-files";
import { DEFAULT_HOTFIX_PREFIX, HOTFIX_KEY } from "./hotfix-prefix";
import { type BodyRecords, type GitHubCli, type Listed, type Viewed, bodyRecords, createPullRequest, editPullRequest, inspectionSection, openPullRequests, pullRequestBody, pullRequestTitle, pushBranch, pushTarget, viewPullRequest, withBackSection, withInspectionSection, withShotsSection } from "./github";
import { backRecords } from "./inspection-sheet-records";
import { branchRefs, pushedTo } from "./pull-request-find";
import { refuseUnlinked } from "./shot-links";

/** What a pull request's body is composed from: a cleared head's records and its inspection sheet, or the prefix of a hotfix branch, whose body holds no inspection section. */
export type SendBody = { under: "cleared"; records: BodyRecords; back: Back } | { under: "hotfix"; prefix: string };

/** What a sending is given: the person's `gh`, the worktree, the branch and the head commit by its id, what git reads the branch's commits from (`from`), the work item's base branch and base commit, its title, the file the body is written to, and what composes the body, asked once the remote is told. */
export interface Sending {
  cli: GitHubCli;
  worktree: string;
  branch: string;
  head: string;
  from: string;
  baseBranch: string | null;
  baseCommit: string | null;
  title: string;
  bodyFile: string;
  body: () => Promise<SendBody>;
}

/** What a sending gives: the pull request as `gh pr view` read it, and whether it opened it (false where it tied the branch's one open pull request). */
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
 * inspection: the body names no commit that lapsed one.
 */
export async function clearedBody(worktree: string, directory: string, head: string, ledger: { entries: LedgerEntry[]; unread: number }): Promise<Extract<SendBody, { under: "cleared" }>> {
  const records = await bodyRecords(worktree, head, relative(worktree, directory));
  return { under: "cleared", records, back: composeBack(await backRecords(worktree, directory, head, null), ledger.entries, ledger.unread) };
}

/**
 * The body of a pull request opened on a hotfix branch without a cleared
 * inspection (acceptance row 4 of #64): it says the exception it opened
 * under, names the prefix and the head commit, and holds no section of
 * Owlery's, so no inspection section and no screenshots' links.
 */
export function hotfixBody(prefix: string, head: string): string {
  return [
    "## Opened under the hotfix exception",
    "",
    `Owlery opened this pull request at \`${head}\` without a cleared inspection, because its branch's name starts with the repository's hotfix prefix \`${prefix}\`, read from \`${HOTFIX_KEY}\` of \`${ROOT}/config.json\` at the base, which gives \`${DEFAULT_HOTFIX_PREFIX}\` where the key is absent.`,
    "",
    "The check `inspection` concludes neutral on it until an inspection is cleared at its head commit.",
    "",
  ].join("\n");
}

/**
 * Sends the head and its pull request. It refuses a head where a commit of
 * the branch after `from` adds or changes a path the repository's ignore
 * rules ignore, or a `.env` file the base's `Committed env files` does not
 * name, whether or not git ignores it (`env-files.ts#unsentPaths`), and
 * where no remote can be
 * told (`github.ts#pushTarget`). It then composes the body and reads the
 * branch the remote holds the work item's branch under: the branch the local
 * branch's upstream names on the remote pushed to, where it is not the base,
 * its remote-tracking branch holds the work item's own `routing.md`, which a
 * branch the work item's branch was cut from does not hold
 * (`pull-request-find.ts#pushedTo`), and `gh` lists exactly one open pull
 * request of this repository with it as its head, a list it makes before the
 * push, and otherwise the branch of the local branch's own name. It pushes the
 * head by its id to that branch with the person's git, writes it as the local
 * branch's upstream, and takes that branch's open pull requests, the list made
 * before the push or one made after it: more than one is refused. Where it
 * lists none, it opens one, ready, with the work item's title
 * (`github.ts#pullRequestTitle`), its base and the body: for a cleared head
 * the one `github.ts#pullRequestBody` composes, for a hotfix branch
 * `hotfixBody`. Where it lists one, it ties it: for a cleared head it
 * replaces that body's inspection section, its section of the screenshots'
 * links and its back's section and sends it with `gh pr edit`; for a hotfix
 * branch it changes no body. Every body of a cleared head it sends has its
 * screenshots' links counted first (`shot-links.ts#refuseUnlinked`). It
 * reads the pull request with `gh pr view` last. It throws, with the second
 * half of a sentence, where any of those fails.
 */
export async function sendHead(sending: Sending): Promise<Sent> {
  const { cli, worktree, branch, head } = sending;
  // A file the ignore rules ignore that a commit of the branch carries, such as a `.env` added with `--force`, is never sent, and neither is a `.env` file the base's key does not name, which git need not ignore.
  const unsent = await unsentPaths(worktree, sending.from, head, sending.baseBranch);
  const refused = [...(unsent.ignored.length > 0 ? [ignoredSentSays(unsent.ignored.join(", "))] : []), ...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])];
  if (refused.length > 0) throw new Error(refused.join(" ").replace(/^The/u, "the"));
  const target = await pushTarget(worktree, sending.baseBranch);
  const body = await sending.body();
  const named = await pullRequestTitle(worktree, sending.title, sending.baseCommit, head);
  // The name is read before the push, which writes the upstream it reads, and a git that cannot be read pushes nothing, since the local name would make a second branch.
  const upstream = await pushName(worktree, branch, sending.baseBranch);
  // An upstream of another name, which `pushName` gives only where its remote-tracking branch holds the work item's records (#1473, round 3), is taken only where the person's one pull request stands on it: a branch the person deleted on GitHub may still be the upstream, and a branch with several pull requests holds none that is the work item's alone (#1473, round 1).
  const there = upstream === branch ? [] : await openPullRequests(cli, upstream);
  const taken = there.filter((each) => !each.fromFork).length === 1;
  const sentTo = taken ? upstream : branch;
  await pushBranch(cli, target.remote, branch, head, sentTo);
  // The list of the upstream's branch, read before the push, is that branch's list: the sending lists it once.
  const listed = taken ? there : await openPullRequests(cli, branch);
  if (listed.length > 1) throw new Error(`the branch has the open pull requests ${listed.map(({ number }) => `#${String(number)}`).join(", ")}, and Owlery opens or updates one`);
  const [open] = listed;
  let url: string;
  if (open === undefined) {
    let text: string;
    if (body.under === "cleared") {
      text = pullRequestBody(body.records, body.back);
      await refuseUnlinked(worktree, head, body.records.directory, text);
    } else {
      text = hotfixBody(body.prefix, head);
    }
    writeFileSync(sending.bodyFile, text, { mode: 0o600 });
    url = await createPullRequest(cli, { branch: sentTo, base: target.base, title: named, bodyFile: sending.bodyFile });
  } else {
    if (body.under === "cleared") await replaceSections(cli, worktree, head, open, body, sending.bodyFile);
    url = open.url;
  }
  const { inspected: _, ...viewed } = await viewPullRequest(cli, url);
  return { viewed, opened: open === undefined };
}

/** The branch of the remote the branch's upstream names for a push of the head (`pull-request-find.ts#pushedTo`), read from git, which gives the local name for an upstream of another name whose remote-tracking branch does not hold the work item's records, as a branch the work item's branch was cut from, and which `sendHead` takes only where its one open pull request stands on it. It throws, with the second half of a sentence, where git cannot be read for the branch's refs. */
async function pushName(worktree: string, branch: string, base: string | null): Promise<string> {
  try {
    return pushedTo(branch, await branchRefs(worktree, [{ branch, baseBranch: base, worktree }]), base);
  } catch (error) {
    const line = (error instanceof Error ? error.message : String(error)).split("\n").find((each) => each.trim() !== "");
    throw new Error(`Owlery could not read the branch's upstream, so it pushes nothing${line === undefined ? "" : `: ${line.trim()}`}`);
  }
}

/**
 * Replaces an open pull request's inspection section, its section of the
 * screenshots' links and its back's section with those of a cleared head's
 * body, counts the links of the body it would send
 * (`shot-links.ts#refuseUnlinked`), and sends it with `gh pr edit`. Every
 * other line of the body stays as the person wrote it. It throws, with the
 * second half of a sentence, where the body holds the markers of any of
 * those sections otherwise than once each, or where a step fails.
 */
async function replaceSections(cli: GitHubCli, worktree: string, head: string, open: Listed, body: Extract<SendBody, { under: "cleared" }>, bodyFile: string): Promise<void> {
  let text: string;
  try {
    // The links go in before the back, so the back's findings give way to the body's limit with the links counted.
    text = withBackSection(withShotsSection(withInspectionSection(open.body, inspectionSection(body.records)), body.records.shots), body.back, body.records.directory);
  } catch (error) {
    throw new Error((error instanceof Error ? error.message : String(error)).replace(/^the body/u, `the body of pull request #${String(open.number)}`));
  }
  await refuseUnlinked(worktree, head, body.records.directory, text);
  writeFileSync(bodyFile, text, { mode: 0o600 });
  await editPullRequest(cli, open.url, bodyFile);
}

/**
 * Rewrites the sections of the branch's open pull request for the cleared
 * head `head`, which its head on GitHub already is, and pushes nothing: the
 * watch's answer to a head the person pushed. It lists the open pull
 * requests of `branch`, the name the watch gives as the remote holds the
 * branch (`daemon-pull-request.ts#PullRequestSubject.followHead`), for the
 * body, and sets aside a fork's pull request of that name other than `url`,
 * the one the watch follows, as the look sets a fork's aside
 * (`pull-request-find.ts#belonging`) and a person who works from a fork
 * follows their own. It rewrites only where one is left, as `sendHead` ties
 * no more than one, and answers how many are left, so it sent a body where
 * that is one, and the watch says how many where it is not
 * (`pull-request-watch.ts#rewriteFailureSays`). It throws, with the second
 * half of a sentence, where a step fails.
 */
export async function followCleared(given: { cli: GitHubCli; worktree: string; branch: string; url: string; head: string; bodyFile: string; body: () => Promise<Extract<SendBody, { under: "cleared" }>> }): Promise<number> {
  const listed = (await openPullRequests(given.cli, given.branch)).filter((each) => !each.fromFork || each.url === given.url);
  const [open] = listed;
  if (listed.length !== 1 || open === undefined) return listed.length;
  await replaceSections(given.cli, given.worktree, given.head, open, await given.body(), given.bodyFile);
  return 1;
}
