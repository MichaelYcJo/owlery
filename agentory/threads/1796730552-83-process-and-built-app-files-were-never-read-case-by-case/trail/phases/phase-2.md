# Phase 2: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

## What this phase found

The phase started from `936c31ef`. Its build commit is `a7328771` (the moves of three files of the worktree and git group). No file under `apps/desktop/src` changed, and `apps/desktop/test/process-guard.ts` stands as `936c31ef` holds it.

**The frame holds (read).** `frame/design.md` *Scope* items 2 to 5, H1 to H3, A2 to A8, and `frame/plan.md` *Phases* row 2, were read against the tree at `936c31ef`, against `docs/testing.md` *The layers*, and against the `## Rule changes` of #1020's work item, whose directory the tree holds as `agentory/threads/1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0/`. Each of the 14 files *Scope* item 2 names for the group stands at its path with `// layer: process` as its first line. The phase meets no departure. G4's reading of `worktrees.test.ts`, which the frame left unverified until this phase, holds: its case "refuses a folder outside any git repository, and creates nothing" caught a start the guard refused, and A5 keeps it in its `process` file (the guard runs below).

**The guard runs of H1 (executed).** Each ran the 14 files as `936c31ef` holds them, each first line swapped from `// layer: process` to `// layer: logic` by a script that asserted each swap, and swapped back by the same script after the run. `git status --porcelain` printed nothing before and after each run. The command, in `apps/desktop`, was `node scripts/test-in-electron.mjs --reporter=json --outputFile=<scratch>/<name>.json test/commit-reads.test.ts test/diff-reads.test.ts test/hand-commit.test.ts test/hand-push.test.ts test/index-acts.test.ts test/merge-resolution.test.ts test/worktree-archive.test.ts test/worktree-bases.test.ts test/worktree-loss.test.ts test/worktree-repository.test.ts test/worktree-setup.test.ts test/worktree-snapshot.test.ts test/worktree-stands.test.ts test/worktrees.test.ts`. The loads are `sysctl -n vm.loadavg`'s 1-minute figure. The second run put `process-guard.ts` as `2918c077` holds it into the worktree by contract rule 22's scratch index form, and restored it from HEAD after the run.

| Run | `process-guard.ts` as at | Load before | Load after | Tests | Passed | Failed | Not run | Passed after a refused start |
|---|---|---|---|---|---|---|---|---|
| with the end of a case and its start (H3) | `936c31ef` | 6.94 | 6.94 | 218 | 7 | 211 | 0 | 0 |
| with no end of a case | `2918c077` | 5.76 | 5.45 | 218 | 8 | 210 | 0 | 1, `worktrees.test.ts` "refuses a folder outside any git repository, and creates nothing" |

The two runs' case statuses differ at that one case alone (`diff` of the two summaries). In the run with H3's guard it failed with the guard's sentence for `execFile`, thrown from the `afterEach` of `process-guard.ts` (its line 49), so its code caught the refusal and the end of the case failed it, as A1 states. Each other failing case failed with a throw of the guard that its code did not catch. No case of the group was left unrun, so no group's setup was refused. The groups of the seven passing cases, `slugFor`, `worktreesRoot`, *the repository of a folder* and `endedSetup`, have no `beforeAll` and no `afterAll`, and their files' `afterEach` runs cleanups alone, so no refusal outside a case passed unseen (H3's *Read by*). Each case's body was read whole, all 218, and each table below has a row for every case the run reports.

**The moves (executed).** The seven passing cases moved, each to a new `logic` file of its subject, and no other case passed under the guard. A count of the lines `git diff -U0` removed from the three `process` files, checked against the lines of the three new files, finds every removed line in a new file but the header comments and the import lines. So each body and each expected value is what it was, and no comment inside a body changed. `pnpm exec tsc --noEmit --noUnusedLocals` names no unused name in the six files. `homedir`, `slugFor` and `worktreesRoot` left the imports of `worktrees.test.ts`, `mainCheckout` those of `worktree-repository.test.ts`, and `endedSetup` those of `worktree-setup.test.ts`.

**The choices of the row *left to the build* (read).** Readers: the framer's fold, which reads each file a case joined in its row's `Grounds`, and the proofer.
- New `logic` files: `worktrees-folder`, `worktree-main-checkout` and `worktree-setup-end`, each `apps/desktop/test/<name>.test.ts`. No `logic` file of the subject of `src/daemon/worktrees.ts`, `src/daemon/worktree-repository.ts` or `src/daemon/worktree-setup.ts` stood, so each case joined a new one. `worktree-ports.test.ts` is a `logic` file of another module, `src/daemon/worktree-ports.ts`.
- The moved case of `worktree-main-checkout.test.ts` keeps its group's name, *the repository of a folder*, so the case's full name is the one it had. The other two files keep their groups' names, `slugFor`, `worktreesRoot` and `endedSetup`.
- No helper is shared. The moved cases call their function with values and use no helper of the files they left.
- `worktree-setup.test.ts` opened with no header comment. It now has one, which names what its cases cover and where the end of a setup stands, as the header comments of `worktrees.test.ts` and `worktree-repository.test.ts` now name the files their moved cases joined. `scripts/suite-reads.mjs` is unchanged, since no moved case reaches a path of the repository.

