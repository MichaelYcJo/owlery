# Questions for the planner: the daemon `pty` cases move to the lightest layer that shows them (#1011, work item (3))

Judgments the issue left open that the tree answered, each with where its grounds stand:

- Whether the cases are made lighter in fact, and by what: `frame/design.md` *Grounding* G3 and G4.
- The unit each `after a split` case waits on: G8 and G9.
- The order against the release's other work: `frame/plan.md` *Overlap with the release*.
- Whether a layer `daemon` is built, and which of the chain's `pty` files take its line: #1020's, with the frame's grounds for both at `f55e7318` (`frame/design.md` *Scope* *Out*).

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether the whole run stays in the local broad gate or moves to `check` | Does the whole run stay in the local broad gate, or move to `check` on GitHub's runner with the local gate running the files that read the change? The owner's comment on issue #1011 keeps it local for now and says the question comes back in this frame. The tree gives the grounds and not the choice, which weighs the owner's machine's minutes against a failure that arrives after the inspection. This frame adds one ground: the files of G7 are expected at 705 s of 794 s of file time, and 1.4 s of the difference stands in the three files that moved to #1020 (G7), so this work shortens a whole run by about a ninth of these files' share and does not change what the choice weighs. | a person | **Stays local:** nothing changes, and a whole run costs the owner's machine what it costs today less G7's seconds. **Moves to `check`:** a work item of its own changes the gate and `docs/testing.md` *The runs of a work item*; this work builds the same either way. | Stays local, as the owner set it. No phase of this work builds on either answer. | open |
| Q2 | Each file's time after phase 2 | What time does each file take after phase 2, for the files G7 gives no figure under *Out by a wait*? The spawn allowed timing a few files, so G4 measured two, and a file's kept cases must be run to know what their seconds wait on. | a measurement | **Phase 2's runs**: phase 2's run of each file alone, before and after, answers it in H2's table. | G7's *Expected* column, which counts no wait for those files. | answered 2026-12-08 by a measurement: **Phase 2's runs**; phase 2's H2 (`trail/phases/phase-2.md`, built at `fba033d4`) gives each file's time before and after, run back to back |
