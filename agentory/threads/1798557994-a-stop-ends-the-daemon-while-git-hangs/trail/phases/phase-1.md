# Phase 1: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## What this phase found

**What phases 2 and 3 stand on.**

- `apps/desktop/src/daemon/under-way.ts` holds what a stop ends. A git started through `apps/desktop/src/daemon/bounded-git.ts` names itself there, so a read that phase 2 moves to `execGit` or `gitWith` is ended by the stop with no more code.
- A module that starts a git or a `gh` by itself calls `begins` with its name, whether it deletes, how it is ended and how it is killed, and calls what it gives once the program is over. #314's `git-hooks.ts#hookEnvironment` starts such a git on its branch. The one of the two works that merges later names it there, or the stop's bound leaves it at work.
- The two reads of `apps/desktop/src/daemon/commit-reads.ts` that take a text on their input are bounded already. *Scope* item 4 is less those two.
- The sentence of `docs/architecture.md` *Overall layout* that a few reads of git have no limit goes with phase 2, and the one that a git of a settle's plan holds the daemon's thread with phase 3, both with their reference to #2156 and in both editions.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *How the process ends itself.* It sends itself SIGKILL at the bound, and also once its steps ended where a thread of it still carries out a file request a second later. `process.exit` waits for such a request, and `process.getActiveResourcesInfo` names one.
- *How the bound learns which git and which `gh` still run.* By the list of `under-way.ts`. A `git worktree remove`, and a `git worktree add` that was ended, count as deleting.
- *The words of the log's line.* `the stop of owlery daemon <pid> ended git check-ignore and was cut 10.0 s after it began, with gh still under way, at <time>`, less the part that did not happen (`stop-record.ts#stopLimitLine`).
- *The copying of a creation's paths.* The `cp` that clones is ended as a process. Node's own copy, which stands in where the clone fails, takes no signal, so it is waited for no longer. Its staging folder is removed within two seconds or left, which a later setup clears.
- *The interface of `stop-limit.ts`.* `stopWithin(steps, code, uses)`, whose `limitMs` and `deletedWaitMs` a case shortens. The daemon's option `readsWaitMs` shortens the wait of `Daemon.close`.

**Departures from the frame.**

- `commit-reads.ts` changes in this phase, where *Scope* item 4 gives it to phase 2. S5 and S13 ask that the stop ends the push's `git check-ignore` and leaves none, and that read was one with no limit. The text is the one #314's branch holds for the two starts, so the later merge meets the same lines. Judged against S1, S5 and S13 of `frame/design.md`.
- The first, second and fifth row of `## Rule changes` read otherwise than framed, the fifth only since the repair of the first inspection's verdict. The process does not end within ten seconds where a call holds its thread, and a read of git with no limit is left at work by the cut. `frame/design.md` states both now, as the documents do.

**Gaps of the frame filled.**

- H1 names what ends at (b), and not the calls of `github.ts#runProcess` that have no signal, such as the first read of a push. They stay to (c), where the process kills them. Judged against H1's (c). The round reads it.
- S10 says that the act goes on as today. A delete whose removal outlasts the wait for the writes loses its worktree and stays listed, since the close ended the removal of its branch, as `docs/architecture.md` *Overall layout* states of such a delete. The case holds that.
- After the reads ended, a creation's setup command does not run, and its setup is stored as failed with the words for a daemon that stopped. H1 is silent on it, and the command's pane would end at once.

**S17 is read, not run.** `stopDaemon` of an earlier build waits for 5 seconds and then gives its sentence. It sends one signal, and nothing in it ends the daemon or keeps it.

**Limits this phase leaves.**

- Two daemons in one process share the list of `under-way.ts`, so the close of one ends what both have under way. Owlery's process runs one.
- A git killed at the bound can leave its lock file in the repository, as a crash does.
- An error of the daemon's own code ends the process by Node's own way, with none of the stop. Where a file request hangs then, nothing cuts it.

**The new cases seen red.** The cases of `apps/desktop/test/daemon-stop-hangs.test.ts` ran in a clone whose `apps/desktop/src` stood at `e6199805c`. The first and the third case failed with "Owlery's background process did not stop", and the second with the sentence of a daemon that does not answer.

