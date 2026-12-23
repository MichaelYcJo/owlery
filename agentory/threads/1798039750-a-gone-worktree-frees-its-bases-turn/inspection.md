# Inspection: 1798039750-a-gone-worktree-frees-its-bases-turn

Each run below was made in a clone of the inspector's own at the audited commit, by `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of S1 to S4 fail against the code before the change | `trail/phases/phase-1.md` | `daemon-bring-up.test.ts -t '\(S[1-4]\)'`, at HEAD and with `daemon-pull-request.ts` as `3703de544` holds it | holds: 4 pass at HEAD, and 4 fail with the base's file, each waiting for the merge into the second work item |
| The report at the gone folder, broken alone, fails the case of S1 and no other | `trail/phases/phase-1.md` | the same cases with that report removed | holds: S1 fails, 3 pass |
| A return with no report where the branch has no head fails the case of S2 and no other | `trail/phases/phase-1.md` | the same cases with that return added before the shared one | holds: S2 fails, 3 pass |
| A return with no report where no one directory of records stands fails the case of S3 and no other | `trail/phases/phase-1.md` | the same cases with that return added before the shared one | holds: S3 fails, 3 pass |
| The report in the `catch` of `mergeRead`, broken alone, fails the case of S4 and no other | `trail/phases/phase-1.md` | the same cases with that report removed | holds: S4 fails, 3 pass |
| The case of S5 fails where a read that GitHub does not answer reports to the turn | `trail/phases/phase-1.md` | `daemon-stage-turn.test.ts -t S5`, at HEAD and with a report added to the `catch` of `readPullRequest` | holds: it passes at HEAD and fails on its assertion with the report added |
| Where the merge of the one ahead is still Owlery's to make and its inspection is cleared, the next work item waits while the checks of the one ahead have not ended | `changelog.md:8` | the A12 case of `daemon-bring-up.test.ts` named "a check of the holder's merged head failed", with the stand-in for `gh` giving a second check, `suite`, `IN_PROGRESS` beside the failed one | does not hold: the pull request ahead read `failed` with `suite` still `pending`, and the base was merged into the next work item at that read |
| At `5eb62366f`: nothing but the work item's records changed since the gate's run at `f2e06602c` | `trail/gate.md` | `git log --no-merges --name-only f2e06602c..5eb62366f ^3703de544` | holds: it lists `changelog.md`, `inspection.md`, `pr.md` and `trail/gate.md` of the work item alone |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A work item whose worktree is gone frees its base's turn at the next read of its pull request | `PullRequestSubject.mergeRead` in `apps/desktop/src/daemon/daemon-pull-request.ts`, which reports `{ given: false }` before it returns for a gone folder, and `turnFreed` in `apps/desktop/src/daemon/base-bring-up.ts` | holds |
| A case beside the A12 cases of `daemon-bring-up.test.ts` holds it | the case of S1 in `apps/desktop/test/daemon-bring-up.test.ts` | holds |
| Both editions of the architecture document say what the code does | the changed sentences of `docs/architecture.md` and `docs/architecture.ko.md`, against `turnFreed` and each return of `mergeRead` and `readPullRequest` | holds: the two say the same, and each event they list frees the turn |
| The comments the change writes say what the code does | the comments of `TurnRead`, `turnFreed`, `onRead`, `mergeRead` and the uses of the bring-up, and the headers and comments of the changed test files | holds: the comment of `turnFreed` says that a failed check frees the turn before it says that running checks keep it |
| The changelog says what the change does | `changelog.md` against `turnFreed` and `checksOf` in `apps/desktop/src/daemon/pull-request-checks.ts` | does not hold in its last paragraph: checks of which one failed read `failed` while others still run, and that frees the turn, as does a chain that stopped. The other sentences hold |
| At `5eb62366f`: the changelog says what the change does, its last paragraph rewritten | `changelog.md` against `mergeRead`, the `catch` of `readPullRequest` and `turnFreed` | holds: the change adds a report only where the read cannot judge the merge, so a read that can judge it frees or keeps the turn as before, and a read that ends at a failed call of `gh` reports nothing |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-2.md`, the first row of *Nits*, whose "Wording that holds" the changelog took | the same case: one check failed and another still running frees the turn |
| `frame/design.md`, the opening paragraph: the next work item "waits with no end" | the issue says that the wait ended once that pull request merged or closed, the work item was archived or the daemon started again |

```aicd
target: f2e06602c against 3703de544
Verdict: withheld reason: ground (c), the release note: the last paragraph of `changelog.md` (line 8), written by the fix pass from round 2's wording, says that the next work item waits while the checks of the one ahead have not ended where that merge is still Owlery's and its inspection is cleared, and HEAD frees the turn there once one check has failed while others still run (`apps/desktop/src/daemon/pull-request-checks.ts#checksOf`, `apps/desktop/src/daemon/base-bring-up.ts#turnFreed`), and where the chain of the one ahead has stopped
```

```aicd
target: 5eb62366f against 3703de544
Verdict: cleared
```