**Cases that start git only to reach a function that decides from values or files (read).** *Scope*'s Out names such a case for an issue the orchestrator files. Each is sorted `function now` and stays, and its row says so. In each, the function decides before it starts any process, and the case starts git only to build its temporary repository, or to read that nothing changed:
- `hand-commit.test.ts` "refuses an empty message" and "refuses a message of white space": `commitStaged` refuses a message that trims to nothing at its first check, before it starts git (`src/daemon/hand-commit.ts`).
- `diff-reads.test.ts` "refuses to read the sources of a worktree that is gone": `sourceFiles`, `sourceFile` and `fileAtCommit` refuse a folder `existsSync` does not find.
- `worktree-snapshot.test.ts` "refuses a worktree that is gone" and "starts no git where the signal has aborted": `snapshotWorktree` checks the folder and the signal before its first git.
- `worktree-setup.test.ts` "reads a .worktreesetup that holds only white space", "gives no setup for a repository that names" and "gives a failed setup that says why": `readSetup` reads two files, and `beginSetup` reaches no copy, so no git, where neither file asks one.

**File sizes (read).** `worktrees.test.ts` holds 592 lines, `worktree-setup.test.ts` 486 and `worktree-repository.test.ts` 116; each new file holds under 40.

**The duplicates this read met (read).** None. The refusals of a folder outside any repository in `worktrees.test.ts` and `worktree-repository.test.ts` call two functions, `createWorktree` and `repositoryOf`, and the store's loss in `worktree-archive.test.ts` reads `readLoss` with a store, which no case of `worktree-loss.test.ts` gives. No case was compared against every other case of the suite, which is #1045's method.

**Runs of the phase (executed).** Each ran through the launcher, `node scripts/test-in-electron.mjs` in `apps/desktop`, at `a7328771`.
- `node apps/desktop/scripts/tests-reading.mjs` over the six paths the phase changed lists `citations`, `file-sizes`, `worktree-main-checkout`, `worktree-repository`, `worktree-setup-end`, `worktree-setup`, `worktrees-folder` and `worktrees`, each `apps/desktop/test/<name>.test.ts`. They ran together under a load of 16.31 before and 16.32 after: 8 files and 102 tests passed.
- `--project=logic` over the three new files: 3 files and 7 tests passed under `logic`, the longest file 0.1 s of the 5 s budget, so A8 holds for this run.
- `--project=process` over the three parted files: 3 files and 71 tests passed under `process`, the longest 6.3 s.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- No slowed run: no case of a `process` file changed, and the phase only took cases out of three of them (`docs/testing.md` *The runs of a work item* owes the slowed run for a changed case of `process`).
- No `agentic mutate` run: the phase moves cases and adds no behaviour (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row of names or places).

**H1, the sorting record of each case of the worktree and git group (read).**

### `apps/desktop/test/worktree-archive.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads what the archive would keep and leave | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#readArchive` | It reads a worktree's changes through git's status in a temporary repository, and compares git's status before and after. |
| leaves out only a folder git lists whole | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#readArchive` | Its fact is how git lists an ignored folder that holds no tracked file. |
| keeps the files, the staged state and the | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#keepInStore` | It keeps a worktree in a store, removes it with git, restores it and compares git's status and staged diff. |
| says why a folder cannot be removed | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#readArchive` | Each refusal stands on what git says of a locked worktree, a merge, a conflict and a submodule it makes. |
| plans a restore that the folder's path or | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#planRestore` | It needs a branch checked out by git in another worktree, and a tip git moved. |
| makes the branch again at the archived commit | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | It needs git to prune the commit, so the store's bundle gives it back. |
| blocks the restore where the archived commit stands | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#planRestore` | It needs git to prune a commit no branch and no bundle holds. |
| keeps the work where git refuses the removal | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#removeArchived` | It needs a stand-in git that refuses `worktree remove`, and the real git for each other command. |
| takes git's refusal of a worktree locked after | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#removeArchived` | Its fact is git's own refusal of a locked worktree. |
| removes a store's manifest before the rest of | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | It restores a worktree with git before the removal of the store is cut. |
| names in a delete's loss what a store | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#readLoss` | It reads the commits git holds of the archived branch, before and after a prune. |
| keeps the store of a restore that failed | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | It needs git to put the worktree back before a kept file fails the restore. |
| finds at a start a store the daemon's | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#recoverStores` | It needs git to list and remove the worktree a cut removal left. |
| keeps the store of a restore the daemon's | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#recoverStores` | It needs a worktree git added back before the cut. |
| leaves a worktree someone made at the folder | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#planRestore` | It needs a person's worktree that git added at the folder. |
| gives back a file added with `git add | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | Its fact is what `git status` prints of an intent-to-add entry after the restore. |
| gives back each intent-to-add entry as the path | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | Its fact is how git adds a path with brackets and an ignored path with intent to add. |
| restores where git still lists a worktree at | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | It needs git to list a worktree whose folder is gone. |
| refuses to write a staged entry whose bytes | function now | process | `apps/desktop/src/daemon/worktree-archive.ts#restoreFromStore` | It hashes the store's bytes against the object the index held, through git. |

