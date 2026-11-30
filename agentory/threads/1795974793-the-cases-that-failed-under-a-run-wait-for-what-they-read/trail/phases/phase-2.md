# Phase 2: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

## What this phase found

### The frame, judged before the build

The frame was read at `87899120`, after the framer's fold. Its coordinates for this phase hold at `87899120`: `Daemon#close`, the members `watching`, `changing` and `measuring`, `BaseFetches#close`, `github.ts#runProcess`, `Daemon#branchUp`, `readBranchNow`, the restart case at `daemon-work-items.test.ts:409-428`, the traced case at `chain.test.ts:2061-2073` and `holdingShell` at `daemon-word.test.ts:1088-1090` (read). Five statements do not hold, and the build departs from the frame at each.

- **The watch's case stands in `daemon-word.test.ts`, not in `daemon.test.ts`.** `frame/design.md` *Scope* item 2, `frame/plan.md` *Phases* row 2 and the `check:` line of the rule `frame/design.md` *Rule changes* adds to `docs/architecture.md` name `daemon.test.ts`. The watch's cases and their world, `watched`, which stores a pull request and gives a stand-in for `gh`, stand in `daemon-word.test.ts` *the watch of an open pull request*, so the case joins that group. Judged against `skills/implement/SKILL.md` *2. Implement test-first*, "A new test starts from its group". The frame's three lines are the orchestrator's to fold (the hand-back names them).
- **Closing the daemon inside `traced`'s work brings the read of the branch after the rest into the trace.** That read runs `rev-parse --verify --quiet main^{commit}` in `Daemon#tookOf` (`commitNamed`), which the traced case's last expectation refused. Before, the case passed when that process came after `traced` had read its folder, and failed at the removal when it came during it (`trail/phases/phase-1.md`). The case now asks for no `symbolic-ref`, and for that read once, with a comment that names `tookOf`. It sets `commitPollMs` to ten minutes, so the hello's read is the only periodic one and comes before `traced` begins. #53 changes that line again (*Where this phase meets #53*).
- **More units than the frame's one case add behaviour, and each has a case.** The frame named one case, of the watch. The close also waits for the fetches, the queue, the measures and a restore's read, and `runProcess` takes a signal. `skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour* asks a case for each, so each has one in the group of what it waits for: `daemon-word.test.ts` *waits at its close for a rename of the branch under way …*, `daemon.test.ts` *waits at its close for the measure of a worktree under way …*, `daemon-work-items.test.ts` *leaves no fetch under way once the daemon has closed, and resolves its close once the fetch's git has exited* (an existing case, strengthened), `daemon-work-items.test.ts` *waits at its close for the read of the branch a restore asks for*, `worktrees.test.ts` *resolves its close once the fetch under way has ended …* and `pull-request.test.ts` *is ended by the signal its caller gives as by its limit …*.
- **The accounts' calls of the agent's CLI are not added to the close's waits.** `frame/design.md` *What each cause is* names `addAccount`, `removeAccount`, `signIn`, `changeAccount`, `refreshUsage`, `readLogin` and `endAdd` for this phase to read. `addAccount`, `readLogin` and `endAdd` run `claude auth status`, and `removeAccount` runs `claude auth logout`, in an account's folder under the run folder (`adapters/claude-accounts.ts#claudeLogins`, read), which *Scope* item 2's criterion reaches. `signIn` and `changeAccount` start or restart a pane, the person's process, and run no CLI of their own. The CLI's calls are not git and not `gh`, which the rule names, and `accounts.test.ts` *decides nothing of a folder the CLI is still asked of when the daemon closes …* pins a close that resolves while a status is still asked: a close that waited would hang that case. `refreshUsage` is already waited for, through `refreshStops`. `gaps.md` *Not done* holds the rest.
- **The requests of a client that run git or `gh` stand outside the frame's search.** The frame listed `grep -n 'void this\.'`. `Daemon#handle` runs its requests of a client as a `void` of a local function, which that search does not print. The search for them was `grep -n '^        void [a-zA-Z]*();' src/daemon/daemon.ts`, with the `case` above each line (executed), and it printed `listIssues`, `readIssue`, `searchIssues`, `planWorkItem`, `fetchBase`, `addRepository`, `readSignIn`, `planRecords`, `reverseDecision`, `markStepTaken`, `answerQuestions`, `planRename`, `archiveWorkItem`, `readLoss` and `readBackRecords`. `fetchBase` goes through `BaseFetches`, which the close now waits for. `reverseDecision`, `markStepTaken` and `answerQuestions` write through `words`, which the close already waits for. `readSignIn` asks the agent's CLI, as the accounts' calls below do. `archiveWorkItem` ends sessions and runs no git of its own. The others run `gh` or read git and are not waited for (`gaps.md` *Not done*). A `void` written another way does not print, so that list is a sample.

