# Closing memo: 1798314455-a-submodules-files-are-seen

## Not verified

```aicd
unverified: 1
item: the whole suite, the repository-wide lint and the typecheck at the head that merges
answerer: the broad run: the orchestrator's broad run, for each test file this phase did not run
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `0c56d71a180e`, passed
```

## Not done

- A chain that runs in a worktree with a submodule Owlery could not look inside goes on, and nothing stops it. `frame/design.md` *Cases left out* defers it to #2006.
- A commit of a submodule that only a tag holds which the person made there and never pushed is not named before a delete. `frame/design.md` *Cases left out* defers it to #2006.
- A submodule's commit that came into the branch after the work item started, such as with a merge of the base, is named before a delete where no branch of the clone reaches it, though a remote gave it. Nothing in the worktree tells it from one a person made there and pushed only the pointer of, so the delete waits for "Force delete". What the work item's base commit names is not among them.
- A file a program outside Owlery writes into a worktree with a submodule between the daemon's last read of the loss and git's removal goes with the folder. `frame/design.md` *Cases left out* has it as nothing owed.
- A commit that only the reflog of a submodule's `HEAD` or of a branch holds is not named before a delete, such as one that `git submodule update` or `git reset` left behind. #2123 takes it. D2 names what `HEAD`, a branch or the stash holds, and Owlery names no such commit of the worktree itself.
- A change that is staged in a submodule and in none of its files is not named where the submodule was deinitialized by force. Its index still stands in the git directory, and its files are gone by the person's own command.
- A file of a submodule marked `assume-unchanged` or `skip-worktree` in its index is not named where it changed and git does not print it, as no such file of the worktree itself is.
- A condition of the person's own configuration on the place of the repository (`includeIf` with `gitdir`) is judged for the look by the place of the git directory Owlery makes. A line ending set by such a condition for a submodule's place does not hold for the look, which can then name a clean file as changed, and the chain then stops at that file. A setting of the submodule's own on a file of patterns outside it (`core.excludesFile`, `core.attributesFile`) is not read either, since its value is a path. Read in the code, and not run.
- The Changes tab does not read "Not staged" again by itself where a file inside a submodule is all that changed since its last read. It does at "Refresh", at an act in the tab, and where the branch, its other changes or a pane's state moves, so until then the place can be missing or old. The Files tab's marks are read again at the same moments, but for an act in the Changes tab. Read in the code (`view/diff.ts#changesKey`), and not run.
- "Not staged", the Files tab and the chain name no folder that git cannot open, of the worktree or of a submodule, and no file in the folder of a submodule that was never made ready. The delete dialog names both.
- An ignored folder that Owlery cannot open is left out of an archive's store, as each ignored folder is, and does not have the archive keep the worktree's folder. Git's removal then ends in part at it, and a restore of the work item is refused until a person moves the folder away. Read in the code (`worktree-archive.ts`); that git lists such a folder with no warning was run.
- A merge of the base that moves a submodule's commit leaves the submodule's folder at the commit before, as git does (a run in a repository of its own, git 2.54.0). The chain then stops at the submodule's path until a person runs `git submodule update`, as it did before this work, and its sentence does not name that command.
- The chain does not say that it went on past a file `submodule.<name>.ignore` has git ignore. The setting holds in every work item of the repository, and a person's own new file is passed over as a build's is. The Changes tab names the file, and not that.
- A sentence of the chain over several paths no commit holds names the first and how many more there are, and says what ends it for the first alone. Where that is a file of the worktree itself, the command for a file inside a submodule comes once that file is the first named. Read in the code (`stage-commit.ts#outsideSays`), and not run.
- A build that ends over a file git does not track in a submodule runs again at the next start, which is not refused, and ends there again while the file stands and the command its sentence gives was not run (run, `chain-build.test.ts`). It is so for every file a build leaves, since the next build is given them as a draft.
- Owlery tells a pane's session to run the command that hides a submodule's files only on the person's word, and nothing holds the session to it: no sandbox of a role holds that session.