### `apps/desktop/test/worktree-bases.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| starts a work item from a remote's branch | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs git to fetch the remote's branch from a clone's origin. |
| asks no remote for a local base, a | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#fetchBase` | It reads the clone's refs with git before and after. |
| moves the one ref of the remote's branch | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#fetchBase` | Its fact is which refs git's fetch moves. |
| reads the remote of a base as the | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#fetchBase` | It needs git to fetch from a remote whose name opens with another remote's. |
| keeps the clone's commit where the remote cannot | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#fetchBase` | Its fact is git's first line where the remote's folder is gone. |
| gives no time where the clone's ref never | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#fetchBase` | It needs git's refusals of a deleted branch and of a remote the clone lacks. |
| runs the fetch with GIT_TERMINAL_PROMPT=0, so git asks | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#fetchBase` | Its fact is the variable the started git runs with, which a stand-in git notes. |
| gives up a remote that does not answer | running system | process | - | Its fact is the end of the process git started for a remote that does not answer, after a wait. |
| ends a fetch once git has exited, by | running system | process | - | Its fact is git's exit while a process its transport left holds the pipe. |
| signals no process group where a fetch is | running system | process | - | Its fact is the signals sent to a process group after git exits. |
| keeps a fetch's result for a creation while | function now | process | `apps/desktop/src/daemon/worktree-bases.ts#BaseFetches` | It needs git to fetch from a clone's origin under a clock the case gives. |
| starts one fetch for two who ask for | running system | process | - | Its fact is one start of a stand-in remote for two asks, and its end at the keeper's close. |
| resolves its close once the fetch under way | running system | process | - | Its fact is the order of the fetch's end and the close, with a stand-in remote. |

### `apps/desktop/test/worktree-loss.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names the branch, the folder, the one commit | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#readLoss` | It reads with git the commits no other ref holds, a tag, a push and a detached commit. |
| names no branch where the delete removes none | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#readLoss` | It needs detached worktrees git adds, and their commits. |
| says why a delete cannot run: the branch | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#readLoss` | Each refusal stands on a lock and a checkout git makes. |
| gives a stamp that stays while nothing changes | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#readLoss` | Its stamp reads what git's status lists of 502 untracked files. |
| names no branch that is gone, names a | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#readLoss` | It needs git's list of worktrees after a prune, and a repository git cannot read. |
| removes a worktree that holds nothing but ignored | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#removeWorktree` | Its fact is git's removal of a worktree and its refusal in git's words. |
| takes a worktree whose folder was removed by | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#removeWorktree` | It needs git's list of worktrees. |
| finds a worktree whose folder a work item | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#removeWorktree` | Its fact is that git lists a worktree by the folder a link leads to. |
| removes the local branch though no other branch | function now | process | `apps/desktop/src/daemon/worktree-loss.ts#removeBranch` | It reads the refs of a clone and its origin with git. |

### `apps/desktop/test/worktree-repository.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the main checkout as the first worktree | function now | logic | `apps/desktop/src/daemon/worktree-repository.ts#mainCheckout` | It joined `apps/desktop/test/worktree-main-checkout.test.ts`: it reads the text of git's list given as a value and starts nothing, and it passed under the guard of `logic` with the case's end. |
| is the top-level folder of the main checkout | function now | process | `apps/desktop/src/daemon/worktree-repository.ts#repositoryOf` | It needs a linked worktree git adds. |
| is the checkout's folder where git keeps the | function now | process | `apps/desktop/src/daemon/worktree-repository.ts#repositoryOf` | It needs a submodule and a separate git directory that git makes. |
| refuses a folder outside any repository with the | function now | process | `apps/desktop/src/daemon/worktree-repository.ts#repositoryOf` | Its refusals stand on what git answers for a plain folder and a bare repository. |
| waits two seconds in all at the daemon's | running system | process | - | Its fact is the time a read waits for a stand-in git that does not answer. |
| puts a work item created in a linked | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a linked worktree git adds, and creates a worktree with git. |

