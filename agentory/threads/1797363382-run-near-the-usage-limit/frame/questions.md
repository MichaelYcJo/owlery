# Questions for the planner: a run started near the usage limit is held, and a stage the limit ends is told apart (#74)

The issue left these judgments open, and the tree answered each. They are not reopened here:

- The threshold, 90% of any window whose reset time has not passed: `frame/plan.md` *Alternatives considered*, row 6, with `frame/design.md` G16.
- What the daemon does with old values: `frame/plan.md` *Alternatives considered*, row 9, with `frame/design.md` G15.
- Where a person changes the threshold: `frame/plan.md` *Alternatives considered*, row 12.
- Whether the daemon holds the run or tells the person: both, as `frame/design.md` S1 and S8 state.
- How a stage the limit ends is told apart without losing an earlier build's store: `frame/plan.md` *Alternatives considered*, row 4, with `frame/design.md` G5.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A real stage ended at the usage limit | Does Claude Code hand over a limit value of status `rejected` before it ends a turn the usage limit stopped, so that the daemon tells the stage apart (`frame/design.md` S9, G14)? The tree cannot answer it: no recorded run reached a limit, and the recordings' values were replaced. No probe can answer it either: it needs an account at its limit, and only spending the owner's subscription reaches one. So the run on the real path of the issue's fourth *Done when* item is the owner's to take or to leave to the first real meeting. | a person | **Run it before the merge**: the owner runs a work item's chain on an account brought near its limit, on the built app of the branch, and reads that the stage says "Usage limit" and that the chain resumes after the reset; the pull request then closes #74. **Read it at the first real meeting**: the build goes by the published status, the suite holds the mechanism through the fake adapter, and the first stage that meets the limit after the merge shows the result in its approval line; the pull request is `Part of #74` until then. | **Read it at the first real meeting** | open |
