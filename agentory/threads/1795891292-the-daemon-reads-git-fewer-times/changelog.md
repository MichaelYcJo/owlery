# Changelog: the daemon reads git fewer times

Issue #377. While a window was connected, Owlery's daemon read each open work item's branch with four git processes every 3 s, and read where a worktree stands with four more before each stage of a chain and each command of the chain command.

- **The daemon reads the branches of every open work item of a repository with one git process.** One `for-each-ref` gives each branch's head, its new commits and its distance from its base. On 2026-11-29 one read of twenty work items' branches started 80 processes before the work and one after it. A git older than 2.41, which knows no `ahead-behind`, and a branch that is gone fall back to the commands of before, so each count stays the one git gives.
- **A chain and the chain command read where a worktree stands with one git process, and ask each question about the base once a step.** One whole chain on the fake adapter started 179 and 178 git processes before the work, and 148 and 145 after it.
- **A plan or a creation of a work item reads the repository's bases with three git processes**, where it started four.
- Nothing a person sees changes: the same counts, the same refusals and the same sentences. `apps/desktop/measurements/daemon-git.md` holds the counts before and after, and `apps/desktop/measurements/suite-times.md` the whole runs W0 and W1.