### `apps/desktop/test/worktree-setup.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| says whether .worktreeinclude stands as a file and | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#readSetup` | Its fact holds whether git tracks the two files, so it commits them with git. |
| reads a .worktreesetup that holds only white space | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#readSetup` | `readSetup` reads two files and starts no process, and the case starts git only to build its repository: a case *Scope*'s Out names. |
| copies from the main checkout each path a | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing of the ignored paths. |
| lists 500 of the paths it copied and | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing of 501 ignored paths and a second worktree git adds. |
| copies a link as a link with the | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing and the `cp` the copy starts. |
| writes nothing through a link the worktree's branch | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs a link the branch tracks, which git commits. |
| clones each path with cp -c -R -P | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | Its fact is the arguments of the clone program the copy starts. |
| shows git nothing of a copy before it | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | Its fact is what git's status prints while each clone runs. |
| clones a path whose folders the worktree lacks | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs the clone program the copy starts. |
| copies a path with Node's copy where its | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs a clone program that fails, and a `cp` that cannot start. |
| lists a path it could not copy with | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing, and the copy's error for an unreadable file. |
| leaves nothing of a path it could not | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing and the `cp` the copy starts. |
| names in a failed path's error the staging | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing, and reads git's status of the staging folder. |
| removes the staging folders a stopped copy left | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing of the ignored paths. |
| leaves a link of a staging folder's name | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing of the ignored paths. |
| removes the copy in a staging folder before | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing, and reads git's status of the staging folders. |
| leaves a path that came to stand in | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs a clone program that writes the path and fails. |
| copies a file where the worktree's volume makes | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | It needs git's listing and the worktrees git adds. |
| gives the failure of git's command as the | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` | Its fact is git's failure in a folder that is no repository. |
| gives no setup for a repository that names | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#beginSetup` | `beginSetup` reads two files and starts no process where neither file stands, and the case starts git only to build its repository and to read that nothing was copied: a case *Scope*'s Out names. |
| gives a running setup where the command shown | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#beginSetup` | It needs the copy's git listing, which `.worktreeinclude` asks. |
| runs no command but the one shown | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#beginSetup` | It needs the copy's git listing, which `.worktreeinclude` asks. |
| gives a failed setup that says why where | function now | process | `apps/desktop/src/daemon/worktree-setup.ts#beginSetup` | `beginSetup` fails at the read of `.worktreesetup` before any copy, and the case starts git only to build its repository: a case *Scope*'s Out names. |
| succeeds where the command exited with 0 | function now | logic | `apps/desktop/src/daemon/worktree-setup.ts#endedSetup` | It joined `apps/desktop/test/worktree-setup-end.test.ts`: it gives a running setup and an end as values and starts nothing, and it passed under the guard of `logic` with the case's end. |

### `apps/desktop/test/worktree-snapshot.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes the tree of every file of a | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | Its fact is the tree git writes, and git's status and index before and after. |
| writes the same tree for the same files | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | It compares the trees git writes. |
| makes the index folder where it stands nowhere | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | It needs the snapshot's git, which writes through the index folder. |
| writes the tree of a repository whose index | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | It needs a repository git has just made, with no index. |
| ends the git under way where its signal | running system | process | - | Its fact is the end of a held git at the abort. |
| ends with the git under way every process | running system | process | - | Its fact is the end of a clean filter's process group at SIGTERM. |
| ends with the git under way the long-running | running system | process | - | Its fact is the end of a long-running filter and the process it started. |
| ends with the git under way the fsmonitor | running system | process | - | Its fact is the end of an fsmonitor hook and the process it started. |
| ends at SIGKILL, after the grace, the processes | running system | process | - | Its fact is a SIGKILL after the grace to processes that ignore SIGTERM. |
| refuses once git exited where a process git | running system | process | - | Its fact is the refusal after a process outside git's group holds a pipe. |
| starts no git where the signal has aborted | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | `snapshotWorktree` reads the aborted signal before its first git, and the case starts git only to build its repository: a case *Scope*'s Out names. |
| refuses a git that a signal ended | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | It needs a stand-in git that a signal ends. |
| refuses a git that exited with a code | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | It needs a stand-in git that exits with 3. |
| refuses with the system's words where git cannot | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | Its fact is the system's error for a start of git that finds none on the PATH. |
| refuses a worktree that is gone with a | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | `snapshotWorktree` refuses a folder `existsSync` does not find, and the case starts git only to build its repository: a case *Scope*'s Out names. |
| refuses with git's words where git cannot write | function now | process | `apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree` | Its fact is git's words for an index it cannot read. |

