# Grounding: the reads of a branch's changes write nothing and miss no submodule

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them* | An inspection lapses at a path a later commit of the branch's own changed. A reading that misses such a path contradicts it, in the daemon and in the check (S7) |
| `docs/architecture.md` *Overall layout* | Each new subject takes a file of its own: `index-copy.ts` and `submodule-pointers.ts` |

## Facts

Probes ran with git 2.54.0 (Apple Git-157) on macOS, in repositories made in a scratch directory with no global and no system configuration.

- **F1, what produces #1204.** `git diff` refreshes the index it reads where the worktree is one side, and writes it back whether or not it was given `--no-optional-locks`. Executed, with a file touched before each command and the index's bytes, time and inode compared: `git diff`, `git --no-optional-locks diff` and `git diff <commit>` rewrote it. `git diff --cached`, `git diff <a> <b>`, `git diff-index --cached` and `git ls-files` did not. The producer is git's, and the daemon chooses which index git is given.
- **F2.** `git status` rewrote the index, and `git --no-optional-locks status` did not (executed).
- **F3.** A `git diff` given a copy by `GIT_INDEX_FILE` left the worktree's index as it was. The status git runs inside a populated submodule still rewrote the submodule's own index, and did not once `--no-optional-locks` was given beside the copy (executed).
- **F4.** `git -c diff.autoRefreshIndex=false diff` writes nothing, and lists a file whose bytes did not change as modified (executed).
- **F5.** With another git's `index.lock` standing, `git diff` answers with exit code 0 and writes nothing (executed).
- **F6, what produces #783.** Under `ignore = all` in `.gitmodules`, `diff`, `diff-tree`, `diff-index`, `log` and `show` leave a moved pointer out between two commits and between a commit and the index. Under `diff.ignoreSubmodules=all`, `diff`, `log` and `show` do, and `diff-tree` and `diff-index` do not. `--ignore-submodules=none` named it in each (executed).
- **F7. Only a setting that names the submodule undoes the line of `.gitmodules`.** `-c diff.ignoreSubmodules=none` left the pointer out under it. `-c submodule.<name>.ignore=none` named it, and needs the submodule's name. Git reads the line from `HEAD` too, where the worktree and the index hold no `.gitmodules` (executed). So the option on each command is the one means that needs no list of submodules.
- **F8.** `git log --format=%H -- <path>` lists the commit of a hidden pointer, so a walk that asks for commits by path misses none (executed). `git show <commit>:<path>` and `git log -g` take the option and print what they print without it (executed).
- **F9.** With no setting, a submodule that holds only an untracked file is left out by `git diff` and by `--ignore-submodules=untracked`, and named by `none` (executed).
- **F10.** `git status` names a staged pointer under both settings, and `git commit` commits it, while `git diff --cached --quiet` says nothing is staged (executed). Under `ignore = all`, `git add --all -- <submodule>` stages nothing and prints a hint, with exit code 0 (executed).
- **F11, the defect end to end, and one place that ends it.** A clone of this branch's check was asked about a commit that moves a pointer after an inspected commit. Under the line of `.gitmodules`, `chain_check.py`'s readings of the inspection, of the rounds, of the gate's run and of the paths the pull request changes each said that nothing changed. Under `diff.ignoreSubmodules=all` all but the rounds' did. With H1 applied in `gitcmd.py#argv` alone, each named the submodule under both settings, and the answers with no setting were the same as before (executed).
- **F12.** Each `diff`, `diff-tree` and `log` of the check whose output it parses is built by `pr-check/lib/gitcmd.py`. In the daemon, each command of the next table starts through `apps/desktop/src/daemon/bounded-git.ts`, but for those of the release's git, which start through `apps/desktop/src/daemon/release-close-github.ts`.
- **F13.** Each file the build grows stands under the guide of 800 lines of `scripts/file-sizes.mjs`, and `commit-reads.ts`, at 809, takes one option on one line.

The reads of what a branch, the index or the worktree changed, listed from every call under `apps/desktop/src/daemon` and `pr-check/` whose git command prints a change (executed with `git grep`, each call then read):

