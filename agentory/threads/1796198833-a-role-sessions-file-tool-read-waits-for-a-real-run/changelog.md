# Changelog: a role session's file-tool read of a worktree file waits for a real run

This work holds the third *Done when* item of #550; the first two, the owner's walk of a real hand-over and its ledger, stay open. It changes tests only: the app and its daemon do not change.

- **The `role:refusal` case now has the stand-in model's file tools read, search and list a file of the worktree, and holds that none is refused.** A `Read` of the worktree's `README.md`, a `Grep` for a word it holds and a `Glob` that lists it follow the case's four reads of the run folder, for each of the five pairs, and each result is checked by its call's id. On Claude Code 2.1.334 the daemon is not asked about them and the file's content comes back. A rule that came to refuse a worktree read, or a Claude Code that began asking the daemon about one, turns the case red.
