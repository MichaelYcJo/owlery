# Changelog: a repository names its fast checks, and a crafter runs them before it hands back

Issue #1796: a failure of a check that reads the whole tree in seconds came out only at the broad gate, after the review rounds. A repository can now name such checks, and the crafter that made the change is told to run them.

- **`agentory/config.json` takes `Fast checks`.** Its value is one command line, run from the worktree's top. Owlery reads it at the branch's head.
- **Each prompt that ends with the heavy runs names the command**: a phase's build, a fix pass, a pass on a batch of line comments and a pass on a failed check. Where the key is absent the prompt says that the repository names none, and where the value is no command line it says so. Neither stops the stage.
- **The crafter runs the command once over the tree before it hands back.** It repairs and commits a failure on a path the branch changed outside the work item's directory, corrects a record of that directory that it writes and leaves it to Owlery to commit, names a failure on any other path without repairing it, and records a command it cannot run in the closing memo. The suite stays unverified, and nothing gates on the run.
- **This repository names `node scripts/documents-check.mjs`.**

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-22 | A repository can name its fast whole-tree checks in `Fast checks` of `agentory/config.json`, and a crafter's prompt has the crafter run them before it hands back. | A failure of such a check came out only at the broad gate, after the review rounds. | Issue #1796, commit dbda2caab |
