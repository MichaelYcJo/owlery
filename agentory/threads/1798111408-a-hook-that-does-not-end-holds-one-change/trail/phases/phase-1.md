# Phase 1: 1798111408-a-hook-that-does-not-end-holds-one-change

## What this phase found

**What the phase changed for a person**, for the changelog fragment a later phase writes: a delete of a work item that a hook of the repository holds is refused after ten minutes with the command and the limit, and the work item can be deleted again. Where git had begun to delete the folder, the refusal says that a part of it may be gone. A read of the Changes tab or of the Files tab, a stage, a commit and every other act that waits on such a git fails after ten minutes with the command and the limit. Before, each waited without end, and every change queued behind a delete waited with it.

**Departures from the frame, and gaps filled.**

- *Scope* item 1 names eight modules that start git by themselves. `apps/desktop/src/daemon/merge-resolution.ts` and `apps/desktop/src/daemon/shared-state.ts` go through the limit too. Their `git show --remerge-diff` and `git merge-tree` run a merge driver the repository's own configuration names, and the first `chosen` row of `frame/plan.md` *Alternatives considered* asks for every git that can run something of the person's repository. The proofer reads it.
- The rule added to both editions of `docs/architecture.md` holds the first sentences of the design's item, and says of the removal what this phase makes true. Phases 2 and 3 add the sentences on the worktree, the branch, the taking back without hooks and the first commit, and the words "what it left is read before anyone is answered".
- B3's refusal is said where a folder below the worktree changed since `git worktree remove` began, read by the folders' times. A forced removal and an unforced one are read alike, since git's check changes no folder of the worktree. A hook that writes a file there meets the sentence too, which says "may be gone".
- `git worktree repair` runs only where the folder lost its `.git` file, and takes no path: git gives the file again from its list. It repairs any other linked worktree of the repository that it finds broken as well.

**Choices taken from the rows left to the build.**

- The option of the daemon is `gitLimitMs`, and `bounded-git.ts#GIT_LIMIT_MS` the ten minutes.
- The limit is a value of the process, which the daemon sets as it is made (`bounded-git.ts#setGitLimit`), since the runners of `worktree-git.ts` are called from modules that hold no option. Of two daemons in one process the later one's limit holds, and only a test starts two.
- `bounded-git.ts#commitRunner` keeps its name. A sentence names the command without the options before it, and `git worktree` with its subcommand.
- The cases stand in `apps/desktop/test/bounded-git.test.ts` (A1 to A3), `apps/desktop/test/worktree-loss.test.ts` (B1, B3) and `apps/desktop/test/daemon-worktree-removal.test.ts` (B1, B2), and the `check:` line of the added rule names these three.
- The comments rewritten on a git without a bound are the two R1 gives this phase, in `daemon-archive.ts` and `worktree-archive.ts`. Each comment that placed the runner or `COMMIT_LIMIT_MS` in `worktree-stands.ts` names `bounded-git.ts`.

**What the next phases need.**

- `commitRunner({ limitMs: gitLimitMs(), ended })` runs a git under the shared limit and the close's signal, and `BoundedGit.ended` says that git was ended. Where the signal ended it, the words are "the commit was ended", which a worktree or a branch needs otherwise.
- The time between SIGTERM and SIGKILL is one constant, `COMMIT_END_GRACE_MS`. The 60 seconds of a worktree's making need it as a bound of the runner.
- An ended git is over once no process of its group runs, or at the SIGKILL. Before this phase, a hook that ignored SIGTERM and held none of git's pipes outlived the commit that started it.
- A git that had exited by itself before the limit, where a process its hook left in the background still held the pipe, counts as ended by itself in `execGit`, so its answer stands. `BoundedGit.ended` is set there, beside git's exit code.
- `git worktree remove` checks the worktree in a `git status` of its own only without `--force`, so a forced removal starts no hook.
- `branch-rename.ts#withoutHooks` is private there, and the taking back of a worktree needs the same environment.
- `apps/desktop/test/hanging-hook.ts#hangingProgram` makes any program of a repository's that does not end, and ends it.

**A3's search.** `git grep -nE "(execFile|execFileSync|spawn)\(\"git\"" -- apps/desktop/src/daemon`, each line read by its arguments. `chain-command-drops.ts` and `chain-command-here.ts` run in a pane or a chain's session, out by *Scope*. `merge-tree.ts`, `worktree-bases.ts`, `worktree-repository.ts`, `worktree-snapshot.ts` and `source-reads.ts` have limits of their own. `commit-reads.ts`, `hotfix-prefix.ts`, `record-at-commit.ts`, `records-migration.ts`, `settle-removal.ts`, `settle.ts`, `version-files-git.ts` and `worktree-archive.ts` start commands that read objects, refs or ignore rules, and no hook, filter or monitor.

**The breaks of each new unit and seam.** `<scratch>` is the directory the builder kept outside the repository.

The limit and the end of a git in `bounded-git.ts`, seen red: the wait for the group, a git that had exited, the default limit, the command's name, the bound on the output and the SIGKILL.

