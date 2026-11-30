# Review round 3: 1795925893-a-work-items-route-changes-from-the-view

```iadd
target: a87271f2, fixes 200dbe90..a87271f2
```

This round verifies round 2's two findings at `a87271f2` and reviews the code of the range `200dbe90..a87271f2`: `82d25417`, the record of round 2 and the orchestrator's fold, `79f3d114`, the fix pass, and `a87271f2`, the close of round 2's findings with the fold of the merged pull request's bound. The range holds no merge of the base. The code it changes is `daemon.ts#resumeChain`'s guard, the docstrings of `#commitRouteChange`, `#routeCommitted` and `#resumeChain`, the `changeRoute` comment of `protocol.ts`, and one new case of `chain-pull-request.test.ts`. The scope is the orchestrator's: the two findings, the fix diff, and the frame's folded sentences against HEAD. Round 1 and round 2 confirmed the rest, and this round reopens none of it.

Carried from round 2, not searched again: the shape of probe W (`round-2.md` *Probes*), written again from its row, and the places of `routeCommitted`'s read of the merge and of finding 3's case of round 1. Each was opened again at the target before a claim here stands on it. Every verdict below is this round's.

The records were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/phases/` and `trail/rounds/round-1.md` and `round-2.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English.

## Findings

This round opens no finding.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a rested chain of a pull request that merged is not started again after a change of its route. `resumeChain` returns where a `rested` chain holds no `atEnd` or the stored pull request reads `merged` (`apps/desktop/src/daemon/daemon.ts:4794`). Probe W, written again from round 2's row and run at the target, rested a chain at "Pull request #1 is open." with `atEnd: true`, held the change's commit with a `pre-commit` hook, had the stand-in `gh` answer `MERGED` until the store read `merged`, and then let the hook go. The branch gained one commit, `chore: record the person's change of the work item's route`. The chain stood exactly as it had rested, with the same four stages. No role started, and `routeOwed` read null (executed). At `200dbe90` the same probe ran the inspector and committed its verdict (`round-2.md` *Probes*). The new case of `chain-pull-request.test.ts`, "(#393 round 2, finding 1)", passed at the target (executed). With only the arm `|| resting.pullRequest?.state === "merged"` removed from the guard in the clone, it failed on its one assertion, `chain-pull-request.test.ts:623`. The log gained "chore: record the inspector's verdict", the chain said "The inspector cleared 203f8ee, with no review round." with an `inspection` stage added, and the roles started read `["inspector"]` (executed). So the case is red against the guard it names, and on that guard's line. The case's fixed wait of 1500 ms carries the comment `docs/testing.md` asks of a wait that measures time on purpose (read).

The docstrings and the comment the fix changed state what HEAD does: `commitRouteChange` (`daemon.ts:4074-4078`, and the comment at `:4104`), `routeCommitted` (`daemon.ts:4114-4119`), `resumeChain` (`daemon.ts:4787-4789`) and the `changeRoute` comment (`protocol.ts:1162`) each say that a merge read before the try drops the change, and that one read while the commit runs leaves the commit and starts no chain (read). `Chain.atEnd`'s docstring (`protocol.ts:727`) says that only a chain holding the field starts again, which the merged bound leaves true (read). The search `git grep -n -E "atEnd|starts? (it )?again|start(ed)? again|notRestartedSays" a87271f2 -- apps/desktop/src` printed no other statement of the restart in the code (executed). It is a sample on these words. The fix pass's account in `gaps.md:26` says it did not read the rest of the `Daemon` class. This search over that class found no statement of the old fact that the pass left.

```iadd
confirms: round-2#2
```
What holds: the orchestrator's fold made the five edits round 2 proposed, and each states what HEAD does. `frame/plan.md:30` restarts a chain rested at `reviewed` or `cleared` unless its pull request merged, and leaves the other rests resting. `frame/questions.md:14` says the same, and names the stopped and the parked chain (read). `frame/design.md:189` holds the refusal of two directories, word for word the sentence `changeRoute` throws (`daemon.ts:4040`, read). Row 20's added sentence names `retry` with "two directories of the worktree's records name the branch <branch>". That is the reason `routeCommitted` fails the try with (`daemon.ts:4205`), and the case `daemon-word.test.ts:1861` reads it (read). Row 32's two added sentences are the cases of `chain-pull-request.test.ts`: round 1 finding 3's, which merges while a pane's session works (`:569-596`), and round 2 finding 1's (`:598-624`) (read).

What matched: the frame's sentences that `a87271f2` folded for the merged pull request's bound. *Scope* item 4 (`frame/design.md:58`) says that a merge read before the try drops the change, and that one the watch stores while the commit runs leaves the commit, with no chain started. That is `routeCommitted`'s read at its top (`daemon.ts:4157-4162`) and `resumeChain`'s guard (read; probe W, executed). The restart paragraph (`frame/design.md:63`) says that a chain whose pull request merged is not started, which is the same guard. The `docs/architecture.md` add and its Korean edition (`frame/design.md:252`, `:257`) both say "unless its pull request merged" (read). `changelog.md:8` and `:10` and `gaps.md:24` say the same, and `gaps.md:24` names what is still left: the commit of `routing.md` alone on the merged branch, which nothing pushes (read). The search `git grep -n -E "starts? again|started again|start again|다시 시작" a87271f2 -- <the work item's directory> ':!<its trail/rounds>'` printed these lines. It also printed *The flow* (`frame/design.md:49`), which tells an open pull request's case. And it printed `trail/phases/phase-2.md:13`, a record of phase 2's commit (executed). It is a sample on these words.

What matched: the guard reads the merge as the store holds it when `resumeChain`'s turn comes. A pull request that merges on GitHub and that the watch has not yet read by that turn still gets its chain started. Any start of a chain meets that same window, and `whyNoChain` reads no merged pull request for any start. The frame bounds the restart by the merge the daemon has read, so HEAD does what the frame says, and this round opens no finding for it.

The new case was read against its group. It is the one case where the merge is stored while the change's commit runs. Round 1 finding 3's case stores the merge while the change waits on a session, before any try (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate over the target: the whole unit suite, the built-app suite and the typecheck, which no command of this round ran. The suite stands `unverified` | `scripts/gate.mjs` | the orchestrator, at the broad gate |

Nothing of this round is left open. What comes due is the orchestrator's broad run, and the inspector's spawn after it.

## Probes

| Command | Result |
|---|---|
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts test/chain-pull-request.test.ts -t "round 2, finding 1\|W: a pre-commit"`, from `apps/desktop` of a `git clone --no-local` of the branch at `a87271f2` | 2 passed, 24 skipped. Probe W printed: `restsSays` "Pull request #1 is open.", `restsAtEnd` true, `prBefore` open, `prAfter` merged, the subjects after the rest `["chore: record the person's change of the work item's route"]`, `state` rested, `says` "Pull request #1 is open.", the chain the same as the rest, the stages `round 1 finished`, `gate 1 finished`, `inspection 1 finished` and `pull-request 1 finished`, no role started, and `routeOwed` null |
| The same clone with the arm `\|\| resting.pullRequest?.state === "merged"` removed from `resumeChain`'s guard, `sh heavy.sh node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t "round 2, finding 1"`, then the arm put back | 1 failed, 24 skipped, at `chain-pull-request.test.ts:623`. The log after the rest held "chore: record the inspector's verdict" and the route's commit, the chain said "The inspector cleared 203f8ee, with no review round." with an `inspection` stage of round 0 added, and the roles started were `["inspector"]` |
