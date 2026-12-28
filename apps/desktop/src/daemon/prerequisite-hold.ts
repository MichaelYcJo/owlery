// Whether a work item's build starts or waits for the work it is built after,
// what the wait says, which work items of the store it looks an issue up in,
// and what a chain says whose start was refused once the wait ended, decided
// from values alone: the issues its plan's
// block names (`prerequisites-record.ts#readPrerequisites`), what the
// daemon holds of each issue's work items on the work item's base, and what
// GitHub gave of an issue (`issue-done.ts#IssueDone`). A
// prerequisite has merged where one of its work items holds a pull request
// that reads `merged` and the base holds that pull request's merge commit, or
// where the pull request holds no merge commit, as one an earlier build
// stored, on its state alone, and then the branch takes the base as the
// caller reads it, since no commit names what it waited for
// (`daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`); and also
// where the base holds a commit that closes the issue on GitHub, whoever did
// the work (#2017). The
// function reads no file, starts nothing and
// writes nothing: the caller looks each issue's work items up and reads what
// each holds, the base's hold of a merge commit after its fetch, and GitHub's
// answer for each issue the judgment asks it of (`Hold.asks`).
import { type Chain, type WaitedIssue, WAITS_FOR_WORK } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import { ofRelease } from "../shared/protocol-release";
import { joinedWithAnd } from "./daemon-text";
import type { IssueDone } from "./issue-done";

/** A work item of a named issue as the hold reads it: one of the repository, archived or not, whose base branch is the waiting work item's and whose `issue.md` names the issue. */
export interface Prerequisite {
  /** The work item's id. */
  id: number;
  /** The issue's title as the work item's `issue.md` holds it. */
  title: string;
  archived: boolean;
  chain: Pick<Chain, "state" | "says" | "atEnd"> | null;
  /** Whether the work item's route sends its work to a pull request. */
  opensPullRequest: boolean;
  /** Its stored pull request, with the merge commit a read that found it merged keeps, or null where it holds none. */
  pullRequest: (Pick<PullRequest, "number" | "state"> & { mergeCommit?: string }) | null;
  /** Whether the base, as the caller read it, holds the pull request's merge commit. It is read only for a pull request that reads `merged` and holds one. */
  baseHolds: boolean;
  /** The issues its own plan's block names, and none where its plan names none or does not read. */
  after: readonly number[];
}

/** The base the waiting work item merges into: its name as the sentence gives it, whether it is a local branch, which the daemon does not fetch, and git's reason where the fetch that was to bring a remote's branch up to a merge commit failed (`take-base.ts#fetchForHold`). */
export interface HoldBase {
  name: string;
  local: boolean;
  fetchFailed?: string;
}

/** Whether the build starts, with the merge commit of each prerequisite that names one, in the block's order, and whether a prerequisite it passed on named none (`unnamed`), or waits, with the sentence the rest says, each issue that holds the build with what the sentence says of it, in the block's order, one the sentence names on a ring among them (`Chain.waitsFor`), the ids of the work items it waits for, archived or not (`unmerged`): of each named issue that has not merged, those that store no merged pull request, each of which lets its issue pass once it merged, and the issues GitHub's answer can move the judgment by (`asks`): each that holds the build, and each other than the work item's own on the ring the sentence names or on a ring that marks an issue as the person's. */
export type Hold = { waits: false; commits: string[]; unnamed: boolean } | { waits: true; says: string; waitsFor: WaitedIssue[]; unmerged: number[]; asks: number[] };

/** Where one work item of a named issue stands, the first passing the hold and each after it holding the build, in the order the hold prefers one of an issue's work items over another. */
type Standing = "merged" | "unheld" | "waiting" | "archived" | "closed" | "stopped" | "ended";
const PREFERRED: readonly Standing[] = ["merged", "unheld", "waiting", "archived", "closed", "stopped", "ended"];

function standingOf(item: Prerequisite): Standing {
  const pull = item.pullRequest;
  if (pull?.state === "merged") return pull.mergeCommit === undefined || item.baseHolds ? "merged" : "unheld";
  if (item.archived) return "archived";
  if (pull?.state === "closed") return "closed";
  if (item.chain?.state === "stopped") return "stopped";
  if (item.chain?.state === "rested" && item.chain.atEnd === true && !item.opensPullRequest) return "ended";
  return "waiting";
}

/** The work item of an issue the hold reads, the one whose standing it prefers, the first in the caller's order among equals, or undefined where the issue has none. */
function chosen(items: readonly Prerequisite[]): { item: Prerequisite; standing: Standing } | undefined {
  const ranked = items.map((item) => ({ item, standing: standingOf(item) }));
  return ranked.sort((a, b) => PREFERRED.indexOf(a.standing) - PREFERRED.indexOf(b.standing))[0];
}

