# Questions for the planner: a new worktree's install leaves Electron unable to start (#619)

The issue left two judgments open, and the tree and the frame's probes answered both:

- Whether the worktree's setup restores Electron's download, the launcher names what is missing, or both: both, by the rows of `frame/plan.md` *Alternatives considered* that open with the `postinstall` and with the launcher.
- Where the step stands in the daemon's setup of a worktree (#59) and the scripts: in the `postinstall` of `apps/desktop/package.json`, which the setup's `pnpm install` runs, so neither the daemon nor `.worktreesetup` changes (`frame/design.md` G8, and the `.worktreesetup` row of *Alternatives considered*).

No question stays open.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
