# Questions for the planner: a stage's model stops the work item at a question (#699, #487)

The issues left these judgments open, and the tree answered each. Their grounds stand where each line points, so nobody reopens them here.

- Where a stage's range is stored: `frame/plan.md` *Alternatives considered*, the row "Keep the ranges in a file of their own".
- How a model outside a stage's range is brought in, and what a model with no place in the order becomes: `frame/plan.md` *Alternatives considered*, the rows opening "Bound the person's default" and "Bring a model with no place in the order".
- Whether the judgment may choose the frame's model: `frame/plan.md` *Alternatives considered*, the row opening "The judgment may choose the frame's model".
- What the form offers for a route the person chose (#487): `frame/plan.md` *Alternatives considered*, the rows opening "#487:".
- How the person changes a stage's model until that stage starts: `frame/design.md` *Grounding*, the row of `docs/iadd.md` *Where a workflow is stored, and how one is shared*; the window's control is split, as `frame/plan.md` *Phases* says.
- Whether a workflow file carries a range: `frame/design.md` *Scope*, *Out, and why*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | On a real login, does a work item handed over from an issue, whose route and models the orchestrator judges inside the stages' ranges, reach its first build with no question about a model, and does each of its stages launch on the model its `Models` row or its range gives? | a person | Only a run of the orchestrator on a real `claude` login shows it: the daemon's chain spawns the agent, and the owner's batch for release 0.4.0 keeps every such run out of the agents' hands ("15개, real은 내가", 2026-12-04). The owner runs it under #742, in `owner: by hand`, naming the build and the work item. Running it shows whether the orchestrator's answer stays inside what the prompt lists, and what model each stage's `claude` launched on. Not running it leaves both to the cases of `frame/design.md` S2, S3 and S7 to S14, which give the orchestrator's answer by hand and launch on the fake adapter. | The pull request closes `#699` and `#487` on their cases, and #742 stays open for the owner's run. | open |
