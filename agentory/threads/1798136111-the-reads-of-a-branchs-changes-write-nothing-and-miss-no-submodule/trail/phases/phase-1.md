# Phase 1: 1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule

## What this phase found

**Departure: `--submodule=short` stands in this phase, in `apps/desktop/src/daemon/diff-reads.ts#DIFF_OPTIONS`.** `frame/plan.md` *Judgments of the run* gives the read of hunks under `diff.submodule` to phase 2. Under `diff.submodule=diff`, git runs a `git diff` inside the submodule for the hunks of the source "unstaged". A probe with git's own command line showed that this diff writes the submodule's index, although the outer git had a copy of the index and `--no-optional-locks`. S3 of `frame/design.md` could therefore not hold without the option. `apps/desktop/src/daemon/index-acts.ts` takes the same constant. The case in `apps/desktop/test/index-copy.test.ts` reads a dirty submodule's hunk under `diff.submodule=diff`. Phase 2 still owes the cases that a pointer's hunk reads the same under each value and in the other sources, and adds no option for it.

**Choices taken from the row of `frame/plan.md` *Alternatives considered* that leaves the signatures to the build:**

- `apps/desktop/src/daemon/index-copy.ts#onIndexCopy` hands its caller the environment of the git to run, with `GIT_INDEX_FILE` and `GIT_OPTIONAL_LOCKS=0`. The variable is what `--no-optional-locks` sets, and git passes it to the `git status` it runs in a submodule. A caller cannot take the copy and forget the lock, and the arguments of the diffs stay as they were.
- `apps/desktop/src/daemon/worktree-git.ts#git` takes an optional environment, for the read of the unmerged paths.

**What the build found that the frame does not hold:**

- The copy takes the time of the index, cut to its second. Git compares a file by its text, and not by its times, where the file's time is not before the index's. A copy with a time of its own would have git read a file changed in the second the index was written as unchanged. On macOS the system's copy keeps the time; elsewhere it need not.
- A folder's read of the tab "Files" ran its gits beside each other and answered as soon as one of them failed. The daemon's close waits for the answer alone, so a diff still at work could outlive the close with its copy. `apps/desktop/src/daemon/file-reads.ts#together` now waits for each of them before the read fails.
- The copy goes in a `finally` after git has exited, so it goes with a read that answers, that fails, or whose git the limit ended. The daemon's close waits for each read, so it goes there too. A daemon that is killed or crashes leaves the copy of a read under way in the system's temporary folder, as the tab "Files" did before this work. These reads take no signal that aborts them.

**What the copy costs.** Measured on 2026-12-25 on the owner's Mac, 40 times in this repository's worktree of 1,809 tracked files, whose index holds 206,075 bytes, at a 1-minute load of 11.8. Making the copy took a median of 0.9 ms (0.6 to 3.3) and removing it 0.6 ms (0.4 to 1.6). The `git rev-parse` that names the index took 18.5 ms (16.5 to 50.2), nearly all of it git's start through Apple's shim. The diff itself took 24.7 ms on the copy and 24.5 ms on the worktree's own index. So a refresh of the list costs about 20 ms more than before, and so does the read of one file's hunks.

**Each new case was seen red.** The cases that hold a read which stood before the phase, each with one file of the source as the base holds it. `<cases>` stands for `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/index-copy.test.ts test/daemon-diffs.test.ts`:

```
agentic red --from c81c330f1 --tests "<cases>" apps/desktop/src/daemon/diff-reads.ts
agentic red: red (exit 1 with the paths as c81c330f1 holds them, exit 0 at HEAD b38fb4a53; 0 of 1 paths did not stand at c81c330f1, and 0 files of HEAD's were taken out; 41.0s)
```

```
agentic red --from c81c330f1 --tests "<cases>" apps/desktop/src/daemon/merge-sides.ts
agentic red: red (exit 1 with the paths as c81c330f1 holds them, exit 0 at HEAD b38fb4a53; 0 of 1 paths did not stand at c81c330f1, and 0 files of HEAD's were taken out; 30.1s)
```

```
agentic red --from c81c330f1 --tests "<cases>" apps/desktop/src/daemon/commit-reads.ts
agentic red: red (exit 1 with the paths as c81c330f1 holds them, exit 0 at HEAD b38fb4a53; 0 of 1 paths did not stand at c81c330f1, and 0 files of HEAD's were taken out; 40.6s)
```

```
agentic red --from c81c330f1 --tests "<cases>" apps/desktop/src/daemon/worktree-loss.ts
agentic red: red (exit 1 with the paths as c81c330f1 holds them, exit 0 at HEAD b38fb4a53; 0 of 1 paths did not stand at c81c330f1, and 0 files of HEAD's were taken out; 40.2s)
```

```
agentic red --from c81c330f1 --tests "<cases>" apps/desktop/src/daemon/worktree-archive.ts
agentic red: red (exit 1 with the paths as c81c330f1 holds them, exit 0 at HEAD b38fb4a53; 0 of 1 paths did not stand at c81c330f1, and 0 files of HEAD's were taken out; 16.3s)
```

The mutants of the new module and of the seams that call it, with `<copy cases>` for `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/index-copy.test.ts --bail 1`. The seams broken are the calls of `onIndexCopy` in `apps/desktop/src/daemon/file-reads.ts#changedPaths` and `apps/desktop/src/daemon/index-acts.ts#sourceDiff`:

```
agentic mutate apps/desktop/src/daemon/index-copy.ts --replace 'if (error.code !== "ENOENT") throw' 'if (false) throw' --replace 'if (error.code !== "ENOENT") throw' 'throw' --replace 'await utimes(to, written, written);' '' --replace 'await rm(folder, { recursive: true, force: true });' '' --replace ', GIT_OPTIONAL_LOCKS: "0"' '' --replace 'GIT_INDEX_FILE: index, ' 'GIT_INDEX_FILE: own, ' --replace '.catch((error: NodeJS.ErrnoException) => Promise.reject(uncopied(error)));' ';' --tests "<copy cases>"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (40.0s)
```

```
agentic mutate apps/desktop/src/daemon/file-reads.ts --replace 'const [diff, untracked] = await together([' 'const [diff, untracked] = await Promise.all([' --replace 'const [dirents, changed, ignored] = await together([' 'const [dirents, changed, ignored] = await Promise.all([' --replace 'onIndexCopy(worktree, (env) => run(' '((_: string, read: (env?: NodeJS.ProcessEnv) => Promise<string>) => read())(worktree, (env) => run(' --tests "<copy cases>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (22.2s)
```

```
agentic mutate apps/desktop/src/daemon/index-acts.ts --replace 'return act === "stage" ? onIndexCopy(worktree, read) : read();' 'return read();' --tests "<copy cases>"
red: the cases failed against the mutation (exit 1) (11.9s)
```

```
agentic mutate apps/desktop/src/daemon/diff-reads.ts --replace ', "--submodule=short"];' '];' --tests "<copy cases>"
red: the cases failed against the mutation (exit 1) (10.1s)
```

**The test files that read a changed path are the broad gate's.** This phase changes `apps/desktop/src/daemon/worktree-git.ts`, which nearly each test file of the daemon and of the app reaches, as phase 2's `bounded-git.ts` does. `node apps/desktop/scripts/tests-reading.mjs` printed 499 lines for the changed paths. The phase ran the files its cell names, and the other files of the layers `process` and `daemon` that put a `git` of their own before the real one, trace git's arguments or call a changed read.