| Read | A stale index | The two settings today |
|---|---|---|
| `branch-since-base.ts`: the branch's commits, its build commits, its changed files | not touched | missed under both |
| `commit-reads.ts`: the paths a push sends, those of a walk of commits, the commits of a line outside a folder, the paths between two commits, the diff and the paths since the fork, what changed outside a folder | not touched | missed under both |
| `commit-reads.ts`: the paths of one commit; `small-change.ts`: the count of a tail | not touched | missed under `.gitmodules` alone (`diff-tree`) |
| `commit-reads.ts`: the commits that touch a path outside a folder | not touched | named (F8) |
| `round-commits.ts`: the paths and the diff of a verifying round over merges | not touched | missed under both |
| `merge-sides.ts`: what the base's commits changed at a path in conflict | not touched | missed under both |
| `merge-drops.ts`: the diffs of a path's runs | not touched | missed under the repository's own setting; its git reads no global configuration |
| `merge-resolution.ts`, `base-gained.ts`, and the listings of `merge-drops.ts` | not touched | named: the option is passed |
| `diff-reads.ts`: the sources "branch", "commit" and "turn" | not touched | missed under both |
| `diff-reads.ts`: the source "staged"; `index-acts.ts`: an unstage; `hand-commit.ts`: what is staged | not touched | missed under both |
| `merge-take-back.ts`: the index against the head | not touched | missed under `.gitmodules` alone (`diff-index`) |
| `release-settle-github.ts`, `release-settle-worktree.ts`: what a settle's commit changed; `release-settle-judgment-git.ts` and `release-note.ts`: the records' files the commits added | not touched | missed under both |
| `diff-reads.ts`: the source "unstaged"; `index-acts.ts`: a stage; `merge-sides.ts`: the unmerged paths | rewritten | the worktree's own change is left out, as the person's setting asks |
| `file-reads.ts`: the marks of a folder | not touched: a copy; a submodule's own index is rewritten (F3) | missed under both, a committed pointer among them |
| `git status` in `commit-reads.ts`, `worktree-loss.ts`, `worktree-archive.ts` | rewritten | a staged pointer is named, the worktree's own change left out |
| the other `git status` calls of the daemon, of the paths a caller names, and in `chain-command-drops.ts` of the files that differ from what is staged | not touched: `--no-optional-locks` | the worktree's own change is left out |
| `chain_check.py`: what the pull request changed, what moved since the inspection and since the gate's run | not touched, but under `--worktree` | missed under both |
| `chain_check.py`: the commits after a round's target; `small_change.py`: the count | not touched | missed under `.gitmodules` alone (`diff-tree`) |
| `merge_resolution.py`, `base_gained.py` | not touched | named: the option is passed |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Pass `--ignore-submodules=none` at each call, as #783's text has it | The next read of a change is written without it, as those of #1980 were, and misses the pointer with no case failing | One place holds the rule for each read there is and each one to come. What the *Done when* asks of each read, that git runs with the option, holds |
| Keep the option at each call, and hold it with a case that reads the source for a `diff` without it | The case has to tell a `diff` that reads the worktree from one that does not, in arrays built from parts | A guess from words where the start of the command holds the arguments themselves |
| Set `diff.ignoreSubmodules=none` through git's environment | A branch's line in `.gitmodules` stands over it (F7) | It leaves the half of the defect that a branch can write itself |
| Give `none` to a `diff` of a commit with the worktree too | A submodule that holds a build's untracked output is marked as changed in the tab "Files", for a person who set nothing (F9) | `untracked` names every moved pointer, committed or not, and is what git does with no setting |
| Give the source "unstaged" the option too | Under `ignore = all` the tab lists a submodule that a press of "Stage" leaves unstaged with no word (F10), and that `git status` does not list | What stands in the worktree alone reaches no commit, so no round and no inspection misses it |
| Turn git's refresh off with `diff.autoRefreshIndex=false` | Each file whose time moved is listed as changed (F4) | It trades the write for a false list |
| Hand the read `--no-optional-locks` alone | The index is still rewritten (F1) | It does nothing for `git diff` |
| Leave `git status` and the read of the unmerged paths as they are, since #1204 names the tab "Changes" | The daemon's own reads around a stage still take the index's lock beside an agent's `git add` | It is the same cause, and the change is one option on each call |
| Leave the option in `base-gained.ts`, `merge-drops.ts` and `base_gained.py` beside the rule | A reader asks why three calls pass what every call gets | One statement of the rule |
