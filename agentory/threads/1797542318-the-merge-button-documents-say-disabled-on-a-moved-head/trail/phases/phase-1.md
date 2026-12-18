# Phase 1: 1797542318-the-merge-button-documents-say-disabled-on-a-moved-head

## What this phase found

The build merged `origin/release/v0.10.2` first, as the frame asks (`frame/plan.md` *Alternatives considered*). The merge brought #1463's change (`apps/desktop/src/shared/merge-offer.ts#bodyStaleSays`, item 7 of `docs/aicd.md`), and it changed none of the four documents this phase edits at the merge button's sentences.

Departures from the frame, each judged against `apps/desktop/src/shared/merge-offer.ts` and `docs/aicd.md` *What holds for every workflow* item 7 at the build's start commit:

- **The view's second refusal now has a second reason.** The frame (`frame/design.md` G2, A2, A5) states the view's comparison as GitHub's head against the stored commit. After #1463 the stored commit, `pushed`, is the commit Owlery last sent with the pull request's body, and a pull request found open stores none until Owlery has written the inspection cleared at its head into the body. The sentences name that, as A5 asks, and say the body does not carry the inspection.
- **A4's wording stands.** Item 7 still calls the commit "the commit the pull request stores as sent", with #1463's gloss after it, so the documents keep that term and the gloss is written out once in `docs/product.md` and its edition.
- **The frame's G1 and G5 lines stand.** The four lines of G5 were at the same coordinates and held the same text; the search of `frame/plan.md` *Phases* prints no line now.
- **The `Fast checks` key is absent from `agentory/config.json`** (read), so no run of it was owed.

Gap filled: `docs/design.md`'s *Disabled* cell and "Merge" clause now name the two conditions apart (chain, and GitHub's head against the stored commit), since the frame's "one of those two conditions" had no sentence left to hold after the split. Taken from the `left to the build` row on the words of each sentence; the proofer reads the four rows against `mergeOffer`.

The searches of G5 and of the build's further-places row: no further place outside the policy root states the button's conditions beyond G6's list; the head comment of `merge-offer.ts` already states both reasons, and the row `0.10.1` of `docs/roadmap.md` states a published release, unchanged.

Decision: the sentence on the branch's head is placed once in each edition (the paragraph of `docs/product.md`, the row of `docs/design.md`), grounded in A1 and A2 and judged against `merge-offer.ts` and `daemon-merge-pull-request.ts` (the press names both heads).

No unit adds behaviour and no seam changed, so no mutation run and no new case applies. The existing cases that read these documents are `apps/desktop/test/themes.test.ts` and `apps/desktop/test/tests-reading.test.ts`, run green.

Runs: `node scripts/documents-check.mjs` exit 0; `node scripts/test-in-electron.mjs test/themes.test.ts test/tests-reading.test.ts` exit 0; `pnpm run typecheck` exit 0; G5's search over `docs` prints no line. The probe of G2 at the build's start commit was not run again: `merge-offer.ts` was read instead, and it still offers `cleared` where `head` equals `pushed` whatever the branch's head is.
