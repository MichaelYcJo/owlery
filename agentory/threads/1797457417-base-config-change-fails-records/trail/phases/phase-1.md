# Phase 1: 1797457417-base-config-change-fails-records

## What this phase found

The frame held as it states it, and no `chosen` row or handover was kept differently. `frame/design.md` H1 stands as written in `workflowText` and in `.github/workflows/owlery-inspection.yml`, with the comment above the checkout step saying why the job checks out the head. The documents it was judged against are `frame/design.md` *Scope* items 1 to 5 and `docs/architecture.md` *Records are committed to the repository*.

**Departure, a case's title.** The existing case of `apps/desktop/test/pr-check-gate.test.ts` that merges the head into the base's tip (S7) said that this merge is what "GitHub checks out". That is no longer what the workflow does, so its title now says what GitHub "prepares for a pull request". Its body is unchanged: it still holds that the check run at such a merge fails the gate arm where the base moved the gate's input, which stays true of the script.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**
- The shape of the S1 case. A helper `checkedOut` in `pr-check-gate.test.ts` reads the workflow text `workflowText(VERSION)` writes and checks out what its checkout step names: the head where the step has `ref: ${{ github.event.pull_request.head.sha }}`, and otherwise GitHub's test merge of the head into the base's tip. The case makes the base gain a changed `agentory/config.json` and a new `other.txt` after the gate's run and the cleared inspection, runs the check at that commit with the payload's `head.sha` set to the head, and expects no line of the work item's records and exit 0. Row S2 has the existing merge cases of the same file (`MERGES`, whose entries merge `other.txt` and `CLAUDE.md` after the gate record), so no case was added for it.
- The comment's wording in the workflow text: it says the job checks out the head the check posts on, and why.
- The further places that state which commit the job checks out: none beyond *Scope* items 1, 2 and 5 and `## Rule changes`. The check line of the two rule changes names `apps/desktop/test/pr-check-gate.test.ts` as the rule change states.

**No gap of the frame was filled.** The frame's file sizes (G10) moved from 762 to 771 lines for `records-place.ts` and from 555 to 583 for `pr-check-gate.test.ts`, under the guide of 800; `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` named no file.

**The repository holds no `Fast checks` key.** `agentory/config.json` has none, so no run of that command was taken; the lint and the typecheck of the changed files are `pnpm run typecheck` below.

**Seen red.** The first block breaks the one new line of the unit, `ref:` of the checkout step in `records-place.ts`, with `agentic mutate`, and both new cases failed: the workflow-text case at its new `toContain` and the S1 case at the check's refusal `agentory/threads/1-x/trail/gate.md:0  the newest gate run is behind HEAD: agentory/config.json changed after the commit it names ...`, the refusal #1367 met. The second line of the block is the verdict line the run printed first, the run's last line being a timing line.

```
agentic mutate src/daemon/records-place.ts --replace "          ref: ${{ github.event.pull_request.head.sha }}\n" "" --tests "node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/pr-check-gate.test.ts -t \"(S1)|writes a workflow that fetches\"" --out <scratch>/mutants
red: the cases failed against the mutation (exit 1)
```

**The seam.** The one seam the diff touches is the workflow text between `workflowText` and GitHub's runner. The break above is that seam's: the text without `ref:` makes the S1 case check out GitHub's merge, and it fails there. `pr-check/` is unchanged.

**Runs.** From `apps/desktop`, each under the session variables stripped:
- `node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/pr-check-gate.test.ts test/records-place-workflow.test.ts`: 3 files, 29 cases passed.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pr-check-gate.test.ts`: 13 cases passed, 112.0 s. The merge-of-the-base case within its 180 s limit.
- The 283 files `node apps/desktop/scripts/tests-reading.mjs` printed over the changed paths (the census; `apps/desktop/src/daemon/records-place.ts` alone reaches 270 of them): 274 passed, 2 failed, 7 skipped; 3196 cases passed, 2 failed, 13 skipped. The failures were `test/chain-pull-request.test.ts` (the case of a read of the watch that ends after the stage) and `test/daemon-merge-pull-request.test.ts` (the case of a work item with no branch, scenario 8). Run again, the first passed and the second failed again, once with the first beside it and once alone; run alone a third time at HEAD the second passed, 16 of 16. Run at `f8f67a1d8`, the commit before the change, by the scratch-index form of contract rule 22, it passed twice, 16 of 16. Neither file reads the workflow text, and the failed case saw a `gh pr view` of the pull request where it expects no gh call, a read the daemon's watch makes on a timer. The runs do not tie the failure to this change, and the case failed in 3 of 4 runs at HEAD and in none of 2 at the base, so the orchestrator's broad gate labels it, and it is named in the hand-back.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 50 files passed, 7 skipped; 371 cases passed, 13 skipped.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `node scripts/documents-check.mjs`: exit 0, 8 documents, each with its Korean twin.

**The run on the real path** that the *Verified by* cell gives the orchestrator, a draft pull request on GitHub, is not taken. It stands in `gaps.md` `## Not verified`.
