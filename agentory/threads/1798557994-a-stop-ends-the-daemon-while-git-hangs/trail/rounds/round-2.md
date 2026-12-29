# Review round 2: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 2b0d8ee9d, fixes dab044561..2b0d8ee9d
```

The range holds a merge of the base, `1c78d427a`, whose combined diff is empty, so it resolved no conflict. The round read the branch's own commits and left what the merge brought, the launcher's waiting line among it, to the pull requests it came from. `<run>` below is `node scripts/test-in-electron.mjs` in `apps/desktop`, `<clone>` a clone at the target and `<broken>` a copy of it with the breaks named in *Probes*.

Carried from round 1 and not read again: where each start of a git and of a `gh` stands, and the frame's sections the range did not change.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the case hangs the records' own `git add` (`apps/desktop/test/daemon-stop-reads.test.ts:88`), and the creation is gone whole at the close. Its stand-in wrote the arguments of the git it hung: `add -- agentory/threads/…/routing.md …/issue.md …/decisions.md`, once and nothing else. Round 1's probe of the same git, run again at the target, left one worktree, the branch `main` and no work item.

```aicd
confirms: round-1#2
```
What holds: a clone that starts once the reads are over is ended at once (`apps/desktop/src/daemon/worktree-setup.ts:62`). The case at `apps/desktop/test/stop-reads.test.ts:153` ends the reads inside the start of the clone, which is the window of the race, and ran 60 s and failed with the look at `aborted` taken out. Round 1's probe, which left a `cp` running in 6 runs of 6, left none in 6 of 6.

```aicd
confirms: round-1#3
```
What holds: the gits that have to answer have the suite's bound in both files (`apps/desktop/test/stop-reads.test.ts:70`, `apps/desktop/test/daemon-stop-reads.test.ts:155`), through a mock, so no source changed for a test. The two cases passed with 2 s before each git the stand-in passes on, where they failed in round 1. `apps/desktop/test/stop-limit.test.ts:112` reads its clock before the removal ends (read).

```aicd
confirms: round-1#4
```
What holds: each break of round 1 now turns a case red. With `deletes` false for the settle worktree's removal, `apps/desktop/test/stop-reads.test.ts:170` failed, and with the fetch's `kill` doing nothing, `apps/desktop/test/worktree-bases.test.ts:283` failed.

```aicd
confirms: round-1#5
```
What holds: no record says any longer that nothing inside a process can end it. The row reads `built, by the second pull request` (`agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:28`), phases 2 and 4 of `frame/plan.md` take its two halves, and `gaps.md` and `changelog.md` name the limit until then. Round 1's probe gave the same result at the target, as those sentences say: a daemon whose thread a git holds was alive 13 s after a signal.

```aicd
confirms: round-1#6
```
What holds: the title and the sentence on a settle's records read as round 1 wrote them (`agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:1`), and *What to know* says that the process may still not end where git hangs in what a settle or a closing release reads.

What matched: whether the kill at the end of a stop (`apps/desktop/src/daemon/stop-limit.ts:99`) cuts something a person's work needs. Read, from each start of a git, a `gh` or a copy that the list holds to the close: each one that writes stands in a repository's queue, in a worktree's turn, in a chain's run or in a part whose `close` is awaited (`apps/desktop/src/daemon/daemon.ts:425`). A carry that opens an issue on GitHub is among them, since it runs in its place's turn (`apps/desktop/src/daemon/daemon-carry.ts:150`). What the close does not wait for only reads: the plans of a settle, an adoption, a move of the records and an archive, the loss of a delete, the lists of issues and the reads behind the inbox. Their `git status` takes no optional lock or runs on a copy of the index, so a kill leaves no `index.lock`. A git that deletes a worktree is spared, and the close waits for each act that starts one.

What matched: whether the new wait of the close can stay without an end. `Turns.underWay` (`apps/desktop/src/daemon/acts.ts:103`) gives the acts asked for so far, and it is asked after the signal that ends a commit and after the last change. An act that is listed has its commit ended by then, and one whose turn comes later starts nothing (`apps/desktop/src/daemon/daemon-word.ts:708`). In the process the ten seconds hold it as they hold every step. No other act was found that waits for something the close leaves alone.

What matched: whether the tests protect the repair. Without the kill at the end, three cases of `apps/desktop/test/stop-limit.test.ts` and the settle's plan of `apps/desktop/test/daemon-stop-hangs.test.ts` failed. Without the wait for the worktrees' turns, `apps/desktop/test/daemon-two-repositories.test.ts:133` failed: the commit was under way and `index.lock` stood after the close.

What matched: whether the documents say what the code does. Both editions of the rule that opens "A stop of the daemon leaves no git" and of the one that opens "One app runs on a user data folder" say one thing, name the call that holds the thread and the read without a name, and the code does what they say (read).

What matched: each line of the two commands of *Review*. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed one, for `apps/desktop/src/daemon/github.ts`, answered below.

Cases that drive another program:

- `apps/desktop/test/daemon-stop-hangs.test.ts` "kills the first git of a settle's plan, which hangs": the plan at 159 stands on the daemon's first lists, shown reached by the wait at 157; the stop at 161 stands on the hung git, shown reached by the wait at 160; the reads at 162 and 163 stand on the process being gone, shown reached by `stopDaemon` at 161
- `apps/desktop/test/daemon-stop-reads.test.ts` "takes a creation from an issue back": the close at 91 stands on the hung `git add`, shown reached by the wait at 90; the reads at 93 and 94 stand on the close's end, awaited at 91, and on the git's end, awaited at 92
- `apps/desktop/test/daemon-stop-reads.test.ts` "commits nothing of a settle": the read at 157 and the close at 158 stand on the hung `git rm`, shown reached by the wait at 154; the read at 159 stands on the close's end, awaited at 158, and its gits have the suite's bound from 155 on
- `apps/desktop/test/stop-reads.test.ts` "is ended with the sentence that says why": the end at 66 stands on the hung git, shown reached by the wait at 65; the `rev-parse` at 71 has the suite's bound from 70 on
- `apps/desktop/test/stop-reads.test.ts` "ends the clone of a path that starts": the end of the reads stands on the clone's start, shown reached by the mock of `spawn` that calls it at 163; the read at 167 stands on the copy's end, awaited at 165 and 166
- `apps/desktop/test/stop-reads.test.ts` "leaves the removal of a release's settle worktree": the end and the kill at 177 and 178 stand on the held removal, shown reached by the wait at 176; the read at 182 stands on the removal's end, awaited at 181
- `apps/desktop/test/stop-reads.test.ts` "leaves a call of gh to its own limit": the end and the kill at 190 and 192 stand on the hung `gh`, shown reached by the wait at 189
- `apps/desktop/test/worktree-bases.test.ts` "is killed at the bound of the daemon's stop": the kill at 289 stands on what git started for the fetch, shown reached by the wait at 288; the read at 290 stands on the fetch's end, awaited there
- `apps/desktop/test/daemon-two-repositories.test.ts` "leave no commit under way and no lock of git's": the close at 154 stands on the held creation and the held rename, shown reached by the waits at 151 and 153; the read at 158 and the release at 159 stand on the commit's hung hook, shown reached by the wait at 156; the reads at 161 and 163 stand on the close's end, awaited at 160
- `apps/desktop/test/chain-handover-cut.test.ts` "enters a stage once where the next daemon starts": the releases at 399 and 402 stand on each daemon's read of the log, shown reached by the wait at 392; the reads at 401 and 405 stand on the rested chain or the ended close, shown reached by the waits at 400, 403 and 404
- `apps/desktop/test/daemon-role-sessions-stopped.test.ts` "is written at the daemon's close, which waits for it": the read at 239 stands on the second daemon's answer, shown reached by the wait at 238; the read at 242 stands on the close's end, awaited at 241
- none in `apps/desktop/test/stop-limit.test.ts`: calls the functions with steps and ends of its own and starts no process

One subject: `apps/desktop/src/daemon/github.ts` holds one subject, the runs of `gh` and git that speak to GitHub and to a remote; the range did not change it, and the six lines the work adds name such a run as under way where it is started.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target. Its label `unverified` is honest: the row of `gaps.md` names the broad run | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md:6` | the orchestrator, by the broad run |
| Phase 4 of the plan, which takes #2173 and has no scenarios yet, and the thread of phase 2: neither is built or folded in this pull request | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/plan.md:31` | the framer, by the fold the plan's judgment names |