/** The clause of a commit the base does not hold, after `said`, the words that lead to the commit: what a local base waits for, and why a remote's was not brought up where its fetch failed. */
function unheldSays(said: string, commit: string, base: HoldBase): string {
  const named = `${said} ${commit.slice(0, 7)}`;
  return base.local
    ? `${named}, which the local branch \`${base.name}\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again`
    : `${named}, which \`${base.name}\` does not hold yet${base.fetchFailed === undefined ? "" : `, since Owlery's fetch of it failed (${base.fetchFailed.replace(/\.+$/u, "")}), and a start of the chain fetches it again`}`;
}

/** What the sentence says of an issue the daemon holds no work item of, with what GitHub gave of it where that tells the person something to act on. */
function elsewhereSays(issue: number, done: IssueDone | undefined, base: HoldBase): string {
  const named = `#${String(issue)}`;
  const none = `Owlery holds no work item for ${named} on \`${base.name}\``;
  switch (done?.is) {
    case "unheld": {
      const { by } = done;
      if (by.of !== undefined) return `${named} was closed on GitHub by ${by.pullRequest === null ? `the commit ${by.commit.slice(0, 7)}` : `the pull request #${String(by.pullRequest)}`} of another repository, \`${by.of}\`, and \`${base.name}\` does not hold it`;
      if (by.pullRequest === null) return unheldSays(`${named} was closed on GitHub by the commit`, by.commit, base);
      const merged = `${named}'s pull request #${String(by.pullRequest)} merged`;
      return by.commit === null ? `${merged}, and GitHub names no commit of that merge` : unheldSays(`${merged} as`, by.commit, base);
    }
    case "closed":
      return `${none}, and ${named} is closed on GitHub without a merged pull request or a commit that closed it`;
    case "unread":
      return `${none}, and ${named} was not read on GitHub: ${done.why}`;
    default:
      return none;
  }
}

/** What the sentence says of one issue that holds the build. */
function heldSays(issue: number, found: { item: Prerequisite; standing: Standing } | undefined, done: IssueDone | undefined, base: HoldBase): string {
  if (found === undefined) return elsewhereSays(issue, done, base);
  const { item, standing } = found;
  const named = `#${String(issue)} (${item.title})`;
  const pull = item.pullRequest;
  switch (standing) {
    case "unheld":
      return unheldSays(`${named} merged as`, pull?.mergeCommit ?? "", base);
    case "archived":
      return pull?.state === "open" ? `${named} was archived, and its pull request #${String(pull.number)} is still open` : `${named} was archived, and Owlery knows of no merged pull request of it`;
    case "closed":
      return `${named}'s pull request #${String(pull?.number ?? 0)} was closed without a merge`;
    case "stopped":
      return `${named} stopped: ${(item.chain?.says ?? "").replace(/\.+$/u, "")}`;
    case "ended":
      return `${named} rests at the end of a route that opens no pull request`;
    default:
      return `${named} has not merged into \`${base.name}\``;
  }
}

/** The issues of a ring of plans the issue given stands on, from it through the issues each is built after back to it, or null where it stands on none. `after` gives the issues the plans of an issue's work items name. */
function ringOf(issue: number, after: (issue: number) => readonly number[]): number[] | null {
  const seen = new Set<number>();
  const walk = (at: number, path: readonly number[]): number[] | null => {
    for (const next of after(at)) {
      if (next === issue) return [...path];
      if (seen.has(next)) continue;
      seen.add(next);
      const ring = walk(next, [...path, next]);
      if (ring !== null) return ring;
    }
    return null;
  };
  return walk(issue, [issue]);
}

/** Whether two work items share a base: both name one, and the two read the same without a remote's name, as `protocol-release.ts#ofRelease` reads a base. */
export function sameBase(one: string | null, other: string | null): boolean {
  return one !== null && other !== null && (ofRelease(one, other) || ofRelease(other, one));
}

/** The work items among `all` that the hold of `held` looks a named issue up in, in their order: each of the same repository, archived or not, but `held` itself, whose base is `held`'s (`sameBase`). */
export function besideOn<H extends { item: { id: number; baseBranch: string | null }; repository: { id: number } }>(held: H, all: readonly H[]): H[] {
  return all.filter(({ item, repository }) => item.id !== held.item.id && repository.id === held.repository.id && sameBase(item.baseBranch, held.item.baseBranch));
}

/** Whether a work item is not archived and its chain rests on the work its build is built after: the one test of the hold's turn and of a person's word on the wait (`daemon-wait-word.ts`). */
export function restsOnWork(item: { archivedAt: number | null; chain: Pick<Chain, "state" | "waits"> | null }): boolean {
  return item.archivedAt === null && item.chain?.state === "rested" && item.chain.waits === "prerequisites";
}

/** The sentence of a chain that rested on the hold and did not start once the hold passed (`daemon-prerequisites.ts#PrerequisitesSubject`): that it waited, and what refused the start, as a sentence of its own. It does not say why the wait ended, since a commit can have taken the work out of the plan's block as well as a merge have ended it. */
export function notStartedSays(why: string): string {
  return `The chain did not start again after its wait for the work its build is built after. ${why.replace(/^[a-z]/u, (letter) => letter.toUpperCase()).replace(/\.*$/u, "")}.`;
}