### `apps/desktop/test/worktree-stands.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits the paths given together and nothing else | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` | Its fact is the commit git makes, and git's status after it. |
| writes two trailers as the two lines of | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` | It reads back with git each trailer by its key. |
| commits one path alone, and of two paths | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` | It needs the commits git makes and the paths git finds changed. |
| throws why the worktree takes no commit, on | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` | It needs git to read the branch the worktree stands on. |
| throws git's words and takes every path out | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` | Its fact is git's words for a missing path and for a hook that refuses. |
| ends a commit whose pre-commit hook never ends | running system | process | - | Its fact is the end of a hook and of a clean filter at the limit, and that their processes are gone. |
| ends a commit whose pre-commit hook ignores SIGTERM | running system | process | - | Its fact is the SIGKILL to the group after the grace. |
| ends a commit whose pipe a process in | running system | process | - | Its fact is the end of a commit while a process in its own session holds the pipe. |
| keeps a commit that was made before it | running system | process | - | Its fact is the commit that stands after a post-commit hook that never ends. |
| ends the commit under way where the caller's | running system | process | - | Its fact is the end of a commit at the caller's signal, and no start where it fired before. |
| reads where a worktree stands as the commands | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | It compares the read against what git's own commands print. |
| reads what is under way in a linked | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#whyNoCommit` | It needs a linked worktree and the marks of each operation at git's paths. |
| asks the commands of today where one process | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | It needs an unborn branch and git's words in a folder that is gone. |
| reads where a worktree stands, and why it | function now | process | `apps/desktop/src/daemon/worktree-stands.ts#standsAt` | Its fact is the count of git processes the reads start. |

### `apps/desktop/test/worktrees.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lower-cases the title and turns each run of | function now | logic | `apps/desktop/src/daemon/worktrees.ts#slugFor` | It joined `apps/desktop/test/worktrees-folder.test.ts`: it calls `slugFor` with titles and starts nothing, and it passed under the guard of `logic` with the case's end. |
| trims the dashes at both ends | function now | logic | `apps/desktop/src/daemon/worktrees.ts#slugFor` | It joined `apps/desktop/test/worktrees-folder.test.ts`: the same call, and it passed under the guard of `logic` with the case's end. |
| cuts the slug to 40 characters | function now | logic | `apps/desktop/src/daemon/worktrees.ts#slugFor` | It joined `apps/desktop/test/worktrees-folder.test.ts`: the same call, and it passed under the guard of `logic` with the case's end. |
| leaves nothing of a title with no letter | function now | logic | `apps/desktop/src/daemon/worktrees.ts#slugFor` | It joined `apps/desktop/test/worktrees-folder.test.ts`: the same call, and it passed under the guard of `logic` with the case's end. |
| is OWLERY_WORKTREES when set | function now | logic | `apps/desktop/src/daemon/worktrees.ts#worktreesRoot` | It joined `apps/desktop/test/worktrees-folder.test.ts`: it calls `worktreesRoot` with environments given as values, and it passed under the guard of `logic` with the case's end. |
| checks out a worktree in <root>/<repo name>/<slug> detached | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | Its fact is the detached worktree git checks out, and the branches git lists. |
| gives no base branch, and starts at the | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a repository with no branch, which git makes. |
| starts at the branch a base names, slashes | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a branch and a tag of one name, which git makes. |
| names the folder by the title's slug | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It creates six worktrees with git and reads the branches git lists. |
| starts a work item no base was sent | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a clone and its remote's branch. |
| is the branch a remote's HEAD names | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It reads the remotes' HEADs git holds. |
| gives in a plan the default branch | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It reads the remotes' HEADs git holds. |
| is, where no remote's HEAD names one, a | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It reads git's configuration and the remotes' branches. |
| is, where no remote holds one, the local | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It reads git's configuration and the local branches. |
| is no remote's branch whose name a local | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It needs a local branch named as a remote's, which git makes. |
| is no local branch that names another ref | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It needs a symbolic branch, which git makes. |
| is read with three git processes | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | Its fact is the git processes a plan starts. |
| takes the repository's top-level folder when given a | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs git to name the top-level folder. |
| keeps two work items of one repository apart | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs two worktrees git checks out. |
| appends -2, then -3, to the folder of | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It creates three worktrees with git. |
| takes the name of a branch that exists | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a branch git makes, and creates a worktree with git. |
| skips a name whose folder exists | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It creates a worktree with git. |
| checks out a local branch as it stands | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | Its fact is the branch git checks out and the commit it shares with the base. |
| starts from the branch's tip where it shares | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs an orphan branch git makes. |
| checks out a remote's branch, fetched first, as | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs git to fetch and track the remote's branch. |
| checks out the local branch of a remote's | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a clone's local and remote branches. |
| refuses a branch a worktree has checked out | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs the worktrees git lists with their branches. |
| refuses a name that is no branch of | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It needs a tag git makes. |
| removes the local branch it made for a | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | Its fact is git's refusal of a folder it still has registered. |
| names in its plan the branch a making | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It needs the worktrees git lists with their branches. |
| refuses a folder outside any git repository | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | It caught the guard's refusal of `execFile`: the end of the case failed it under the guard of `logic`, and without that end it passed. Its refusal is git's answer for a folder outside any repository, so it stays, as A5 states. |
| refuses a folder that does not exist | function now | process | `apps/desktop/src/daemon/worktrees.ts#createWorktree` | Its refusal is git's answer for a missing folder (`worktree-repository.ts#mainOf`). |
| is the default base of a plan and | function now | process | `apps/desktop/src/daemon/worktrees.ts#planWorktree` | It needs branches git lists, before and after a deletion. |
| plans owlery/<slug of the name> for a branch | function now | process | `apps/desktop/src/daemon/worktrees.ts#planBranchRename` | It reads the branches and the remote git holds. |
| says that a name which leaves no slug | function now | process | `apps/desktop/src/daemon/worktrees.ts#planBranchRename` | It needs two work items' branches, which git makes. |
| says that a branch with an upstream keeps | function now | process | `apps/desktop/src/daemon/worktrees.ts#planBranchRename` | It needs an upstream and a remote's branch, which a push makes. |
| says that a branch which is gone cannot | function now | process | `apps/desktop/src/daemon/worktrees.ts#planBranchRename` | It needs git to find no branch. |
| says that a branch Owlery did not make | function now | process | `apps/desktop/src/daemon/worktrees.ts#planBranchRename` | It needs a work item's branch git makes. |
| renames the branch while its worktree has it | function now | process | `apps/desktop/src/daemon/worktrees.ts#renameBranch` | Its fact is git's rename of a checked-out branch. |
| refuses a rename onto a branch that exists | function now | process | `apps/desktop/src/daemon/worktrees.ts#renameBranch` | Its fact is git's own sentence. |
| names the branch owlery/<slug of the title>, owlery/<slug | function now | process | `apps/desktop/src/daemon/worktrees.ts#branchName` | It reads the local branches git holds. |
| says what a worktree with no branch holds | function now | process | `apps/desktop/src/daemon/worktrees.ts#headStands` | It needs the commits, tags, branches and pushes git makes. |
| gives no commit for a worktree detached at | function now | process | `apps/desktop/src/daemon/worktrees.ts#headStands` | It needs a base branch git deletes. |
| makes the branch at the commit the worktree's | function now | process | `apps/desktop/src/daemon/worktrees.ts#makeBranch` | Its fact is the branch git makes and switches to. |
| refuses with git's words where a rebase is | function now | process | `apps/desktop/src/daemon/worktrees.ts#makeBranch` | Its fact is git's words. |
| moves the branch on to a commit made | function now | process | `apps/desktop/src/daemon/worktrees.ts#makeBranch` | It needs a stand-in git whose switch lets a commit land in between. |
| leaves the branch where a commit landed on | function now | process | `apps/desktop/src/daemon/worktrees.ts#makeBranch` | It needs a stand-in git that commits after its switch. |
| plans the branch a rename makes for a | function now | process | `apps/desktop/src/daemon/worktrees.ts#planBranchMaking` | It needs the marks and branches git makes in the worktree. |

