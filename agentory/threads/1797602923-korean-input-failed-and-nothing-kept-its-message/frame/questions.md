# Questions for the planner: korean-input's case failed once beside other runs, and nothing kept its message (#1517)

Judgments the issue left open that the tree answered, so nobody reopens them:

- Whether #1383's failure message can still be read: no. `frame/design.md` *Grounding* G1 and G3.
- What produces "nothing kept": no run outside the gate keeps a failure, and no run keeps a message. G2, and the first row of `frame/plan.md` *Alternatives considered*.
- Whether the gate's line should carry the cases and their messages: no. The row of `frame/plan.md` *Alternatives considered* that opens "The gate's line names each failed case".
- How the issue closes where phase 1's runs never fail the file: it does not close. The pull request carries `Part of #1517`, and the issue stays open. `frame/design.md` *Grounding*, the `docs/roadmap.md` row, and *Scope*, *Out*.
- Whether a rerun or a longer wait answers the failure: no. The row of `frame/plan.md` *Alternatives considered* that opens "Run korean-input once more where it fails".

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Which korean-input case fails beside other runs, with what message | Which case of `apps/desktop/test/korean-input.test.ts` fails in a run of the built-app layer beside the machine's other work, and with what message? The tree cannot say, since no run kept the one failure (G1, G2). Every probe since passed the file: the 19 runs of #1450's frame (G4) and this frame's runs (G5). A failure that rare is caught only by runs that keep it, and *Scope* item 1 adds them. | a measurement | **Phase 1's runs**: the bounded runs of `frame/plan.md` *Phases* read the case and its message from H1's records, and where one fails the file, the orchestrator sends the kept failure to a fold that frames the change of what produced it. **The release's later runs**: once this work merges, every run on the machine keeps its failures, so a later failure of the file is read from its kept record, and #1517 stays open for that run (`frame/design.md` *Scope*, *Out*). | **Phase 1's runs** | open |
