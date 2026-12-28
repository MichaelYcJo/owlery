# Closing memo: 1798314456-the-persons-git-configuration-is-met

## Not verified

```aicd
unverified: 1
item: the whole suite, the repository-wide lint and the typecheck gate at the branch's head
answerer: the broad run: the orchestrator, at the work item's first broad gate
state: open
```

## Not done

- The first pull request leaves phase 2 to the second: the signatures of a release's settle and of its tag, which are #2065's. `frame/plan.md` *Phases* names it with its Status cell empty, and nothing of it is built. No row of *Not verified* stands for it, since phase 1 makes no promise that phase 2 has to prove.
- A settle's branch that already stands on the remote with an unsigned commit is taken as the settle, and Owlery signs nothing on it again. `frame/design.md` *Cases left out* defers the case to #2006, and the person can delete the branch.
- `merge-drops.ts#commitDrops` runs the listing of a merge's paths that `mergeResolution` ran just before it. The two now take the same options, so one run would do. It costs one git process and changes no answer, and the frame asks for no change there.
