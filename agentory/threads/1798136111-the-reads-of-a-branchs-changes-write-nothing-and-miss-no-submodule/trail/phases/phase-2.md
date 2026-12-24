# Phase 2: 1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule

## What this phase found

**What H1 gives each command the daemon passes through it.** The list was made by reading, in each file of `apps/desktop/src/daemon` that starts git through `apps/desktop/src/daemon/bounded-git.ts` or through `releaseGit` of `apps/desktop/src/daemon/release-close-github.ts`, each argument list that opens with a name `git --list-cmds=main,nohelpers` prints.

| Command | Where | What it takes |
|---|---|---|
| `diff-tree` | `base-gained.ts`, `commit-reads.ts#pathsOfCommit`, `small-change.ts` | `none` |
| `diff-index --cached` | `merge-take-back.ts` | `none` |
| `log` | the reads of what commits changed, in `branch-since-base.ts`, `commit-reads.ts`, `merge-sides.ts`, `round-commits.ts`, `release-note.ts` and `release-settle-judgment-git.ts`; and reads that print no change, in `branch-rename.ts`, `build-stages.ts`, `commit-reads.ts`, `worktree-bases.ts` and `worktree-loss.ts` | `none`, which changes nothing that a `log` with no diff prints |
| `show` | `merge-drops.ts`; `commit-reads.ts` and `small-change.ts` for `<commit>:<path>` | `none`, which changes nothing of a file's text |
| `show` that carries the option | `merge-resolution.ts` | left as it is |
| `diff --cached` | `diff-reads.ts` ("staged"), `index-acts.ts` (an unstage), `hand-commit.ts`, `merge-drops.ts`, `release-settle-worktree.ts`; and whether the daemon's own paths are staged, in `build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts`, `daemon-adoptions.ts`, `records-migration.ts`, `records-place.ts`, `settle-removal.ts` and `worktree-stands.ts` | `none` |
| `diff` of two revisions or a range | `branch-since-base.ts`, `commit-reads.ts`, `diff-reads.ts` ("branch", "commit" and "turn"), `merge-drops.ts`, `release-settle-github.ts` | `none` |
| `diff` of one revision | `file-reads.ts#changedPaths` | `untracked` |
| `diff` of no revision | `diff-reads.ts` ("unstaged") and `index-acts.ts` (a stage), each with `-2`; `merge-sides.ts#unmergedPaths` | nothing |
| `add`, `apply`, `blame`, `branch`, `bundle`, `cat-file`, `check-ignore`, `checkout`, `commit`, `commit-tree`, `config`, `describe`, `fetch`, `for-each-ref`, `hash-object`, `ls-files`, `ls-remote`, `ls-tree`, `merge`, `merge-base`, `merge-tree`, `push`, `read-tree`, `remote`, `reset`, `rev-list`, `rev-parse`, `rm`, `show-ref`, `status`, `switch`, `symbolic-ref`, `tag`, `update-index`, `update-ref`, `var`, `worktree`, `write-tree` | the other calls of the same files | nothing |

No `diff` of the daemon names a path before `--`, runs with `--no-index`, or gives an option its value in the next argument.

**Gaps of the frame filled, for the builder of phase 3 and the round.** H1 leaves three forms unsaid. `apps/desktop/src/daemon/submodule-pointers.ts` states what it takes for each, by what git does with it:

- An option of `git diff` that takes the next argument as its value, such as `-S` or `--diff-filter`: the value is no revision. The options are those that `git diff --git-completion-helper` of git 2.54.0 ends with `=`, with `-G`, `-I`, `-O`, `-S` and `-l`. A probe gave each of them `HEAD` as the next argument, and git read it as the value. It read it as a revision after `-U`, `-M`, `-B`, `-C`, `-X`, `--stat` and the other options whose value is optional. Git's own options before the command's name that take a value are held the same way.
- `diff --no-index`: nothing, since it compares two files outside git.
- An argument before `--` that is neither an option nor a value: a revision, whatever it looks like, so `docs/aicd.md` before `--` is one. A caller puts `--` before its paths. Telling a path from a revision would take a git of its own.

