# Phase 2: 1798557994-a-stop-ends-the-daemon-while-git-hangs

## What this phase found

**What phases 3 and 4 stand on.**

- `apps/desktop/src/daemon/daemon-children.ts` takes the process number of any daemon: `childrenOf(parent)` lists what it started and `endChildren(children, again)` ends it. H5 of phase 4 can call both with the number of a daemon that does not answer.
- `apps/desktop/src/daemon/held-stop.ts#startHeldStop` starts `held-stop.js`, a file of the build beside `daemon.js`. `apps/desktop/src/main/daemon-files.ts#DIST_MEMBERS` copies it and counts it in the build's hash, and `apps/desktop/src/package/package.ts` checks that a package holds it.
- `apps/desktop/src/daemon/read-bound.ts#boundRead` gives a read that is no git of `bounded-git.ts` its limit, its caller's signal and its name for the stop. A read phase 3 moves off the thread by `execGit` needs none of it.
- `docs/architecture.md` *Overall layout* names #2156 at two places now, in both editions: the example of a call that holds the thread, in the rule that opens "A daemon that is not at work stays while a check runs", and the last sentence on the limit, in the rule that opens "Every git the daemon starts for an act". Phase 3 takes both out. #2173 stands at one place, in the first of those rules, for phase 4.
- The gits of `apps/desktop/src/daemon/settle.ts#git` call `git-hooks.ts#hookEnvironmentSync` first, which holds the thread as they do and has no limit there.

**Departures from the frame.** Each is judged against H1, H3 and H4 of `frame/design.md`.

- H3 and S23 give a git that deletes 2 seconds after its end. The second thread takes 3 seconds after it last saw that git. H1's (d) gives the first thread 2 seconds, and with the same 2 a process whose thread runs could be killed in the act's last write.
- H3 and S23 say "at the latest 10 minutes after the stop began". The second thread takes 10 minutes and 30 seconds. A git that starts during the stop has its own limit of 10 minutes, and would otherwise be left with no process that takes back what it made.
- H4 gives `/bin/ps` 2 seconds. The two looks of one end, before SIGTERM and a second after it, have 2 seconds together, so the end stays within 14 seconds (S21).
- `frame/design.md` *Scope* item 4 has the caller's signal of a read of a commit's records stay. It does, and a limit stands beside it. The three controllers in `apps/desktop/src/daemon/renamed-routing.ts` that nothing fired went.

**Gaps of the frame filled.** The round reads each.

- *The reading of the hooks' names, which #314 brought after the frame.* It counts in the limit of the git it stands before, for each git of `bounded-git.ts`, a fetch of a base, a read of a shared workflow's source and a read of a commit's records. At the limit it throws, so no git starts and no second limit begins. The files it reads count too, since a file on a folder that does not answer holds it as `git config` does. Judged against S18.
- *A git that takes back what Owlery made.* `bounded-git.ts` reads the hooks' names for it by `hooks: "none"`, within its limit. Where the names cannot be read, git still runs with the hooks folder off, as #314 has it; where the reading came to its limit, no git starts and the act says so.
- *`git worktree add` under a held thread* counts whole as a git that deletes. Nothing outside the first thread tells whether the act has begun to take it back.
- *Where the second thread cannot start*, the log says so in one line with the error's code.

**What the reads of #2049 do at a limit, read in the code.**

- `apps/desktop/src/daemon/release-left-out.ts#mayLeaveOut` calls git by `release-close-github.ts#releaseGit`, which has the limit of a call of `gh`, and by `settle-removal.ts#declaredAt`, which has the limit of a git. Where one ends there, the answer is null: the release waits for that work item at this read, and the next read asks again. Nothing the person reads names the git that hung. The routings of the worktree are read on the daemon's thread with no limit, as `repository-file.ts` reads each file (#2173).
- `apps/desktop/src/daemon/watch-waits.ts` starts nothing and reads no file.
- `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBranchNow` reads by `branch-since-base.ts#readBranches`, whose gits have the limit of a git. Where one ends there, the read finds no branch, the count of commits goes from the row until the next read, and nothing names the git.

**Limits this phase leaves.**

