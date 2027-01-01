# Questions for the planner: a shard of the release's check ends on a slow runner

Judgments the issue left open and the tree or a probe answered:

- What the time is spent on: `frame/grounding.md` *Facts*, "What produces it".
- What the sum has to fall to: `frame/design.md` *What the sum has to fall to*.
- What the waits' and the slots' work items leave to this one: `frame/plan.md` *Overlap with the release*.
- Whether the deal takes a cancelled run's times: built on another branch of the issue, the first row of the same section.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Does the sum fall far enough for the slowest runner seen? | After phases 1 to 3, do the files sum to at most 10,390 s in the measure of `frame/design.md` *What the sum has to fall to*? The probe gave the processes of one chain; no probe on this Mac gives the time of the suite on GitHub's runner, and the suite may not run here. The run of phase 4 answers it. | a measurement | **Reached**: the pull request closes `#2073`. **Short**: the work merges with what it saved, its pull request reads `Part of #2073`, and the issue stays open with the figure and the next cut, which is the first further cut `frame/grounding.md` *Alternatives dropped* names. | The three phases are built as written, and the issue closes only on **Reached**. | answered 2027-01-02 by a measurement, run 53175482826 of `check`: **Short** |
