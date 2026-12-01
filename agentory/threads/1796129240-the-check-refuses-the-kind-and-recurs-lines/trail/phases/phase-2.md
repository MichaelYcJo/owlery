# Phase 2: 1796129240-the-check-refuses-the-kind-and-recurs-lines

## What this phase found

**The frame holds for this phase.** `origin/release/v0.3.2` stands at `5e71528b` and reads 0.3.1 in `apps/desktop/package.json` and in the workflow's three pin lines, so H2's condition holds: the base does not hold the move, and phase 2 writes it. `git show dcdc35b9` on `origin/fix/570-the-crafters-place-counts-the-records-commits-as-a-build` changes those four lines and nothing else. Judged against `frame/plan.md` *Alternatives considered*, the row on the pin's move, and *Phases* row 2.

**The move, in `75fa2e3d`.** The diff of `dcdc35b9` for the two files was applied as it stands, so the four lines are identical to #570's and git merges them with no conflict whichever work merges first. The commit message is this work item's own, since `dcdc35b9`'s names #570's work item. Nothing else changed: no unit adds behaviour, so no case was written and `agentic mutate` ran over none.

**No lockfile change.** `pnpm install` exited 0 and `git status` after it listed the two files alone.

**The runs of *Phases* row 2, at `75fa2e3d`.**

- `pnpm --filter @owlery/desktop run test test/records-place-workflow.test.ts`: exit 0. It ran after the files were changed and before the commit. This case holds the workflow's pin to the text written for the version, so it is the case that fails where one moves without the other.
- `pnpm install`: exit 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`: exit 0, run after the files were changed and before the commit, on the tree `75fa2e3d` holds.

**Not run here.** The second *Done when* item on the real path, the `inspection` check on GitHub's runner cloning the release branch, is the orchestrator's, as the row's cell gives it. It is in `gaps.md`.