- A read of a file that a limit gave up keeps one of the four threads Node reads files with until the folder answers. With four such reads, each later read of a file would wait until its own limit, which no run has shown.
- `apps/desktop/src/daemon/worktree-setup.ts` copies the files of a new worktree by `cp` with no limit. It ends at a stop alone.
- A program started with a folder that does not answer as its own holds the daemon's thread while it starts (#2173).
- The gits of `apps/desktop/src/daemon/source-reads.ts` stand in no list of `under-way.ts`. The daemon's close ends them by its signal.
- A read that starts after the reads were ended has 2 seconds, and so has the git after it, so the two take up to 4 of the stop's 10.

**What a daemon at rest takes in memory.** `/usr/bin/footprint` of the built daemon at rest, three starts each: 32, 32 and 31 MB with 17 threads at `842312f56`, and 32, 32 and 32 MB with 17 threads with the phase. No second thread stands in a daemon nobody stops (S24).

**The repair of a fault the first runs showed.** The SIGTERM of the second thread ends the git that holds the first thread, and that one then ran its own limit and killed the process before a program that ignores SIGTERM was killed, with a line that named no held thread. The second thread now marks the end as its own in memory both threads read, and the first thread asks that right before it ends the process (`held-stop.ts#startHeldStop`, `stop-limit.ts#stopWithin`). It still asks nothing of the first thread, as H3 has it.

**The runs.** Each file below passed in its last run. The second run was red in `apps/desktop/test/read-limits.test.ts` and `apps/desktop/test/daemon-stop-hangs.test.ts`, whose cases were repaired and passed later, and the timeout of 60 seconds of one case of `apps/desktop/test/suite-environment.test.ts` in the third run did not come back when the file ran beside one other.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stop-limit.test.ts test/stop-reads.test.ts test/git-hooks.test.ts test/bounded-git.test.ts test/branch-making.test.ts test/branch-rename.test.ts test/worktree-bases.test.ts test/worktrees.test.ts test/worktree-loss.test.ts
      Tests  208 passed (208)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-stop.test.ts test/read-limits.test.ts test/daemon-read-limits.test.ts test/daemon-stop-hangs.test.ts test/daemon-stop-reads.test.ts test/daemon-files.test.ts test/daemon-files-starts.test.ts test/daemon-files-app.test.ts test/run-app.test.ts test/renamed-routing.test.ts test/release-settle-worktree.test.ts test/source-reads.test.ts
      Tests  2 failed | 102 passed (104)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-worktree-removal.test.ts test/archived-record.test.ts test/daemon-branch-follow.test.ts test/daemon-branch-rename.test.ts test/branch-owed-window.test.ts test/daemon-branch-making.test.ts test/config-turns.test.ts test/git-past-settings.test.ts test/daemon-work-items-archive.test.ts test/index-copy.test.ts test/planted-gitlinks.test.ts test/submodule-loss.test.ts test/worktree-archive.test.ts test/archive-delete.test.ts test/daemon-archived-issue.test.ts test/daemon-archived-record.test.ts test/record-source.test.ts test/worktree-making.test.ts test/base-turn-reads.test.ts test/daemon-bring-up.test.ts test/daemon-creation.test.ts test/daemon-merge-leaves.test.ts test/take-base.test.ts test/adoption.test.ts test/diff-submodules.test.ts test/submodule-look.test.ts test/daemon-release-settle-judgment.test.ts test/daemon.test.ts test/stop-record.test.ts test/chain-handover-cut.test.ts test/daemon-role-sessions-stopped.test.ts test/daemon-two-repositories.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts test/ready-worktree-removal.test.ts test/daemon-client.test.ts test/daemon-restart.test.ts test/daemon-stay.test.ts test/run-folder-hold.test.ts test/run-folder-hold-app.test.ts test/package.test.ts test/remove-folder.test.ts test/env-files.test.ts test/branch-since-base.test.ts test/commit-reads.test.ts test/settle.test.ts test/settle-removal.test.ts test/hand-push.test.ts test/daemon-inbox-reads.test.ts test/daemon-reads-records.test.ts test/daemon-reads-branches.test.ts test/daemon-panes-setup.test.ts test/daemon-repositories-panes.test.ts test/citations.test.ts test/file-sizes.test.ts test/reader-rows.test.ts test/tests-reading.test.ts test/case-candidates.test.ts test/suite-environment.test.ts test/launch-measurement.test.ts test/layers.test.ts
      Tests  1 failed | 945 passed (946)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/suite-environment.test.ts test/held-stop.test.ts
      Tests  22 passed (22)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-stop.test.ts test/daemon-stop-hangs.test.ts test/stop-reads.test.ts test/stop-limit.test.ts
      Tests  51 passed (51)
