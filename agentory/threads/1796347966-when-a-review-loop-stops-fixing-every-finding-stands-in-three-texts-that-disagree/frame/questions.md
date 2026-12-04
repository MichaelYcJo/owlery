# Questions for the planner: one rule for when a review loop stops fixing every finding (#801)

The judgments #801 left to the frame, which the tree answered:

- Where the rule stands, and whether the daemon counts the chains rather than the orchestrator: `frame/plan.md` *Alternatives considered*, the rows on the daemon's count, and `frame/design.md` *Scope* items 2 and 4.
- What a chain is when a finding names two earlier findings, or two findings name one: `frame/plan.md` *Alternatives considered*, the rows on the longest run.
- Whether `regression:` stays a signal of its own: `frame/plan.md` *Alternatives considered*, the rows on `regression:`.
- Whether the other signals change: `frame/plan.md` *Alternatives considered*, the row that removes two signals and keeps the count signal, and `frame/design.md` `## Removes`.
- How the ceiling of rounds and the settlement's values fit the rule: `frame/plan.md` *Alternatives considered*, the rows on `ROUNDS_CEILING` and on every settlement splitting.
- Who files the follow-up issue in the daemon's chain, and what `deferred <home>` names: `frame/plan.md` *Alternatives considered*, the rows on the step and on the close, and `frame/design.md` H3 and H4.
- The statements in `docs/architecture.md`, `docs/iadd.md` and their `.ko.md` editions: `frame/design.md` `## Rule changes`.
- The rule for the session that orchestrates a release under the AgenticSeal plugin: `frame/design.md` *Scope* item 6.
- Whether a pane reads the daemon's count, and whether a fix pass is told of a chain's second finding: `frame/design.md` *Scope* items 9 and 10, which the orchestrator's reading of the frame proposed.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does the daemon's chain, on a real login, settle a round at a chain's third finding as `frame/design.md` acceptance rows 2, 8 and 9 say, with the orchestrator's session settling the `must` findings by the rewritten definition? No agent of release 0.4.0 runs a real `claude` login session, and a settlement with an open `must` starts the orchestrator's role session, so no party of the run can take this run. The run that starts no session is the build's, as `frame/plan.md` phase 1 states, unless the daemon's chain cannot be started on such a work item without one. | a person | Run it in the owner's walk of this release: a work item whose round 3 reopens a finding a second time, and leaves a `must` and a `should` open. Or leave it to the cases through the fake adapter, which hold the daemon's order and records but not the agent's reading of the definition | The cases stand for the run, and the promise stays `unverified` in `gaps.md` with the owner named as its answerer | open |
