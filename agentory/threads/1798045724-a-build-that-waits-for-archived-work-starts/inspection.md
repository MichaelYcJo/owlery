# Inspection: 1798045724-a-build-that-waits-for-archived-work-starts

`<run>` is `node scripts/test-in-electron.mjs --bail 1`, run in `apps/desktop` of a clone at the audited commit. A break is the text named, replaced in the unit and restored after the run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the hold and the daemon cases of #1884 are red against the sources before the change | `trail/phases/phase-1.md` | the six sources the claim names restored from `128e9b1f6`, then `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/prerequisite-hold.test.ts -t '1884\|archived'` | holds: 6 failed, the two added daemon cases, the two whose sentence changed and the two added cases of values |
| The breaks of `prerequisite-hold.ts` are red | `trail/phases/phase-1.md` | `<run> test/prerequisite-hold.test.ts`, with `pull !== null` in place of the open state, and with every work item given as archived | holds: each break red on the case that names it, and 13 cases pass without one |
| The breaks of `pull-request-find.ts` are red | `trail/phases/phase-1.md` | `<run> test/pull-request-find.test.ts`, without `waited.has(item.id)`, and without the clause on a branch of the same name | holds: both red, and 22 cases pass without a break |
| The breaks of `archived-pull-request.ts` are red | `trail/phases/phase-1.md` | `<run> test/archived-pull-request.test.ts`, without `waited.has(item.id)`, with a read that finds it open stored, without `waits` in `store`, and without the count of the asks | holds: all four red, and 6 cases pass without a break |
| The turn after the run that read the hold, and the turn after the restore of the one work item that waits, are each held by a case | `trail/rounds/round-1.md`, the answer to finding 1 | `<run> test/prerequisites-turn.test.ts`, without the turn asked for in `builtAfterAt`, and without `this.seen = ""` | holds: each break leaves the build waiting and its case red, and 2 cases pass without a break |
| The hold's turn arranges the watch's turn, the watch's turn makes the read, and the look hands an archived work item to the new module | `trail/phases/phase-1.md` | `<run> test/daemon-prerequisites.test.ts -t 1884`, with each of the three taken out | holds: all three red, and 2 cases pass without a break |
| Where the issue has a newer work item that is not archived, the sentence speaks of that one | `changelog.md:8` | a probe that calls `prerequisiteHold` with an archived work item whose pull request #40 is open and a newer one that is not archived | does not hold: it speaks of the newer one where that one's chain runs. Where the newer one's chain stopped, its pull request was closed, or its chain rests at the end of a route that opens no pull request, it says "#12 (Old try) was archived, and its pull request #40 is still open" |
| The watch merges the pull request of no archived work item | `apps/desktop/src/daemon/daemon-chain-start.ts:465` | a probe with the daemon and a stand-in for `gh`: a read of the watch that owes the merge is held at its call `gh repo view`, the work item is archived, and the call is released | does not hold: after the archive was stored, the read went on to `pr view`, `pr merge` and `pr view`, with no build waiting. `mergeWaits` (`apps/desktop/src/daemon/daemon-pull-request.ts:772`) does not read the archive |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A build that waits for an archived work item starts once that work item's pull request merged and the base holds the merge | `apps/desktop/src/daemon/archived-pull-request.ts`, `apps/desktop/src/daemon/daemon-prerequisites.ts` (`builtAfterAt`, `changed`, `turn`, `waitedFor`), `apps/desktop/src/daemon/daemon-pull-request.ts` (`scheduleWatch`), and the two daemon cases of #1884 | holds: a stored merge is a write that owes the hold a turn, a read that fails is made again after the rest wait, and the turn starts the build only where the hold passes, which asks that the base holds the merge commit where the pull request names one |
| An archived work item nobody waits for costs no read of GitHub | `followed` in `archived-pull-request.ts`, `archivedLookedFor` in `pull-request-find.ts`, `watches` in `pull-request-watch.ts`, and the first daemon case of #1884 | holds: no read and no look begins for one. A read under way at the archive ends as it did before this work |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-2.md`, finding 2, and `trail/rounds/round-3.md`, the close of round-2#2: where the issue has a newer work item that is not archived, the sentence speaks of that one | `PREFERRED` in `apps/desktop/src/daemon/prerequisite-hold.ts` puts an archived work item before one whose pull request was closed, whose chain stopped or whose route ended, so the sentence speaks of the archived one there |

```aicd
target: 2fd120806ad387fd465dff2891765957607d2849 against 128e9b1f60288f0e7651677a38e71239ee5bc310
Verdict: withheld reason: (1) `changelog.md:8`, by the crafter from round 2's wording, says that where the issue has a newer work item that is not archived the sentence speaks of that one, and `PREFERRED` in `apps/desktop/src/daemon/prerequisite-hold.ts` has it speak of the archived one where the newer one's chain stopped, its pull request was closed or its route ended; (2) the comment of `startBringUp`, `apps/desktop/src/daemon/daemon-chain-start.ts:465`, by the crafter, says the watch merges the pull request of no archived work item, and `docs/architecture.md:493` with `docs/architecture.ko.md:493` says the daemon reads one of an archived work item only while a resting chain waits for it, while a read of the watch under way at the archive goes on to read and to merge, since `mergeWaits` in `apps/desktop/src/daemon/daemon-pull-request.ts` does not read the archive
```
