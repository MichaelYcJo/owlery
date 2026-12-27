# Closing memo: 1798314455-a-submodules-files-are-seen

## Not verified

```aicd
unverified: 1
item: the whole suite, the repository-wide lint and the typecheck at the head that merges
answerer: the broad run: the orchestrator's broad run, for each test file this phase did not run
state: open
```

## Not done

- A chain that runs in a worktree with a submodule Owlery could not look inside goes on, and nothing stops it. `frame/design.md` *Cases left out* defers it to #2006.
- A commit of a submodule that only a tag holds which the person made there and never pushed is not named before a delete. `frame/design.md` *Cases left out* defers it to #2006.
- A file a program outside Owlery writes into a worktree with a submodule between the daemon's last read of the loss and git's removal goes with the folder. `frame/design.md` *Cases left out* has it as nothing owed.
- A commit that only the reflog of a submodule's `HEAD` or of a branch holds is not named before a delete, such as one a `reset` left behind. D2 names what `HEAD`, a branch or the stash holds, and Owlery names no such commit of the worktree itself.
- A change that is staged in a submodule and in none of its files is not named where the submodule was deinitialized by force. Its index still stands in the git directory, and its files are gone by the person's own command.
- A file of a submodule marked `assume-unchanged` or `skip-worktree` in its index is not named where it changed and git does not print it, as no such file of the worktree itself is.
- A condition of the person's own configuration on the place of the repository (`includeIf` with `gitdir`) is judged for the look by the place of the git directory Owlery makes. A line ending set by such a condition for a submodule's place does not hold for the look, which can then name a clean file as changed. A setting of the submodule's own on a file of patterns outside it (`core.excludesFile`, `core.attributesFile`) is not read either, since its value is a path. Read in the code, and not run.
- The Changes tab does not read "Not staged" again by itself where a file inside a submodule is all that changed since its last read. It does at "Refresh", at an act in the tab, and where the branch, its other changes or a pane's state moves, so until then the place can be missing or old. Read in the code (`view/diff.ts#changesKey`), and not run.
- "Not staged" names no folder that git cannot open, of the worktree or of a submodule, and no file in the folder of a submodule that was never made ready. The delete dialog names both.
- An archive of a worktree with a folder git cannot open says nothing of that folder. Read in the code (`worktree-archive.ts`), and not run.