```
git checkout -q e6199805c -- src && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stop-hangs.test.ts
      Tests  3 failed (3)
```

**The mutants.** On the limit and the list, with `<limit>` for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/stop-limit.test.ts --bail 1'`:

```
agentic mutate apps/desktop/src/daemon/stop-limit.ts \
 --replace "    if (waits > 0) timer" "    if (waits > -1e9) timer" \
 --replace "      killUnderWay();
" "" \
 --replace "deleted === null ? 0 : deletedWaitMs - deleted" "0" \
 --replace "    ends = 1;
" "" \
 --replace "  clearTimeout(timer);
" "" \
 --replace "if (filesAtWork()) kill();" "if (false) kill();" \
 --replace "stopped.length > 0 || cutAfterMs" "cutAfterMs" \
 --replace "STOP_LIMIT_MS = 10_000" "STOP_LIMIT_MS = 7_000" \
 --replace "deleted === null ? waits : LOOK_MS" "waits" \
 --tests "<limit>"
agentic mutate: 9 mutants, 7 red, 2 SURVIVED, 0 with no verdict (100.7s)
```

The second look changed nothing and went. The line of ended reads got a case of its own, and is red with it:

```
agentic mutate apps/desktop/src/daemon/stop-limit.ts --replace "stopped.length > 0 || cutAfterMs" "cutAfterMs" --replace "deleted === null ? 0 : deletedWaitMs - deleted" "0" --replace "    if (waits > 0) timer = setTimeout(look, waits);" "    if (waits > 0) void 0;" --tests "<limit>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (87.9s)
```

```
agentic mutate apps/desktop/src/daemon/under-way.ts \
 --replace "if (one.end === null || one.deletes()) continue;" "if (one.end === null) continue;" \
 --replace "if (!one.deletes()) one.kill();" "one.kill();" \
 --replace "if (running.delete(one) && one.deletes())" "if (running.delete(one) && false)" \
 --replace "if ([...running].some((one) => one.deletes())) return 0;" "" \
 --replace "    stopped.add(one.name);
" "" \
 --tests "<limit>"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (27.8s)
```

The survivor, the look at the kill, is red in run B below.

On the seams, with `<app>` for `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stop-hangs.test.ts'`:

```
agentic mutate apps/desktop/src/daemon/main.ts --replace "{ log: (line) => console.log(line) }" "{ limitMs: 600_000, log: (line) => console.log(line) }" --timeout 0 --tests "<app>"
red: the cases failed against the mutation (exit 1) (417.6s)
```

```
agentic mutate apps/desktop/src/main/daemon-client.ts --replace "STOP_WAIT_MS = 15_000" "STOP_WAIT_MS = 5_000" --timeout 0 --tests "<app>"
red: the cases failed against the mutation (exit 1) (111.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace "setTimeout(endReads, " "setTimeout(() => {}, " --timeout 0 --tests "<app>"
red: the cases failed against the mutation (exit 1) (125.7s)
```

Those runs, and the one on `e6199805c`, read the file as `b8234c547` holds it. `1061cca0d` has the first two cases read the log's line that the stop was not cut, where they read a span of time. With the same break of `daemon.ts` they fail on that line:

```
sed -i '' 's/setTimeout(endReads, /setTimeout(() => {}, /' src/daemon/daemon.ts; OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-stop-hangs.test.ts
      Tests  2 failed | 1 passed (3)
```

On the seams of the reads, by a script of this phase's scratch folder and not by `agentic mutate`, whose runs of one break each waited for the machine too long. The script made the breaks of a run at once in the clone, each for a case of its own, and wrote the files back after it. The two files are `test/stop-reads.test.ts` in the runs A to D and F, and `test/daemon-stop-reads.test.ts` in the others. `git status` in the clone was clean after the last.