cd apps/desktop && OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/read-limits.test.ts test/held-stop.test.ts test/daemon-read-limits.test.ts test/daemon-stop-hangs.test.ts test/run-app.test.ts test/daemon-files-app.test.ts test/daemon-files-starts.test.ts
      Tests  36 passed (36)
cd apps/desktop && node scripts/test-in-electron.mjs test/branch-rename.test.ts
      Tests  48 passed (48)
```

**The new cases seen red at the code before the phase**, in a clone whose `apps/desktop/src` and `apps/desktop/build.mjs` stood at `842312f56`. The built-daemon case of S21 failed with "Owlery's background process did not stop", and each case of `apps/desktop/test/read-limits.test.ts` failed. The case on two limits failed there for another reason, repaired since, and is red with its change taken out below. The case of `apps/desktop/test/daemon-read-limits.test.ts` passed there, since phase 1 gave `git check-ignore` its limit; it is red with the limit of `bounded-git.ts` taken out below.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/read-limits.test.ts test/daemon-read-limits.test.ts test/daemon-stop-hangs.test.ts
      Tests  8 failed | 5 passed (13)
```

**The units and the seams broken in clones**, several in one run where each has a case of its own, since each run waits for the machine. Seen red in the first run, by the case that names it: the limit of the hooks' reading; the time of that reading taken from a fetch, from a read of a source and from a read of a commit's records, each by a mark of its own; the limit of `du`; the signal to a whole group; `git worktree add` as a git that deletes; the log's line where the second thread cannot start; and the limit of `bounded-git.ts`. In the second: the limit of a read of a commit's records; the end of a read and of `du` with the daemon's close; SIGKILL after SIGTERM; the refusal of `withoutHooks` at its limit; and the call of `main.ts` that starts the second thread. In the third, `hooks: "none"` taken out of `branch-rename.ts`, `worktrees.ts`, `daemon-creation.ts` and `branch-making.ts`: cases of `apps/desktop/test/branch-rename.test.ts` and `apps/desktop/test/worktrees.test.ts` failed, which reach the first two files, and in the fourth, over the same breaks, cases of `apps/desktop/test/worktree-making.test.ts` and `apps/desktop/test/daemon-worktree-making.test.ts` for the other two. In the fifth, the mark of the second thread. In the sixth, `hooks: "none"` at the second place of `branch-rename.ts` alone: nothing watched it, and the case "puts a commit made on the branch while git renamed back on it" does now, with a hook that refuses that move.

```
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/read-limits.test.ts test/held-stop.test.ts test/daemon-read-limits.test.ts
      Tests  8 failed | 14 passed (22)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/read-limits.test.ts test/held-stop.test.ts test/daemon-stop-hangs.test.ts
      Tests  8 failed | 18 passed (26)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/git-hooks.test.ts test/branch-rename.test.ts test/branch-making.test.ts test/worktrees.test.ts test/worktree-loss.test.ts test/daemon-creation.test.ts test/daemon-branch-making.test.ts
      Tests  8 failed | 177 passed (185)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/worktree-making.test.ts test/daemon-worktree-making.test.ts
      Tests  3 failed | 15 passed (18)
cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-stop.test.ts test/daemon-stop-hangs.test.ts
      Tests  3 failed | 18 passed (21)
cd apps/desktop && node scripts/test-in-electron.mjs test/branch-rename.test.ts
      Tests  1 failed | 47 passed (48)
```

