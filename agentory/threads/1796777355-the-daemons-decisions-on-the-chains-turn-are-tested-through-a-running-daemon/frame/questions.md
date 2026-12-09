# Questions for the planner: #1059, the daemon's decisions on the chain's turn split from their effects

The tree answered these judgments the issue left open, and none of them is a row below:

- Which rows the class holds, and which `runChain` rows are #1057's, #1058's and #1060's: `frame/design.md` G1.
- What ties each decision to the running daemon: `frame/design.md` G2.
- Which order of effects the split keeps, the two the issue names among them, and which case pins each: `frame/design.md` G3.
- How the turn keeps the number and the order of its reads: `frame/plan.md` *Alternatives considered*, the rows on handing each read as a function, on taking every read first, and on one function that runs the loop.
- Where each decision stands, and which stay in their methods: `frame/plan.md` *Alternatives considered*, the rows on `chain-turn.ts`, `chain/step.ts`, `daemon-chain-run.ts`, `stages-before-build.ts`, a module of its own for the choice beside, `chainBase` and its move into `chain/standing.ts`.
- Whether the part is more than one pull request, and where it cuts if its rounds do not converge: `frame/plan.md` *Alternatives considered*, the rows on two pull requests and on one phase.
- Which of the part's cases move, which are cut and which stay, and why: `frame/design.md` G5, which each phase's H1 reads again at the body.
- What #1060 takes from this part: `frame/design.md` H5.

No question of this frame waits on a person's answer. The issue asks for the change of what produces the symptom, the decision inside `runChain`'s loop, so no narrowing to the symptom is offered. The cut, the placement and the order each follow from a document, the tree or a probe, and the three parts of *What the daemon could do beyond the issue* are the orchestrator's to file.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