| Run | What was broken | The cases it turned red | Last count |
|---|---|---|---|
| A | the sentence of a git ended at the close; that a `git worktree add` being ended counts as deleting; the snapshot's look whether the reads ended; the copying's stop after an end; `gh` ended with the reads; the kill over a file request | one each, in the order S2 S13, S10, S13, S7, S13 of `gh`, S12 | `Tests  6 failed (6)` |
| B | the end of a git's entry in the list; the look at a git that deletes, at the kill; the snapshot's git ended with the reads; the staged part of a path the copying leaves unnamed; the kill of `gh` | S2 S13, S10, S13, S7; the case of `gh` failed on the first break's names | `Tests  5 failed \| 1 passed (6)` |
| C | the two seconds of a git that starts late; that `git worktree remove` counts as deleting; the setup that begins after the end | S2 S13, S10, S7 | `Tests  3 failed \| 3 passed (6)` |
| D | the setup command that does not run after the end | S7 | `Tests  1 failed \| 5 passed (6)` |
| F | the kill of `gh`; the end of the copying's program | S13 of `gh`, S7 | `Tests  2 failed \| 4 passed (6)` |
| E | the end of the reads at the close | S2 S3, the second arm of S6, S7, S9 | `Tests  4 failed \| 2 passed (6)` |
| G | that `git worktree remove` counts as deleting | S10 | `Tests  1 failed \| 5 passed (6)` |
| H | the end of the reads and the close's signal to the acts | every case of the file, the first arm of S6 among them | `Tests  6 failed (6)` |

The first arm of S6 and S10 hold what stood before this work, so they stay green in run E. A creation's commit is ended by the close's signal, and a removal is ended by nothing.

**The account of the search.** The facts the change removed or changed: how long the close waits and what it leaves (R1), how long the app waits (R2), that a hung read holds the run folder until a person ends the process, that the close waits out a snapshot's 30 seconds, and that `commit-reads.ts#commitsNamed` handles the write of an input itself.

```
git grep -n -E 'leaves no git|waits for it within|waits that long|outlives its stop|does not end it\. A' -- docs apps/desktop/src apps/desktop/test
git grep -n -E '제한 시간 안에서 기다립니다|실행 폴더를 붙듭니다|데몬의 종료는 그만큼 기다린' -- docs
git grep -n -E 'up to 5 seconds|waits 5 seconds|timeoutMs = 5000|5초 기다리고' -- docs apps/desktop/src
git grep -n -i '5 seconds\|five seconds' -- apps/desktop/src docs
git grep -n -E 'close (waits|waited)|waits at its close' -- apps/desktop/src apps/desktop/test
git grep -n '2156' -- . ':!agentory'
git grep -n 'commit-reads' -- apps/desktop/src apps/desktop/test docs scripts
```

- `docs/roadmap.md` and `docs/roadmap.ko.md`: the row of release 0.22.0 says that #2156 went to a later release, a dated statement.
- The comments of `apps/desktop/src/daemon` that say the daemon's close waits for a read: it does, until the read's git ends by itself or with the reads.
- `docs/architecture.ko.md`, the lines the third search still prints: they hold 15 seconds.
- `apps/desktop/src/daemon/daemon.ts`, the option that names 5 seconds: the wait of `readLists`, another time.
- `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md`, the last sentences of *What to know* on a git that hangs: another work item's record, which the release's note will carry beside this one's.

**The suites run.** In `apps/desktop`, through `node scripts/test-in-electron.mjs`:

