# Review round 4: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

```aicd
target: f85a3bda5, fixes c9177aae5..f85a3bda5
```

This is the verifying round over `f85a3bda5`, the one commit of code after round 3's target. It changes three comments and one comment's wording in `apps/desktop/test/daemon-release-number.test.ts`, the Verified by cell of `frame/plan.md` phase 1 and the second row of `gaps.md`. `92438265b`, in the range, adds round 3's record and `pr.md`. No shipped code changes. Round 3 opened no finding, so this round has no close to answer.

## Findings

## Confirmations

What matched: the citations name what the comments mean. The three citations are `src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startHeadless` (twice, at `daemon-release-number.test.ts:97` and `:182`) and `src/daemon/daemon-release-close.ts#ReleaseCloseSubject.queue` (`:260`). `RoleSessionsSubject` is declared at `apps/desktop/src/daemon/daemon-role-sessions.ts:187` and holds `startHeadless` at `:433`, the method the adapter's start goes through (`:631`). `ReleaseCloseSubject` is declared at `apps/desktop/src/daemon/daemon-release-close.ts:104` and holds `queue` at `:193`, whose comment says a read waits for the reads queued before it, which is what the case's sentence says. The cited paths are from the repository's `apps/desktop`, as the unit-citation form of `apps/desktop/scripts/citations.mjs` reads them.

What matched: no other citation this work item added would fail the same check. The diff against the base adds two citations of a unit in the test files, and they are these two names. The comment added to `daemon-release-settle-judgment.test.ts` ("The daemon starts the adapter only after the settle's worktree and its own reads of git") cites no unit, so the check has nothing to read in it. I ran the check's own judgment over the working tree (`## Probes`): `stale` over `treeTexts` of `CASE_READS` names nothing.

What matched: the records' new rows follow `docs/testing.md` *A case that fails on GitHub's runner and passes on the owner's Mac is read on the runner before the inspection* and the closing memo's spellings. Phase 1's Verified by cell has the orchestrator open a draft pull request into `main` from the branch, read its `unit` jobs, run the job again up to three times and close it unmerged, which is the paragraph's act and its bound stated in the frame. The paragraph says the `app` job where this work item's two files run in the `unit` jobs; the cell says `unit`, which is where `check.yml` runs them, so the cell is the exact one and the paragraph's wording is the general one. `gaps.md` gives the draft's read the opening `before the preflight:` with the orchestrator as its party, and the issue's last *Done when* item the opening `a later act, phase 1:` with the act and its party named as the cell names them. The cell and both rows agree with each other on the act, the party and the head they read.

What matched: no row left `gaps.md` without being reworded in place. The old second row's item is the first of the two new rows, with the draft in place of release 0.15.0's pull request, and the second new row holds the pull request #1750 read the old row held.

What matched: the diff of the range touches no seam that `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names, since it changes comments and records alone, so no break was run. `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run from the repository's root, exited 0 and named no file and no case to judge.

The chain check, run with `--baseline origin/release/next --worktree`, printed only that git carries no gate record and no inspection file, which come after the rounds. What comes due is the orchestrator's draft pull request and its read of the `unit` jobs, then its broad run, then the inspector's spawn. The suite is `unverified` in this round: it ran no test file, and the orchestrator's run of `citations.test.ts`, `daemon-release-number.test.ts` and `daemon-release-settle-judgment.test.ts` (43 passed) is its claim.

## Nits

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the two test files pass in the `unit` jobs of a draft pull request into `main` from this branch | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8` | the orchestrator, before the preflight |
| Whether the two test files pass in the `unit` jobs of release 0.15.0's pull request after this merges | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:9` | the orchestrator, at the later act the row names |
| The whole suite, the repository-wide lint and the typecheck at the audited commit | the whole tree | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `stale(treeTexts(root, CASE_READS), citable(...))` of `apps/desktop/scripts/citations.mjs`, run in a scratch script over the worktree | Printed `[]`: no citation in the files of `CASE_READS` is stale at the target. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` from the repository's root | Exit 0. No file grew past the guide. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` from the repository's root | Exit 0. No line printed. |