## Probes

| Command | Result |
|---|---|
| `<run> test/stop-reads.test.ts test/stop-limit.test.ts test/worktree-bases.test.ts test/daemon-two-repositories.test.ts test/daemon-stop-hangs.test.ts` in `<broken>`: no `killUnderWay` at the end of `stopWithin`, no wait for `wordCommits.underWay`, no look at `aborted` in `cloned`, `deletes` false in `runProcess`, no `kill` of the fetch | `Tests  8 failed \| 38 passed (46)`: the eight cases that name these five seams, and no other |
| `<run> test/daemon-stop-reads.test.ts` in `<clone>`, the stand-in of `gitThat` writing the arguments of each git it hangs | 6 passed; the case of the creation hung one `git add` of the three records |
| `<run> test/stop-reads.test.ts test/daemon-stop-reads.test.ts -t "S2, S13\|S9"` in `<clone>`, 2 s before each git the stand-in passes on | 2 passed, 12 skipped |
| `<run> test/test_tmp_reads.test.ts test/test_tmp_thread.test.ts` in `<clone>`, round 1's probes | 4 passed, 1 skipped. The copy settled with no `cp` left in 6 runs of 6. The creation left nothing. With the thread held by a settle's plan: alive 13 s after a signal, and the next start named the process to end with "Force Quit" |
