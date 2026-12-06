# Changelog: daemon-hand-git's chain case reads the index only where the refused act would have staged

Issue #963. Before this change, the case "refuses staging while the work item's chain runs, naming the chain, and stages nothing (scenario 7)" failed now and then under the suite's load. It read the whole index while the chain it had started was committing its own `routing.md`, between that commit's `git add` and its `git commit`.

- **The case reads the index only at `feature.txt`, the one path the refused act names.** The daemon already runs a person's stage and the chain's commits one at a time in the worktree, so a person's act never meets the chain's record half staged. Nothing a person sees changes.
