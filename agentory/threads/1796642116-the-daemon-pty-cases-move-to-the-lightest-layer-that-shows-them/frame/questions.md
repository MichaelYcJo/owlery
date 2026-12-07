# Questions for the planner: the daemon `pty` cases move to the lightest layer that shows them (#1011, work item (3))

Judgments the issue left open that the tree answered, each with where its grounds stand:

- Whether the cases are made lighter in fact, and by what: `frame/design.md` *Grounding* G3 and G4.
- Whether a layer `daemon` is built, or its alternative: `frame/plan.md` *Alternatives considered*, the first three rows, and G5.
- The unit each `after a split` case waits on: G8 and G9.
- The order against #869, #67 and #619: `frame/plan.md` *Overlap with the release*.
- Which of the chain's `pty` files can take the layer's line: G11, and the last row of *Alternatives considered*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does the whole run stay in the local broad gate, or move to `check` on GitHub's runner with the local gate running the files that read the change? The owner's comment on issue #1011 keeps it local for now and says the question comes back in this frame. The tree gives the grounds and not the choice, which weighs the owner's machine's minutes against a failure that arrives after the inspection. This frame adds one ground: the sixty files are expected at 705 s of 794 s of file time (G7), so this work shortens a whole run by about a ninth of these files' share and does not change what the choice weighs. | a person | **Stays local:** nothing changes, and a whole run costs the owner's machine what it costs today less G7's seconds. **Moves to `check`:** a work item of its own changes the gate and `docs/testing.md` *The runs of a work item*; this work builds the same either way. | Stays local, as the owner set it. No phase of this work builds on either answer. | open |
| Q2 | What time does each file take after phase 2, for the files G7 gives no figure under *Out by a wait*? The spawn allowed timing a few files, so G4 measured two, and a file's kept cases must be run to know what their seconds wait on. | a measurement | Phase 2's run of each file alone, before and after, answers it in H2's table. | G7's *Expected* column, which counts no wait for those files. | open |
