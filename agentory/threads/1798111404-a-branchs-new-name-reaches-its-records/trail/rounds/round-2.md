# Review round 2: 1798111404-a-branchs-new-name-reaches-its-records

```aicd
target: 10c858c21b7b21285925cb0e28a853728866af58, fixes 7b42c7a58c092a3f65e4a0db6e2e7efac5a8398c..10c858c21b7b21285925cb0e28a853728866af58
```

The coordinates of the turn, of the request's answers and of the press's offer are carried from round 1. Each verdict below was reached again at this target.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `commitRouteOwes` writes the questions only where its caller says that the work item stands in a request (`apps/desktop/src/daemon/stages-before-build.ts:506`), and its one caller in the daemon gives `held.item.request !== null` (`apps/desktop/src/daemon/daemon-chain-run.ts:398`). A work item in a request is asked as before. One in none is asked nothing, and its chain goes on to its pull request. The step to look at the change does not read the request: a judgment of `direct` at the head of a work item in no request still gets it, through the module and through the chain. Both editions of `docs/architecture.md`, their two items of `## Rule changes`, *Scope* item 6, the doc comment and `changelog.md` say the same rule. The round ran the cases that hold it.

```aicd
confirms: round-1#2
```
What holds: the sentence follows the hotfix reading of the branch, and no longer the offer (`apps/desktop/src/daemon/pull-request-press.ts:148`). On a hotfix branch the press says to press again with a cleared, a lapsed and a missing inspection alike, and the next press then opens the pull request with none. On another branch a cleared head gets the sentence about a new inspection. A lapsed or a missing inspection there is refused by the offer before the routing is read, with the offer's own sentence, as before. The cases hold a cleared and a missing inspection on a hotfix branch, and a cleared one elsewhere. A lapsed one takes the same path as a missing one, since the offer gives `hotfix` for both.

```aicd
confirms: round-1#3
```
What holds: the new case of C6 fails for the reason it names. With `if (named.is === "turns") continue;` deleted, it failed in each of four runs at `apps/desktop/test/chain-branch-name.test.ts:166`, where a stage had started at the head that names the old branch. It passed at the target. Each of those four runs would have passed had the session begun before the turn opened, so the window was open in each. The start of the session takes no read the held git matches, since it reads the routing by the commit's id. The case does not hang when it fails: the failing runs ended within 5 seconds with the session never told to end, and the held git ends once the case's cleanup releases it.

What matched: the fixes broke nothing the round found. The diff changes one argument, one condition and one sentence of the code, and the 58 cases of the three changed test files passed in the clone. The seam the fix touches is the new argument at the call of `commitRouteOwes`, whose break the close of finding 1 claims with the case that failed, and the round read that case as one that fails on `parked`.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's words and the branch's new name that wait for a commit, and the fixes do not touch it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the run of one work item's chain, and the fixes add no line to it.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds how a chain starts, and the fixes do not touch it.

The pair `case-candidates.mjs` names, `apps/desktop/test/word-commit.test.ts:64` and `:87`, stands: the first holds `wordTurn`, the try of the pass, and the second `nameTurn`, the turn of the chain.

## Nits

| What differs | Location |
|---|---|
| The row C6 says it is verified by "a case of the decision", and a daemon case of the chain now holds it too | `agentory/threads/1798111404-a-branchs-new-name-reaches-its-records/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a kept commit of a cut stage, a waiting name and the next stage keep their order (C9), since the finishing of a kept commit is not in this tree | `apps/desktop/src/daemon/daemon-chain-run.ts:377` | the orchestrator, in whichever of this work and #1940's merges second |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts test/pull-request-press.test.ts test/stages-before-build.test.ts`, at the target | 58 passed |
| `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts -t C6`, four times, with `if (named.is === "turns") continue;` deleted from `apps/desktop/src/daemon/daemon-chain-run.ts` | The case failed each time at line 166, with one session started where none was expected, in 4.5 to 5.0 seconds a run |
