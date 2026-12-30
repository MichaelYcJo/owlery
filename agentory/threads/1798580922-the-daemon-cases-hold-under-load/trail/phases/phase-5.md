# Phase 5: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### Departures and choices

- **A read of git's status needs no wait after a commit of the daemon's, so item 4g mends acts that write the index and none of its nine reads.** *Scope* item 4g, the third row of `## Rule changes` and F10 of `frame/grounding.md` say that `git status` still names a file as changed while the log already shows its commit. That holds for a commit whose path was not staged first. `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` stages its paths before it commits, so the index is right from the moment the branch moved. Six test files as the base holds them ran with each commit of the daemon's held for 2 s after its branch moved, and each read of the status that a run reached passed. What failed is an act of the case that writes the index, since the lock still stands: `git add` and `git rm` in `daemon-unruled-questions.test.ts`. *The search of 4g on the merged base* below names the others.
- **The rule in `docs/testing.md` and `docs/testing.ko.md`, under *Waits*, says that**, in place of the words of the third row of `## Rule changes`.
- **The sign for 4g is a turn of the worktree's own** (`apps/desktop/test/daemon-run.ts#commitsEnded`), which comes after the turns asked for before it. The lists say that nothing is owed, but they say it before a first try as well, and before the commit's end too, where a read of the record met the new head.
- **4h** starts the daemon with no second try of the refused commit, waits until the lists say that the first was refused, and then asks for the lists, which has GitHub read again.
- **The cases of a commit ended at its limit in `worktree-stands.test.ts` no longer read the clock from above.** The bound of 6000 ms stood for "the kill came with the grace, and not later". The case now reads the signals sent and the wait asked for between them (`apps/desktop/test/signals-sent.ts`). The bounds of the other cases of that kind there, and of the one of the daemon's close in `daemon-word.test.ts`, stood for "no kill was waited for", and those cases now read that none was sent.
- **The cases that read a session at work hold it there** (`apps/desktop/test/held-work.ts`). The orchestrator named two. The same fault stood in more, in `chain-pane`, `chain-start`, `chain-start-stopped`, `daemon-branch-name`, `daemon-machine`, `daemon-route-commit`, `daemon-route-commit-panes`, `daemon-word`, `daemon-word-panes` and `daemon.test.ts`, and they are mended too. One stands: `daemon-machine-awake.test.ts` "holds while a headless session works" gives the session 100 ms, and its row of a failing session cannot be held by the fake adapter's `work`.

### A defect of Owlery behind `git checkout -- <routing.md>` (#2198)

**The checkout in `daemon-word-own-routing.test.ts` failed for a cause in Owlery, so no test is mended around it.** `apps/desktop/src/daemon/daemon-work-items.ts#renameWorkItem` runs `git branch -m` outside the worktree's turn, so beside a commit of the daemon's. Between the two steps of that command the worktree's `HEAD` names a branch that does not exist. A commit refused in that moment is taken back with `git reset`, which then takes the paths out of the index. In a run of the daemon with the rename held between the two steps, `decisions.md` and `routing.md` of the work item were left staged as deleted, and git answered the case's own words, "did not match any file(s) known to git". The probe was `test/test_tmp_rename_window.test.ts` in the runs below. That was so both where the signing program refused the commit and where it signed it, since git could not write the commit's ref either.

### What 4f stands on

`daemon-route-commit-panes.test.ts` as the base held it failed once with each commit held: the log held the change of the route before the answers, where the case reads the other order. The case ended its pane's work before the first try of each word had ended. A first try that looks for work under way after that finds none, and commits the answers first. The case now waits for `commitsEnded` before the pane's work ends. The same hold did not give the order in a second run, so the run below holds the worktree's turn instead.

### The search of 4g on the merged base

The search reads two things in the test files. The first is each act that writes the index after a wait on the log or the head. The second is each such act that comes after a word of the person's in the same case, whatever the case waited for. The files that hold such an act on a worktree where Owlery commits then ran with each commit held, as *Runs* states. It is a sample.

- **Three more acts write the index of a worktree whose commit can still be under way.** Two are of #2037, in `daemon-word-own-routing.test.ts`: `git checkout` in "is committed without the route it chose where the person took the file back", and `git commit` in "writes the route it chose into no later word's commit". Both came after the lists said that nothing was owed. The third is the `git checkout` after `reversedLate` in `daemon-late-reversals.test.ts`.
- **One case counted the daemon's reads of the branches, which the end of the commit starts.** It is "leaves the lists with nothing late, and the decision carried" in the same file, and it now starts its count after that end. *Scope* item 4g does not name such a case.
- No case that #2037 or #2128 added holds a session or a pane on a timer.

