# Review round 5: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: d3ea34411ce0cb2fe4870272746c48b34e366585, fixes 3982ab76222a9709c226d0f88a5f1e8df9220f99..d3ea34411ce0cb2fe4870272746c48b34e366585
```

This is a verifying round over the repair of the withheld inspection, `e3624d35e..d3ea34411`, and round 4 left no finding to answer. The repair changes words and one case, and no product code. The merge of the base with #2155, `e3624d35e`, needed no resolution. The break of the new case was made in a clone in the round's scratch folder.

## Findings

None.

## Confirmations

What matched: reason 1, what a stop on the person's word cuts. `Daemon.close` waits up to `COMMIT_CLOSE_WAIT_MS`, 3 seconds, for the worktrees' turns and the changes of the repositories, and ends them then (`apps/desktop/src/daemon/daemon.ts`). The push of the Changes tab and the press that opens a pull request run in those turns. The presses that merge, publish a draft and open a release each hold a signal of their own, which the close gives as it begins. The removal of a worktree takes no signal. `changelog.md` and `trail/phases/phase-3.md` say so.

What matched: reason 2, a wake with no network. A check or a build whose read GitHub did not answer stands as an unsettled wait, which `stayOwes` keeps until the six hours have passed. The six reads, a minute apart, come only then (`apps/desktop/src/daemon/stay.ts`).

What matched: reason 3, a git that hangs on a read with no limit. `ignoredAmong` runs `git check-ignore` with no limit and no signal (`apps/desktop/src/daemon/commit-reads.ts:258`), a push reads by it, and the last step of `Daemon.close` waits for that act without a bound. So the sentences that the six hours put off the stop, and not the end of the process, hold, in both editions and in `changelog.md` and `gaps.md`. The words on "Quit Owlery Completely…", "Restart Daemon…" and "Force Quit" are those of `stopDaemon` and `silentSays` in `apps/desktop/src/main/daemon-client.ts`. #2156 is open and holds the repair.

What matched: reason 4, the exit's wait for a read of the watch. With `watch: () => undefined` in `apps/desktop/src/daemon/daemon-wiring-clients.ts`, the new case fails at "expected [ 'idle' ] to deeply equal []", and the other case of S9 passes, as `trail/phases/phase-3.md` says. At the target both pass. The sentence of `docs/architecture.md:34` and `docs/architecture.ko.md:34` that the end follows the reads of GitHub under way states what the case holds.

What matched: the two editions of `docs/architecture.md` say the same in each changed sentence.

Cases that drive another program:

- `apps/desktop/test/daemon-stay.test.ts` "lets the read of a failed check's output, which its last look began, end before it ends (S9)": the leaving client stands on the end of the wait for the check that passed, shown reached by the watch's own waits; the span with no exit stands on the held read of the output, shown reached by the stand-in's own list of calls; the release follows that span; the exit, the kept output and the notice stand on the daemon's request to exit, shown reached by its wait

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the lint and the typecheck pass at this tree | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-stay.test.ts test/citations.test.ts` at the target | passed, both files |
| `node scripts/test-in-electron.mjs test/daemon-stay.test.ts -t S9` with `watch: () => undefined` | the new case red, "expected [ 'idle' ] to deeply equal []"; the other case of S9 passed |
