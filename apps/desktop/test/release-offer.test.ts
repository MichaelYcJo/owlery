// layer: logic
// Whether installed signed apps are offered a release just published
// (`src/daemon/release-offer.ts`, #1259 *Scope* item 10 and H5): a release of
// the repository a signed Owlery updates from is offered where GitHub marks it
// latest and it holds `latest-mac.yml`, and another repository's release is
// offered to no installed Owlery.
import { describe, expect, it } from "vitest";
import { offerOf, updatesFrom } from "../src/daemon/release-offer";
import { RELEASES } from "../src/shared/releases";

const OWN = `${RELEASES.owner}/${RELEASES.repo}`;

describe("the offer of a published release to installed signed apps", () => {
  it("reads the repository a signed Owlery updates from by its owner and name, without regard to case, and no other repository and no name as it", () => {
    expect(updatesFrom(OWN)).toBe(true);
    expect(updatesFrom(OWN.toUpperCase())).toBe(true);
    for (const other of [`${RELEASES.owner}/other`, `someone/${RELEASES.repo}`, `${OWN}-fork`, ""]) expect(updatesFrom(other)).toBe(false);
    expect(updatesFrom(null)).toBe(false);
  });

  it("is offered where GitHub marks the release latest and it holds the update's file, not-latest where GitHub does not mark it latest, and no-update where it does and the release holds no update's file", () => {
    expect(offerOf(OWN, { latest: true, updateFile: true })).toBe("offered");
    expect(offerOf(OWN, { latest: false, updateFile: true })).toBe("not-latest");
    expect(offerOf(OWN, { latest: false, updateFile: false })).toBe("not-latest");
    expect(offerOf(OWN, { latest: true, updateFile: false })).toBe("no-update");
  });

  it("is null for a release of another repository or of one whose name GitHub gave none, whatever GitHub marks", () => {
    for (const mark of [
      { latest: true, updateFile: true },
      { latest: false, updateFile: false },
    ]) {
      expect(offerOf("owner/project", mark)).toBeNull();
      expect(offerOf(null, mark)).toBeNull();
    }
  });
});