### The panes that outlive a close

**Three cases of `daemon-panes-agent-state.test.ts` could pass without showing anything.** Their pane's shell ended by itself one second after its start, and a pane's end clears the very timer and watch that the case reads the close for. The shell now runs until its worktree is removed, and each case reads that it still runs. Each case also closes only once the shell ignores the signal, so the close cannot end it. Two of them still have a limit, which `gaps.md` *Not done* names.

### Each fact the change changed

```
git grep -nE 'index\.lock|index.s lock' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'delayMs: (60|80|150|200|250|300|400)\b|answers? (after|within) [0-9]+ ms' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'recordReading|recorded-times' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'not stand before' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE 'delayMs: (400|600|3000)\b' -- docs apps/desktop/test apps/desktop/scripts scripts
git grep -nE "trap '' HUP; sleep [0-9]" -- docs apps/desktop/test apps/desktop/scripts scripts
```

- `apps/desktop/test/*` and `apps/desktop/scripts/case-times.mjs`, by the first and the third search: each names a lock its own case makes or reads, or records a reading of its own.
- `docs/testing.md` and `docs/testing.ko.md`, by the third: the paragraph on a clock reading's upper bound holds for the cases that keep one.
- `apps/desktop/test/view-setup-approval.test.ts`, by the fourth: a page's line, and no folder's removal.
- The last two print nothing.

### Runs

`<scratch>` is a folder outside the repository, and each run was `node scripts/test-in-electron.mjs` in `apps/desktop`. A copy named `test/test_tmp_*` was made for a run and removed after it.

**4g, with each commit of the daemon's held for 2 s after its branch moved**, by a `git` on the run's `PATH` that gives the commit a hook which sleeps once the branch is written. In copies of the six test files as `5b471cbc6` holds them, seen red at `git add` (line 293) and at `git rm` (line 338) of `daemon-unruled-questions.test.ts`:

```
PATH=<scratch>/held-bin:$PATH node scripts/test-in-electron.mjs test/test_tmp_old_daemon-word.test.ts test/test_tmp_old_daemon-word-questions.test.ts test/test_tmp_old_daemon-unruled-questions.test.ts test/test_tmp_old_daemon-route-commit.test.ts test/test_tmp_old_daemon-route-commit-panes.test.ts test/test_tmp_old_daemon-branch-name.test.ts test/test_tmp_rename_window.test.ts
      Tests  9 failed | 72 passed (81)
```

The other seven are no read of the status. Two were of the rename's probe, whose folders were not made yet. One was the copy itself, which reads `apps/desktop/role-bundle` under a name no map holds. One was `daemon-word.test.ts` "takes the words of one worktree in the order they came", whose twelve commits of 2 s each pass its wait of 30 s. One was the order 4f mends. Two were `daemon-route-commit.test.ts`, whose lists went on saying that the change of the route was refused after its commit was made. That is a second defect of Owlery (#2199): where the regular read of the branches meets the new head before the commit's own turn has ended, `daemon-reads.ts#readBranchNow` finds nothing moved and sends no lists. The two failures were run, and their cause is read from the code.

The file as this phase leaves it, under the same hold:

```
PATH=<scratch>/held-bin:$PATH node scripts/test-in-electron.mjs test/daemon-unruled-questions.test.ts
      Tests  18 passed (18)
```

**4g and the sessions of the files of #2037, on the merged base.** Under the same hold, `daemon-word-own-routing.test.ts` and `daemon-late-reversals.test.ts` as `cd0d4dfe2` holds them are seen red at each of the four places above:

```
PATH=<scratch>/held-bin:$PATH node scripts/test-in-electron.mjs test/test_tmp_held_old_daemon-route-commit-panes.test.ts test/daemon-route-commit-panes.test.ts test/daemon-word-own-routing.test.ts test/daemon-route-commit.test.ts test/daemon-branch-name.test.ts test/daemon-branch-facts.test.ts test/daemon-bring-up.test.ts test/daemon-late-reversals.test.ts test/daemon-unruled-questions.test.ts test/daemon-word.test.ts test/daemon-word-panes.test.ts test/daemon-word-questions.test.ts test/daemon-wait-stop.test.ts test/daemon-wait-word.test.ts test/chain-word-during-build.test.ts test/chain-route-left.test.ts test/chain-route-change.test.ts
      Tests  10 failed | 233 passed (243)
```