```
agentic mutate apps/desktop/src/daemon/bounded-git.ts --replace 'if (ending && !killed && signal(0)) setTimeout' 'if (ending && killed && signal(0)) setTimeout' --replace 'ended !== null && !exitedFirst' 'ended !== null' --replace 'options.limitMs ?? gitLimitMs()' 'options.limitMs ?? 1e9' --replace '? 2 : 1' '? 1 : 1' --replace 'PRINTED_BYTES, whole: true' 'PRINTED_BYTES, whole: false' --replace 'signal("SIGKILL");' 'signal("SIGTERM");' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-bounded-git.ts"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (302.0s)
```

What stands after a removal in `worktree-loss.ts#removeWorktree`, seen red: the reading of a changed folder, at the top and below, the repair, a worktree that is gone, and the limit.

```
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --replace 'if (!(await changedSince(own.folder, began))) throw new Error(removed.ended);' '' --replace '(await changedSince(join(folder, entry.name), since))' 'false' --replace 'existsSync(join(own.folder, ".git")) ? ""' 'true ? ""' --replace 'if (left !== null && linkedAt(left, worktree) === undefined) return;' '' --replace 'commitRunner({ limitMs: gitLimitMs() })' 'commitRunner({ limitMs: 1e9 })' --tests "node scripts/test-in-electron.mjs --bail 1 test/worktree-loss.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-worktree-loss.ts"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (130.8s)
```

The option of the daemon, at `daemon.ts#DaemonOptions.gitLimitMs`, seen red.

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'setGitLimit(options.gitLimitMs);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-worktree-removal.test.ts" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-daemon.ts"
red: the cases failed against the mutation (exit 1) (106.9s)
```

Each module's start of git, a seam this phase moved to `bounded-git.ts#execGit`, seen red with a limit of eleven days. The case is "is ended in each module that starts such a git by itself", or for the last two "is ended with a merge driver of the repository's", both of `apps/desktop/test/bounded-git.test.ts`.

```
agentic mutate apps/desktop/src/daemon/diff-reads.ts --replace 'execGit(["--literal-pathspecs", ...args], { cwd,' 'execGit(["--literal-pathspecs", ...args], { limitMs: 1e9, cwd,' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-diff-reads.ts"
red: the cases failed against the mutation (exit 1) (223.3s)
```

```
agentic mutate apps/desktop/src/daemon/file-reads.ts --replace '{ cwd: worktree, encoding: "utf8"' '{ limitMs: 1e9, cwd: worktree, encoding: "utf8"' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-file-reads.ts"
red: the cases failed against the mutation (exit 1) (312.7s)
```

```
agentic mutate apps/desktop/src/daemon/hand-commit.ts --replace '{ cwd: worktree, encoding: "utf8"' '{ limitMs: 1e9, cwd: worktree, encoding: "utf8"' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-hand-commit.ts"
red: the cases failed against the mutation (exit 1) (469.9s)
```

```
agentic mutate apps/desktop/src/daemon/index-acts.ts --replace '{ cwd: worktree, encoding: "utf8", maxBuffer: bound }' '{ limitMs: 1e9, cwd: worktree, encoding: "utf8", maxBuffer: bound }' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-index-acts.ts"
red: the cases failed against the mutation (exit 1) (139.3s)
```

```
agentic mutate apps/desktop/src/daemon/records-place.ts --replace 'execGit(args, { cwd,' 'execGit(args, { limitMs: 1e9, cwd,' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-records-place.ts"
red: the cases failed against the mutation (exit 1) (107.8s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-setup.ts --replace 'execGit(args, { cwd,' 'execGit(args, { limitMs: 1e9, cwd,' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-worktree-setup.ts"
red: the cases failed against the mutation (exit 1) (884.4s)
```

```
agentic mutate apps/desktop/src/daemon/merge-take-back.ts --replace 'execGit(args, { cwd:' 'execGit(args, { limitMs: 1e9, cwd:' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-merge-take-back.ts"
red: the cases failed against the mutation (exit 1) (267.3s)
```

```
agentic mutate apps/desktop/src/daemon/merge-resolution.ts --replace '...rest], { cwd:' '...rest], { limitMs: 1e9, cwd:' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-merge-resolution.ts"
red: the cases failed against the mutation (exit 1) (83.4s)
```

```
agentic mutate apps/desktop/src/daemon/shared-state.ts --replace 'execGit(args, { cwd:' 'execGit(args, { limitMs: 1e9, cwd:' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut-shared-state.ts"
red: the cases failed against the mutation (exit 1) (82.5s)
```

The break of `merge-drops.ts` survived at first, since the case read a merge commit, whose first git is `merge-resolution.ts`'s. The case now reads a merge under way, seen red after that:

```
agentic mutate apps/desktop/src/daemon/merge-drops.ts --replace '...args], { cwd: top' '...args], { limitMs: 1e9, cwd: top' --tests "node scripts/test-in-electron.mjs --bail 1 test/bounded-git.test.ts -t A3" --timeout 0 --cwd apps/desktop --out "<scratch>/mut2"
red: the cases failed against the mutation (exit 1) (1125.3s)
```

The suite command of the phase is `node scripts/test-in-electron.mjs` in `apps/desktop`, over the files that read the changed modules among those `node scripts/tests-reading.mjs apps/desktop/src/daemon/worktree-git.ts` lists, with the two new files. The files it lists beyond the daemon's git, such as the views, wait for the broad run.
