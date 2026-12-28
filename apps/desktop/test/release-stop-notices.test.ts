// layer: logic
// Which stops of a release's close a person is told of, and once
// (`src/shared/release-stops.ts#releaseStopNotifications`, S15, S18 and S19 of
// #2016), over runs of the daemon's lists. The words of each stop and its
// stored form stand in `release-close-stops.test.ts`, what a click opens and
// what is kept between two lists in `notices.test.ts`, the daemon that tells
// where no window is connected in `daemon-notices.test.ts`, and the window in
// the built app in `release-stop-app.test.ts`.
import { describe, expect, it } from "vitest";
import type { ReleaseStop } from "../src/shared/protocol-release";
import { type NoticeRelease, RELEASE_STOPS, releaseStopNotifications } from "../src/shared/release-stops";
import { PROJECT } from "./view-fixtures";

const HEAD = "1".repeat(40);
const NEXT = "2".repeat(40);
const at = (stops?: ReleaseStop | { is: string; at: string }): NoticeRelease[] => [{ id: 3, repositoryId: PROJECT.id, version: "0.22.0", close: stops === undefined ? null : { stops: stops as ReleaseStop } }];
const CHECK = { is: "check", at: HEAD } as const;

/** What a person is told over a run of lists, each compared with the one before it, by the words of each notification. */
function over(lists: NoticeRelease[][], { inFront, told = new Map<number, string>(), repositories = [PROJECT] }: { inFront?: number; told?: Map<number, string>; repositories?: (typeof PROJECT)[] } = {}): string[] {
  return lists.slice(1).flatMap((now, index) => releaseStopNotifications(lists[index]!, now, repositories, inFront, told).map(({ body }) => body));
}

describe("a release that stopped for the person (S15)", () => {
  it.each(Object.entries(RELEASE_STOPS))("is told of at the stop %s with its words, by the release's number and its repository", (is, says) => {
    expect(releaseStopNotifications(at(), at({ is, at: HEAD }), [{ id: 9, name: "another" }, PROJECT], undefined, new Map())).toEqual([{ release: 3, title: "Release 0.22.0 of project", body: says }]);
  });

  it("is told of once at the same stop, at later reads and after the stop went and came back, and again at another kind or another place", () => {
    expect(over([at(), at(CHECK), at(CHECK), at(), at(CHECK)])).toEqual([RELEASE_STOPS.check]);
    expect(over([at(), at(CHECK), at({ is: "changes", at: HEAD }), at({ is: "changes", at: NEXT })])).toEqual([RELEASE_STOPS.check, RELEASE_STOPS.changes, RELEASE_STOPS.changes]);
  });

  it("is told of by none for a stop the first lists hold, nor for one `ready` named as told", () => {
    expect(over([at(CHECK), at(CHECK), at(), at(CHECK)])).toEqual([]);
    const told = new Map<number, string>();
    over([at(), at(CHECK)], { told });
    expect(over([at(), at(CHECK), at({ ...CHECK, at: NEXT })], { told })).toEqual([RELEASE_STOPS.check]);
  });

  it("is told of by none while the dialog of its repository is in front, nor later at the same stop, and over another repository's dialog as ever", () => {
    const told = new Map<number, string>();
    expect(over([at(), at(CHECK)], { inFront: PROJECT.id, told })).toEqual([]);
    expect(over([at(), at(CHECK)], { told })).toEqual([]);
    expect(over([at(), at(CHECK)], { inFront: 9 })).toHaveLength(1);
  });

  it("is told of by none where its repository is listed no more, and for a stop only a later build knows (S19)", () => {
    expect([over([at(), at(CHECK)], { repositories: [] }), over([at(), at({ is: "later", at: HEAD })])]).toEqual([[], []]);
  });

  it("is told of where the release came with its stop, which no list before held", () => {
    expect(over([[], at(CHECK)])).toEqual([RELEASE_STOPS.check]);
  });
});