The other `void this.` calls the frame left to read (read, each against what it starts):

| Call | What it starts | Decision |
|---|---|---|
| `readAgentNotice` | the adapter's `notice`, which reads no repository, worktree or run folder | not waited for |
| `dropScratch` | an `fs.rm` of a headless session's scratch folder, by the daemon itself, no process | not waited for: a removal brings no file into a folder |
| `stopHeadless`, `stopGate` | the close stops every headless run and gate itself and waits for each stop | already waited for |
| `answerReadLists` | `readCommitsNow` and the watch's turn | both waited for |
| `readBranch` at the restore (`daemon.ts:1768` at `87899120`) | the read of the branch, and `branchUp` | goes through `readBranchNow`, whose reads the close waits for |

### What the build settled

- **The watch's calls of `gh` take the signal through their `GitHubCli`, not every call.** `Daemon#watchCli` gives `this.ending.signal` to `readPullRequest` and `findPullRequest` alone. The pull request stage's `gh` and push, and the issues' calls, take none: ending a `gh pr create` in the middle can open a pull request the store never holds, and `frame/design.md` *Scope* item 2 names the watch. `ghCall` passes the signal on; `pushBranch` and `issues.ts` do not read it.
- **A step queued after the close starts nothing, by one place.** `Daemon#queueChange` queues every step of `changing`: the creation, the setup of the records, the removals of a repository and of a work item, the rename of a branch, a run of the setup, a resumed chain, a start of the chain, the judgment of the route and `branchUp`. A step whose turn comes after the close is skipped and its promise resolves. So the close waits for `this.changing` once, after its other waits, and then for `this.measuring`, whose steps already returned after the close (`measureWorktree`).
- **`BaseFetches#close` waits for every call of `fetch` asked before it, the read of the ref before the fetch among them**, and `fetch` after the close is refused before it runs git. A call that read its ref before the close still reads it again after the fetch is ended, and the close waits for those reads.
- **`frame/questions.md` Q4 is answered by the work.** A second close resolves: every case that closes its daemon inside the case is closed again by the file's cleanup, the traced case, the rename's and the measure's among them, and each passed (executed, the runs below). `runProcess` took no signal before this phase, so `this.ending` alone did not end a `gh` call; with the signal it does, as the watch's case shows. The orchestrator writes Q4's Status cell.
- **A creation under way at the close starts its pane after the close has signalled the panes** (`Daemon#startSession` reads no close, read). The close now waits for the creation, and the pane it starts is one the close does not signal. It is a defect of the close found while reading the queue's steps, outside *Scope* item 2's processes of git and `gh`, and `gaps.md` *Not done* names it for the orchestrator to file.
- **`holdingShell`'s cleanup** reads the `pid-<pane>.txt` files its shells wrote, waits for them with `test/built-app.ts#untilGone`, throws naming the shells still running after 5 s, and then removes the folder once through `removeFolder`. `daemon-word.test.ts` now imports `test/built-app.ts`, so phase 5's list of the unit-layer files that read `test/built-app.ts` (`frame/plan.md` *Phases* row 5) holds `daemon-word.test.ts` too.
- **The stand-in for `gh` notes a held call's process id in `held-<n>`**, which it left empty before, and `GhStandIn#heldBy` reads it. No case read that file's text (`git grep -n 'held-' -- apps/desktop/test`, executed).
- `gaps.md` *Not done*'s line on the retry of `daemon-word.test.ts:1090` went, since *Scope* item 7 took it, and the row of the restart case in *Not verified* is closed by *Scope* item 6.

### The cases, seen red, and the mutations

The new cases were run against the old close, with the three source files of `src/daemon/` set to `87899120`'s and the tests of `825f331e` in place, whose line numbers these are (executed, each with `node scripts/test-in-electron.mjs <file> -t '<name>'`):

- the watch's case failed at `daemon-word.test.ts:923`, `expect(runs(pid!)).toBe(false)`: the held call's process ran after the close;
- the rename's case failed at `daemon-word.test.ts:197`, `expect(closed).toBe(false)`;
- the measure's case failed at `daemon.test.ts:3032`, `expect(closed).toBe(false)`;
- the fetch's case of `worktrees.test.ts` failed at `:692`, "expected undefined to be 'kept'": the close resolved before the fetch ended.

