# Fix outside a round: 1797363384-merge-delegated-cleared-pull-request

The hosted job `unit (3)` of `check` on pull request #1337 (run 49688752811, job 153056904268) failed in two test files. This record says what produced each failure, what changed, and the runs behind both. `<scratch>` below is the crafter's scratch directory for this fix, outside the repository.

## Failure 1: `test/watch-merge.test.ts`, a file this work adds

The file's `beforeAll` hook, the build of its world `delegatedCleared`, ran past Vitest's hook limit of 10 s on the hosted runner (`test/worlds.ts:127`), so its nine cases were skipped.

**What made the build long.** A probe of the build's parts, run alone under `OWLERY_TEST_SLOW=1`, measured each part. The temporary world took 0.5 s and the daemon's start 0.2 s. The two chains took 7.9 s, 3.9 s each, and the daemon's close took 1.0 s, for 9.6 s in all. The build ran the whole Owl Chain for the first work item, waited for it to stop at the pull request stage, and only then started the second. The whole chain runs a review round that no case of the file reads. No case reads the order of the two chains either. The same probe measured these variants, slowed:

| Build | Total, slowed |
|---|---|
| the whole chain, one work item after the other (the build before this fix) | 9.6 s, 9.7 s |
| the whole chain, both chains started before either is awaited | 5.8 s |
| the inspection route, one after the other | 6.8 s |
| the inspection route, both at once (this fix) | 4.5 s |

**The decision.** The world now stores the route `inspection` with the destination `merge`, and starts both chains before it waits for either. The daemon's own chain still writes every record, and each work item still clears, writes `Merge` `Owlery` into its routing, and stops at the pull request stage. The build's own checks of those three facts are unchanged. The hook limit is unchanged.

Grounds: `docs/testing.md` *A chain's case starts from the world of its own stage* lets a file build once, "by the daemon's own chain under those roles", a world at the point its cases share. The point these cases share is a cleared inspection with the merge delegated. The review round is not part of that point. The same document's rule on limits asks a longer limit to name its measured time or the bounds of the steps it encloses. A cheaper build needs no longer limit, and the orchestrator's handoff preferred a cheaper world to a longer limit. The doc comment of `delegatedCleared` names the times measured before and after the change.

**Before and after.** Each run below is the file alone. Its hook time is the `beforeAll` hook's time in the record `OWLERY_CASE_TIMES` names.

| Run | Before | After |
|---|---|---|
| alone | 1827 ms | 1203 ms, 997 ms |
| slowed (`OWLERY_TEST_SLOW=1`) | 10033 ms, which hit the hook limit and skipped all nine cases; 9890 ms | 4490 ms, 4611 ms, 4910 ms |

Each run after the change passed its nine cases.

## Failure 2: `test/daemon-prerequisites.test.ts`, a case this work did not touch

The case "builds the second once the first's pull request merged, though the first was archived with its folder removed and its branch deleted in the same daemon, by the issue the first's record last read (H1, P4)" failed with `expected [ true, false ] to deeply equal [ false, true ]`. The second work item's hold said "Owlery holds no work item for #7" where it should have built.

**What produces it.** The failure comes from a race between the archive and the daemon's periodic read of the work items. #918 changes none of the code involved.

1. The hold finds the first work item's issue at `src/daemon/daemon-prerequisites.ts#issueOf`. The first's folder is removed and its branch deleted, so the only source left is `recordsRead`, the issue the work item's record last read.
2. The archive that removes the folder (`src/daemon/daemon-archive.ts#removing`) awaits `git worktree remove` and then a write of the store's `removed` file. Only after both does it set `archivedAt`.
3. The daemon reads every work item that is not archived every `commitPollMs`, 3 s by default (`src/daemon/daemon-reads.ts#readCommits`). A read that starts inside that window reads the first's record from a folder git has removed (`src/daemon/daemon-record.ts#readRecord`). It finds no directory and stores the issue as null over the issue it had read before.
4. The hold then finds no work item for #7, and the case reads that sentence.

The window is the time `git worktree remove` takes. It is longer on a loaded runner, so the race is hit there more often. #918's diff touches none of `daemon-archive.ts`, `daemon-reads.ts`, `daemon-record.ts`, `daemon-prerequisites.ts` or `daemon-clients.ts`. Its change to the watch's read of a pull request (`daemon-pull-request.ts`) runs only for a work item that owes a merge (`pull-request-watch.ts#owesMerge`). The case's work items open a pull request and owe no merge.

**The probe that forces the race.** `<scratch>/test_tmp_race.test.ts` is a copy of the test file whose daemon reads the work items every `PROBE_COMMIT_POLL_MS` milliseconds. After the archive, the probe also writes down the issue that the lists carry for the archived first work item. It ran only the case, at HEAD and with the base's `apps/desktop/src` and `apps/desktop/test` in the worktree, through the scratch index of contract rule 22.

| Commit | Reads every 5 ms | Reads every 3000 ms |
|---|---|---|
| HEAD | 5 runs: 5 failed with `[ true, false ]`; in the 2 runs that wrote the issue down, it was `null` after the archive | 2 runs: 2 passed, issue `7` |
| `origin/release/v0.9.0` (28108f734) | 3 runs: 2 failed with `[ true, false ]` and issue `null`; 1 passed with issue `7` | 2 runs: 2 passed, issue `7` |

**The runs of the file as it stands.** None failed at either commit.

| Run | HEAD | `origin/release/v0.9.0` |
|---|---|---|
| the case alone (`-t`) | 8 runs, 8 passed | 8 runs, 8 passed |
| the case alone, slowed | 5 runs, 5 passed | 5 runs, 5 passed |
| the file alone | 3 runs, 11 of 11 passed each | 3 runs, 11 of 11 passed each |
| the file alone, slowed | 2 runs, 11 of 11 passed each | 2 runs, 11 of 11 passed each |
| the file beside `daemon-open-pull-request`, `daemon-new-inspection`, `chain-handover-cut`, `chain-start-stopped` and `daemon-line-comments` | 2 runs, 69 of 69 passed each | 2 runs, 69 of 69 passed each |

**The decision.** The case and the code are unchanged. The failure is a race that stands at the base with the same mechanism, and #918 changes none of the code that produces it. The fix belongs to the archive or the record's read, and it is the orchestrator's to file as an issue. One possible fix is to keep a record's last issue where the directory has gone, or to set the archive's state before the folder goes.

## Runs at the fix's commit

`node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/watch-merge.test.ts` listed `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/watch-merge.test.ts`. In `apps/desktop`, `node scripts/test-in-electron.mjs` ran the three files: 3 files and 33 cases passed. The broad gate was not run. It is the orchestrator's.

No case was added, so nothing was shown red and nothing was mutated. The old build was shown failing before the change: one slowed run of the file hit the hook limit at 10033 ms with the same message the hosted job gave.
