# Questions for the planner: the built-app files run only at the owner's display scale (#1445)

The ticket left these judgments open, and the tree or a probe answered them:

- What produces the difference between the Mac and the runner: `frame/design.md` G5, standing on G1, G3 and G4.
- The scale of the owner's Mac and of the runner: `frame/design.md` G1, G2 and G3.
- The saving the issue asks to be measured before a rule is written: `frame/design.md` G6.
- Which scale every start takes, and why not the other: `frame/plan.md` *Alternatives considered*, the `chosen` row of the switch and the `rejected` row of the value 2.
- Whether the measurement runs and the screenshot run take the scale: `frame/plan.md` *Alternatives considered*, the `chosen` row that names them.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Pin every start's scale, or the issue's narrower switch | The issue asks for a variable that starts the app at one pixel to the point, and for a rule that has a phase run its changed built-app files at that scale. The frame instead has every start of the suite's app draw at one pixel to the point, with the variable naming another scale, and adds no run. The frame removes what produces the difference, the display's scale reaching every case (`frame/design.md` G5). Which one the work builds is what the product's suite should be, which no read of the tree settles. | a person | **The frame as written**: every run draws at one pixel to the point, so each gate on the Mac and the hosted run draw the same page whatever display is attached. No phase pays a second run. A case that holds only at two pixels to the point runs only where a run sets `OWLERY_TEST_SCALE=2`. **The issue's design**: the app keeps the display's scale unless the variable asks for one, and `docs/testing.md` has each phase run its changed built-app files once more at one pixel to the point. Gates on one Mac go on differing by display (G1, G2), a file the phase did not change is not run at one, and each phase pays the extra run for 2 of 7 failed hosted jobs (G6). The variable and its cases are built in both. | The frame as written | open |
