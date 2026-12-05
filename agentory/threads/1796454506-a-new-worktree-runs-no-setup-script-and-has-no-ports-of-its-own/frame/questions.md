# Questions for the planner: a new worktree runs no setup script and has no ports of its own (#59)

The issue left four judgments open, and the tree and a probe answered each. They are not open:

- Where a repository names its setup: `.worktreesetup` and `.worktreeinclude`, which #97 placed and this work keeps (`frame/design.md` G1; `plan.md` *Alternatives considered*, the row "Keep `.worktreesetup` as the one place a repository names its setup command").
- How a range of ports is chosen: `plan.md` *Alternatives considered*, the rows "A block of ten consecutive ports for every work item", "The pool from 41000 to 47999" and "A probe that listens on each of `127.0.0.1`, `::1`, `0.0.0.0` and `::`", with `frame/design.md` G6 and G7.
- How the script and the panes learn their ports: `frame/design.md` H1.
- When the ports are freed: `plan.md` *Alternatives considered*, the row "Free the block when the work item leaves the store".

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does a command an agent runs in a real Claude Code pane of a work item see `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT` (`frame/design.md` S5)? The cases hold the pane process's environment, and phase 1's run holds a shell pane. Whether Claude Code passes the pane's environment on to the commands of its Bash tool needs a session signed in to Claude Code, and no agent of this release runs a real `claude` login session | a person | Yes: nothing more is owed. No: a Claude Code pane's agent finds no block, and a follow-up issue gives it one by another way, such as the session's own settings | The run builds on yes, from the case of the pane's environment and the shell pane's run. The owner checks it once: open a Claude Code pane of a work item and ask it to run `echo $OWLERY_PORT $OWLERY_PORT_COUNT $PORT`, which prints the block the view names | answered 2026-12-05 by the orchestrator: yes. The S5 cases hold that a Claude Code pane's process starts with the block, and Claude Code's Bash tool runs with its process's environment, executed in a signed-in Claude Code session on this Mac whose Bash tool printed its terminal pane's variables (`gaps.md`, the row of Q1) |
