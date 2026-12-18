# Questions for the planner: usage-panel's S9 and korean-input's cases failed once in a run of the built-app files under load (#1450)

Judgments the issue left open that the tree and the runs answered, each settled where its grounds stand:

- What in usage-panel's cases reads the machine's speed: a press held across a daemon's draw, sent at a point read once with no wait for its element to hold still and no note of where it landed. `frame/design.md` *Grounding* G3, G4 and G5.
- Whether the two files fail for one reason: no. `frame/design.md` *Grounding* G9, and `plan.md` *Alternatives considered*, the row of the cut.
- Whether the renderer's hold on draws is at fault: no run showed it. `plan.md` *Alternatives considered*, the row of the hold.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | What failed korean-input's case in #1383's run | Which case of `apps/desktop/test/korean-input.test.ts` failed in #1383's run of the built-app layer, and with what bytes? #1383's record kept neither, and the frame's runs (`frame/design.md` *Grounding* G6) did not reproduce it: the slowed runs alone and with usage-panel, and the whole layer's runs, all passed the file. A further probe is a run that keeps the case's message, which only a failing run gives. | a measurement | **Cut**: the file goes to an issue of its own whose first *Done when* is the trace, and this work item builds nothing for it. **Keep here**: this work item waits for a run that fails the file, and frames korean-input again from its message. | **Cut**, as `plan.md` *Alternatives considered* chooses; the orchestrator decides it and files the issue from the hand-back's draft. | open |
