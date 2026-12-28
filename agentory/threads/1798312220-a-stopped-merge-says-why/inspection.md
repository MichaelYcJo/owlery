# Inspection: 1798312220-a-stopped-merge-says-why

## Claims re-run

Each command ran in the inspector's own clone. Each break was written and restored there by `agentic mutate`, with `--tests` of `node scripts/test-in-electron.mjs --bail 1 <file>`. The breaks and the probe ran at `0043d63eb`, which only one test line and the work item's records follow. The probe is one file of the clone, `test_tmp_insp.test.ts`, and is not in the tree.

| Claim | Source | Command | Result |
|---|---|---|---|
| A merge that only you can let go puts its work item under "Needs you", with one notification | `changelog.md`, *The merge of a work item*, for a branch Owlery cannot bring up to its base | the probe over a real git and a daemon: a cleared, delegated work item whose head lacks the base's tip, with no chain, once with one untracked file, once with `HEAD` detached, and once with nothing in the way | holds: both refusals give `personHold` `start`, the line `waiting`, `merge`, and one hold stored as told, with the reason in full in `held`. With nothing in the way the base is merged in and nobody is told |
| Each refusal of the chain's start carries what ends it | `frame/design.md`, the table *What refuses the merge of the base* | eight breaks of `apps/desktop/src/daemon/chain-start-refusal.ts`: a loose file and a branch that left its base ending by themselves, what is under way read as ending by itself and git's silence as the person's, a session and a pane's agent at work as the person's, any other error as the person's, commits git could not count as the person's; `test/chain-start-refusal.test.ts` | holds: eight red |
| The person is called at the second read, at once by a daemon that starts again, never over a stopped chain, and the count starts anew once the merge is not held on the tip | `trail/rounds/round-6.md` *Confirmations* | four breaks of `apps/desktop/src/daemon/daemon-bring-up.ts`; `test/daemon-bring-up.test.ts -t "calls the person"` | holds: four red |
| A refused start that ended while GitHub does not answer lets the line go, and one git does not judge keeps it | `trail/rounds/round-6.md` *Confirmations* | two breaks of `apps/desktop/src/daemon/merge-holds.ts#endedHere`; `test/merge-holds.test.ts` | holds: both red |
| A body Owlery cannot write into is the person's while the work item stands still | `frame/design.md`, H1's `body` | two breaks of `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed` by `test/pull-request-owed.test.ts`, and the refusal not handed to it by `apps/desktop/src/daemon/daemon-pull-request.ts`, by `test/watch-merge-persons.test.ts -t doubled` | holds: three red |
| A refused start is told again only after a chain ran, and a refused body not again at a new commit | `changelog.md`, *You are told of a reason once* | two breaks of `apps/desktop/src/shared/merge-left.ts`; `test/merge-left.test.ts` | holds: both red |
| Another hold that stands is not told again at a new head | `trail/phases/phase-2.md`, the breaks of `merge-left.ts` | the head kept in the key of a standing hold; `test/merge-left.test.ts` | holds: red |
| A mark of a step alone lapses no inspection, and a marked step is not counted as one left | `trail/rounds/round-4.md`, the `answer:` on `lapses` | two breaks of `apps/desktop/src/daemon/chain/says.ts#recordHoldOf`; `test/chain-store.test.ts` | holds: both red |
| Which hold on this Mac a failed read keeps, and what lets it go | `trail/phases/phase-3.md`, the breaks of `merge-holds.ts` | three breaks: the folder's own read dropped, unread runs taken as none, a stopped chain not counted; `test/merge-holds.test.ts` | holds: three red |
| An hour of failed reads makes the hold the person's, and a later read ends `body` and `start` | `trail/phases/phase-2.md`, the breaks of `pull-request-watch.ts` | four breaks of `apps/desktop/src/daemon/pull-request-watch.ts`; `test/pull-request-watch.test.ts` | holds: four red |
| A refused carry calls no `gh`, now that the case leaves out the watch's `gh pr view` | commit `9fdabe7c8`, `apps/desktop/test/daemon-late-reversals.test.ts:252`, which no round read | at `eeb49ed84`, `test/daemon-late-reversals.test.ts -t "is refused, with no call of gh"`, and the calls of `gh` in `apps/desktop/src/daemon/daemon-carry.ts` read | holds: 1 passed. A carry calls `gh` to read the repository and to open or read an issue, never `pr view`, so the filter hides no call of a press |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #996: the pull request says why it has not merged while a change of the route waits for its commit or the chain runs | `apps/desktop/src/daemon/merge-waits.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead` | holds |
| #2016, *Done when* 1: a delegated merge held for a reason only the person can end waits for them, with one notification, and a case holds each reason | `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`, `apps/desktop/src/daemon/daemon-bring-up.ts#onTip`, `apps/desktop/src/shared/merge-left.ts`, `apps/desktop/src/shared/line-state.ts` | holds. What the issue excepts was excepted before the first commit outside `agentory/`. A stage or an agent that a pane left cannot be told from one at work, and `changelog.md` says so |
| #2016, *Done when* 2: a release whose merge stops tells the person once | `frame/plan.md`, phases 4 and 5 | not in this pull request, which closes #996 and is a part of #2016. The second pull request closes #2016 |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md`, the table *What refuses the merge of the base* | HEAD gives each row as written, and three of its values are watched by no case that was run: `apps/desktop/src/daemon/daemon-chain-start.ts:562`, a pane's stage made the person's (`test/daemon-bring-up.test.ts`); `apps/desktop/src/daemon/daemon-chain-start.ts:402`, a merge of the base under way made always the person's, or never (`test/daemon-merge-pass-left.test.ts`, `test/daemon-merge-pass-limit.test.ts`); `apps/desktop/src/daemon/worktree-stands.ts#noCommitFrom`, git's silence given with no `unread` (`test/worktree-stands.test.ts`). Each break survived, and the row of phase 5 in `frame/plan.md` takes the cases |

```aicd
target: 98c2f5d6b58b6d4c479a91c0be6df1e416b0d40f against 5fcdb4d10aa453ff9f0924e614a0e1ebb0bf753f
Verdict: cleared
```