### `apps/desktop/test/hand-commit.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits what is staged alone, with the message | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | Its fact is the commit git makes and the message git cleans. |
| takes its author and committer from the .gitconfig | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | Its fact is the identity git reads and the hook git runs. |
| refuses an empty message | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | `commitStaged` refuses the message before it starts git, and the case starts git only to build its worktree and to read that nothing changed: a case *Scope*'s Out names. |
| refuses a message of white space | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | The same refusal: a case *Scope*'s Out names. |
| refuses an index that holds nothing to commit | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | It needs git to read the index. |
| refuses an index that holds a path the | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | It needs git to read the ignore rules and the index. |
| commits the removal of a path the ignore | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | Its fact is the commit git makes. |
| gives git's output where a failing pre-commit hook | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | Its fact is git's output with the hook's line. |
| gives git's output where a failing commit-msg hook | function now | process | `apps/desktop/src/daemon/hand-commit.ts#commitStaged` | Its fact is git's output with the hook's line. |
| ends a hook that runs past the bound | running system | process | - | Its fact is the end of git at the bound while a hook holds it. |
| ends git where its signal fires while a | running system | process | - | Its fact is the end of git at the signal while a hook holds it. |

### `apps/desktop/test/hand-push.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pushes the branch's tip to origin, then says | function now | process | `apps/desktop/src/daemon/hand-push.ts#pushWorkItem` | Its fact is the push git makes to the clone's origin. |
| runs with the environment it is given and | function now | process | `apps/desktop/src/daemon/hand-push.ts#pushWorkItem` | Its fact is the variable a pre-push hook reads. |
| gives git's whole output where the remote refuses | function now | process | `apps/desktop/src/daemon/hand-push.ts#pushWorkItem` | Its fact is git's refusal of a push that is no fast-forward. |
| refuses a branch whose commit since it left | function now | process | `apps/desktop/src/daemon/hand-push.ts#pushWorkItem` | It needs git to read the branch's commits and the ignore rules. |
| reads the branch's commits from the commit it | function now | process | `apps/desktop/src/daemon/hand-push.ts#pushWorkItem` | It needs a merge of the base, and the push git makes. |
| ends a push past its bound and says | running system | process | - | Its fact is the end of a push at the bound and at a signal, while a hook holds it. |
| refuses a branch that is gone, a work | function now | process | `apps/desktop/src/daemon/hand-push.ts#pushWorkItem` | It needs git to find no branch and no remote. |

