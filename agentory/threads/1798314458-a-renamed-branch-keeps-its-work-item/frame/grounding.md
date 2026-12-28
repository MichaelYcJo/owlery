# Grounding: 1798314458-a-renamed-branch-keeps-its-work-item

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md`, *Records are committed to the repository*, the rule on a rename the records cannot take | Owlery finds a work item's directory by the branch `routing.md` names, so a name stored without the row takes the records out of the window. The row is written before the store, and a name the records cannot take is not followed |
| the same section, the rule on the commit of a person's word | The new name in `routing.md` has a commit, a wait and a retry already, which *Scope* item 2 takes |
| `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule on a new work item's branch | A worktree's branch that Owlery did not make already becomes a work item's by a read. This work adds the read of a renamed one |
| `docs/roadmap.md`, *Releases and the tracker*, test 5 | Why the issue stands: the window shows a work item with nothing read of it, and gives no way forward |

## Facts

**What produces the symptom.** The daemon stores a branch's name and asks git by it. `git branch -m` takes the name away, and nothing in the daemon looks for the new one: only its own rename, `apps/desktop/src/daemon/branch-rename.ts` through `apps/desktop/src/daemon/daemon-work-items.ts`, writes another name into the store. The producer stands in the repository, and it is what the issue asks to change.

- F1. In `apps/desktop/src/daemon/daemon-reads.ts` a read that finds no branch of the stored name drops what was read of the work item, and the window then draws no count, commit or change for it. No sentence of the window says why. The rename dialog answers that the branch is gone and refuses (`apps/desktop/src/daemon/worktrees.ts`), so the work item has no way back in the window.
- F2. `executed`, git 2.54.0: `git branch -m` writes `Branch: renamed refs/heads/<old> to refs/heads/<new>` into the log of the branch, which moves to the new name, and into the log of `HEAD` of each worktree that stood on the branch, wherever the command ran. It is so for a chain of renames, after `git pack-refs`, under `-M` over another branch, with the reftable backend and under a Korean locale. The probes were scripts of `git init`, `git worktree add` and `git branch -m` in a scratch directory.
- F3. `executed`, the same probes: with the worktree on another branch at the rename, the line stands in the branch's own log alone. With `core.logAllRefUpdates` false it stood in the log of `HEAD`, which existed already, and not in the branch's. A copied branch (`git branch -c`) holds the line of the rename before the copy, and then a line `Branch: copied`. So neither log alone is enough, and the name is followed line by line and not taken from the log's holder.
- F4. `executed`, the same probes: after `git switch -c <new>` and `git branch -D <old>` no log holds such a line. `git branch -m <old>` then gives the name back. Git refuses `-m` for a branch under a rebase and allows it during a merge.
- F5. `executed`, the same probes: the section `branch.<name>` of the repository's `config` moves with the rename and keeps the old name of the remote's branch in `merge`. `apps/desktop/src/daemon/pull-request-find.ts` and `apps/desktop/src/daemon/push-name.ts` read that upstream, so a pull request and a push find the remote's branch under its old name.
- F6. `apps/desktop/src/daemon/branch-rename.ts` already tells its own rename by that line, and says that git does not translate it.
- F7. `executed`, `git log --walk-reflogs --branches` with a pattern, three times in this repository with 71 local branches, on the owner's Mac under other runs' load: 0.02 s to 0.03 s of the process's own time and 0.11 s to 0.46 s in all. No number of the frame is set from it. It is why the look is made only for a gone branch, and ends after a second one that found nothing. A gone branch cannot be renamed, so such an answer holds until a branch of the name stands again.
- F8. The branches are read only while a client is connected (`apps/desktop/src/daemon/daemon-reads.ts`), and the pull requests also with none (`apps/desktop/src/daemon/daemon-pull-request.ts`). So *Scope* item 4 asks for the look in both.
- F9. A rename in the window is refused while the work item's chain runs, since a chain finds the records by the branch's name (`apps/desktop/src/daemon/work-item-setting.ts`).
- F10. A directory is a work item's only where it alone names the branch (`apps/desktop/src/daemon/decision-record.ts`), and `apps/desktop/src/daemon/renamed-routing.ts` reads no directory for the new name. So a rename to a name that an earlier work item's directory still bears takes the records out of the window today, a rename in the window among them.
- F11. `routing.md` is not among the closing records of `apps/desktop/src/daemon/chain/record-names.ts`, so a commit of it after a cleared commit lapses the inspection. No run was made of it here: `unverified`, answered by the case of S1 the build writes, or by a run of `apps/desktop/src/daemon/inspection-state.ts` over such a commit.
- F12. The class. The names of branches that `apps/desktop/src/daemon/repositories.ts` stores for work it still asks git about, read from its stored forms, are a work item's branch, a work item's base branch, a repository's chosen base, and the branch a release was opened on. The first is this work. The next two are a row of `frame/design.md` *Cases left out*. The last is an integration branch that GitHub names too. The names in `ledger.jsonl`, in the kept merges and in an archive's manifest say what was, and are not asked of git as a live work item's branch, but for the restore of *Cases left out*.
- F13. `apps/desktop/src/daemon/daemon-pull-request.ts` holds 971 lines at the commit read, and `scripts/file-sizes.mjs` lets no file pass 1,000. The follow stands in modules of its own, and the watch only asks it.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Take the branch the worktree's `HEAD` names wherever the stored one is gone | A person deletes a merged branch and starts other work in the same worktree with `git switch -c`; the work item takes that work's branch, and a delete of it may then remove it | It says something false of the work, and git's log tells the two apart |
| Tell the rename by the commits: a branch that holds the last head read | A branch cut from the work item's own, before the old one was deleted, holds the same commit. After a start the daemon holds no last head | A guess where git keeps the fact |
| Read the log of `HEAD` alone, or the branches' logs alone | F3 gives a rename that each of the two misses | Both are read at one cost |
| Ask the person at every rename whether it is the same work | A person who just typed the rename is asked what git already says, and the work item stands without its branch until they answer | The issue lets either way close it. The person is spoken to where the log does not say |
| Fix the symptom alone: say in the window that the branch is gone, and follow nothing | The work item stays without its branch until the person gives the old name back | The change of what produces the symptom is what the issue asks for |
| Store the new name and leave `routing.md` as it is | The records leave the window, and a merge finds no directory of the work item | `docs/architecture.md` *Records are committed to the repository* |
| Find a work item's directory by something else than its branch's name | Each reader of the records changes, with the check on GitHub, and records already written name branches | The structure's premise holds: a branch carries its records, and the row can be written. It is no work of this issue |
| Place the follow in `apps/desktop/src/daemon/daemon-reads.ts` or `apps/desktop/src/daemon/daemon-work-items.ts` | Two subjects ask for it, and each of those files answers for another | A new subject lives in a module of its own |
