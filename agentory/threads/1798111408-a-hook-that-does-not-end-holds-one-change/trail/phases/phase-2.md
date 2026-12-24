# Phase 2: 1798111408-a-hook-that-does-not-end-holds-one-change

## What this phase found

**What the phase changed for a person**, for the changelog fragment a later phase writes. A creation, a hand-over of issues or a restore whose git a hook of the repository holds is refused after ten minutes with the command and the limit, and leaves no folder, no entry in git's list, no branch it made and no work item. A ready worktree held so is taken back, and the repository's settings say why. A `post-checkout` hook that exits with an error now leaves no worktree behind either, where the folder stayed before. Quitting Owlery ends such a making after a few seconds, where the quit waited for the hook before.

**Departures from the frame, and gaps filled.** The proofer reads each.

- A worktree whose `.git` file is gone is given it again with `git worktree repair` once, and removed then. `git worktree remove` refuses such a folder, forced or not.
- A folder at which git lists no worktree stays, and the refusal names it. The daemon removes no file but through git, as `docs/architecture.md` *Overall layout* has the removal of a worktree. Nothing is taken back either where the folder stood, or git listed a worktree at it, right before the command.
- What could not be taken back is in the refusal, and in the log too where the daemon's close ended git, since no window hears the refusal then.
- A restore also takes back the branch it made again, where the branch still stands at the archived commit. Otherwise the restore asked again would meet a state other than the one its plan was made from (C4). A branch git refused to make by itself is not touched.
- The making of the branch in a creation from a remote's branch (`worktrees.ts#trackingBranch`) and in a restore take the signal of the close as well, since each is a step of the worktree's making.
- The branch a refused creation made is removed with the hooks off, in the creation, in the undo of a creation from an issue and in a restore (*Scope* item 5). So the cases that held such a removal with a `reference-transaction` hook now hold it with a stand-in for git (`apps/desktop/test/hanging-hook.ts#gitThat`), and assert what they asserted. They stand in `apps/desktop/test/worktrees.test.ts` and `apps/desktop/test/daemon-creation-issues.test.ts`.
- The removal that takes a worktree back is given no environment without hooks. A removal forced twice reads no index and starts no hook, and it needs both `--force` because git locks a worktree while it makes it.
- The close gives the step of the queue under way the same wait a commit has, and fires the signal then. The read of an issue by a creation is ended as the close begins and not after that wait, so a quit is no slower there than before.
- The keeper of ready worktrees keeps its own removal, which lists the worktree first. At the close it removes in the step that made the worktree, since no later step runs, and the state stays as it was, so the next start makes the ready worktree again.
- Both editions of `docs/architecture.md` hold what this phase makes true. Phase 3 adds the sentences on a branch's making, rename and removal and on the first commit, and the words "what it left is read before anyone is answered".

**Choices taken from the rows left to the build.**

- The making stands in `apps/desktop/src/daemon/worktree-making.ts`: `runAdd` runs the command, and `addWorktree` also takes back. The minute an ended `git worktree add` has is `ADD_GRACE_MS` there, given to the runner as `CommitBounds.graceMs`. What git started and left is still killed two seconds after git's exit.
- The words of a git the close ended are "git worktree add was ended as Owlery's daemon closed" (`bounded-git.ts#endedAtClose`).
- The cases stand in `apps/desktop/test/daemon-worktree-making.test.ts` (C1, C2, C4, C6 and E1, by a running daemon and a real hook), `apps/desktop/test/worktree-making.test.ts` (C1 to C4 on real git), `apps/desktop/test/ready-worktree-removal.test.ts` (C5 and E1) and `apps/desktop/test/bounded-git.test.ts` (the time to take back, C3).
- The comments rewritten are R1's in `daemon.ts`, and those in `daemon.ts` and `daemon-word.ts` that said what the close waits for. The rows R1 marks `stands` stand.

**What the next phases need.**

- `config-turns.ts#inConfigTurn` takes the bounds of its git as a fourth argument (`ended`, `aborted`, `env`). `worktree-loss.ts#removeBranch` takes an environment, and not the signal yet.
- `withoutHooks` and `closed` stand in `worktree-git.ts`.
- `branch-rename.ts` and `worktrees.ts#makeBranch` do not take the signal yet.
- A `git branch` that `trackingBranch` started and the limit or the close ended leaves the branch it made, with no upstream, and the refusal says so. At the close no window hears that. It is a branch's making, so phase 3 decides it.
- `daemon.ts#close` waits for `this.changing`, the last step of the one queue. Phase 4 makes that the last step of each repository's queue.

**The breaks of each new unit and seam.** `<scratch>` is the directory the builder kept outside the repository.

