# Questions for the planner: the daemon's, pty and process cases wait on time or read before the daemon answers, and the suite keeps dead, useless and duplicated cases (#977)

The judgments the ticket left open that the tree answered, each with its grounds where it stands:

- Which issues of the list this work closes, and which stay and why: `frame/design.md` *Scope* item 6 and *Scope*, out; the grounds are G4 and G5, and `plan.md` *Alternatives considered*, the rows on closing an issue.
- Where the daemon's signs stand for the non-window layers, and where the daemon gives none whether it should: `frame/design.md` G4, *Scope* items 5 and 7, and *What the daemon could do beyond the issue*.
- How the gate runs the changed files of the two layers under a load like the hosted runner's, its cost and its turn: `frame/design.md` G3 and H2, and `plan.md` *Alternatives considered*, the rows on the slowed run.
- Where the wait helpers and time constants stand: `frame/design.md` H3 and *Scope* item 4.
- How dead, useless and duplicated cases are found, by which exact tools and which judgment: `frame/design.md` G7 and G8, and `plan.md` *Alternatives considered*, the rows of phase 5.
- Whether the `output` after a stopped session's `error` is a defect (#905's question): `frame/design.md` G5.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | What target does `docs/testing.md` *The budget* give the gate's slowed run of the layers `process` and `pty` whole, beside #970's row for the built-app layer? No probe here ran a whole layer: contract rule 2 gives a run of the suite to the orchestrator, and the gate that runs both layers slowed is this work's own (A12). | a measurement | A row read from the seconds the gate's last line gives for the slowed run, set above that reading as #970 set 420 s above 327 s to 354 s; or no row, which leaves the slowed run's cost read by no target. | The orchestrator reads the seconds from its broad gate's last line, and the fold before the inspection adds an operation of `## Rule changes` to *The budget* and *예산* with a target about 1.25 times that reading. | open |
