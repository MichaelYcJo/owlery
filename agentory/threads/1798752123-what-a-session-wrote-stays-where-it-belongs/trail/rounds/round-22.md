# Review round 22: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: b973cbfc1, fixes a1af3622c..b973cbfc1
```

The round verifies the closes of round 21 over phase 7 (#2107). The range holds no merge.

## Findings

None.

## Confirmations

```aicd
confirms: round-21#1
```
What holds: `start` keeps one look for each repository the daemon keeps, by its folder, and `run` waits for its own repository's alone (`apps/desktop/src/daemon/judgment-worktree.ts` `start`, `look`, `run`). The case "begins for one repository while git does not answer the start's look in another" passes, where round 21's probe was red. The fix narrows which look a making waits for and replaces no mechanism. What the earlier lines did is kept: a look that fails is caught in `look` and named in the log, so it settles and holds up no making; the close waits for each look through `tracked`; and no look takes a worktree of this daemon's, but for the state under *One folder named two ways*. A repository added after the start has no look, so its making waits for none, and there is nothing of this daemon's to take. What an earlier daemon left in it waits for the next start, as before the fix. One removed and added again under the same folder during its look waits for that look.

One folder named two ways: this is no finding. The store finds a repository by git's resolved top folder, and both callers hand over the folder the store holds, so a making always finds its own repository's look. Two entries for one clone need a folder that was moved after it was added, with a link left in its place, and then added again. In that state a look of the one spelling can take a worktree made under the other, where it is slower than the other look and the whole making together. Both looks read the same clone and begin in the same turn, so a probe had to hold one of them back to show it. The loss is one judgment, and nothing of the person's.

```aicd
confirms: round-21#2
```
What holds: the case stands as round 21 gave it and passes, and the closure of row 5 of `gaps.md` names the break that turns it red. The line it breaks is the one round 21 broke, with the same case, so that break was not run again.

```aicd
confirms: round-21#3
```
What holds: the release note's title speaks of ignored files alone, and its new item names the history, the other branches and the stashes, with the two ways an ignored file comes into them. Both editions of `docs/architecture.md` say the same thing after the sentence on what the worktree holds, and no sentence beside them says otherwise. What is left to close is #2247, which names the stashes and the ignored files at the main checkout's own path.

What matched: whether what worked before still works. The fix diff changes one unit of the code, and its callers, `daemon.ts` at the start and the close and the two judgments through `begin`, stand as round 21 read them.

What matched: whether the tests protect the change. The seam the fix touches is the wait of `run` on a look. "is not taken for an earlier daemon's" is now red by the order of two turns and by no clock: a making that waited for nothing makes its folder before the next turn of the event loop, and the case reads that folder there. "begins for one repository" holds that the wait is no wider. The build's breaks of both are read as claims, and the reading of the code agrees with them.

Case candidates, by `node apps/desktop/scripts/case-candidates.mjs --new a1af3622c`: it prints no line.

Cases that drive another program:

- `apps/desktop/test/judgment-worktree.test.ts` "is not taken for an earlier daemon's": the begin stands on the held listing, shown reached by the wait for the folder `listed`; the read that no folder was made stands on nothing of git's, since the making would write it in the same turn; the listing ends at the file `go`, which the case writes, or where the stand-in's own file goes with the cleanup; the last reads stand on the look's end and the close, shown reached by `looked` and `subject.close`
- `apps/desktop/test/judgment-worktree.test.ts` "begins for one repository while git does not answer": the begin stands on the look that hangs, shown reached by the wait for `hung`; the last read stands on `subject.close`
- `apps/desktop/test/judgment-worktree.test.ts` "is removed also where the daemon's close ends its reads": the end of the reads stands on the reading under way, shown reached by `namesUnderWay` in the same turn; the read stands on the removal the case awaits

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| That Claude Code asks before it reads an ignored file at the main checkout's own path, while it works in a worktree of that repository | `gaps.md` rows 1 and 2, `changelog.md` line 8 | the orchestrator, whose runs were under way at this round |
| The proposal's views of the screenshot run | `gaps.md` row 3 | the orchestrator |
| The suite, the lint and the typecheck | `gaps.md` row 4 | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/judgment-worktree.test.ts test/test_tmp_twice.test.ts` in a clone at the target | 11 passed, the ten cases of the file and the probe |
| The same run, the probe: one clone kept under two spellings, the look of the one held by a stand-in until a judgment's worktree stood under the other | The held look took that worktree |
