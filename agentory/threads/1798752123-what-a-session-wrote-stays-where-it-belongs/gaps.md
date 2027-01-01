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

- **The cost of each start is measured and not lowered.** Each start of git now also looks up what the folders of `PATH` are. Beside other runs on one Mac, a start in a worktree took 1.3 ms at the median before and 1.5 ms now with 6 folders on `PATH`, and 1.5 ms and 4.9 ms with 47. A kept answer would save part of it, and would be wrong once a folder changes, so none was built.
- **A program on `PATH` that is itself a link into a worktree is still run.** The rule is about folders. A person would have to make that link by hand.