As this phase leaves the two files, none of the four fails:

```
PATH=<scratch>/held-bin:$PATH node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts test/daemon-word-own-routing.test.ts test/daemon-prerequisites.test.ts test/daemon-open-pull-request.test.ts test/daemon-carry.test.ts test/daemon-release-settle.test.ts test/chain-session-away.test.ts test/chain-pull-request-merge.test.ts test/chain-merged-meanwhile.test.ts test/chain-judgments.test.ts
      Tests  21 failed | 211 passed (232)
```

What still failed in the two runs is no act on the index, and no case is mended for it:

- Two cases of `daemon-route-commit.test.ts` and two of `daemon-word-own-routing.test.ts` waited for lists without the refusal, which is #2199. The two of `daemon-word-own-routing.test.ts` are the ones that open "waits where it is a change of the route in the view" and "waits where it is a branch's new name with a change of the route in the view beside it".
- One case of `daemon-late-reversals.test.ts` and four of `daemon-carry.test.ts` have a hook of the repository refuse a commit. The hold gives each commit a hooks folder of its own, so that hook never ran.
- The twelve reversals of `daemon-word.test.ts`, and fourteen cases of `chain-judgments.test.ts`, make commits one after another, and with 2 s for each they passed a wait of 30 s. That is read from the messages of the failures, and not from each case.

**4f, with the worktree's turn held for 2 s before the batch's answer**, in a copy of the file as `cd0d4dfe2` holds it and in one as this phase leaves it. The base's copy alone is seen red, with the order named above:

```
node scripts/test-in-electron.mjs test/test_tmp_turn_old_daemon-route-commit-panes.test.ts test/test_tmp_turn_new_daemon-route-commit-panes.test.ts -t "commits the change over the routing a batch"
      Tests  1 failed | 1 passed | 14 skipped (16)
```

**The three sessions, with the case late after it started its session**, by 1.5 s in `daemon-branch-name.test.ts` and `daemon-route-commit-panes.test.ts` and by 10 s in `daemon-route-commit.test.ts`. The three copies as `cd0d4dfe2` holds them are seen red, and the three as this phase leaves them passed:

```
node scripts/test-in-electron.mjs test/test_tmp_late_{new,old}_{daemon-branch-name,daemon-route-commit-panes,daemon-route-commit}.test.ts -t "waits for a session that works in the work item|commits nothing while a pane's session of the work item works, nor|keeps the change a working session held"
      Tests  3 failed | 3 passed | 56 skipped (62)
```

**4h, with a signing program that takes 2 s to refuse and the daemon's first try 10 ms after its start**, so the merge is judged during the try. Copies of the file as the base holds it and as this phase leaves it, beside the files themselves. The base's copy alone is seen red, at its wait for the merge:

```
node scripts/test-in-electron.mjs test/test_tmp_new_finding-step-merge.test.ts test/test_tmp_old_finding-step-merge.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts test/finding-step-merge.test.ts
      Tests  1 failed | 46 passed (47)
```

**The sessions held at work, with the case 1.5 s late after it started its session.** The copies of `chain-pane`, `daemon-accounts-panes`, `daemon-made-accounts` and `daemon-word-panes` as the base holds them are each seen red, and the copies as this phase leaves them passed. The run held the two breaches of `worktree-stands.test.ts` that `signals-sent.ts` was then mended for: it took the limit of a later `git reset` for the wait before the kill.

```
node scripts/test-in-electron.mjs test/test_tmp_{new,old}_{chain-pane,daemon-accounts-panes,daemon-made-accounts,daemon-word-panes,finding-step-merge}.test.ts test/test_tmp_rename_window.test.ts test/chain-pane.test.ts test/chain-start.test.ts test/chain-start-stopped.test.ts test/daemon-accounts-panes.test.ts test/daemon-made-accounts.test.ts test/daemon-machine.test.ts test/daemon-word-panes.test.ts test/daemon.test.ts test/worktree-stands.test.ts test/daemon-word.test.ts test/daemon-word-questions.test.ts test/daemon-unruled-questions.test.ts test/finding-step-merge.test.ts
      Tests  6 failed | 218 passed (224)
```

**Breaks of the daemon**, each red in every case the command names. The kill asked for later than the grace, and an end that always waits for the kill:

