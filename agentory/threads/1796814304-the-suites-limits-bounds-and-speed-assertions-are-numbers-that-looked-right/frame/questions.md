# Questions for the planner: #1142, the suite's limits and bounds set from measured runs

What the issue and its comments left open that the tree, the records or a probe answered, so that nobody reopens it:

- What produces the symptom, and which part of it is this work's: `frame/design.md` G1.
- How many places the class holds, and which outcome each group gets: G2.
- Whether the suite's limits change, and on what grounds they stand: `frame/design.md` G12, after the owner's narrowing of 2026-12-09, and the first rows of `frame/plan.md` *Alternatives considered*.
- What share names a run slower than usual, which runs give it and under what load: G14, the rows of *Alternatives considered* on the share, the usual time and the measured runs, H4 and H10.
- Where a run's earlier times are read, and who files an issue for what the list names: G13, H8, H9, and the rows of *Alternatives considered* on the hosted job, the gate's records and the daemon.
- How a hang is told from a slow run: G4, and the row of *Alternatives considered* on a failure of a measured run.
- Whether the complete quit cut at 60 s on 2026-12-08 hung or ran slow, which #1026's `frame/questions.md` Q2 at `cbdbca1d` left to the work: G4.
- Whether Vitest's end of a worker that holds a hung call fits within the margin `MARGIN_MS`, which round 1 of #1026's part 1 left: G6.
- How the options a case hands the daemon are listed: *Scope* item 3, H3, and the rows of *Alternatives considered* on the kind `option`.
- Whether `slowed-page.test.ts` and `pane-links.test.ts`'s hung cases are this work's: *Scope*, Out, and G4.
- Whether this work sets the count of built-app files at once: the row of *Alternatives considered* on the count.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Cut phase 3, the speed assertions, into a work item of its own | The work holds three phases and a measured run between the first two. Phases 1 and 2 set every limit, bound and timeout from the measured runs and name a figure a run comes near, which are *Done when* 1 and 2 and what fails the release's hosted runs. Phase 3 sets the cases that assert the machine's speed, *Done when* 3, from the same runs' readings. The owner's direction of 2026-12-08 is that work with many phases merge in parts, so early effects land. A person answers, since how the owner's issues are cut into pull requests is the owner's to set, and the run builds on the default without waiting. | a person | **Cut**: phases 1 and 2 build in this pull request, #1142's body is narrowed to them, and the pull request closes it. The orchestrator files an issue for phase 3 from `frame/design.md` *Scope* item 7, A10, the third paragraph the fifth operation of `## Rule changes` adds with its Korean edition, and H4's readings, which the orchestrator keeps for it; the framer's fold moves them out of this frame. **One pull request**: the three phases build here and close `#1142`; the limits merge once phase 3 has been built and reviewed. | **Cut** | open |
| Q2 | Who takes the measured runs and the runs on GitHub's runner | The hosted half of H4, and the hosted readings of A8 and A10, run on GitHub's macOS runner, which neither the build's machine nor the framer's environment has. This is Q3 of #1026's frame at `cbdbca1d` and Q1 of #1141's frame. | a person | **The orchestrator's draft pull request**: the orchestrator opens the branch at phase 1's last commit as a draft pull request into the release branch, as `docs/testing.md` *`check` on GitHub* has a head read on the runner before the inspection, runs at least eight attempts, downloads each attempt's `case-times-*` artifacts and reads the jobs' times, and takes the three Mac runs at the same commit. **A person runs them**: the owner starts the attempts and the Mac runs and hands the records on. | **The orchestrator's draft pull request** | open |
