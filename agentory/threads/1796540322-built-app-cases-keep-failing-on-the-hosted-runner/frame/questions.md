# Questions for the planner: built-app cases keep failing on the hosted runner (#970)

The judgments the issue and the routing left open that the tree answered, each with the place that holds its grounds:

- Where the slowed run stands, the broad gate, `Check inputs`, a work item's set or CI: `plan.md` *Alternatives considered*, the rows on where the slowed run stands.
- How slow the run is, and whether that setting catches a known member: `plan.md` *Alternatives considered*, the rows on the throttle and late frames, and `frame/design.md` *Grounding* G9, G9a and G10.
- How the slowed run takes the launcher's turn: `plan.md` *Alternatives considered*, the rows on the turn.
- What "holds still" reads: `frame/design.md` *Data & interfaces* H3.
- Whether the proofer's and the inspector's texts change here: `plan.md` *Alternatives considered*, the rows on the class named for review.
- Whether #653's case is this work's: `plan.md` *Alternatives considered*, the rows on #653's case.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | What does the whole built-app layer cost slowed, which this work's own gate runs (A12) and any later change of the harness runs again? The frame measured one file (G9) and not the layer, because the spawn bounded the framing's probe to one file. | a measurement | Near 2.3 times the layer's own time, as one file took: the gate of a change of the harness gains that time, once. Far above it: the orchestrator weighs whether a change of the harness alone runs the layer slowed. | The slowed run selects as H2 states. Phase 2 measures `pnpm run test:app` at full speed and slowed and writes both in `trail/phases/phase-2.md`. | answered: phase 2 measured `test:app` at `1fe2f3b5`, 172.4 s at full speed and 353.9 s slowed, 2.05 times, with the 1-minute load under 10 (`trail/phases/phase-2.md`) |
| Q2 | Does each built-app case pass on the hosted runner at the head the inspection reads (A13)? The run needs GitHub's hosted macOS runner, which neither the build's machine nor the framer's environment has. | a person | The draft pull request's `app` job passes each of its runs: the work goes to the pull request. A run fails a case: the case is a finding of the class, routed as `plan.md` phase 3 states. | The orchestrator runs the draft pull request's `app` job up to five times and goes on where none fails a case, as `plan.md` phase 3 states. | answered: The draft pull request #976's `app` job passed at `ef153ba7d` (run 47656692133), the head after the hosted fix pass and its fold, which only records follow; at `c92d7b068` the first attempt of run 47652013333 failed `new-inspection-view.test.ts`, a finding of the class fixed by `96a240687` and `670a67d6c` (`trail/phases/fix-hosted-1.md`), and five runs at earlier heads had passed; the owner set one run at the final head on 2026-12-06 (`routing.md` *The hosted runs*) |
