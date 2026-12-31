# Closing memo: 1798642573-the-window-draws-the-path-of-each-work-item

## Not verified

```aicd
unverified: 1
item: The whole suite of apps/desktop at the phase's end: the phase ran the files it changed and the files that call a unit whose output or signature moved, and not every file that reads a changed path. The type check of apps/desktop ran and passed.
answerer: the broad run
state: open
```

```aicd
unverified: 2
item: The whole suite of apps/desktop at the end of phase 2: the phase ran the files it changed and the files that open a work item's view or a list's preview, and not every file that reads a changed path. The type check, the check of the documents and the check of the file sizes ran and passed.
answerer: the broad run
state: open
```

```aicd
unverified: 3
item: The whole suite of apps/desktop at the end of phase 4: the phase ran the files it changed and the files that read a pull request, its checks or its merge through the changed units, and not every file that reads a changed path. The type check, the check of the documents and the check of the file sizes ran and passed.
answerer: the broad run
state: open
```

## Not done

The cases `frame/design.md` *Cases left out* defers, each with nothing owed by its *Decision* cell:

- A rerun of a check that no GitHub workflow runs shows the check's newest state and no count.
- What each earlier attempt of a workflow ended in is not shown, and the count of its runs is.
- A frame changed by hand, with no `Reframed` line, gives no step.
- An order of two merges that a plan states in words gives no arrow, and the path counts it (`orderInWords`).
