// Whether installed signed apps are offered a release just published
// (`frame/design.md` of #1259, *Scope* item 10 and H5). A signed app updates
// from the repository `releases.ts#RELEASES` names, and its update course
// takes the release GitHub marks latest and reads that release's
// `latest-mac.yml` (`frame/design.md` of #1259, G6;
// docs/architecture.md, "Platforms and their order"). So a release of that
// repository is offered where GitHub marks it latest and it holds that file,
// and no release of another repository is offered to any installed Owlery.
//
// This module reads no stored state and writes none.
import type { PublishedDraft } from "../shared/protocol-github";
import { RELEASES } from "../shared/releases";
import type { ReleaseMark } from "./draft-releases";

/** Whether `nameWithOwner`, a repository's `<owner>/<name>` as GitHub gave it, is the repository a signed Owlery updates from, compared without regard to case, as GitHub compares the names. */
export function updatesFrom(nameWithOwner: string | null): boolean {
  return nameWithOwner !== null && nameWithOwner.toLowerCase() === `${RELEASES.owner}/${RELEASES.repo}`.toLowerCase();
}

/**
 * Whether installed signed apps are offered the published release `mark` of
 * the repository `nameWithOwner`: null where the repository is not the one a
 * signed Owlery updates from (`updatesFrom`); `"not-latest"` where GitHub does
 * not mark the release latest; `"no-update"` where it does and the release
 * holds no `latest-mac.yml`; `"offered"` where it does and the release holds
 * one.
 */
export function offerOf(nameWithOwner: string | null, mark: Pick<ReleaseMark, "latest" | "updateFile">): PublishedDraft["offer"] {
  if (!updatesFrom(nameWithOwner)) return null;
  if (!mark.latest) return "not-latest";
  return mark.updateFile ? "offered" : "no-update";
}
