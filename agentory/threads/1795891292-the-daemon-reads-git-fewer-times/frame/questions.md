# Questions for the planner: the daemon reads git fewer times

The issue left these judgments open, and the tree answered each. Nobody needs to reopen them.

- Which reads to cut: `frame/design.md` *Scope* items 1 to 4, with the counts in *Grounding* *What the reads start now*.
- Whether #200's exception, a kept count shown where git would refuse one, is acceptable or can be avoided: `frame/design.md` *#200's exception, and why this design has none*, and the second row of `frame/plan.md` *Alternatives considered*.
- What holds parity: `frame/design.md` *What holds that nothing a person or a client sees changes*.
- What is measured before and after, and who measures each: `frame/design.md` *The measurements*.
- The effect on #379: `frame/design.md` *Issue #379*, and *Grounding* *The whole runs and issue #379*.
- Whether `basesOf` is cut, and how far: the three rows of `frame/plan.md` *Alternatives considered* on `basesOf`.
- What a git older than 2.41 does: `frame/design.md` *Grounding*, the row on git 2.41, and the row of `frame/plan.md` *Alternatives considered* on reading git's version.
- Whether the chain command's refusal of a branch that shares a tag's name changes: `frame/design.md` *Out, and why*, and the last row of `frame/plan.md` *Alternatives considered*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does Owlery require git 2.41 or later, so that the read of the branches drops its fallback to the commands of today? | a person | Keep the fallback: any git a Mac runs keeps working, and a git older than 2.41 starts what it starts today, with one failed process more at each read. Require 2.41: `README.md` names the requirement beside macOS 13, and the fallback and its case go, so an older git gives no counts. The tree cannot answer it: `README.md` names the macOS releases Owlery supports and no git, and which tools a person must install is the product's decision | Keep the fallback, and name no git in `README.md` | open |
| Q2 | Does whole run W1 read `chain.test.ts` and `pr-check.test.ts` at or under the `pty` layer's 60 s? | a measurement | At or under: the orchestrator writes on #379 that W1 meets its *Done when*, with W0 and the two gate runs beside it. Above: the orchestrator writes what W1 reads and what of each file's time this work did not reach. No probe of the framer's can answer it: it is a whole run after the build, which only the orchestrator runs, and the same tree read `chain.test.ts` at 69.2 s and at no more than 53.1 s in two whole runs | The orchestrator reads W1 and writes on #379 what it reads | answered 2026-11-29 by W1 at `3e983ae4`: `chain.test.ts` 59.5 s, at or under; `pr-check.test.ts` 62.1 s, over, so #379 stays open for it (`trail/phases/phase-3.md`) |
| Q3 | Which condition does each case that holds or counts a git command of the branch read take, so that it holds the same fact and matches nothing a rename or a creation runs? | the work | The conditions depend on the arguments `readBranches` builds, which phase 1 writes. `frame/design.md` *What holds that nothing a person or a client sees changes* lists the cases, and the phase record gives each condition before and after | Phase 1 decides and records it | answered by phase 1, `trail/phases/phase-1.md` |
