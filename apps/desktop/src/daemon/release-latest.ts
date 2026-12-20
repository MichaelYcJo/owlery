// The default of the box "Mark as the latest release" in the dialog that
// publishes a draft (`frame/design.md` of #1259, *Scope* item 4). GitHub
// marks a newly published release latest unless told otherwise, and marks no
// prerelease latest, and the release it marks latest is the one the releases
// page and installed signed apps are offered. So the box starts ticked unless
// a published release that is no prerelease carries a higher version than the
// draft's, and a prerelease draft's box starts unticked.
//
// This module reads no stored state and writes none.
import type { ReleaseMark } from "./draft-releases";

/** A tag's version as `X.Y.Z` with an optional leading `v`, each part a whole number, or null where the tag reads as no such version. */
export function versionOf(tag: string): [bigint, bigint, bigint] | null {
  const match = /^v?([0-9]+)\.([0-9]+)\.([0-9]+)$/u.exec(tag);
  if (match === null) return null;
  return [BigInt(match[1] ?? "0"), BigInt(match[2] ?? "0"), BigInt(match[3] ?? "0")];
}

/** Whether version `a` stands above version `b`, compared part by part. */
export function above(a: readonly bigint[], b: readonly bigint[]): boolean {
  for (let index = 0; index < a.length; index += 1) {
    const [left, right] = [a[index] ?? 0n, b[index] ?? 0n];
    if (left !== right) return left > right;
  }
  return false;
}

/**
 * Whether the box starts ticked for the draft of `tag`: false for a
 * prerelease draft; true for a draft tag that reads as no version; false
 * where a release of `releases` that is neither a draft nor a prerelease
 * carries a tag whose version stands above the draft's; true otherwise. A
 * published tag that reads as no version is left out.
 */
export function latestDefault(tag: string, prerelease: boolean, releases: readonly ReleaseMark[]): boolean {
  if (prerelease) return false;
  const draft = versionOf(tag);
  if (draft === null) return true;
  return !releases.some((release) => {
    if (release.draft || release.prerelease) return false;
    const version = versionOf(release.tag);
    return version !== null && above(version, draft);
  });
}
