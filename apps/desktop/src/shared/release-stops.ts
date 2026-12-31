// The stops of a release's close that wait for the person
// (`protocol-release.ts#ReleaseStop`, H3 of #2016): the kinds this build knows,
// each with the words a person is told of it, and the notifications for the
// releases that stopped between two lists. The daemon marks a close with one
// where it judges the wait (`daemon/release-close-stops.ts`), its store reads
// the mark back here (`daemon/releases.ts`), and nothing tells a stop by the
// close's sentence. Like every module of this folder, it draws nothing.
import type { ListedRelease, ReleaseClose, ReleaseStop, ReleaseStopKind } from "./protocol-release";
import type { Repository } from "./protocol-repository";

/** What a person is told of each stop. The tag's holds for whatever keeps Owlery from tagging the merge until the person acts, and those of the failed reads for a read of the close that ended at a write git or GitHub refused too. */
export const RELEASE_STOPS: Readonly<Record<ReleaseStopKind, string>> = {
  merge: "GitHub did not merge the pull request",
  changes: "A review requests changes",
  check: "A check stops the merge",
  held: "The pull request waits for you",
  settle: "The settle waits for you",
  tag: "The release's tag waits for you",
  unread: "For an hour Owlery could not go on with the release's close",
};

/** The stop a stored close names, or none where it is of no form this build knows, as one of a later build. */
export function releaseStopOf(value: unknown): ReleaseStop | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { is, at } = value as Record<string, unknown>;
  return typeof is === "string" && Object.hasOwn(RELEASE_STOPS, is) && typeof at === "string" ? { is: is as ReleaseStopKind, at } : undefined;
}

/** A release as the notifications read it, which a list of the daemon's releases holds. */
export type NoticeRelease = Pick<ListedRelease, "id" | "repositoryId" | "version"> & { close: Pick<ReleaseClose, "stops"> | null };

/** What tells a stop from another of the same release, or null where the release holds none this build knows. */
function stopKey(release: NoticeRelease | undefined): string | null {
  const stop = releaseStopOf(release?.close?.stops);
  return stop === undefined ? null : JSON.stringify([stop.is, stop.at]);
}

/** What a notification of a release is titled with: its number and the name of its repository. */
export const releaseTitle = ({ version }: Pick<NoticeRelease, "version">, { name }: Pick<Repository, "name">): string => `Release ${version} of ${name}`;

/**
 * The notifications for the releases whose close stopped for the person since
 * the lists were `before`: one for each of `releases` that holds a stop now
 * which `told` does not name. It is titled as each of a release is
 * (`releaseTitle`), and says the stop's words (`RELEASE_STOPS`). A stop
 * is another where its kind or its place differs (`ReleaseStop.at`), so one
 * that a read takes away and a later one sets again is told once. None is
 * given for a release whose repository `repositories` does not hold, nor for
 * one of `inFront`, the repository whose dialog "Open a release" is open in a
 * focused window.
 *
 * `told` is the last stop found for each release, by its id, which the caller
 * keeps across the lists: the call notes each it finds, one `before` holds and
 * one of the repository in front among them.
 */
export function releaseStopNotifications(before: readonly NoticeRelease[], releases: readonly NoticeRelease[], repositories: readonly Pick<Repository, "id" | "name">[], inFront: number | undefined, told: Map<number, string>): { release: number; title: string; body: string }[] {
  return releases.flatMap((release) => {
    const stood = stopKey(before.find(({ id }) => id === release.id));
    if (stood !== null) told.set(release.id, stood);
    const [stop, key] = [releaseStopOf(release.close?.stops), stopKey(release)];
    if (stop === undefined || key === null) return [];
    const known = told.get(release.id) === key;
    told.set(release.id, key);
    const repository = repositories.find(({ id }) => id === release.repositoryId);
    return known || repository === undefined || repository.id === inFront ? [] : [{ release: release.id, title: releaseTitle(release, repository), body: RELEASE_STOPS[stop.is] }];
  });
}