### `apps/desktop/test/commit-reads.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives each value of the trailer the commits | function now | process | `apps/desktop/src/daemon/commit-reads.ts#trailerValues` | It reads the trailers of commits git makes. |
| reads no trailer of a commit that a merge | function now | process | `apps/desktop/src/daemon/commit-reads.ts#trailerValues` | It needs a merge git makes. |
| reads no trailer of a commit that a branch named as outside | function now | process | `apps/desktop/src/daemon/commit-reads.ts#trailerValues` | It needs a fast-forward and a rebase git makes. |
| names the merge of another work item's branch | function now | process | `apps/desktop/src/daemon/commit-reads.ts#takenWork` | It needs the merges of branches git makes. |
| names nothing the check passes | function now | process | `apps/desktop/src/daemon/commit-reads.ts#takenWork` | It needs the merges, authors and trailers of commits git makes. |
| still names the merge after the other work | function now | process | `apps/desktop/src/daemon/commit-reads.ts#takenWork` | It needs a squash merge git makes. |
| names the taken commit itself where a branch | function now | process | `apps/desktop/src/daemon/commit-reads.ts#takenWork` | It needs a fast-forward git makes. |
| gives the head whole, the commit a name | function now | process | `apps/desktop/src/daemon/commit-reads.ts#commitNamed` | It needs git to read each name. |
| gives each name the commit it names, whole | function now | process | `apps/desktop/src/daemon/commit-reads.ts#commitsNamed` | Its fact is the one git process the read starts. |
| throws git's words where git refuses the folder | function now | process | `apps/desktop/src/daemon/commit-reads.ts#commitsNamed` | Its fact is git's refusal of a folder that is no repository. |
| asks git each question about a base once | function now | process | `apps/desktop/src/daemon/commit-reads.ts#readsAt` | Its fact is the git processes the reads start. |
| says whether one commit holds another | function now | process | `apps/desktop/src/daemon/commit-reads.ts#holdsCommit` | It needs git's ancestry of commits. |
| lists each path with a change no commit | function now | process | `apps/desktop/src/daemon/commit-reads.ts#uncommittedPaths` | It needs git's status. |
| lists the paths one commit changed | function now | process | `apps/desktop/src/daemon/commit-reads.ts#pathsOfCommit` | It needs a merge and a root commit git makes. |
| lists the paths the commits after one commit | function now | process | `apps/desktop/src/daemon/commit-reads.ts#diffBetween` | It needs git's diff between commits. |
| gives the paths at which the trees of | function now | process | `apps/desktop/src/daemon/commit-reads.ts#pathsBetween` | It needs a merge, a move and a removal git makes. |
| lists the paths of the branch's own commits | function now | process | `apps/desktop/src/daemon/commit-reads.ts#pathsOfCommits` | It needs a merge of the base git makes. |
| lists the commits of the branch's own after | function now | process | `apps/desktop/src/daemon/commit-reads.ts#commitsOutside` | It needs git's history of a merged branch. |
| lists a commit of a side line whose | function now | process | `apps/desktop/src/daemon/commit-reads.ts#commitsOutside` | Its fact is the history walk git does over a merge. |
| gives where a merge of the base after | function now | process | `apps/desktop/src/daemon/commit-reads.ts#pathsSinceCleared` | It needs merges git makes with several strategies, and git's remerge. |
| gives a file's text as a commit holds | function now | process | `apps/desktop/src/daemon/commit-reads.ts#fileAt` | It needs git to read a file and a folder at a commit. |
| names an ignored file the branch's head commit | function now | process | `apps/desktop/src/daemon/commit-reads.ts#ignoredSent` | It needs a commit of a file git ignores. |
| names an ignored file that a merge commit | function now | process | `apps/desktop/src/daemon/commit-reads.ts#ignoredSent` | It needs a merge git makes. |
| names an ignored path that a commit turns | function now | process | `apps/desktop/src/daemon/commit-reads.ts#ignoredSent` | It needs a link and a file git commits at one path. |
| names no ignored file that a merge of | function now | process | `apps/desktop/src/daemon/commit-reads.ts#ignoredSent` | It needs a merge of the base git makes. |

