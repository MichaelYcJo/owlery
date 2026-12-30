// layer: logic
// Which releases keep a daemon that is not at work
// (`src/daemon/daemon-release-close.ts#ReleaseCloseSubject.stays`, #2049's
// S5, S6 and S7), from releases and work items given as values, and what that
// says of a merge a release's hold keeps back (`holdEnds`). The closes a
// daemon with no client runs are in `daemon-stay-release.test.ts`, and what
// the stay makes of each wait is in `stay.test.ts`.
import { describe, expect, it } from "vitest";
import { ReleaseCloseSubject, type ReleaseCloseUses } from "../src/daemon/daemon-release-close";
import { type Release, type ReleaseClose, releaseMergeWords } from "../src/shared/protocol-release";

const NOW = 1_797_000_000_000;

/** The close of a release that holds the merges into its branch since `NOW`, changed as the case says. */
const closeOf = (more: Partial<ReleaseClose> = {}): ReleaseClose => ({ pullRequest: null, mergeCommit: null, tagged: false, says: "waits", readAt: NOW, holdsSince: NOW, ...more });
const answers = (by: "person" | "owlery") => ({ releaseMerge: { by, words: releaseMergeWords(by, "main"), at: NOW } }) as Release["answers"];
/** Release 0.8.0 of repository 1 on `release/x`, open and holding, with its merge given to Owlery, changed as the case says. */
const releaseOf = (more: Partial<Release> = {}): Release => ({ id: 1, repositoryId: 1, version: "0.8.0", branch: "release/x", defaultBranch: "main", cutFrom: null, state: "open", openedAt: NOW, answers: answers("owlery"), close: closeOf(), ...more }) as Release;
type Work = { id: number; state?: "open" | "merged"; archivedAt?: number; destination?: "merge" | "pull-request"; createdAt?: number };

/** The close's subject over a repository that holds that release and those work items on its branch, each merged where the case says nothing, with the reads of each release's close it began. */
function closing(release: Release, work: readonly Work[] = [{ id: 1 }], releaseClose = true) {
  const reads: number[] = [];
  const workItems = work.map(({ id, state = "merged", archivedAt = null, destination = "pull-request", createdAt = NOW }) => ({ repository: { id: 1 }, item: { id, archivedAt, createdAt, baseBranch: "origin/release/x", branch: `feat/${String(id)}`, route: { destination }, pullRequest: { number: id, state } } }));
  const uses = {
    store: { repositories: () => [{ id: 1, folder: "/repository" }], workItems: () => workItems },
    releases: { releases: () => [release], release: () => release, setClose: () => true },
    commandEnvironment: () => (reads.push(release.id), Promise.reject(new Error("no environment"))),
    personMergesOf: () => [],
    holdEnded: () => undefined,
    broadcastInbox: () => undefined,
  } as unknown as ReleaseCloseUses;
  return { subject: new ReleaseCloseSubject({ releaseClose }, uses), reads };
}
const RELEASE = { is: "release", releaseId: 1 };

describe("which releases keep a daemon that is not at work", () => {
  it.each<[string, Release, Work[]]>([
    ["is open with all its work merged", releaseOf(), [{ id: 1 }, { id: 2 }]],
    ["closes", releaseOf({ state: "closing" }), [{ id: 1 }]],
    ["has merged and waits for its tag, whatever work came to its branch since", releaseOf({ state: "closing", close: closeOf({ mergeCommit: "a".repeat(40) }) }), [{ id: 1 }, { id: 2, state: "open" }]],
    ["waits for nothing of an archived work item", releaseOf(), [{ id: 1 }, { id: 2, state: "open", archivedAt: NOW }]],
    ["holds back the work still to merge, whose merge Owlery makes after the tag", releaseOf(), [{ id: 1 }, { id: 2, state: "open", destination: "merge" }]],
  ])("are each whose merge the person gave Owlery that %s (S6)", (_says, release, work) => {
    const { subject } = closing(release, work);
    expect([subject.stays(), subject.holdEnds(1, "release/x")]).toEqual([[RELEASE], "goes"]);
  });

  it.each<[string, Release, Work[]]>([
    ["whose merge the person kept", releaseOf({ answers: answers("person") }), [{ id: 1 }]],
    ["whose work is still to merge", releaseOf(), [{ id: 1 }, { id: 2, state: "open" }]],
    ["with no work item left that is not archived", releaseOf(), [{ id: 1, archivedAt: NOW }]],
    ["that stopped for the person", releaseOf({ close: closeOf({ stops: { is: "settle", at: "a" } }) }), [{ id: 1 }]],
  ])("are none %s (S6, S7)", (_says, release, work) => {
    const { subject } = closing(release, work);
    expect([subject.stays(), subject.holdEnds(1, "release/x")]).toEqual([[], "stops"]);
  });

  it("are none that is closed or opens still, and none in a daemon that runs no close, which holds no merge either", () => {
    const none = [closing(releaseOf({ state: "closed" })), closing(releaseOf({ state: "opening", close: null })), closing(releaseOf(), [{ id: 1 }], false)];
    expect(none.map(({ subject }) => [subject.stays(), subject.holdEnds(1, "release/x")])).toEqual([[[], "none"], [[], "none"], [[], "none"]]);
  });

  it("say of a hold only what they do to the merges into their own branch and repository, and nothing before the hold begins", () => {
    const { subject } = closing(releaseOf());
    expect([subject.holdEnds(1, "main"), subject.holdEnds(2, "release/x"), closing(releaseOf({ close: null })).subject.holdEnds(1, "release/x")]).toEqual(["none", "none", "none"]);
  });

  it("are read, each once, by the read before the daemon's end, and one that read left unjudged is unsettled, while a release that keeps no daemon is not read (S5)", async () => {
    const [stays, waits] = [closing(releaseOf()), closing(releaseOf(), [{ id: 1, state: "open" }])];
    await Promise.all([stays.subject.readAll(), waits.subject.readAll()]);
    expect([stays.reads, waits.reads, stays.subject.stays()]).toEqual([[1], [], [{ ...RELEASE, unsettled: true }]]);
  });
});