- The test files that import `under-way`, `stop-limit`, `bounded-git`, `worktree-snapshot`, `worktree-setup`, `worktree-bases`, `stop-record`, `commit-reads`, `github`, `main` or `daemon-client`, or that hold or count a git (`heldGit(`, `gitThat(`, `traced(`, `watchedGit`); the daemon files of the acts S4, S11 and S14 name, with `chain-stage-cut`, `cut-commit`, `daemon-stay`, `daemon-stay-acts`, `daemon-restart`, `run-folder-hold-app`, `settle-removal` and `turn-bounds`; and the files that read the tree, `citations`, `file-sizes`, `layers`, `tests-reading`, `documents-check` and `waits`. `Tests  2562 passed (2562)`, in 169 files, over `6406de966` and the edits of `b8234c547`.
- The files this phase adds, under `OWLERY_TEST_SLOW=1`: `Tests  24 passed (24)`, and again the three that `1061cca0d` changes, as it holds them, with exit 0.
- `citations`, `file-sizes`, `tests-reading`, `documents-check`, `hotfix-prefix`, `stop-limit` and `daemon-stop-reads` at `1061cca0d`: `Tests  62 passed (62)`.
- What `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths and is not in that list is a row of `gaps.md`, for the broad gate: the change reaches `daemon.ts` and `github.ts`, which nearly every file reads.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

Cases that drive another program:

- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the daemon before the stop's limit cuts it": the push at 100 stands on the daemon's first lists, shown reached by the wait for `ready` at 98; the stop at 113 stands on the hung `git check-ignore`, shown reached by the wait for that process at 101; the reads of the gits, the remote and the log at 115 to 119 stand on the daemon's end, shown reached by `stopDaemon`, which returns once the process is gone, at 113; the second push at 126 stands on the next daemon's lists, shown reached by the wait for `ready` at 125; the read of the remote at 127 stands on the push, shown reached by its answer at 126
- `apps/desktop/test/daemon-stop-hangs.test.ts` "leaves the folder to an app that opens": the signal at 134 stands on the hung `git check-ignore`, shown reached by the wait at 101; the start at 138 stands on the stop having begun, shown reached by the wait for the removal of `daemon.json` at 136; the reads at 140 to 143 stand on the first daemon's end, shown reached by the start of the next one, which takes the folder's lock, at 138
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process at the stop's limit": the stop at 164 stands on the archive's read of a staged file, shown reached by the wait at 161; the reads at 165 and 166 stand on the daemon's end, shown reached by `stopDaemon` at 164; the read of the lists at 169 is the wait for `ready`; the removal of the store is waited for at 170
- `apps/desktop/test/stop-reads.test.ts` "is ended with the sentence that says why": the end of the reads at 43 stands on the hung git, shown reached by the wait at 42
- `apps/desktop/test/stop-reads.test.ts` "goes on where it removes a worktree": the end and the kill at 61 and 62 stand on the held removal, shown reached by the wait at 60; the signal at 75 stands on the making, shown reached by the wait at 74; the end and the kill at 77 and 78 stand on the taking back, shown reached by the wait at 76
- `apps/desktop/test/stop-reads.test.ts` "ends a snapshot with the abort's words": the end at 94 stands on the hung `git write-tree`, shown reached by the wait at 93
- `apps/desktop/test/stop-reads.test.ts` "ends the copying of a new worktree's files": the end at 119 stands on the hung clone, shown reached by the wait at 118
- `apps/desktop/test/stop-reads.test.ts` "leaves a call of gh to its own limit": the end and the kill at 134 and 136 stand on the hung `gh`, shown reached by the wait at 133
- `apps/desktop/test/stop-reads.test.ts` "is gone soon after its stop's steps ended": the read of the end and of what was printed stands on the process's end, shown reached by its `close` at 152
- `apps/desktop/test/daemon-stop-reads.test.ts` "ends as one whose git failed": the client's leaving at 65 stands on the hung git, shown reached by the wait at 64; the clock's move at 67 stands on the daemon having seen the client go, shown reached by the wait at 66; the close at 70 stands on the daemon's own request to exit, shown reached by the wait at 68
- `apps/desktop/test/daemon-stop-reads.test.ts` "takes a creation from an issue back", "keeps the work item of a creation from an issue" and "commits nothing of a settle": the close at 80, 93 and 145 stands on the hung git, shown reached by the wait at 79, 92 and 143; the reads after it stand on the close's end, which is awaited
- `apps/desktop/test/daemon-stop-reads.test.ts` "stores the work item of a creation that still copies": the close at 115 stands on the hung copy, shown reached by the wait at 114
- `apps/desktop/test/daemon-stop-reads.test.ts` "holds the close until git ended": the close at 159 stands on the held removal, shown reached by the wait at 157; the reads after 164 stand on the close's end, which is awaited
- none in `apps/desktop/test/stop-limit.test.ts`: calls the functions with values and starts no process; `apps/desktop/test/hanging-read-process.ts`: the process one case of `stop-reads.test.ts` starts, which holds no case