### `apps/desktop/test/diff-reads.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists the branch's files since the commit its | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | It needs a merge of the base and git's diff. |
| lists the staged change alone as staged | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | It needs git's index and diff. |
| reads a commit by its hash, whole or | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | It needs git to read hashes, branches and tags. |
| refuses a list of more files than its | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | It needs git's list of changed files. |
| lists a source whose files' patches pass the | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | Its fact is the bound on what git prints. |
| refuses to read the sources of a worktree | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | `sourceFiles`, `sourceFile` and `fileAtCommit` refuse a folder `existsSync` does not find, and the case starts git only to build its worktree: a case *Scope*'s Out names. |
| reads a file's hunks as git prints them | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFile` | It needs git's diff of a commit. |
| says a file whose diff passes the bound | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFile` | It needs git's diff and list of a large file. |
| reads a file's hunks with three lines of | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFile` | Its fact holds against git's configuration of the diff. |
| reads an untracked file's list entry and hunks | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFile` | It compares the read against git's own after an intent to add. |
| takes each kind of change as one of | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFiles` | It needs a submodule, a conflict and a nested repository, which git makes. |
| reads a path that holds a space, a | function now | process | `apps/desktop/src/daemon/diff-reads.ts#sourceFile` | It needs git's quoting and order of paths. |
| reads a file's text as a commit holds | function now | process | `apps/desktop/src/daemon/diff-reads.ts#fileAtCommit` | It needs git to read a file at a commit. |

### `apps/desktop/test/index-acts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stages one hunk of two, so the index | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | Its fact is the index git holds after each act. |
| stages and unstages a hunk whose last line | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | It compares the hunk's text against git's diff, and reads git's status. |
| stages a whole file of each kind as | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | Its fact is git's status after each act. |
| stages the one hunk of an untracked file | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | It needs git's index entry of a link. |
| refuses a hunk the file no longer holds | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | It reads the file's hunks again through git before it refuses. |
| refuses to stage a path the ignore rules | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | It needs git to read the ignore rules. |
| refuses an unmerged path, whose whole-file act would | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | It needs an unmerged index and a nested repository, which git makes. |
| stages a registered submodule whole by moving its | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | It needs a submodule git registers. |
| stages the removal alone of a tracked file | function now | process | `apps/desktop/src/daemon/index-acts.ts#changeIndex` | Its fact is git's staged diff. |

### `apps/desktop/test/merge-resolution.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is no path for a merge git made | function now | process | `apps/desktop/src/daemon/merge-resolution.ts#mergeResolution` | It needs merges git makes and git's remerge. |
| is not read, with why, for a commit | function now | process | `apps/desktop/src/daemon/merge-resolution.ts#mergeResolution` | It needs git's listing of a commit's parents. |
| is not read where git cannot remerge | function now | process | `apps/desktop/src/daemon/merge-resolution.ts#mergeResolution` | It needs a stand-in git that refuses `--remerge-diff`. |
| reads git's own merge with no global and | function now | process | `apps/desktop/src/daemon/merge-resolution.ts#mergeResolution` | Its fact is the configuration git reads during the remerge. |

**H2, the `check:` lines the phase's moves meet (read).** `git grep -n -E '^check:.*apps/desktop/test/(worktrees|worktree-repository|worktree-setup)\.test\.ts( |$)' -- docs` at `a7328771` lists 4 lines, 2 on each edition, and none names `worktree-repository.test.ts`. Each line's rule was read from the paragraph above it to the line, against each case that left the file. #1020's `## Rule changes` changes each of the four lines by adding a file at its end, and keeps the file each item below reads. Line numbers are those at `a7328771`, where no file under `docs/` differs from `936c31ef`.

- **A repository names in its own tree the ignored files a new worktree gets and the command it runs, and Owlery writes neither file.** (`docs/architecture.md` line 302)
  holds: No sentence of the rule states when a setup succeeds or fails, which is what the case that left `worktree-setup.test.ts` asserts, and the cases of the read of the two files, the copy and the command shown stay there.

- **새 worktree가 받을, git이 무시하는 파일과 새 worktree에서 돌릴 명령은 저장소가 자기 트리에 적고, Owlery는 두 파일을 쓰지 않습니다.** (`docs/architecture.ko.md` line 302)
  holds: No sentence of the rule states when a setup succeeds or fails, which is what the case that left `worktree-setup.test.ts` asserts, and the cases of the read of the two files, the copy and the command shown stay there.

- **A new work item makes a worktree, and its branch is one the person picked or one Owlery makes later from the work's name.** (`docs/product.md` line 59)
  holds: No sentence of the rule states the form of a slug or the folder the worktrees stand under, which the cases that left `worktrees.test.ts` assert. The cases of the detached worktree, the branch picked and the branch named `owlery/` and the work item's name stay there.

- **새 작업은 worktree를 만들고, 그 브랜치는 사람이 고른 것이거나 Owlery가 나중에 작업의 이름으로 만드는 것입니다.** (`docs/product.ko.md` line 59)
  holds: No sentence of the rule states the form of a slug or the folder the worktrees stand under, which the cases that left `worktrees.test.ts` assert. The cases of the detached worktree, the branch picked and the branch named `owlery/` and the work item's name stay there.
