# Closing memo: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## Not verified

```aicd
unverified: 1
item: The whole suite, the test files among it that tests-reading.mjs prints for the changed paths and phase 1 did not run, which trail/phases/phase-1.md names by their search
answerer: the broad run: the broad gate
state: open
```

## Not done

The three cases of `frame/design.md` *Cases left out*, none of which the first pull request handles:

- **A folder that does not answer the daemon itself**, as on a network drive that is gone. The daemon's thread stands still, runs no timer, and so does not come to the stop's bound. The second pull request takes it, with #2173. `changelog.md` names it as a limit.
- **A git that removes a worktree when the stop comes.** The stop waits for it for up to ten minutes, as before, and the app says after 15 seconds that the process did not stop. A removal cut in its middle leaves a folder that no git command removes. The case is deferred with nothing owed.
- **A daemon of a build before this work**, as at the first start after the update. It hangs as it did, and is gone after the first restart on the new build. The case is deferred with nothing owed.

What the second part of the work item takes beside that, phases 2 and 3 of `frame/plan.md`: a limit for the reads of git that have none, and the reads of a settle and of a release that closes off the daemon's thread. Until then the first kind is left at work where it hangs at the stop, and the second kind holds the stop.

**A commit that begins during the daemon's close is killed right before the process ends**, and can leave git's lock in its worktree. The close waits for the commits asked for by its beginning. A later one, such as the one of a renamed branch's new name while a change of another repository still runs, is ended by the signal and not waited for. In ten runs of a probe on one daemon the lock still stood nine times when the close had ended, and git took it back within half a second where nothing killed it. One more wait in `apps/desktop/src/daemon/daemon.ts#Daemon.close`, for the acts of the worktrees' turns, left no lock and no commit under way at the close's end in ten runs. The orchestrator decides whether that wait joins this pull request. `docs/architecture.md` *Overall layout* names the lock until then.

The repair of the first inspection's verdict:

Cases that drive another program: `apps/desktop/test/daemon-stop-hangs.test.ts` "kills the first git of a settle's plan, which hangs": the stop at line 161 stands on the plan's git that hangs, shown reached by the wait at line 160, and the reads of the git's end and of the log at lines 162 and 163 stand on the daemon's end, shown reached by `stopDaemon` at line 161 and the wait in `ended`; `apps/desktop/test/chain-handover-cut.test.ts` "enters a stage once where the next daemon starts": the release of each daemon's read at lines 399 and 402 stands on both daemons' reads of the log, shown reached by the wait at line 392, and the reads of the ledger at lines 401 and 405 stand on the rested chain or the ended close, shown reached by the waits at lines 400, 403 and 404; `apps/desktop/test/daemon-role-sessions-stopped.test.ts` "is written at the daemon's close, which waits for it": the read that the close goes on at line 239 stands on the second daemon's answer, shown reached by the wait at line 238, and the ledger's last read on the close's end, shown reached by the wait at line 241; `apps/desktop/test/stop-reads.test.ts` "leaves a call of gh to its own limit": the ends at lines 190 and 192 stand on the `gh` that hangs, shown reached by the wait at line 189; none in `apps/desktop/test/stop-limit.test.ts`: steps and ends each case gives in place of the process's

The read of the range, at e0d8e0b14, after which this pass changed this file alone:

```
agentic range agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs --from f6560c58073153032dfa801dc9b74e21a146a4b2 --out <scratch>/range2.txt
agentic range: f6560c58073153032dfa801dc9b74e21a146a4b2..e0d8e0b14b8e342ad6a89e56e2cef3a1d1315557
wrote: <scratch>/range2.txt, 1058 lines
```

It was read to line 1058: at c72daf0d8 from the first changed line of `apps/desktop/src/daemon/daemon.ts` on, and at e0d8e0b14 before it, with `diff <scratch>/range.txt <scratch>/range2.txt` for what the second commit of the pass changed. The searches for the changed facts, which are a sample:

```
git grep -n "removes no worktree\|leaves no git\|leaves at work\|left at work\|each process has exited" -- docs apps/desktop/src apps/desktop/test 'agentory/threads/1798557994*'
git grep -n -E "leaves no git|leaves at work|cut leaves|after the cut|removes no worktree|지우는 중이 아니면|자른 뒤에도|whatever still hangs|killUnderWay|settle's plan" -- docs apps/desktop/src apps/desktop/test 'agentory/threads/1798557994*'
```

Left standing:

- `frame/design.md` *Scope* item 1, "whatever still hangs": it cites H1, which now says what a call that holds the thread puts off.
- `frame/design.md` *R1* and `frame/grounding.md`, the quotes of "The daemon's close leaves no git": each quotes the document as the framer read it.
- `trail/phases/phase-1.md` *Departures from the frame*, that the fifth row of `## Rule changes` was changed: false at its own commit, and true of the row since c72daf0d8. The inspection names it.
- `apps/desktop/src/daemon/daemon-diffs.ts`, `daemon-ledger-export.ts`, `daemon-line-comments.ts` and `daemon-workflow-drafts.ts`, "so it leaves no git": the close waits for each of these.

What the searches did not reach stands in other wordings of the two facts in `apps/desktop/src` and `docs`.
