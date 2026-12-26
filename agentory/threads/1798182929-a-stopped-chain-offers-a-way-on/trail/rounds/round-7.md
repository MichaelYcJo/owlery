# Review round 7: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: 6a86e776eb90bb32f624811bb17bc250905d2ac6, fixes 855fe58f3..6a86e776eb90bb32f624811bb17bc250905d2ac6
```

This round verifies the fix pass over round 6, in a clone at the target, with the proofer that wrote round 6. The base is `origin/release/next` at `e48f91638`, which did not move. Findings 3 and 4 of round 6 stand deferred to the orchestrator's report and are not written up again.

**No `must` is open.** The one finding below is a `should` on a comment, which no person who uses the app meets. The chain `round-6#2`, `round-2#2`, `round-1#2` took no new finding. The finding below makes the second of another chain, `round-7#1`, `round-6#1`. Since a chain reached its third finding in round 6, this pass takes no `should`, and the finding is put off by `CLAUDE.md` *Review*.

In the text below `T` stands for `node scripts/test-in-electron.mjs`, run in `apps/desktop`.

## Findings

### 1. The block over `standingOf` still says that a base that names no commit reads as built

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/standing.ts:301`
evidence: read `apps/desktop/src/daemon/chain/standing.ts:297` to `:302` against `:418` and `:419`
regression: round-6#1
recurs: round-6#1
```

The unit is `standing.ts#standingOf`, which round 6's finding 1 names too. H4 of the frame says that where the base's name names no commit the build is read at the stored base or the commit the work started from. The fix pass did that in the function and rewrote the comment beside the line, and it left the block over the function, which round 6 had named, on the old fact.

A builder who reads the block takes a gone base for a build, which is the defect round 6 found. Nobody who uses the app meets it.

```ts
// apps/desktop/src/daemon/chain/standing.ts, in the block over `standingOf`, for
//  * directory, as the judgment's prompt reads it, and a base that names no
//  * commit reads as built. The batches of the person's line comments in
 * directory, as the judgment's prompt reads it. A base that names no commit
 * is read at the first of `stored` that names one, and the branch reads as
 * built where none does. The batches of the person's line comments in
```

```aicd
verdict: deferred the orchestrator's report
answer: a comment alone says it, no person who uses the app meets it, and a chain of findings stands at its third, so this pass fixes the open `must` findings alone. The code and both editions of the policy say what holds
location: `apps/desktop/src/daemon/chain/standing.ts:301`
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: P1, P1b, P6 and P9 of round 6 were run again. With the base's name gone, a branch with nothing built reads `built` false, offers nothing, and its press is refused with nothing run. One refused `rev-parse` no longer leaves a build behind. A direct route judged with nothing built still offers nothing there, and a routing that names a framer is no longer passed by. The new cases go red where either reading loses the fallback, and where the daemon hands over no commit of the work's start (M1, M2, M6).

The order of the bases is right. `buildAt` tries the base round 1's record names, or the caller's base where the head holds no record, then the stored branch, then the commit the work started from. That is the order round 6 pasted, and `standingOf` reads the same one, so the offer and the order give one answer.

```aicd
confirms: round-6#2
```
What holds: P2 and P11 were run again. A frame the worktree alone holds, and a plan whose phases are all built once the base took them, offer nothing, and a press is refused with nothing run. `buildOwedAt` reads the rounds and the phases by the two functions `standingOf` reads them by. Each way into the offer was read: the review alone, a direct route, the whole chain, a stopped chain, an absent value of an earlier daemon, and a plan that does not read, whose start says why. M3, M4 and M5 go red. A frame a person commits in words of their own is built to at a press (P18).

What matched: a chain in flight, a resumed one and a pane's `chain` command owe what they owed. The step owed was compared at round 6's target and at this one over 336 states of a branch, with the base there and gone, by four ways a caller gives its bases: 2688 readings. None changed while the base stood, and none changed on a branch that holds a build. The 108 that changed all have the base gone and nothing built: 100 in the daemon, and 8 where the caller stores a commit and round 1's record names the gone base. Each of the 100 now gives the step the same state gives while the base stands. A pane's command that stores a name or nothing changed in none.

What matched: neither reading the builder names shows a person something false or breaks the release note.

- A direct route with a named crafter and part of its plan built offers nothing only where no judgment that read nothing built stands in the routing. Where one stands, "Continue chain" is offered (P13). The note promises the button after the frame a resting chain asked for, and a chain rests for a frame only where nothing is built. A chain the daemon stopped between two phases offers "Continue chain". So the state takes a build committed by hand.
- An open pull request over records alone offers "First inspection" as it did before this work. The note's sentence on a build is of a branch with no open pull request, and the policy names the open pull request apart.

What matched: each sentence the pass changed in `changelog.md`, `user-flow.md` and both editions of `docs/architecture.md` was read against the states it covers, and holds. The two editions say the same. The state both leave to a limit, a base merged in before its name went, reads as they say (P16).

What matched: no case the pass adds acts before the state it stands on, and none ends by a deadline of its own. With 2 s before each read of the branches, every case of #927 in `test/daemon-new-inspection.test.ts` passed in two runs. With 0.4 s more before each read of names, of changed paths and of the plan, the two new cases passed, and an older case of W19 met the suite's own bound of 60 s, which such a machine and not the case explains.

What matched: the two commands of `CLAUDE.md` *Review* were run. `case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain alone, and this pass did not touch it.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds where a repository keeps its records, and this pass did not touch it.

