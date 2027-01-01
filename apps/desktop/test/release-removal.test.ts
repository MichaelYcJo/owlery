// layer: logic
// Which removal of a repository and which write of a release exclude each
// other, and what a removal's answer says of a release it leaves
// (`src/daemon/release-removal.ts`, #2194's `frame/design.md` S3, S4 and H1).
// The daemon's acts on them stand in
// `daemon-release-removal.test.ts`.
import { describe, expect, it } from "vitest";
import { LET_GO_SAYS, TOOK_SAYS, UNKNOWN_SAYS } from "../src/daemon/merge-end";
import { ReleaseRemovals, leftSays, underWaySays } from "../src/daemon/release-removal";
import { type Release, type ReleaseClose } from "../src/shared/protocol-release";

const RELEASE = { repositoryId: 1, version: "0.8.0", branch: "release/next", defaultBranch: "main" };
const MERGING = underWaySays(RELEASE, "merge");
const URL = "https://github.com/owner/project/pull/92";

describe("a removal and the writes of a release", () => {
  it("lets no write of the removed repository start from the removal's begin to its end, and those of another repository go on", () => {
    const removals = new ReleaseRemovals(() => true);
    const [first, second] = [removals.removal(1), removals.removal(1)];
    expect([removals.stands(1), removals.begins(RELEASE, "tag"), removals.stands(2)]).toEqual([false, null, true]);
    first();
    expect(removals.stands(1)).toBe(false);
    second();
    expect(removals.stands(1)).toBe(true);
  });

  it("lets no write of a repository start that the daemon does not keep", () => {
    const removals = new ReleaseRemovals((id) => id === 2);
    expect([removals.stands(1), removals.begins(RELEASE, "merge")]).toEqual([false, null]);
  });

  it("refuses a removal until each write that cannot be taken back has ended, and one of another repository not at all", () => {
    const removals = new ReleaseRemovals(() => true);
    const [merge, tag] = [removals.begins(RELEASE, "merge"), removals.begins({ ...RELEASE, version: "0.9.0" }, "tag")];
    expect(() => removals.removal(1)).toThrow(MERGING);
    // A removal that was refused holds no write.
    expect(removals.stands(1)).toBe(true);
    removals.removal(2)();
    merge?.();
    expect(() => removals.removal(1)).toThrow(underWaySays({ ...RELEASE, version: "0.9.0" }, "tag"));
    tag?.();
    // The end of a write that ended before says nothing of one that began since.
    const later = removals.begins(RELEASE, "merge");
    merge?.();
    expect(() => removals.removal(1)).toThrow(MERGING);
    later?.();
    expect(() => removals.removal(1)).not.toThrow();
  });
});

describe("what a removal says of a release it leaves", () => {
  const left = (state: Release["state"], close: Partial<ReleaseClose> | null, mayMerge = false): string => leftSays({ ...RELEASE, state, close: close === null ? null : { pullRequest: { number: 92, url: URL }, mergeCommit: null, tagged: false, says: null, readAt: 0, ...close } }, mayMerge);

  it("names the commit to tag of one that merged, also where its merge was asked with no answer read", () => {
    const says = "Release 0.8.0 is merged into main, and Owlery does not tag it any more. To publish it, put the tag v0.8.0 on the commit abc and push the tag, unless it is there already.";
    expect([left("closing", { mergeCommit: "abc" }), left("closing", { mergeCommit: "abc" }, true)]).toEqual([says, says]);
  });

  it("says of one whose pull request was closed that it was, also where GitHub had taken Owlery's merge (H1)", () => {
    const closed = left("closing", { liftedBy: "release", says: "The release's pull request #92 was closed without a merge." });
    expect(closed).toBe(`Owlery does not merge or tag release 0.8.0 any more. Its pull request #92 into main was closed without a merge: ${URL}. To publish the release, reopen it and merge it there, and push the tag v0.8.0 on its merge commit.`);
    expect(left("closing", { liftedBy: "release", says: "The release's pull request #92 was closed without a merge." }, true)).toBe(closed);
  });

  it("does not know whether GitHub merged one by the sentence an earlier daemon stored, as by the merge this one asked for (H1)", () => {
    const unknown = left("closing", {}, true);
    expect(unknown).toMatch(/^Owlery does not know whether GitHub merged release 0\.8\.0 into main\. Look at its pull request: /u);
    expect([TOOK_SAYS, `${UNKNOWN_SAYS}, since its read after the merge failed.`].map((says) => left("closing", { says }))).toEqual([unknown, unknown]);
    expect(left("closing", { says: LET_GO_SAYS })).toMatch(/^Owlery does not merge or tag release 0\.8\.0 any more\. Its pull request #92 into main stays on GitHub/u);
  });

  it("says of an opening one what stays, and of an open one with no pull request that its branch stays", () => {
    expect(left("opening", null)).toBe('Owlery does not go on opening release 0.8.0. What it has made for it so far stays on GitHub: look there for the branch release/next and the milestone "release: 0.8.0".');
    expect(left("open", { pullRequest: null })).toMatch(/^Owlery does not settle or close release 0\.8\.0 any more\. Its branch release\/next stays on GitHub/u);
  });
});
