# Phase 3: 1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule

## What this phase found

**The rule in Python reads its arguments as the daemon's does.** Both are held to `POINTER_EXAMPLES` of `apps/desktop/test/submodule-pointer-cases.ts` by the first case of `apps/desktop/test/pr-check-submodules.test.ts`, which gives each example to `pr-check/lib/gitcmd.py#argv` and to `apps/desktop/src/daemon/submodule-pointers.ts#namingPointers`. The table gained no example, since each branch of the Python goes red under those it has.

**One read of the check is held by the examples alone.** Under `--worktree`, `chain_check.py#changed` compares the fork with the worktree, a `diff` of one revision, which takes `untracked`. The check looks in that list for paths of records only, so no line it prints names a submodule from it. The lines that name the submodule under `--worktree` come from the arms of the inspection and of the broad gate, which compare commits.

**Choice taken from the row of `frame/plan.md` *Alternatives considered* that leaves the signatures to the build:** the rule stands inside `argv`, whose callers and signature stay as they were.

**The run on the real path** is the second group of `apps/desktop/test/pr-check-submodules.test.ts`: `chain_check.py` as its own process over the history of S7, under no setting and under each of the two. Before the pointer moves it exits 0. After, it exits 1, and the lines of the inspection and of the broad gate each name the submodule, without `--worktree` and with it. The daemon's reading of the same history names the same path.

**Each new case was seen red.** `<file>` stands for `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pr-check-submodules.test.ts`. The history under `diff.ignoreSubmodules=all`, where the check named no path:

```
agentic red --from f81d1a460 --timeout 3000 --tests "<file> --bail 1 -t pointer.the.branch" pr-check/lib/gitcmd.py
agentic red: red (exit 1 with the paths as f81d1a460 holds them, exit 0 at HEAD 22cd5ffcf; 0 of 1 paths did not stand at f81d1a460, and 0 files of HEAD's were taken out; 57.0s)
```

The option that `pr-check/lib/base_gained.py` lost, whose seam is the start of its git, under the case `lapses at a submodule whose pointer the branch put back` of `apps/desktop/test/pr-check-base-gained.test.ts`, which failed:

```
agentic red --from f81d1a460 --timeout 3000 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pr-check-base-gained.test.ts -t hides" pr-check/lib/gitcmd.py
agentic red: red (exit 1 with the paths as f81d1a460 holds them, exit 0 at HEAD 22cd5ffcf; 0 of 1 paths did not stand at f81d1a460, and 0 files of HEAD's were taken out; 7.8s)
```

The mutants of the rule in Python, under the case of the examples:

```
agentic mutate pr-check/lib/gitcmd.py --timeout 3000 --replace '        "-C",
        "-c",' '        "-c",' --replace '        "--git-dir",
' '' --replace '        if arg == "--no-index":
            return None
' '' --replace 'arg in ("--cached", "--staged")' 'arg == "--staged"' --replace 'arg in ("--cached", "--staged")' 'arg == "--cached"' --replace '            next(rest, None)' '            pass' --replace 'cached or len(revisions) > 1 or' 'cached or' --replace ' or any(".." in name for name in revisions)' '' --replace 'return "untracked" if revisions else None' 'return "untracked"' --replace 'return "untracked" if revisions else None' 'return "none" if revisions else None' --replace '    if "--" in own:
        own = own[: own.index("--")]
' '' --replace 'arg == SUBMODULES or ' '' --replace ' or arg.startswith(f"{SUBMODULES}=")' '' --replace '(("diff-tree", "diff-index", "log", "show"))' '(("diff-index", "log", "show"))' --replace '(("diff-tree", "diff-index", "log", "show"))' '(("diff-tree", "log", "show"))' --replace '(("diff-tree", "diff-index", "log", "show"))' '(("diff-tree", "diff-index", "show"))' --replace '(("diff-tree", "diff-index", "log", "show"))' '(("diff-tree", "diff-index", "log"))' --replace '    if at >= len(args):
        return list(args)
' '' --tests "<file> -t told"
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (103.5s)
```

**A case that matched the check's git by its text moved by one word**: `apps/desktop/test/pr-check-records.test.ts`, on the reads a run makes once, looks for the `show` of the inspection with the option in it. The files that reach `pr-check/` were run to find such a case, and it was the one that failed.

**The search for the facts the work changed.** What a read of the worktree's changes writes, where the option on submodules is passed, and what `gitcmd.py` holds:

```
git grep -n -E "onIndexCopy|writes nothing: no|nowhere and writing nothing|refreshes the index|index it reads" -- . ':!agentory'
git grep -n -E "no-optional-locks|optional lock" -- . ':!agentory'
git grep -n "ignore-submodules" -- . ':!agentory'
git grep -n -i "ignoreSubmodules" -- . ':!agentory'
git grep -n -E "commands? (these|those) keys change|which subcommands they reshape|names which keys|gitcmd.py" -- . ':!agentory'
```

Each place the searches print and the tables of R1 to R3 do not name, by why it stands:

- `apps/desktop/src/daemon/left-git.ts`, a comment on a git that only refreshes the index: it is on any git that holds the lock.
- `apps/desktop/src/daemon/index-copy.ts`, `index-acts.ts`, `merge-sides.ts` and `diff-reads.ts`: they state or call what the work built.
- `apps/desktop/src/daemon/chain-command-drops.ts` and each `git status` that carries `--no-optional-locks`: the status takes no lock, as before.
- `apps/desktop/src/daemon/submodule-pointers.ts` and `pr-check/lib/gitcmd.py`: the two statements of the rule.
- `apps/desktop/src/daemon/merge-resolution.ts`, the comment on its environment, and `pr-check/lib/base_gained.py`, `console.py`, `merge_resolution.py`, `shared_state.py` and `chain_check.py`, which say that their git is built by `gitcmd.py`: still so.
- `apps/desktop/test/daemon-diffs.test.ts`, `index-copy.test.ts`, `file-reads.test.ts`, `submodule-pointers.test.ts`, `submodule-pointer-cases.ts`, `daemon-reads-build-commits.test.ts`, `merge-drops.test.ts`, and the cases that call `git status` with no lock: they hold the facts as built, or read git themselves.