```
agentic mutate apps/desktop/src/daemon/bounded-git.ts --timeout 1800 --out <scratch>/m-git --replace '    }, Math.max(0, Math.min(waitMs, killAt - Date.now())));' '    }, 2500);' --replace 'if (ending && !killed && signal(0)) setTimeout(closed' 'if (ending && !killed) setTimeout(closed' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/worktree-stands.test.ts test/daemon-word.test.ts -t \"ends a commit whose|ends the commit under way|ends at its close\"'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (49.0s)
```

The first is red in the two cases that wait for the kill, and the second in the three that wait for none. A step of a finding that holds the merge:

```
agentic mutate apps/desktop/src/shared/finding-step.ts --timeout 1800 --out <scratch>/m-step --replace 'return step.state === "left" && !isFindingStep(step);' 'return true;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/finding-step-merge.test.ts -t \"goes out over a head\"'"
red: the cases failed against the mutation (exit 1) (122.8s)
```

The accounts, the work item, the daemon's idle exit and the machine's reading, each not counting a session at work, or reading another process than its own:

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --timeout 1800 --out <scratch>/m-acc --replace '      headless: this.headless.values(),' '      headless: [],' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-accounts-panes.test.ts test/daemon-made-accounts.test.ts -t \"refuses with its reason|refuses a removal while\"'"
red: the cases failed against the mutation (exit 1) (1941.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --timeout 1800 --out <scratch>/m-works --replace '|| [...this.headless.values()].some(({ info }) => info.workItemId === workItemId && info.state === "working");' '|| false;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-pane.test.ts test/daemon-word-panes.test.ts -t \"refuses a second start|leaves the record written and not committed while a headless\"'"
red: the cases failed against the mutation (exit 1) (163.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --timeout 1800 --out <scratch>/m-idle --replace '[...this.headless.values()].some((s) => s.info.state === "working" ||' '[...this.headless.values()].some((s) => (this.closed && s.info.state === "working") ||' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon.test.ts'"
red: the cases failed against the mutation (exit 1) (114.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-machine.ts --timeout 1800 --out <scratch>/m-mem --replace 'run?.pid !== undefined) agents.set(run.pid' 'run?.pid !== undefined) agents.set(run.pid + 1' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-machine.test.ts -t \"reads the memory of a working headless\"'"
red: the cases failed against the mutation (exit 1) (237.4s)
```

The panes that outlive a close, with the time for a silent start not called off, and with the watch of a session's log not ended at the daemon's close:

```
agentic mutate apps/desktop/src/daemon/daemon-panes.ts --timeout 1800 --out <scratch>/m-silent --replace '  clearTimeout(session.silentStart);
  for' '  for' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-panes-agent-state.test.ts -t \"a client closed before the time passed|calls no pane waiting after the daemon closed\"'"
red: the cases failed against the mutation (exit 1) (387.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts --timeout 1800 --out <scratch>/m-log --replace '      this.parts.panes.endLog(session);
' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-panes-agent-state.test.ts -t \"reads no session log after the daemon closed\"'"
red: the cases failed against the mutation (exit 1) (19.9s)
```

The mended cases of `chain-start.test.ts`, `chain-start-stopped.test.ts` and `daemon-word.test.ts` that hold a session have no break of their own here.

**The test files that changed before the merge of #2037, with `citations`, `file-sizes`, `load-rule`, `waits-calls`, `limits`, `reader-rows`, `case-candidates`, `layers` and `repository-gate`**, under `OWLERY_TEST_SLOW=1`, which slows the built app's page alone and none of them starts: Test Files 22 passed (22); Tests 282 passed (282). `node scripts/documents-check.mjs` and `npx tsc --noEmit -p .` in `apps/desktop` passed.

**The six test files that changed after it, with `citations`, `file-sizes`, `load-rule`, `waits-calls`, `limits`, `reader-rows`, `case-candidates` and `layers`**: Test Files 14 passed (14); Tests 190 passed (190). `node scripts/documents-check.mjs` and `npx tsc --noEmit -p .` in `apps/desktop` passed at `e89edfc03`.

Cases that drive another program:
- `apps/desktop/test/daemon-branch-name.test.ts` "waits for a session that works in the work item": the reads of what waits stand on the session at work, which the case itself ends at line 105
- `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits nothing while a pane's session of the work item works": the reads stand on the headless session at work, which the case itself ends at line 74
- `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits the change over the routing a batch's answer rewrote": the end of the pane's work, at line 155, stands on the first try of each word having ended, shown reached by the wait at line 154
- `apps/desktop/test/daemon-route-commit.test.ts` "keeps the change a working session held at the close": the change and the close at line 338 stand on the session at work, which nothing ends before that close
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose where the person took the file back": the checkout at line 187 stands on the reversal's commit having ended, shown reached by the wait at line 186
- `apps/desktop/test/daemon-word-own-routing.test.ts` "writes the route it chose into no later word's commit": the person's commit at line 220 stands on the answer's commit having ended, shown reached by the wait at line 219
- `apps/desktop/test/daemon-late-reversals.test.ts` `reversedLate`: what its cases do in the worktree after it stands on the reversal's commit having ended, shown reached by the wait at line 120
- `apps/desktop/test/daemon-late-reversals.test.ts` "leaves the lists with nothing late, and the decision carried": the count of the reads of the branches stands on the reversal's commit having ended, shown reached by the wait at line 238
- `apps/desktop/test/daemon-panes-agent-state.test.ts` "sends nothing for the silence of a pane a client closed", "calls no pane waiting after the daemon closed" and "reads no session log after the daemon closed": each close, at lines 353, 372 and 549, stands on the shell ignoring the signal, shown reached by the wait for its process's id, at lines 352, 371 and 543, and each case reads at its end that the process runs
- `apps/desktop/test/daemon-unruled-questions.test.ts` "are not counted among those the branch holds": the case's own commit, at line 294, stands on the steps' commit having ended, shown reached by the wait at line 293
- `apps/desktop/test/daemon-unruled-questions.test.ts` "stays ended once the branch lost the records' directory": the `git rm` and the commit, at lines 340 and 341, stand on the marks' commit having ended, shown reached by the wait at line 339
- `apps/desktop/test/finding-step-merge.test.ts` "goes out over a head whose record holds two findings": the ask for the lists, at line 28, stands on the first try of the commit having been refused, shown reached by the wait at line 27; the merge is read by the wait at line 29
- `apps/desktop/test/worktree-stands.test.ts` "ends a commit whose pre-commit hook never ends", "ends a commit whose pre-commit hook ignores SIGTERM", "ends a commit whose pipe a process in a session" and "ends the commit under way where the caller's signal fires": the reads of the signals sent stand on the commit having ended, shown reached by the awaited commit before each; the abort of the last stands on the hook having started, shown reached by the wait for its start
- `apps/desktop/test/daemon-word.test.ts` "refuses a rename of the branch while the work item's chain is running" and "leaves the record written and not committed while the work item's chain is running": the reads at work stand on the session, which the case itself ends at lines 211 and 347
- `apps/desktop/test/daemon-word.test.ts` "ends at its close a commit under way": the close stands on the signing program having started, shown reached by the wait before it, and the signals are read after the awaited close
- `apps/desktop/test/daemon-word-panes.test.ts` "leaves the record written and not committed while a headless session": the reads stand on the session at work, which the case itself ends at line 58
- `apps/desktop/test/chain-pane.test.ts` "refuses a second start while the chain runs": the refusals stand on each session at work, which the case itself ends at line 92
- `apps/desktop/test/chain-start.test.ts` "starts a chain stored running again" and "parks a running chain where the record holds": the close and the question stand on round 1 working, shown reached by the wait for its state before each, and the session works until the close or line 628
- `apps/desktop/test/chain-start-stopped.test.ts` "stops its one chain where a client stops" and "stops the chain where a round's answer holds no record": the stop and the archive stand on the session at work, shown reached by the wait for its message, and it works until they end it
- `apps/desktop/test/daemon-accounts-panes.test.ts` "refuses with its reason, and starts nothing": the refusals stand on the proofer's session and then on the refresh at work, which the case itself ends at lines 145 and 153
- `apps/desktop/test/daemon-made-accounts.test.ts` "refuses a removal while a pane or a working session runs": the refusal stands on the session at work, which the case itself ends at line 188
- `apps/desktop/test/daemon-machine.test.ts` "reads the memory of a working headless session's own process": the reading stands on the session at work, which nothing ends before the daemon's close
- `apps/desktop/test/daemon.test.ts` "stays while a headless session is working": the reading of the idle calls stands on the session at work, which the case itself ends at line 233
- `apps/desktop/test/daemon-run.ts` `commitsEnded`: a turn of the worktree's own, given once the turns before it ended
- none in `apps/desktop/test/held-work.ts`: a promise the case settles; `apps/desktop/test/signals-sent.ts`: the notes of this process's own calls; `apps/desktop/test/built-app.ts`: a comment
