# Closing memo: 1798314458-a-renamed-branch-keeps-its-work-item

## Not verified

```aicd
unverified: 1
item: The whole suite of the desktop app, the repository-wide lint and the typecheck at the work item's head. Each phase ran the typecheck, and a part of the files that read its change: phase 2 ran 88 of the 354 that `apps/desktop/scripts/tests-reading.mjs` prints for it
answerer: the broad run: every test file of the suite
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `32f1a6cb45d2`, passed
```

## Not done

`frame/design.md` *Cases left out* defers each of these, with its grounds:

- **Another branch of the old name was made before the daemon read the rename.** The work item reads that other branch, as before the work. #2006.
- **The renamed branch is the base of another work item, or the base a person chose for the repository.** The other work item keeps the old name of its base and is read against the commit it started from, as after a rename in the window. #2082.
- **The head of the renamed branch holds a cleared inspection.** The work item is followed, and the commit of the new name in `routing.md` lapses the inspection, as after a rename in the window. #2006.
- **The branch was renamed while an archive had the worktree's folder removed.** The restore makes the branch of the old name again at the archived commit and says before the press that the branch is gone. The renamed branch stands beside it. #2006.

The limits of the build itself stand in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, each under *Limits*.

Cases that drive another program: none in `apps/desktop/test/hand-push.test.ts`: git and the stand-in for `gh`, each run to its end before the next line, and the push the case awaits

The read of the repair `cea3b7df3`: each other place that takes a branch of the remote by its remote-tracking branch was read. One is left as it was: `pull-request-find.ts#pushedAs` gives the branch's own name where a remote-tracking branch of that name stands, whoever pushed it, and a push to the branch's own name goes there too. After a rename that is met only where no earlier name is taken, as for a branch never pushed, or where other than one open pull request stands on the earlier name. It is the same with no rename: #2134. The look has the same limit where another person made the branch of the new name from commits this branch holds, and it holds nothing this branch does not: where other than one open pull request stands on the earlier name, the work item takes theirs.
