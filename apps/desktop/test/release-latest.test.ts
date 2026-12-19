// layer: logic
// The default of the box "Mark as the latest release" in the dialog that
// publishes a draft (`src/daemon/release-latest.ts`, #1259 *Scope* item 4):
// ticked unless a published release that is no prerelease carries a higher
// version, and unticked for a prerelease draft.
import { describe, expect, it } from "vitest";
import type { ReleaseMark } from "../src/daemon/draft-releases";
import { latestDefault, versionOf } from "../src/daemon/release-latest";

const published = (tag: string, prerelease = false): ReleaseMark => ({ tag, name: "", body: "", draft: false, prerelease, latest: false, updateFile: false });
const draft = (tag: string): ReleaseMark => ({ tag, name: "", body: "", draft: true, prerelease: false, latest: false, updateFile: false });

describe("the default of the box Mark as the latest release", () => {
  it("reads a tag as X.Y.Z with an optional leading v, each part a whole number, and any other tag as no version", () => {
    expect(versionOf("v0.11.0")).toEqual([0n, 11n, 0n]);
    expect(versionOf("1.2.30")).toEqual([1n, 2n, 30n]);
    for (const tag of ["v0.11", "v0.11.0-rc.1", "release-1.0.0", "V1.0.0", "v1.0.0.0", ""]) expect(versionOf(tag)).toBeNull();
  });

  it("starts ticked where no published release that is no prerelease carries a higher version, an equal or a lower one among them", () => {
    expect(latestDefault("v0.11.0", false, [])).toBe(true);
    expect(latestDefault("v0.11.0", false, [published("v0.4.0"), published("v0.11.0"), published("v0.10.9")])).toBe(true);
  });

  it("starts unticked where a published release that is no prerelease carries a higher version, compared number by number and not as text", () => {
    expect(latestDefault("v0.9.0", false, [published("v0.10.0")])).toBe(false);
    expect(latestDefault("v0.9.0", false, [published("1.0.0")])).toBe(false);
    expect(latestDefault("v0.9.9", false, [published("v0.9.10")])).toBe(false);
  });

  it("leaves out a published prerelease, a draft and a published tag that reads as no version", () => {
    expect(latestDefault("v0.9.0", false, [published("v0.10.0", true), draft("v0.10.0"), published("nightly-2.0.0")])).toBe(true);
  });

  it("starts ticked for a draft tag that reads as no version, since GitHub marks a newly published release latest by default", () => {
    expect(latestDefault("nightly", false, [published("v9.0.0")])).toBe(true);
  });

  it("starts unticked for a prerelease draft, since GitHub marks no prerelease latest", () => {
    expect(latestDefault("v0.11.0", true, [])).toBe(false);
  });
});
