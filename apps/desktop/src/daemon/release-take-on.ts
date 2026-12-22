// The decisions of a take-on that read no git, no `gh` and no store (issue
// #1238, `frame/design.md` *Scope* item 3, T2, T4 and H5): what a press that
// hands over issues of an open release's milestone is refused for, the line
// an issue's take-on adds to the milestone's description, and the
// description the milestone takes with the lines. The daemon's subject of
// releases (`daemon-releases.ts#ReleasesSubject.takeOnIssues`) reads the
// facts these take, and does what they decide.
import { type Release, releaseMilestoneTitle } from "../shared/protocol-release";
import { dayOf } from "./chain/routing";
import { holds } from "./release-hold";

const isIssueNumber = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 1;

/** What the daemon holds at a take-on's press, before it reads GitHub: the release of the id the press names, or undefined where it keeps none, whether it keeps the release's repository, the issues that have a work item of the release, and whether the daemon's options turn the close of releases on, without which no release holds (`release-hold.ts`, #1739's A12). */
export interface TakeOnFacts {
  release: Release | undefined;
  repositoryKept: boolean;
  made: ReadonlySet<number>;
  closes: boolean;
}

/**
 * The sentence a take-on's press is refused with before anything is read
 * from GitHub or written, or null where nothing the daemon holds refuses it
 * (`frame/design.md` T2): no release of the id the press names; a release
 * that does not read `open`; an open release whose close holds the merges
 * into its branch (`release-hold.ts#holds`, #1739's A14), since an issue's
 * work made now would wait for the tag, or would hold the close where the
 * person kept its merge; a release whose repository the daemon no longer
 * keeps; no list of issues, an empty one, an entry that is no whole number
 * from 1, and an issue named twice; and an issue that has a work item of the
 * release. The first of these in that order is said. The input comes from a
 * client, so each field is read as any value.
 */
export function takeOnRefusal(input: { release?: unknown; issues?: unknown }, facts: TakeOnFacts): string | null {
  const { release } = facts;
  if (release === undefined) return `Owlery keeps no release ${JSON.stringify(input.release) ?? "of no id"}`;
  if (release.state !== "open") return `Release ${release.version} reads ${release.state}, and only an open release takes an issue on`;
  if (facts.closes && holds(release)) return `Release ${release.version} is closing and holds the merges into ${release.branch} until its tag stands, so it takes no issue on: move the issue to the milestone of a later release`;
  if (!facts.repositoryKept) return `Owlery keeps no repository of release ${release.version} any more, so it hands none of its issues over`;
  const { issues } = input;
  if (!Array.isArray(issues) || issues.length === 0) return "Name one issue at least to hand over";
  const wrong = issues.find((number) => !isIssueNumber(number));
  if (wrong !== undefined) return `${JSON.stringify(wrong) ?? "nothing"} is no issue's number: an issue is named by a whole number from 1`;
  const twice = issues.find((number, at) => issues.indexOf(number) !== at) as number | undefined;
  if (twice !== undefined) return `Issue #${String(twice)} is named twice: name each issue once`;
  const made = (issues as number[]).find((number) => facts.made.has(number));
  if (made !== undefined) return `Issue #${String(made)} has a work item of release ${release.version} already, so it is not handed over again`;
  return null;
}

/**
 * The sentence a take-on's press is refused with where the release's
 * milestone does not hold the issue, as GitHub gave the milestone the issue
 * stands in at the press, `standsIn`, null where it stands in none, or null
 * where the milestone holds it (`frame/design.md` T2, A12). A release with
 * no milestone holds no issue.
 */
export function outsideRefusal(issue: number, standsIn: number | null, release: Release): string | null {
  if (release.milestone !== null && standsIn === release.milestone.number) return null;
  return `Issue #${String(issue)} is not in the milestone "${release.milestone?.title ?? releaseMilestoneTitle(release.version)}": add it to the milestone on GitHub first, then hand it over`;
}

/** The opening of an issue's line, by which a description that holds the line already is told, whatever day it names (`frame/design.md` H5, T4). */
export function takenLead(issue: number): string {
  return `Owlery took #${String(issue)} on:`;
}

/** The line the milestone's description gains for an issue a press hands over from the release's branch `branch` at the daemon's clock `at` (`frame/design.md` H5). */
export function takeOnLine(issue: number, branch: string, at: number): string {
  return `${takenLead(issue)} handed over from ${branch} on ${dayOf(at)}.`;
}

/**
 * The description a milestone takes with the lines of a press's issues
 * (`frame/design.md` H5, T4): the text as GitHub holds it where it holds the
 * line of each issue already, and otherwise the text without the white space
 * at its end, then, for each issue whose line it does not hold, in the
 * press's order, a blank line and the line. An empty text takes the lines
 * alone, with no blank line before the first, as an empty description takes
 * an opening's paragraph alone (`release-opening.ts#describedWith`).
 */
export function describedWithTakeOn(text: string, issues: readonly number[], branch: string, at: number): string {
  const lines = issues.filter((issue) => !text.includes(takenLead(issue))).map((issue) => takeOnLine(issue, branch, at));
  if (lines.length === 0) return text;
  const kept = text.trimEnd();
  return [...(kept === "" ? [] : [kept]), ...lines].join("\n\n");
}