`agentic mutate <file> --replace '<old>' '<new>' --tests '<command>'`, from `apps/desktop`, at `4baf353c`, and at `58dbd01c` for the three that ran again, one command each (executed). The line numbers are those of the tree each ran on; `58dbd01c` moved the restore's case to `:2901`, and kept the others. A run that ended in a timeout is red by the case's bound and not by an assertion, and is named so:

| Break | Cases | Verdict, and the line that failed |
|---|---|---|
| `runProcess` takes no listener of the signal | `pull-request.test.ts` *is ended by the signal its caller gives …* | red, the case's 20 s bound at `:220` |
| `runProcess` starts a command after the signal fired | the same | red, the case's 20 s bound at `:220` |
| `ghCall` does not pass the signal on | the watch's case | red, the case's 20 s bound at `daemon-word.test.ts:916` and the cleanup's |
| `watchCli` gives no signal | the watch's case | red, the case's 20 s bound at `:916` and the cleanup's |
| the close does not wait for `watching` | the watch's case | red at `daemon-word.test.ts:926`, `runs(pid!)` |
| the close does not wait for the fetches | `daemon-work-items.test.ts` *leaves no fetch under way …* | red at `:1513`, `existsSync(exited)`. The first run of this break, before that case was strengthened, read `SURVIVED` over the cases of `daemon-word.test.ts`, `daemon.test.ts` and `daemon-work-items.test.ts` whose names hold "at its close" |
| the close does not wait for `changing` | the rename's case | red at `daemon-word.test.ts:200`, `closed` |
| the close does not wait for `measuring` | the measure's case | red at `daemon.test.ts:3032`, `closed` |
| `queueChange` runs a step after the close | the rename's case | red at `daemon-word.test.ts:203`, "expected 'owlery/third-name' to be 'owlery/second-name'" |
| the restore reads the branch outside `readBranchNow` | `daemon-work-items.test.ts` *waits at its close for the read of the branch a restore asks for* | red at `:2890`, `closed` |
| `BaseFetches#fetch` runs after the close | `worktrees.test.ts` *resolves its close …* | red at `:693`, "promise resolved … instead of rejecting" |
| `BaseFetches#close` waits for nothing | the same | red at `:692`, "expected undefined to be 'kept'" |
| the traced case does not close its daemon in `traced`'s work | the traced case | red at `chain.test.ts:2077`, "expected [] to have a length of 1 but got +0" |
| `branchUp` stores `ownsBranch: taken` | the restart case | red at `daemon-work-items.test.ts:434`, the whole work item at the message that lists its branch |

Two first runs were refused, since their old text stood twice: `, ended: this.ending.signal };` and the traced case's `await stood.d.close();`. Each ran again with a wider old text, as the table gives. The timeouts left two stand-ins for `gh` running, each in the folder of the watch's world: they were stopped by the ids their `held-1` files hold, and their folders removed. Two other stand-ins of that kind, 11 and 13 hours old at the time, are none of this phase's and were left.

`holdingShell`'s wait was not mutated. It is a cleanup of the cases, and a break of it would show only where a shell's `end` came during the removal, which is no case's assertion.

### The runs of the phase

