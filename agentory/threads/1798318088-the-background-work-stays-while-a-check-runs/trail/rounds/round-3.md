# Review round 3: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: 99a3e6f16630616cb76ee783717c3a9be162f289, fixes 49fa097c134b9b7325008ae4cb66ffbf8db2936d..99a3e6f16630616cb76ee783717c3a9be162f289
```

This is the verifying round of the fixes of round 2, `4f0818094` to `195cdc0d2`, and of the merge of the base with #2153, which had no conflict to resolve. The probe files `test_tmp_push.test.ts`, `test_tmp_real.test.ts` and `test_tmp_owed.test.ts` stand in the round's scratch folder and not in the branch.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a head pushed by the person, by the Changes tab's press or by git outside Owlery, is read before the daemon ends (`apps/desktop/src/daemon/daemon-clients.ts:596`). Round 2's probe, run again with an idle wait of 1 s, saw no exit within 6 s after either push, where the daemon had ended after about 990 ms. The stored head was the pushed one.

```aicd
confirms: round-2#2
```
What holds: `docs/architecture.md:579` and `docs/architecture.ko.md:579` say when the watch reads as `PullRequestSubject.waitAfter`, `WatchWaits.soon` and `ClientsSubject.readsLast` do, a merge with no word yet and a failed read among them. Both editions say the same. The search of the old sentences prints the look for an unfollowed branch and the read of an archived work item's pull request, and both stand.

What matched: the last read ends in every state asked for, on the built daemon with an idle wait of 1 s.

- Nothing followed: the read settles at once and calls no `gh`, and the daemon ended with `idle` after 0.9 s. The condition the crafter dropped is not needed. Where a look or an archived work item's read is under way, that turn's end settles it.
- No `gh` on the machine: ended with `idle` after 1.0 s, with the sentence on the missing `gh` stored.
- A `gh` that hangs: one read, ended by its limit, and the daemon ended with `idle` 60 s after the client left. The wait for the read has its own end at ten minutes (`apps/desktop/src/daemon/daemon-clients.ts:645`).
- A client that comes back while that `gh` hangs: it was given its lists, and the daemon had not ended 5 s later. The hello takes the timer, so the read's end decides nothing. A client that leaves again begins a new idle wait, whose read follows the turn under way.
- An update that waits: the hello said no `changing` during the last read, so the app replaces the daemon as it does one at rest. A stop during the read ended it within 0.1 s.

What matched: the last read asks for no second one. `idled` calls itself with `readAgain`, which skips the read, and a new one needs a new idle wait. The reads it adds to the count of `LAST_READS` cannot shorten the reads at the limit, since the count begins again two idle waits after the last of them.

What matched: #2153's steps and the stay. The commit of an owed step runs in the worktree's turn, which `Acts` holds as a change. A window left while that commit's hook slept for 3 s, and the daemon ended after 3.1 s with the commit made and both steps in the record, where the idle wait was 0.1 s. A step that is owed and that no commit has begun keeps no daemon. It loses nothing by that: the kept commit stands on the disk, and the pass that writes the step runs only while a window is connected, as `docs/architecture.md` says. The answer or carry of a question at a settle is written in the same turn.

What matched: the changelog and `user-flow.md` say what the build does, and neither promises a stay for a merge that waits or for a release's close. `frame/design.md` S2, H1 and H2 read as the build does.

Cases that drive another program:

- `apps/desktop/test/daemon-stay.test.ts` "finds a head the person pushed by %s": the push stands on the end of the wait for the check that passed, shown reached by the watch's own waits; the failure stands on the read before the end, shown reached by the stored checks; the exit and the notice stand on the daemon's request to exit, shown reached by its wait
- `apps/desktop/test/daemon-stay.test.ts` "ends right after the read before the end, made once, where it %s" and "ends where GitHub lists no check of a head the person pushed": the client leaves after the end of the same wait, shown reached by the watch's own waits; the counts of reads and idle waits stand on the daemon's request to exit, shown reached by its wait
- `apps/desktop/test/daemon-stay.test.ts` "reads the pull request once more where the clock passed the limit": the count alone changed

The two commands' lines, each judged. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed two:

One subject: `apps/desktop/test/daemon-prerequisites.test.ts` holds the cases of the hold of builds as a daemon runs it, and what was added is of that hold.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` holds the cases of the watch, and gained one wait and its comment.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed eight, each `paired`, none for a case the fixes added, and every case stands:

- `acts.test.ts:64` with `:76`: a change is said and a read is not, so each fails where the other passes.
- `stay.test.ts:37` with cases of other constants: it alone holds the six hours.
- `view-removal.test.ts:249` with `:257`, printed for the bodies and for the titles: one is the restart's dialog, the other the complete quit's, and each has words of its own.
- `stay.test.ts:16` with `chain-start-refusal.test.ts:130`, `cut-files-merge.test.ts:208`, `left-steps.test.ts:180` and `left-steps.test.ts:285`: the four share the title `%s` of a table and no fact.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the lint and the typecheck pass at this tree | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not verified* | the orchestrator's broad run |
| How the two dialogs look with the longer sentence, since the round opened no window | `apps/desktop/src/renderer/view/removal.ts:243` | the orchestrator's screenshot run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over the 12 files that name `idleExitMs`, with `stay`, `acts`, `stop-record`, `daemon-client` and `daemon-client-reads`, on the merge | 17 files, 240 cases, all passed |
| `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts test/daemon-unruled-questions.test.ts test/cut-stage-files.test.ts` | both pushes: no exit within 6 s, the stored head the pushed one; #2153's own cases passed |
| `PROBE=last node scripts/test-in-electron.mjs test/test_tmp_real.test.ts` on the built daemon, idle wait 1 s | nothing followed: 0.9 s, no `gh`; no `gh`: 1.0 s; a `gh` that hangs: one read, 60 s; each `idle`; a client back during it: served, no exit within 5 s; `SIGTERM` during it: ended in 51 ms |
| `node scripts/test-in-electron.mjs test/test_tmp_owed.test.ts -t probe-stay`, a window that leaves while the commit of #2153's owed step runs in a hook of 3 s, idle wait 0.1 s | exit `idle` after 3.1 s, the commit made, both steps in the record |
| `git grep -n -o -E "[^.]*(no process and no hold\|at most once each 30 seconds\|at most once each 5 minutes)[^.]*\." HEAD -- docs/architecture.md` | two lines, both still true |
