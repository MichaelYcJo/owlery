# Closing memo: 1798752123-what-a-session-wrote-stays-where-it-belongs

## Not verified

```aicd
unverified: 1
item: The whole suite, the lint and the typecheck of the repository at phase 1's tree, among them the built-app files that put a stand-in for git or gh on the PATH
answerer: the broad run: the orchestrator, at the broad gate
state: open
```

## Not done

Phase 1:

- **The cost of each start is measured and not lowered.** Each start of git now also looks up what the folders of `PATH` are. Beside other runs on one Mac, a start for a worktree takes 1.3 ms at the median with 6 folders on `PATH` and 4.5 ms with 47, and one for a main checkout 0.9 ms and 3.5 ms. A kept answer would save part of it, and would be wrong once a folder changes, so none was built.
- **Of the programs on `PATH`, `git` and `gh` alone are read for a link into a worktree.** Another program that git or `gh` starts by its name, such as a filter, a signer or `ssh`, still runs where a link in a folder of `PATH` leads into a worktree. A look at every program there would read thousands of links at each start.