/**
 * Whether the build of a work item starts, from `named`, the issues its
 * plan's block names in their order, `own`, the issue of its own `issue.md`
 * or null where it holds none, which `named` does not hold since the reader
 * refuses it, its base, `held`, the work items of an
 * issue as the caller looked them up, which it reads for each named issue
 * and for each issue a ring's walk reaches, and `done`,
 * what GitHub gave of each issue the caller asked it of. The build
 * starts where every named issue has merged, one whose work item's pull
 * request did or one of which the base holds a commit that closes it on
 * GitHub; the commits are the merge
 * commits of the first, where they name one, and those closing commits, and
 * `unnamed` says whether one of the first
 * named none. Otherwise the sentence names each named
 * issue that has not, in the block's order: one with no work item, with what
 * GitHub gave of it (`elsewhereSays`); one that
 * merged and whose merge commit the base does not hold, with what a local
 * base waits for; one that has not merged and is none of those after it; one
 * archived that stores no merged pull request, with its stored pull request's
 * number where that one is open, and otherwise with the words that Owlery
 * knows of no merged one, since a merge a person made on GitHub may have left
 * nothing the daemon can tell it by (#2013); one whose pull request was closed; one whose
 * chain stopped, with its sentence; and one whose chain rests at the end of a
 * route that opens no pull request. Of an issue's work items, it reads the one
 * whose standing stands first in that order (`PREFERRED`), after a merged one. Where the work item stands
 * in a ring of plans, each built after the next, the sentence opens with the
 * ring's issues from its own, and leaves out the issue it is built after on
 * that ring. The list of the issues that hold the build (`Hold`) holds that
 * issue too, with what the sentence would say of it alone. An issue of the
 * list carries `workItems`, its work items whose standing is `waiting`, where
 * the one read stands so and the issue stands on no ring of plans, the work
 * item's own or another: whether one of them goes on is their lines' to say
 * (`line-state.ts#withLineStates`). Every other carries `person`, since
 * nothing on this machine ends its wait. An issue that
 * has merged, by a work item of it or by GitHub's answer, breaks a ring.
 */
export function prerequisiteHold(named: readonly number[], own: number | null, base: HoldBase, held: (issue: number) => readonly Prerequisite[], done: ReadonlyMap<number, IssueDone> = new Map()): Hold {
  const commits: string[] = [];
  let unnamed = false;
  const holding: { issue: number; found: ReturnType<typeof chosen> }[] = [];
  for (const issue of named) {
    const found = chosen(held(issue));
    const elsewhere = done.get(issue);
    if (elsewhere?.is === "done") commits.push(elsewhere.commit);
    else if (found?.standing === "merged") {
      const commit = found.item.pullRequest?.mergeCommit;
      if (commit !== undefined) commits.push(commit);
      else unnamed = true;
    } else holding.push({ issue, found });
  }
  if (holding.length === 0) return { waits: false, commits, unnamed };
  const after = (issue: number): readonly number[] => {
    if (issue === own) return named;
    const items = held(issue);
    return done.get(issue)?.is === "done" || items.some((item) => standingOf(item) === "merged") ? [] : items.flatMap((item) => item.after);
  };
  const ring = own === null ? null : ringOf(own, after);
  // An issue a work item here can still end the wait for is the person's on a ring; any other that holds the build is the person's whatever its plan names.
  const rings = new Map(holding.flatMap(({ issue, found }) => (found?.standing === "waiting" ? [[issue, ringOf(issue, after)] as const] : [])));
  const rest = holding.filter(({ issue }) => issue !== ring?.[1]);
  const ringSays = ring === null ? "" : `This work item is built after ${ring.slice(1).map((issue) => `#${String(issue)}`).join(", which is built after ")}, which is built after this work item's #${String(own)}, so none of ${joinedWithAnd(ring.map((issue) => `#${String(issue)}`))} can start.`;
  const restSays = rest.length === 0 ? "" : `${WAITS_FOR_WORK}: ${rest.map(({ issue, found }) => heldSays(issue, found, done.get(issue), base)).join("; ")}.`;
  const unmerged = holding.flatMap(({ issue }) => held(issue).filter((item) => item.pullRequest?.state !== "merged").map(({ id }) => id));
  const waitsFor = holding.map(({ issue, found }): WaitedIssue => ({ issue, says: heldSays(issue, found, done.get(issue), base), ...(rings.get(issue) === null ? { workItems: held(issue).filter((item) => standingOf(item) === "waiting").map(({ id }) => id) } : { person: true }) }));
  const asks = [...new Set([...holding.map(({ issue }) => issue), ...(ring ?? []), ...[...rings.values()].flatMap((each) => each ?? [])])].filter((issue) => issue !== own);
  return { waits: true, waitsFor, says: [ringSays, restSays].filter((said) => said !== "").join(" "), unmerged, asks };
}