The time an ended git has, in `bounded-git.ts`, seen red: the caller's time, the end of what git left, and the two seconds where none is given.

```
agentic mutate apps/desktop/src/daemon/bounded-git.ts --replace 'killIn(exited ? COMMIT_END_GRACE_MS : options.graceMs)' 'killIn(COMMIT_END_GRACE_MS)' --replace 'else if (ending) killIn(COMMIT_END_GRACE_MS);' '' --replace 'graceMs = COMMIT_END_GRACE_MS }' 'graceMs = 60_000 }' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t C3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-bounded"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (820.9s)
```

The making in `worktree-making.ts`, seen red but for the seventh, the second `--force`: the check before the command, the repair, the log, git's time, the signal, its words, and the taking back.

```
agentic mutate apps/desktop/src/daemon/worktree-making.ts --replace 'free ? await' 'true ? await' --replace 'removed.code !== 0 && removed.ended === null' 'false' --replace 'left !== "" && ended?.aborted === true' 'false' --replace ', graceMs: ADD_GRACE_MS' '' --replace 'ended, aborted: endedAtClose, ' 'aborted: endedAtClose, ' --replace 'ended, aborted: endedAtClose, ' 'ended, ' --replace '"remove", "--force", "--force"' '"remove", "--force"' --replace 'free ? await takenBack(repo, folder) : ""' '""' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-making"
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (144.0s)
```

The case of the lost `.git` file now also has the worktree locked, and the second `--force` is seen red after that.

```
agentic mutate apps/desktop/src/daemon/worktree-making.ts --replace '"remove", "--force", "--force"' '"remove", "--force"' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-force"
red: the cases failed against the mutation (exit 1) (38.5s)
```

The creation in `worktrees.ts`, seen red: the hooks off in both removals of the branch, and the signal in each git it starts.

```
agentic mutate apps/desktop/src/daemon/worktrees.ts --replace '{ limitMs, env: await withoutHooks(repo) }' '{ limitMs }' --replace 'options.configLimitMs, await withoutHooks(repo))' 'options.configLimitMs)' --replace '{ ended, aborted: endedAtClose },' '{ aborted: endedAtClose },' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktrees.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-worktrees"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (132.8s)
```

```
agentic mutate apps/desktop/src/daemon/worktrees.ts --replace '["--detach"], start, options.ended)' '["--detach"], start)' --replace '[], local, options.ended)' '[], local)' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-worktrees-close"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (164.9s)
```

The restore in `worktree-archive.ts`, seen red but for the first, the signal of the worktree's making, which the running daemon's case holds in the second command.

```
agentic mutate apps/desktop/src/daemon/worktree-archive.ts --replace 'options, at, ended)' 'options, at)' --replace '{ limitMs: gitLimitMs(), ended, aborted: endedAtClose }' '{ limitMs: gitLimitMs() }' --replace '{ limitMs: gitLimitMs(), env: await withoutHooks(repo) }' '{ limitMs: gitLimitMs() }' --replace 'made.code !== 0 && made.ended === null' 'false' --replace '`refs/heads/${head.branch}`, head.commit])' '`refs/heads/none`, head.commit])' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-archive"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (167.3s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-archive.ts --replace 'options, at, ended)' 'options, at)' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-archive-close"
red: the cases failed against the mutation (exit 1) (113.5s)
```

The callers, seen red: the signal in each creation, the undo without hooks and the end of an issue's read in `daemon-creation.ts`; the signal in `daemon-archive.ts`; the removal in the same step and the signal in `ready-worktree.ts`; and the close's wait for the queue in `daemon.ts`.

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --replace 'ended: this.ending.signal, take }' 'take }' --replace 'ended: this.ending.signal }))' '}))' --replace 'configLimitMs, await withoutHooks(place.repo))' 'configLimitMs)' --replace 'ended: this.closing.signal' 'ended: this.ending.signal' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-worktree-making.test.ts test/daemon-creation-issues.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-creation"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (315.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-archive.ts --replace ', this.ending.signal);' ');' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-darchive"
red: the cases failed against the mutation (exit 1) (89.2s)
```

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --replace 'if (refused === null || !this.closed) return;' 'return;' --replace ', from.commit, this.uses.ending.signal)' ', from.commit)' --tests "node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-removal.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-ready"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (85.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'Promise.all([words, this.changing])' 'words' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-worktree-making.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-daemon"
red: the cases failed against the mutation (exit 1) (74.4s)
```

The suite command of the phase is `node scripts/test-in-electron.mjs` in `apps/desktop`, over the files that read the changed modules. The files of the layer `app`, which run the built window, and the files that read none of them wait for the broad run, whose row of `gaps.md` is open.
