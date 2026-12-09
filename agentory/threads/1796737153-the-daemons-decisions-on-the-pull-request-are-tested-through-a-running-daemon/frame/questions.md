# Questions for the planner: the daemon's decisions on the pull request split from their effects (#1051), part 3 of #1044's cut

The tree answered these judgments the issue left open, and none of them is a row below:

- What makes each decision reachable only through a running daemon: `frame/design.md` G2.
- Which judgments split and which stay in their methods, and why: `frame/design.md` G5, by `docs/architecture.md` *Overall layout*.
- Which orders of effects the split keeps, and which cases pin each: `frame/design.md` G3.
- Which of the class's cases move, which are cut and which stay: `frame/design.md` G6.
- Whether the class is one pull request: `frame/plan.md` *Alternatives considered*, the row on two pull requests.
- Where the decisions stand: `frame/plan.md` *Alternatives considered*, the rows on one module, on `chain/pull-request.ts`, and on the two modules chosen.

No row below asks a person.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A row of this part decided by part 11 | Does #1059 take the row "pushes nothing more and calls gh no more where a branch cleared once" of `chain-pull-request.test.ts`? #1020's H3 names `PullRequestSubject` for it, but the case calls no method of it: `runChain` calls the stage only at the step `cleared`, and each of the case's three endings stops or rests before it (`frame/design.md` G1). The tree cannot answer it: which issue holds a row is the cut's, which the orchestrator filed. | the orchestrator | **#1059 takes it**: this work sorts it `kept` with that ground, and the orchestrator comments on #1059 that its frame sorts the row. **This work keeps it**: H1 sorts it `kept` and no later part reads it, so the row's decision is never made a call. | **#1059 takes it** | answered 2026-12-08 by the orchestrator: **#1059 takes it** |
| Q2 | The merge press judges the open press's holds a second time | Is an issue filed for the merge press's refusals before git, `daemon-merge-pull-request.ts` lines 193 to 198, which judge the same holds as the open press (the reason a work item cannot run, no branch, the daemon's chain running, a pane's stage) with sentences of their own? `docs/architecture.md` *Overall layout* names "where two places judge the same thing" as a judgment that pays its function. Its rows sort `running system` in #1020's H3, so this part's class holds none of them (`frame/plan.md` *Alternatives considered*). | the orchestrator | **File an issue**: one function could then hold the holds of both presses and their two forms of sentence, after this part merges. **Leave it**: the two presses keep their checks inline, and a new hold is written twice. | **File an issue** | answered 2026-12-08 by the orchestrator: **File an issue** (#1068) |