- The unit-layer files of the *Phase boundary* row: the files that start a daemon, by the plan's command, with each test file the phase changed and each that imports `src/daemon/github.ts`, `src/daemon/worktrees.ts` or `test/repositories.ts`, filtered to those whose first line is not `// layer: app`. The list was made from `git grep -l -F -e 'new Daemon(' -e 'from "./daemon-run"' -e 'from "./chain-run"' -e 'from "./chain-command-run"' -- test`, `git grep -l -e 'src/daemon/github"' -e 'src/daemon/worktrees"' -e 'from "./repositories"' -- test` and `git diff --name-only 87899120 HEAD -- test`. `node scripts/test-in-electron.mjs $(cat <list>)` at `58dbd01c`: 31 files and 1386 cases passed in 121.8 s, load `3.49` before and `13.35` after (executed).
- The built-app files of the same union, whose run `gaps.md` *Not verified* names: `approval-line.test.ts`, `daemon-restart.test.ts`, `decisions-and-questions.test.ts`, `inspection-sheet-view.test.ts`, `korean-input.test.ts`, `machine-dialog.test.ts`, `notification-click.test.ts`, `pane-session.test.ts`, `records-dialog.test.ts`, `role-bundle.test.ts`, `role-session.test.ts`, `screenshots.test.ts`, `terminal-basics.test.ts`, `theme-controls.test.ts`, `work-item-form.test.ts` and `work-item-menu.test.ts`. The built-app layer starts the app, whose daemon is built from `src/daemon/`, so the plan's run of `OWLERY_BACKGROUND=1 pnpm run test:app` is of the whole layer.
- `docs/testing.md` names no tree-wide test file: `grep -n -i -e 'tree-wide' -e 'whole tree' docs/testing.md` printed nothing (executed), so the set holds none.
- The changed files typechecked with `tsc --noEmit` and the compiler options of `apps/desktop/tsconfig.json` on the command line: exit 0 (executed). Once, at the first build, `npx tsc --noEmit -p tsconfig.json` ran over the whole project, which contract rule 2 leaves to the broad gate; it printed nothing, and its exit code was not read.
- From the repository's top level, `git grep -n -e maxRetries -e retryDelay -- apps/desktop` printed nothing and exited 1 (executed). At `f11acabe` it printed `apps/desktop/test/daemon-word.test.ts:1090` (the plan's row). No keep file goes with the search.
- `a32ffe44` edits `github.ts`'s module comment and `GhAnswer`'s docstring after `58dbd01c`'s runs, comments alone; the two files typechecked after (executed).

### #410's cases under load, against the new close

The script `under-load.sh` under the crafter's scratch is phase 1's, with a trap that ends its busy processes and frees the lock where it is interrupted. It held the machine's lock, started one `yes > /dev/null` for each of the Mac's 10 cores, ended them by their recorded ids after the last run, and ran each case alone 15 times as `node scripts/test-in-electron.mjs <file> -t '<name>'`. The load read `12.84` before the busy processes, `13.76` after 20 s of them, and `40.42` after the last run (executed). The tree was `58dbd01c`; the comment edits of `a32ffe44` were written while the runs went on, and change no code.

| Case | Phase 1 (old close): runs, failed | Phase 2 (new close): runs, failed |
|---|---|---|
| `daemon-work-items.test.ts` *lists after a restart the work items made before it …* | 15, 1: the first `ready` listed the branch | 15, 0 |
| `daemon.test.ts` *idle exit*, *sends in `ready` lists … while a chain runs …* | 15, 1: `gh/env-4` came during the removal | 15, 0 |
| `chain.test.ts` *reads where the worktree stands with one git process …* | 15, 5: a trace file came during the removal | 15, 0 |
| `remove-folder.test.ts` *throws once where a second process writes …* | 15, 0 | 15, 0 |

No run failed, so no removal named a late path under the new close. Fifteen runs show no failure in fifteen; the frequency phase 1 met for the restart case and the idle-exit case, one in fifteen, leaves that count short of a proof for those two, and the pull request's `check` and the broad gate are the later reads (`frame/questions.md` Q5).

### Where this phase meets #53

#53 (#486) stands on the release branch (`git show origin/release/v0.3.0:<path>`, read). `git merge-tree --write-tree --name-only HEAD origin/release/v0.3.0` exited 0 with no file in conflict (executed).

- **`Daemon#tookOf`.** #53 gives it `baseNamed` from the read of where the branch stands and drops its `commitNamed`, so the read of the branch after a chain's rest runs no `rev-parse --verify --quiet main^{commit}`. The traced case's expectation of that read once then fails with 0, and reads `toEqual([])` again after the merge. No line of the two changes meets, so the merge does not show it; `gaps.md` *Not verified* names it for the orchestrator at the merge.
- **The creation in `Daemon#handle`.** #53 rewrites the creation's step and adds `handOver` for several issues, inside the same step. This phase changes only the line that queues it (`queueChange(create)`), so the close waits for a hand-over of several issues as for one creation.
- **`branchUp`, `readBranchNow` and `close`.** #53 changes none of their lines (`git diff 137a110f origin/release/v0.3.0 -- apps/desktop/src/daemon/daemon.ts`, read). It adds no step of `this.changing` of its own.
- **The tests.** #53 changes the imports of `daemon-word.test.ts` at the lines beside this phase's import of `heldGit`, adds cases to `daemon-word.test.ts` *the commit of a person's word*, to `daemon-work-items.test.ts` *a work item made from an issue* and to `chain.test.ts`, and adds `request` to `repositories.ts#StoredPlace`. None of those hunks reaches the restart case, the traced case, `traced`'s docstring or `holdingShell`.
