# Questions for the planner: #1371, a run on the real path waits on checks that can no longer all pass

The issue left these judgments open, and the tree or a probe answered each:

- Whether the daemon's own wait on a pull request's checks needs the change: it does not, `frame/design.md` G6.
- Which party takes a run on the real path today, and so where the bound's rule stands: the orchestrator, under `CLAUDE.md`, `frame/design.md` G7 and G4.
- Whether `agentic pr-wait` could serve the run's wait: it could not, `frame/plan.md` *Alternatives considered* A3.
- How a check's state and a rerun's newest run are read: through gh's buckets and its list, `frame/plan.md` *Alternatives considered* A1 and A6, with `frame/design.md` G8 and G9.
- Whether a closed pull request ends the wait: it does not, `frame/plan.md` *Alternatives considered* A7.
- Where a run's bound is written before the run starts: the *Verified by* cell, `frame/plan.md` *Alternatives considered* A10.

No question is open.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
