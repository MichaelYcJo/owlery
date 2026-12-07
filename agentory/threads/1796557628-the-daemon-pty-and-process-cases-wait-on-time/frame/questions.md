# Questions for the planner: the daemon's, pty and process cases wait on time or read before the daemon answers (#977)

The judgments the ticket left open that the tree answered, each with its grounds where it stands:

- Which issues of the widened ground this work closes, takes part of or leaves, and why: `frame/design.md` *Scope*, *The ground* and *Scope*, out; the grounds are G4, G5 and G10, and `plan.md` *Alternatives considered*, the rows on closing an issue.
- Whether #679, #680, #681, #682, #980 and #981 come in: `frame/design.md` *Scope*, out, and the rows of `plan.md` *Alternatives considered* that reject them.
- Which classes of the built-app failures remain after #970, and the design for each: `frame/design.md` G10, G11, G14 and G15, *Scope* items 11 to 15, H4 and H7.
- How the launcher, the listing and the CI's install change: `frame/design.md` G12 and G13, H5, H6 and H8, and the rows of `plan.md` *Alternatives considered* on each.
- Where the daemon's signs stand for the non-window layers, and where the daemon gives none whether it should: `frame/design.md` G4, *Scope* items 8 and 10, and *What the daemon could do beyond the issue*.
- How the gate runs the changed files of the two layers under a load like the hosted runner's, its cost and its turn: `frame/design.md` G3 and H2, and `plan.md` *Alternatives considered*, the rows on the slowed run.
- Where the wait helpers and time constants stand: `frame/design.md` H3, H4 and *Scope* item 7.
- Whether the waits and the case limit of the layer `logic` come in: `plan.md` *Alternatives considered*, the rows on the layer `logic`, with `frame/design.md` G18.
- Whether the `output` after a stopped session's `error` is a defect (#905's question): `frame/design.md` G5.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | What target does `docs/testing.md` *The budget* give the gate's slowed run of the layers `process` and `pty` whole, beside #970's row for the built-app layer? No probe here ran a whole layer: contract rule 2 gives a run of the suite to the orchestrator, and the gate that runs both layers slowed is this work's own (A12). | a measurement | A row read from the seconds the gate's last line gives for the slowed run of the process and pty files, set above that reading as #970 set 420 s above 327 s to 354 s; or no row, which leaves the slowed run's cost read by no target. | The orchestrator reads the seconds from its broad gate's last line, and the fold before the inspection adds an operation of `## Rule changes` to *The budget* and *예산* with a target about 1.25 times that reading. | answered 2026-12-07 by the orchestrator, from the broad gate's slowed run of the two layers at `be1a7b69` (G19), as the default gives |
| Q2 | Do the issues' cases pass the hosted runner's `unit` and `app` jobs at the head the inspection reads (A13), and does a hung `install` end at its own timeout there (A17)? The hosted runner is a platform neither this framer's machine nor the build's has, and no run here can make a download hang. | a person | The draft pull request's jobs run up to three times at that head, which reads A13; a hung install is met only when one happens, and A17 is read in the tree until then. | The orchestrator runs the draft's `unit` and `app` jobs up to three times at the head the inspection reads, stops at the first run that fails a case of *Scope* items 9 and 15, and writes what it read in the work item's records; A17 stands on `check-workflow.test.ts`'s read of the tree. | open |
