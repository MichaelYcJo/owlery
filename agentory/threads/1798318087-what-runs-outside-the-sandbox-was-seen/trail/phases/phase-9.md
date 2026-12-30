# Phase 9: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame holds on the tree the build started from**, commit `1d68b2dab`, but for one point of S46, which the third paragraph names. `ea6e5e00b` holds the change and `e91c7cc9f` two more cases of it.

**Decisions on the merge program**, each judged against H6, S38 and *Scope* item 10 of `frame/design.md`. The rule stands in `git-programs.ts#mergedApart`, a command that git is given in the place of the configured one.

- The program is given copies of git's three files, by full paths, in a folder made for that one merge below the system's temporary folder. Git hands a program its files by names at the worktree's top, which name nothing in `/`.
- The program's merge is taken where it ended with 0, and where it ended with a conflict that it marked in the file. In every other case the file gets git's own merge of the text and stays in conflict. That covers a program that failed with no mark, crashed (an exit above 128) or took the file away, and a command that `sh` cannot read.
- It covers one more case that the frame does not name: the program ends with 0, writes to its error output, and leaves one side as it was or an empty file. A command such as `sh tools/merge.sh %O %A %B || true` hides that its script was not found, and the base's side would be lost with no word.
- Where git's own merge finds no clash, the file holds that merge with no marks and is still in conflict, because the program, and not the text, says whether two changes fit. S38 says that both sides' text is marked, which holds only where they clash. A file that is no text stays as the branch holds it, as git leaves one.
- What the program prints goes to git's error output. The daemon reads the answer of `git merge-tree` from the output, and a program that printed there mixed its words into it before this phase.
- A git that is ended at its limit leaves its three files in the worktree. The command takes them away, with its folder.
- The reason of the conflict reaches who settles it. `take-base.ts` names the files that a program did not merge in the sentence of a merge that was taken back, and `merge-pass-stages.ts` gives them to the session of the merge pass.

**The staging of a submodule** (*Scope* item 11, S46). The frame says that a `git add` of a submodule starts a program in it. A run with `GIT_TRACE=1` showed when: `git add` starts a `git status` inside a submodule only where the submodule stands at the commit the index holds. A submodule that moved, which is what the window offers to stage, starts nothing. The case therefore moves the submodule back between Owlery's read and its staging. `index-acts.ts` now stages a submodule by `git update-index --add`, which reads its commit alone and starts nothing in it. A submodule whose folder is gone is staged by `git add --all`, since `update-index` refuses it without `--remove`, and no folder stands there to start a program in.

**Every merge that the daemon starts passes the rule.** The search was `git grep -nE '"(merge|merge-tree|rebase|cherry-pick|revert|am|pull)"|--3way|remerge' -- apps/desktop/src/daemon`. The gits that merge among its lines stand in `take-base.ts`, `merge-tree.ts`, `merge-drops.ts`, `shared-state.ts` and `merge-resolution.ts`, and each is started where `git-hooks.ts#hookEnvironment` gives the settings. None is a rebase, a cherry-pick or an `apply --3way`. A merge that an agent runs in its own session is started by no code of the daemon's, so this rule does not reach it.

**Seen red and broken.** Each of the 14 breaks is a copy of `src/daemon` with one place changed, and the copy of the case's file that reads it. One run took the 14 copies, and each held at least one failed case. The first break takes the whole rule out, and the cases that fail against it are the `seen red` of S38. The thirteenth stages by `git add` and is the `seen red` of S46. The others are: a program's word on one side alone, the marks it owes, the cleaning after a git that was ended, a temporary folder whose path holds a quote, the names of the sides at a git that does not give them, the program's output, the start in the main checkout in the place of `/`, the bound of 128, a worktree's full path in the command, the two callers that name the files, and the exit that says a conflict.

```
node scripts/test-in-electron.mjs test/test_tmp_b1.test.ts … test/test_tmp_b14.test.ts
      Tests  60 failed | 299 passed | 528 skipped (887)
```

Not broken: the two places that hand git a failure where `git merge-file` or the copying back of the merge fails, since no case makes either fail.

**The set the phase ran**, under `node scripts/test-in-electron.mjs` in `apps/desktop`: 27 files, which are the cases of the changed modules and of each module that merges or stages, with `citations`, `file-sizes`, `import-closure` and `tests-reading`. One case failed of 510, the last assertion of the submodule case above, which expected an order of three starts that git does not promise. `e91c7cc9f` corrects it, and the run of the fix pass on round 12 holds that file again. `node scripts/documents-check.mjs`: `The documents' leg passed: 8 documents, each with its Korean twin.`

Cases that drive another program: none in `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/index-acts.test.ts` and `apps/desktop/test/merge-pass-stages.test.ts`: units of the daemon called in the case's own process, on real git, each awaited
