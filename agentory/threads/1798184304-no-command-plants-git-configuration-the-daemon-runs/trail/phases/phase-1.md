# Phase 1: 1798184304-no-command-plants-git-configuration-the-daemon-runs

## What this phase found

`<scratch>` stands for the phase's own scratch folder.

**Departures from the frame.**

- `worktree-loss.ts#readLoss` and `worktree-archive.ts#contentOf` carry `--ignore-submodules=none` of their own, where *Scope* item 1 has them keep `status` without the option. The rule stands in the start of git and leaves a command that carries the option, so a read that looks inside has to say so itself. Without a setting, `none` is what `git status` does by itself. Under `diff.ignoreSubmodules` or `ignore` of `.gitmodules` the two reads now name a submodule that the setting hid, so neither a branch nor a setting hides what a deletion loses. Phase 3 finds the two calls by that option.
- The rule also gives `--submodule=short` to a command that can print a patch, which the frame does not name. Under `diff.submodule=diff` of the person's configuration, `git diff <commit> <commit>` ran a `git diff` inside the moved submodule, and that git ran `diff.external` of the submodule's configuration. The option stands after the command's other options, so the arguments before it keep their places. Grounds: *Scope*, that no git of the daemon's runs what a command planted.
- The case S6 of `apps/desktop/test/submodule-pointers.test.ts` is rewritten: a submodule whose commit moved in the worktree is now named under each setting, since the option stands over both. `frame/design.md` R2 did not list it. The S3 case of `apps/desktop/test/index-copy.test.ts` held a submodule's `-dirty` line for a changed file, which *Removes* takes out, and it now holds that the source has nothing at that path.
- The pull request check keeps its own rule, as R2 says, so the two rules now differ for what compares with the worktree. `apps/desktop/test/submodule-pointer-cases.ts` gives each example both answers, and the docstring of `pr-check/lib/gitcmd.py`, which called the two rules one, says so.

**Choices from the row `left to the build`.** Of the starts of git outside `bounded-git.ts#start`, `chain-command-drops.ts#unstagedOf` alone compared with a worktree, and it now asks `submodule-pointers.ts#namingPointers`. The list was made from each call of `child_process` and of `github.ts#runProcess` that starts `git` below `apps/desktop/src`; the others read objects, refs, remotes or the ignore rules, push, fetch, or are `worktree-snapshot.ts`'s `add --all`.

**#469's git in a checkout below `.claude/worktrees/`.** `run-files.ts#checkoutLists` starts through `bounded-git.ts#start`, so it stands under the rule, and its commands are `rev-parse` and `ls-files`, which take no such option and entered no submodule in the probe below. Its guards are as they were.

**What phase 3 needs: the commands that enter a submodule whatever its options.** A probe ran each git command form of the daemon's in a linked worktree whose initialized submodule named a marker program, once with a changed file inside it and once with a moved commit (git 2.54.0, `bash <scratch>/test_tmp_enter.sh <scratch> <scratch>/commands.txt`). Beside `git add --all`, these ran the marker, and the frame's B4 names none of them:

- `git merge`, which starts `git stash create`, and that a `git status` inside the submodule. `take-base.ts#mergeBase` runs it. `-c diff.ignoreSubmodules=dirty` did not stop it where `.gitmodules` sets `ignore`; a `submodule.<name>.ignore` for each name did.
- `git add -- <a submodule>` and `git add --intent-to-add --force -- <a submodule>` (`index-acts.ts`, `worktree-archive.ts`).
- `git rm` of a submodule's path, with `--cached` and without.

`commit`, `switch -c`, `reset`, `checkout <commit> -- <path>`, `ls-files`, `read-tree`, `blame`, `worktree remove` and `worktree move` are among the forms that ran nothing. `merge --abort` of a merge in conflict was not run.

**Seen red.** The cases of B1, B2 and B3 and the examples, seen red against the code before the change:

```
agentic red --from 824d25f13 --timeout 1500 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/submodule-pointers.test.ts" apps/desktop/src/daemon/submodule-pointers.ts apps/desktop/src/daemon/chain-command-drops.ts
agentic red: red (exit 1 with the paths as 824d25f13 holds them, exit 0 at HEAD 6ff6e5235; 0 of 2 paths did not stand at 824d25f13, and 0 files of HEAD's were taken out; 32.6s)
```

The behaviour cases alone, with the rule broken for `status`, for a `diff` with the worktree, for `diff-index` with the worktree, and for the patch option, one break at a time:

```
agentic mutate apps/desktop/src/daemon/submodule-pointers.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-behaviour --tests "node scripts/test-in-electron.mjs test/submodule-pointers.test.ts --bail=1 -t 'names.a.program|alone.holds'" --replace <four pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (21.7s)
```

The examples of the rule, with each of its other conditions broken:

```
agentic mutate apps/desktop/src/daemon/submodule-pointers.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-rule --tests "node scripts/test-in-electron.mjs test/submodule-pointers.test.ts --bail=1 -t H1" --replace <six pairs>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (14.8s)
```

The listing of `drops`, and the two reads that look inside, each with its option taken out:

```
agentic mutate apps/desktop/src/daemon/chain-command-drops.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/submodule-pointers.test.ts --bail=1 -t 'not.staged'" --replace 'execFile("git", namingPointers([...])' 'execFile("git", ([...])'
red: the cases failed against the mutation (exit 1) (4.9s)
agentic mutate apps/desktop/src/daemon/worktree-loss.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/index-copy.test.ts --bail=1" --replace '"status", "--ignore-submodules=none", ' '"status", '
red: the cases failed against the mutation (exit 1) (10.9s)
agentic mutate apps/desktop/src/daemon/worktree-archive.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs test/index-copy.test.ts --bail=1" --replace '"status", "--ignore-submodules=none", ' '"status", '
red: the cases failed against the mutation (exit 1) (10.7s)
```

**The runs.** `node scripts/test-in-electron.mjs` in `apps/desktop`, over the files the phase changed and those that read the changed modules, ended with 39 files and 627 cases passed. The whole suite was not run.
