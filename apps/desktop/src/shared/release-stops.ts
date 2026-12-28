// The stops of a release's close that wait for the person
// (`protocol-release.ts#ReleaseStop`, H3 of #2016): the kinds this build knows,
// each with the words a person is told of it. The daemon marks a close with one
// where it judges the wait (`daemon/release-close-stops.ts`), its store reads
// the mark back here (`daemon/releases.ts`), and nothing tells a stop by the
// close's sentence. Like every module of this folder, it draws nothing.
import type { ReleaseStop, ReleaseStopKind } from "./protocol-release";

/** What a person is told of each stop. */
export const RELEASE_STOPS: Readonly<Record<ReleaseStopKind, string>> = {
  merge: "GitHub did not merge the pull request",
  changes: "A review requests changes",
  check: "A check stops the merge",
  held: "The pull request waits for you",
  settle: "The settle waits for you",
  tag: "The release's tag stands on another commit",
  unread: "For an hour Owlery could not read the release's close",
};

/** The stop a stored close names, or none where it is of no form this build knows, as one of a later build. */
export function releaseStopOf(value: unknown): ReleaseStop | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { is, at } = value as Record<string, unknown>;
  return typeof is === "string" && Object.hasOwn(RELEASE_STOPS, is) && typeof at === "string" ? { is: is as ReleaseStopKind, at } : undefined;
}
