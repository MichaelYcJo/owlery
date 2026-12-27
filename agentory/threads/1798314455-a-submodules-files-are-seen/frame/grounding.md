# Grounding: a submodule's files are seen

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters*, the rule that a read of a worktree's changes enters no submodule | *Scope* items 1, 4, 5 and 6: that nothing a submodule's configuration names runs is kept, and the blindness is what changes |
| `docs/architecture.md` *Agent adapters*, the rule on the repositories read after each stage | D4: a planted repository keeps the words it has in the loss, and the reads of the window wait for no such read |
| `docs/aicd.md`, the rule that no setting of git hides a submodule's moved pointer | L2, C1: a branch can write `.gitmodules` itself, so no setting hides what is inside either |
| `docs/design.md` *The voice of the window's words* | D1 to D5: what will be lost is said before it is lost |
| `docs/architecture.md` *Overall layout* | *Scope* item 1: a new subject in a module of its own |
| `docs/testing.md` *The layers* | the layer each acceptance row names |

## Facts

Each run was git 2.54.0 (Apple Git-157) over scratch repositories, on 2026-12-27.

- **F1, what produces #2019's refusal.** `executed`: `git worktree remove` of a clean linked worktree exits 0 with a submodule nobody initialized, and 128, "working trees containing submodules cannot be moved or removed", with an initialized one. After `git submodule deinit -f --all`, with the folder empty, it still exits 128, since `modules` of the worktree's git directory stands. With `--force` it exits 0. The window sends no force where nothing would be lost (`apps/desktop/src/renderer/view/removal.ts`), and the daemon passes on what the person chose (`apps/desktop/src/daemon/daemon-work-items.ts`).
- **F2, a loss the issue does not name.** `executed`: a submodule of a linked worktree has its git directory at `<main>/.git/worktrees/<name>/modules/<path>`, and the removal takes it. A commit made there, whose new pointer the superproject committed, left the superproject's status empty, and after the forced removal the main checkout's own copy of the submodule did not hold it.
- **F3.** `executed`: with the worktree's folder removed by hand, `git worktree remove` with no force exits 0 and takes the `modules` with a commit made there.
- **F4, the hidden change.** `executed`: with `submodule.<name>.ignore` set to `all`, a plain `git status` prints nothing of a changed file inside, and `--ignore-submodules=none` prints ` M vendor/lib`. The daemon's loss gives the second already (`apps/desktop/src/daemon/worktree-loss.ts`), so since #2019 was filed the change shows as one row that names the submodule and not the files.
- **F5, what produces #2066, and what a look may run.** The daemon's git is given `--ignore-submodules=dirty` for each read of a worktree (`apps/desktop/src/daemon/submodule-pointers.ts`), since git enters a submodule by a `git status` in it. `executed`, over a submodule with a monitor of files, a clean filter, a hook and a nested submodule planted: `git status --ignore-submodules=none` ran the monitor of both, and the clean filter where a file's times had moved. The same with `-c core.fsmonitor=false` still ran the clean filter, in a clean submodule too. A git given a git directory of its own, holding a configuration with nothing of the submodule's, a copy of its index, its `HEAD`'s commit, and the submodule's objects by `GIT_OBJECT_DIRECTORY`, ran nothing in any state, and named the changed, the staged and the new file, and nothing in the clean one.
- **F6, what that git has to be told.** `executed`: with `core.autocrlf` set in the submodule alone, it called a clean file changed until its configuration held the setting. Over a SHA-256 repository it gave a wrong list and exit 0 until its configuration named the object format. Over an index that git split in two it exits 128, and with the tree of `HEAD` missing 128 too.
- **F7, a filter only the submodule names.** `executed`: a file that a filter changes, clean by `git status`, read as changed by F5's git where the index had been written in the same second as the file. `git check-attr filter` through the same git names the filter, and `git config --name-only` in the submodule says that its configuration defines it. Neither runs it.
- **F8, commits.** `executed`: `git log` with `log.showSignature` in the submodule's configuration ran its `gpg.program` over a signed commit, and `git rev-list --format` ran nothing. `--glob=refs/stash` gives no stash, since git reads it as a folder of refs.
- **F9, the class.** `read`: every start of git with `status`, `diff`, `diff-files` or `diff-index` under `apps/desktop/src/daemon`, by `git grep -n -e '"status"' -e '"diff"' -e '"diff-files"' -e '"diff-index"' -- apps/desktop/src/daemon`. Those that compare a whole worktree with git are in `diff-reads.ts`, `file-reads.ts`, `commit-reads.ts`, `worktree-loss.ts`, `worktree-archive.ts` and `chain-command-drops.ts`; `index-acts.ts` and `merge-sides.ts` compare a named path and the unmerged ones. The others name `--cached`, two commits, or paths of the records.
- **F10.** `executed`: with `core.fsmonitor` true in the person's own configuration, a `git status` in a repository with no monitor yet did not hand back its output within two minutes, so L6 has the look turn the monitor off itself.
- **F11.** `read`: `apps/desktop/src/daemon/index-copy.ts` copies an index with the second it was written in, since git reads a file changed in that second by its text. The look owes the same.
- **F12, the bound on a file's size.** `scripts/file-sizes.mjs` refuses a file under `apps/desktop/src` or `apps/desktop/test` past 1,000 lines. At the commit read, `wc -l` gives `commit-reads.ts` 818 and `daemon-work-items.ts` 751, and every other file the work grows is shorter.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Enter the submodule with git's own `status` once the read of planted repositories names nothing | A crafter's command moves a repository in between the read and the git, while the tab is read again and again. The person's own submodule with a monitor runs it at each read | #2066 asks that no program a submodule's configuration names runs, whoever wrote it |
| Enter it with `-c core.fsmonitor=false` and each filter overridden by name | The filters' names are read before the git that runs, so one added between the two runs. A key a later git runs is not on the list | F5: a list of what to turn off is wrong at the first key it misses, and a configuration of Owlery's own holds none |
| Owlery reads git's index format itself | A new form of the index reads wrong, with no word | git reads it as well with nothing of the submodule's configured |
| Say of every initialized submodule that Owlery did not look inside | The sentence stands for ever beside a clean submodule, and nobody reads it | #470's frame dropped it for the same reason, and F5 shows a look that runs nothing |
| Name the submodule and not the files | The person has to open a terminal to learn what is lost, and "Force delete" stays a guess | #2019 asks that the dialog says what goes |
| Have the window show "Force delete" for a clean submodule | The person is asked to force a delete that loses nothing, and learns to check it unread | The force is git's demand and not the person's risk |
| `git submodule deinit` before the removal | git refuses all the same | F1 |
| A row of the tab for each file inside a submodule, with its lines | Each row needs a stage, a comment and an "Open file" that mean nothing there | The files' names are what the person lacked |
| Leave the chain's read as it is | A broad gate passes over a changed file inside a submodule, and its record says that the head passed | *Scope* item 6 |
| Stop the chain over what the look could not read | A repository with a filter of its own in a submodule stops at each start | The first row of *Cases left out* |
