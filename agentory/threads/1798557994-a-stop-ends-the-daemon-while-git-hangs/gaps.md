# Closing memo: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## Not verified

```aicd
unverified: 1
item: The whole suite, the test files among it that tests-reading.mjs prints for the changed paths and phase 1 did not run, which trail/phases/phase-1.md names by their search
answerer: the broad run: the broad gate
state: closed
closure: ran `agentic gate` at `dd6550e0c0ac6f2cc000f499075cd678e4dee3cb`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 2
item: The whole suite over phase 2, the test files among it that tests-reading.mjs prints for the phase's paths and the phase did not run, and the repository-wide lint; trail/phases/phase-2.md names the files it ran
answerer: the broad run: the broad gate
state: closed
closure: ran `agentic gate` at `dd6550e0c0ac6f2cc000f499075cd678e4dee3cb`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 3
item: The whole suite over phase 3, the test files among it that tests-reading.mjs prints for the phase's paths and the phase did not run, and the repository-wide lint; trail/phases/phase-3.md names the files it ran
answerer: the broad run: the broad gate
state: closed
closure: ran `agentic gate` at `dd6550e0c0ac6f2cc000f499075cd678e4dee3cb`: exit 0, as `trail/gate.md` says
```

```aicd
unverified: 4
item: The whole suite over phase 4, the test files among it that tests-reading.mjs prints for the phase's paths and the phase did not run, and the repository-wide lint; trail/phases/phase-4.md names the files it ran
answerer: the broad run
state: closed
closure: ran `agentic gate` at `688db63e0d3ef6891a1f66d58e2f3176520f2157`: exit 0, as `trail/gate.md` says
```

## Not done

The three cases of `frame/design.md` *Cases left out*, as the four phases leave them:

- **A folder that does not answer the daemon itself**, as on a network drive that is gone. Where it holds the thread once a stop began, phase 2 ends the process. Where it held the thread before, phase 4 names the process to the person and offers its end. It still holds up every work item while it does not answer, and a daemon that starts looks at it again. A daemon nobody asks to stop stays as long as the folder holds it. `changelog.md` names the first two as limits.
- **A git that removes a worktree when the stop comes.** The stop waits for it for up to ten minutes, as before, and the app stays open after 15 seconds, as `changelog.md` says. A removal cut in its middle leaves a folder that no git command removes. The case is deferred with nothing owed.
- **A daemon of a build before this work**, as at the first start after the update. It hangs as it did, and is gone after the first restart on the new build. The case is deferred with nothing owed.

The repair of the first inspection's verdict:

Cases that drive another program: `apps/desktop/test/daemon-stop-hangs.test.ts` "kills the first git of a settle's plan, which hangs": the stop at line 161 stands on the plan's git that hangs, shown reached by the wait at line 160, and the reads of the git's end and of the log at lines 162 and 163 stand on the daemon's end, shown reached by `stopDaemon` at line 161 and the wait in `ended`; `apps/desktop/test/chain-handover-cut.test.ts` "enters a stage once where the next daemon starts": the release of each daemon's read at lines 399 and 402 stands on both daemons' reads of the log, shown reached by the wait at line 392, and the reads of the ledger at lines 401 and 405 stand on the rested chain or the ended close, shown reached by the waits at lines 400, 403 and 404; `apps/desktop/test/daemon-role-sessions-stopped.test.ts` "is written at the daemon's close, which waits for it": the read that the close goes on at line 239 stands on the second daemon's answer, shown reached by the wait at line 238, and the ledger's last read on the close's end, shown reached by the wait at line 241; `apps/desktop/test/stop-reads.test.ts` "leaves a call of gh to its own limit": the ends at lines 190 and 192 stand on the `gh` that hangs, shown reached by the wait at line 189; `apps/desktop/test/daemon-two-repositories.test.ts` "leave no commit under way and no lock of git's once the daemon closed": the close at line 154 stands on the held creation and the held rename, shown reached by the waits at lines 151 and 153, the read of the lock at line 158 and the release of the creation at line 159 on the commit's hook that hangs, shown reached by the wait at line 156, and the reads at lines 161 and 163 on the close's end, shown reached by the wait at line 160; none in `apps/desktop/test/stop-limit.test.ts`: steps and ends each case gives in place of the process's

The first read of the range, at e0d8e0b14:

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
- `apps/desktop/src/daemon/daemon-diffs.ts`, `daemon-ledger-export.ts`, `daemon-line-comments.ts` and `daemon-workflow-drafts.ts`, "so it leaves no git": the close waits for each of these.

What the searches did not reach stands in other wordings of the two facts in `apps/desktop/src` and `docs`.

The second read, at ec7b9c586, for the wait of the daemon's close for a commit that began during it. After it this file alone changed:

```
agentic range agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs --from 1c78d427a --out <scratch>/range3.txt
agentic range: 1c78d427a10f4c1bd0bf09e08819c74fe9222880..ec7b9c58620a6c63af3a4f38d7ccd961a235578c
wrote: <scratch>/range3.txt, 436 lines
```

It was read by its hunks, and the two long lines of `docs` by `git show ec7b9c586 --word-diff=porcelain -- docs`. The search, a sample:

```
git grep -n -i -E "began during|begins during|killed right before|such a commit|종료하는 동안 시작|그런 커밋을|not waited for|does not wait for" -- docs/architecture.md docs/architecture.ko.md apps/desktop/src/daemon 'agentory/threads/1798557994*'
```

It left no sentence standing that says the close does not wait for such a commit.
