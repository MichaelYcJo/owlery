# Phase 1: 1796129246-the-role-bundles-texts

## What this phase found

The frame held against the tree: each text of *Scope* items 1 to 4 stood as G1 to G5 of `frame/design.md` state, and no `chosen` row or handover needed a change. No gap of the frame was filled.

Choices taken from `left to the build` rows (A12, A13 of `frame/plan.md`), judged against `frame/design.md` *Scope* and the size rule of `docs/architecture.md` *Overall layout*:

- A12: fix-pass.md reads "ends with the heavy runs the pass owes, which `agents/crafter.md` *Order of work* step 4 states."; the template reads "<only where the work item has no `plan.md`: the one line that replaces it; delete otherwise>"; rule 2's heading ends "the broad gate is Owlery's"; proofer.md reads "what comes due is Owlery's run of the broad gate, and the inspector's stage after it."
- A13: the cases join the existing `it` of `role-bundle.test.ts` that held fix-pass.md's old pin, which is rewritten in place. The proofer's pin stands there too, not in `role-bundle-review.test.ts`. One loop over every `.md` file of the bundle holds that no text names `second-rung`, a `rung`, or the orchestrator as the broad gate's owner. The file holds 799 lines at this commit, one under the 800 guide, and `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` printed that no file grew past it. The next change that adds a line to that file crosses 800, which the proofer reads.

Seen red: each of the four new assertions was shown red alone by restoring only its text from `35ac4a06` (`git show HEAD:<file>`) and running `test/role-bundle.test.ts`: fix-pass.md failed on "and ends with the heavy runs the pass owes, which ...", the template on its placeholder, rule 2 on its heading, proofer.md on "what comes due is Owlery's run ...", each with one failing test of 28. The texts were restored from a copy in the scratch folder after each run.

No unit adds code behaviour, so no mutation run was made: the four texts are replaced, and the red above is the proof each case holds its text.

Census of the search of *Verified by*, at the head after the build commit: `git grep ... 'second-rung' '\brung\b' "orchestrator's broad" "broad gate is the orchestrator's"` over `apps/desktop/role-bundle` and `prompts.ts` printed nothing and exited 1. At `34cc00aa` it printed three lines (G11). `agents/crafter.md` step 9 still says "as a build's does (step 4)", which agrees with fix-pass.md and is pinned at line 267 of the test.

Not reached by the search of `git grep -n -e "orchestrator's broad" -e "second-rung" -e "heavy runs the pass owes"`, a sample: `apps/desktop/test/role-bundle-review.test.ts:83` holds "the orchestrator's broad run" as an absence assertion on `docs/forms/the-inspection.md`, which stands true.
