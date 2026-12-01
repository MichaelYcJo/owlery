# Questions for the planner: cases that fail under load (#441, #443, #444, #448)

The judgments the issues left open that the tree and the probes answered, each with where its grounds stand:

- What made the case of #441's comment of 2026-11-30 fail: `frame/design.md` G1 and G2.
- Whether that case waits or the daemon changes its order: `frame/plan.md` A1 and A2.
- Whether #452's order of the handlers can be held by a case: `frame/design.md` G4, `frame/plan.md` A3.
- Whether #441's stop-line case has its ten runner runs in a row: `frame/design.md` G5.
- Whether #443's and #444's changes stand and their ten broad gates in a row ran: `frame/design.md` G6 and G7, `frame/plan.md` A10.
- Whether Spotlight indexes the suite's temporary folder on this Mac now: `frame/design.md` G9.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does Spotlight's indexing of the folder a case writes in lengthen the cases of #448, file by file (`frame/design.md` G8)? The tree cannot say, and no probe of the framer's could: a framer writes only in its scratch directory under `/private/tmp`, which Spotlight does not index (G9), and the run needs a folder Spotlight indexes, which the phase makes outside `/private/tmp` and removes. | a measurement | Shown for a file: its case stays, and a rule of `docs/testing.md` keeps the system's temporary folders out of Spotlight's index. Not shown for a file: its case takes a bound set from what it waits for, where a bound is what it met. Shown for no file: no rule is added. | Shown for each file, as the issue's reading of 2026-11-29 has it: phase 2 builds nothing until its runs answer. | answered by phase 2's measurement: indexing shown for no file (`trail/phases/phase-2.md`); what follows stands at `frame/design.md` *Scope* items 4 and 5 |