No case holds what `buildOwedOf` answers where git fails (M7). It is of the kind of round 6's finding 4 and goes where that one went.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the head, labelled `unverified` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |
| Whether the committed shots still show what the views draw, since the pass changed what the offer reads | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/screenshots/` | the orchestrator |
| Whether a build should run once the base branch's name is gone. "Continue chain" starts it there, and the chain stops with git's own `bad revision` (P1b). The step owed and the stop were the same before this pass, in code this work does not touch | `apps/desktop/src/daemon/build-stages.ts:220` | the orchestrator |

## Probes

`P` stands for `T test/test_tmp_round7.test.ts -t <the probe>`, a file of the round's clone on the fake adapter, over a temporary repository whose base is `main`. A base that is gone is `git branch -m main trunk`.

| Command | Result |
|---|---|
| P1: the whole chain's routing alone, the base gone, then the press | `built` false before and after, refused, and the press refused |
| P1b: a direct route judged with nothing built, and a crafter's committed frame, the base gone, then the press | nothing offered; `chain`. The press: no session started, "The chain stopped: fatal: bad revision 'main..<head>'". The same press at round 6's target, offered as `first`, stops with the same words |
| P2: a crafter's frame in the worktree alone, then the press | refused, and the press refused |
| P6: git refuses one read at the head's move, then works | the diff refused on a built branch: `built` null, nothing offered, as in round 6. `rev-parse` of `main` refused with nothing built: `built` false, refused |
| P9: a routing that names a framer, the base gone, then the press | refused, and the press refused |
| P11: a crafter's one phase built and closed, `main` merges the branch, then the press | `first`, then refused, and the press refused |
| P13: two phases under a direct route judged with nothing built, the first built and closed by hand | `chain` with both open and with one |
| P16: the base merged in, a direct route judged with nothing built, a crafter's plan; the base gone, then back | `built` false, true, false; `chain` in all three |
| P18: a person's own commit of the frame's three files, then the press | `chain`; build, round, gate, inspection and pull request stage finished |
| P19: `inspectionOffer` of a direct route judged on a build, with a build and an open phase | refused |
| The step owed, `stepOwed` of `standingOf`, at `495ec2fd2` and at the target over the 2688 readings above | 108 differ, each with the base gone and nothing built |
| `T test/daemon-new-inspection.test.ts -t "#927"`, twice, with a `git` first on the path that sleeps 2 s before a command that asks `ahead-behind` | 8 passed, 8 passed |
| The same `git`, with 0.4 s before each `rev-parse --verify`, `--name-only` and read of `frame/plan.md`, over the cases of W19 and W20 | 3 passed; W19's older case, the one with a direct route, at the bound of 60 s |
| M1: `standingOf` without the stored bases | red |
| M2: `buildAt` without the stored bases | red |
| M3: `buildOwedAt` reads no round | red |
| M4: a plan that does not read owes nothing | red |
| M5: any plan owes a build | red |
| M6: the daemon hands `buildAt` no commit of the work's start | red |
| M7: `buildOwedOf` answers true where git failed | none failed in `test/daemon-new-inspection.test.ts` |