**What phase 3 stands on.** `apps/desktop/test/submodule-pointer-cases.ts` holds `POINTER_EXAMPLES`, each with git's own options, the command with its arguments, and what it is told; `givenOf` and `startedWith` give the arguments before and after the rule. An example is arguments alone, so `apps/desktop/test/pr-check-submodules.test.ts` can hand each `givenOf` to `pr-check/lib/gitcmd.py#argv` and compare what follows its own `-c` options. `inspectedPointer` and `movePointer` build the history of S7 under each of `SETTINGS`.

**Choices taken from the row of `frame/plan.md` *Alternatives considered* that leaves the signatures to the build:** `submodule-pointers.ts#namingPointers` takes git's arguments and gives them with the option. A failed command's message quotes the arguments the caller gave, without the option.

**The rule stands at `apps/desktop/src/daemon/bounded-git.ts#start`, which `execGit` and `commitRunner` share.** The frame names the start of a reading git. A commit's commands take nothing by the rule, and a later read made through `commitRunner` holds it. `bounded-git.ts#commandOf` finds the command's name by the same function, `submodule-pointers.ts#commandAt`.

**A *no* of the frame: `apps/desktop/test/pr-check-base-gained.test.ts` held no hidden pointer.** `## Removes` of `frame/design.md` says that it did, and that the file stands unchanged. Its submodule stood under no setting, so nothing held the option that `base-gained.ts` lost. The phase adds a case there whose branch writes the line of `.gitmodules`, read by the check and by the daemon. It holds `pr-check/lib/base_gained.py` for phase 3 too.

**Test files whose stand-in for git tells a command by its arguments' places moved by one place**: `chain-branch-name`, `chain-pull-request`, `chain-route-change`, `chain-route-left`, `chain-start`, `daemon-reads-build-commits` and `daemon-word` (`.test.ts`). They were found by reading each call of `heldGit`, `gitThat`, `beforeGit` and `standIn` that tests `$1` to `$9`, and each case that compares a command's whole text. The base has since taken that condition out of `chain-pull-request.test.ts`. The search missed two files, which the broad gate found and the fix pass after it corrected: `daemon-branch-facts.test.ts`, which compares the whole text of a `show`, and `daemon-worktree-removal.test.ts`, whose hook no longer runs in the `git status` of `worktree-loss.ts` since phase 1 gave it `--no-optional-locks`.

**A statement that R2 of `frame/design.md` does not list**: the comment in `merge-drops.ts#commitDrops` on the pointer being listed "whatever the repository's configuration says" now cites the rule.

**Each new case was seen red.** The two starts of git, each as the base holds it, under the cases of the new file. `<cases>` stands for `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/submodule-pointers.test.ts --bail 1`:

```
agentic red --from c268891fe --timeout 3000 --tests "<cases>" apps/desktop/src/daemon/bounded-git.ts
agentic red: red (exit 1 with the paths as c268891fe holds them, exit 0 at HEAD df069c0a9; 0 of 1 paths did not stand at c268891fe, and 0 files of HEAD's were taken out; 208.0s)
```

```
agentic red --from c268891fe --timeout 3000 --tests "<cases>" apps/desktop/src/daemon/release-close-github.ts
agentic red: red (exit 1 with the paths as c268891fe holds them, exit 0 at HEAD df069c0a9; 0 of 1 paths did not stand at c268891fe, and 0 files of HEAD's were taken out; 32.9s)
```

The seam of the option that `base-gained.ts` and `merge-drops.ts` lost, broken at the start of git, under the case `lapses at a submodule whose pointer the branch put back` of `apps/desktop/test/pr-check-base-gained.test.ts` and `lists a submodule's pointer the resolution added` of `apps/desktop/test/merge-drops.test.ts`, which both failed:

```
agentic red --from c268891fe --timeout 3000 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pr-check-base-gained.test.ts test/merge-drops.test.ts -t hides" apps/desktop/src/daemon/bounded-git.ts
agentic red: red (exit 1 with the paths as c268891fe holds them, exit 0 at HEAD 21dbd7946; 0 of 1 paths did not stand at c268891fe, and 0 files of HEAD's were taken out; 9.4s)
```

The mutants of the new module:

```
agentic mutate apps/desktop/src/daemon/submodule-pointers.ts --timeout 3000 --replace '"-C", "-c", "--git-dir"' '"-c", "--git-dir"' --replace '"-C", "-c", "--git-dir"' '"-C", "-c"' --replace 'if (arg === "--no-index") return null;' '' --replace 'arg === "--cached" || arg === "--staged"' 'arg === "--staged"' --replace 'arg === "--cached" || arg === "--staged"' 'arg === "--cached"' --replace 'else if (DIFF_VALUED.has(arg)) at++;' '' --replace 'cached || revisions.length > 1 ||' 'cached ||' --replace ' || revisions.some((revision) => revision.includes(".."))' '' --replace 'revisions.length === 1 ? "untracked" : null' '"untracked"' --replace 'revisions.length === 1 ? "untracked" : null' 'revisions.length === 1 ? "none" : null' --replace 'args.slice(after, end === -1 ? undefined : end)' 'args.slice(after)' --replace 'const value = carried ? null : ' 'const value = ' --replace 'arg === "--ignore-submodules" || ' '' --replace '"diff-tree", "diff-index", "log", "show"' '"diff-index", "log", "show"' --replace '"diff-tree", "diff-index", "log", "show"' '"diff-tree", "log", "show"' --replace '"diff-tree", "diff-index", "log", "show"' '"diff-tree", "diff-index", "show"' --replace '"diff-tree", "diff-index", "log", "show"' '"diff-tree", "diff-index", "log"' --tests "<cases>"
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (65.1s)
```

The cases of S6 and S9, which hold what stood before the phase, those of S7 and S8, and the one of `diff.submodule`, each under a break of what it names. `<file>` stands for `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/submodule-pointers.test.ts`:

```
agentic mutate apps/desktop/src/daemon/submodule-pointers.ts --timeout 3000 --replace 'revisions.length === 1 ? "untracked" : null' '"untracked"' --tests "<file> -t S6"
red: the cases failed against the mutation (exit 1) (121.9s)
```

```
agentic mutate apps/desktop/src/daemon/submodule-pointers.ts --timeout 3000 --replace 'revisions.length === 1 ? "untracked" : null' 'revisions.length === 1 ? "none" : null' --tests "<file> -t S9"
red: the cases failed against the mutation (exit 1) (1127.3s)
```

```
agentic mutate apps/desktop/src/daemon/bounded-git.ts --timeout 3000 --replace 'spawn("git", namingPointers(args)' 'spawn("git", args' --tests "<file> -t S[78]"
red: the cases failed against the mutation (exit 1) (24.0s)
```

```
agentic mutate apps/desktop/src/daemon/diff-reads.ts --timeout 3000 --replace ', "--submodule=short"];' '];' --tests "<file> -t same.hunk"
red: the cases failed against the mutation (exit 1) (7.2s)
```

**The run on the real path** is the last group of `apps/desktop/test/submodule-pointers.test.ts`: `chain-command.ts#chainCommand` run in a repository whose branch moved a pointer, under each of the two settings. The prompt files it wrote for round 1, for the inspection and for the round that a later move owes each name the submodule and carry its hunk. The command ran in the case's process, and no agent was started.

**The other test files that read a changed path are the broad gate's**, as `frame/plan.md` *Phases* gives phase 2.