**The mutants of the second thread and of its seam with the stop's limit**, with `<limit>` for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/stop-limit.test.ts --bail 1'`. The one that survived, a reading that gives nothing, is red since the case "waits while a reading holds a git that deletes" gives five such readings.

```
agentic mutate apps/desktop/src/daemon/held-stop.ts --replace "endMs: STOP_LIMIT_MS + PAST_MS" "endMs: STOP_LIMIT_MS" --replace "deletedWaitMs: DELETED_WAIT_MS + PAST_MS" "deletedWaitMs: DELETED_WAIT_MS" --replace "latestMs: GIT_LIMIT_MS + 30_000" "latestMs: GIT_LIMIT_MS" --replace "if (deletes(children)) {" "if (false) {" --replace "if (children === null || deletes(children)) seen = asked;" "if (deletes(children)) seen = asked;" --replace " && since() < times.latestMs" "" --replace "since() - seen < times.deletedWaitMs" "deletes(children)" --replace "() => uses.children(left)" "() => Promise.resolve(null)" --replace "if (children !== null) {" "if (true) {" --tests "<limit>"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (98.3s)
agentic mutate apps/desktop/src/daemon/held-stop.ts --replace "if (children === null || deletes(children)) seen = asked;" "if (deletes(children)) seen = asked;" --tests "<limit>"
red: the cases failed against the mutation (exit 1) (7.6s)
agentic mutate apps/desktop/src/daemon/stop-limit.ts --replace "  unlessTaken?.();\n  // Last" "  // Last" --replace "      unlessTaken?.();\n" "" --replace "  const unlessTaken = uses.held?.();" "  const unlessTaken = undefined as (() => void) | undefined;" --tests "<limit>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.9s)
```

Cases that drive another program:

- `apps/desktop/test/held-stop.test.ts` "ends the process with what it had started, a program that": the reads of the log and of the programs at lines 92 to 97 stand on the process's end, shown reached by the wait at line 91, which itself stands on the programs' noted ids, waited for by the process (`after`); the read of what ended at line 97 stands on the wait at line 96
- `apps/desktop/test/held-stop.test.ts` "leaves the end to the second thread where": the reads at lines 108 and 109 stand on the process's end, shown reached by the wait at line 107, and on the deaf program that runs, waited for by the process (`after`)
- `apps/desktop/test/held-stop.test.ts` "waits for a git that removes a worktree, and": the release of the git at line 122 stands on the thread's end passed while the git runs, shown reached by the waits at lines 117 and 120; the read of the log at line 124 stands on the process's end, shown reached by the wait at line 123
- `apps/desktop/test/held-stop.test.ts` "keeps its exit code, and the thread" and "goes on where the thread cannot start": the reads at lines 132 and 138 stand on the process's end, shown reached by the waits at lines 131 and 137
- `apps/desktop/test/held-stop.test.ts` "holds its own children alone, without": the list at line 152 stands on the first program that runs, shown reached by the wait at line 151, the list at line 159 on the later one, shown reached by the wait at line 158, and the end of both is the wait at line 162
- `apps/desktop/test/read-limits.test.ts` "is over at the git's limit where a file": the reads at lines 57 to 59 stand on both limits passed, shown reached by the wait at line 56, and the read at line 62 on the pipe replaced, shown reached by the end of the command at line 61
- `apps/desktop/test/read-limits.test.ts` "counts against the limit of a fetch": the reads at lines 86 and 87 stand on the three ends, shown reached by the wait at line 81
- `apps/desktop/test/read-limits.test.ts` "is named to the daemon's stop, which ends it with the reads": the names at line 115 and the end at line 116 stand on the git that hangs, shown reached by the wait at line 114, and the reads at line 118 on the read's end, shown reached by the wait at line 117
- `apps/desktop/test/read-limits.test.ts` "is named to the daemon's stop too, and the plan": the names at line 151 and the end at line 152 stand on the measure that hangs, shown reached by the wait at line 150, and the reads at line 154 on the plan's end, shown reached by the wait at line 153
- `apps/desktop/test/daemon-read-limits.test.ts` "refuses a push whose git hangs": the read of the remote at line 37 stands on the refusal, shown reached by the wait at line 36, and the one at line 40 on the push's answer, shown reached by the wait at line 39
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process where a git of a settle's plan holds": the plan at line 183 stands on the push that hangs, shown reached by `pushHangs` at line 179; the stop at line 186 stands on the plan's first git, shown reached by the wait at line 184; the reads at lines 188 to 191 stand on the daemon's end, shown reached by `stopDaemon` at line 186 and the waits at line 189
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process at the stop's limit while an archive": the stop at line 211 stands on the archive that writes the staged file, shown reached by the wait at line 210; the reads at lines 212 and 213 stand on the daemon's end, shown reached by `stopDaemon` at line 211, and the read at line 218 on the store's removal, shown reached by the wait at line 217
- none in `apps/desktop/test/branch-rename.test.ts`: one rename whose git and hooks end by themselves before it answers; `apps/desktop/test/stop-limit.test.ts`: steps, readings and ends each case gives in place of the process's; `apps/desktop/test/held-stop-process.ts`: the process `held-stop.test.ts` runs; `apps/desktop/test/daemon-files.test.ts`, `apps/desktop/test/daemon-files-app.test.ts`, `apps/desktop/test/daemon-files-starts.test.ts`: the files of a copy of the build, one more of which they name; `apps/desktop/test/run-app.test.ts`: the files a build of the app writes
