# Questions for the planner: the crafter's place counts the records' commits as a build

The judgments the issue left open, each answered from the tree or by a probe, with the place that holds its grounds:

- Which readers of the count mean the build's commits and which the branch's: `frame/plan.md` *Alternatives considered*, A1 to A3, and `frame/design.md` *Grounding*, "The readers of the message's count".
- Which commits are the records' alone, and how a merge is read: `frame/plan.md` *Alternatives considered*, A4 and A5, and `frame/design.md` *Grounding*, "Git's count with a pathspec and no `--full-history`".
- Whether the count leaves out the base's commits merged into the branch: `frame/plan.md` *Alternatives considered*, A11, and `frame/design.md` *Scope*, *Out*.
- What the new count costs and when it is read: `frame/plan.md` *Alternatives considered*, A8 and A9, and `frame/design.md` *Grounding*, "What the new count costs, as a first reading". The measurement the issue asks for is H2's, taken by phase 2.
- Whether the window takes the chain's own reading of a build: `frame/plan.md` *Alternatives considered*, A7.
- Which views' shots the work commits: `frame/design.md` S12 and *Grounding*, "The screenshot scene's work items, as their commits stand".

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does `pnpm --filter @owlery/desktop run screenshots` pass the view `tabs` at the head phase 4 builds on, so that the real command writes the shot of every view S12 owes, in the light appearance and in the other themes too? The framer runs no check of the repository's, and a run at the frame's commit would not answer for the build's head: the run stopped there on 2026-12-01 at another work item's head and base alike, and #560, which finds the cause, is open. | a measurement: phase 4's run of the command | It passes: every shot comes from the real command. It stops at `tabs`: the real command writes the dark shots of Night watch for the views before `tabs`, and the shots it does not reach are taken by the same test code over the owed views, alone or in one run of their list, as #558's phase 1 took the view `batch` alone; the phase's record names each shot taken that way, and `gaps.md` *Not verified* holds the real press past `tabs` with #560 as its answerer. | The second option, where the run stops at `tabs` | answered 2026-12-01 by phase 4's run of `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots` at `37a92471`, which stopped at `tabs`: the second option (`trail/phases/phase-4.md` *The runs*) |
