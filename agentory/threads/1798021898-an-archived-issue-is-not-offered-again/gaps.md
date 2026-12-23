# Closing memo: 1798021898-an-archived-issue-is-not-offered-again

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the built-app files among it, the repository-wide lint and the typecheck over the finished change | the broad run: the files that read a changed path are nearly the suite, and this phase ran nineteen of them |

## Not done

- A pull request that merges on GitHub after its work item was archived is not read, so a build that waits for it stays at rest. The watch followed no archived work item before this work, and `frame/design.md` *Scope* leaves the watch as it is.
- A delete that fails after it removed the store's manifest leaves the work item listed with its issue until the next start, while the daemon no longer refuses a press for that issue. The row offers no such press, and the next start removes what is left of the store, so it is left as it stands.
- The bundle a store keeps of its commits is not read for the issue of an earlier store whose commit git no longer holds. A8 gives such a store no issue, and git reads a bundle's files only once they are written into the repository, which the start does not do.
