# Questions for the planner: a work item's route changes from the view (#393)

The judgments the issue left open that the tree answered, each with its grounds where it stands:

- Whether a change in the view changes the person's choice that the merge reads: it does, and an edit of `routing.md` still never grants a merge. `plan.md` *Alternatives considered* rows 1 to 3; `frame/design.md` *Grounding*, the row of the sandbox's paragraph of `docs/architecture.md`.
- When the change reaches the order while a chain runs or a session works: in the store until its commit's turn, then written and committed in that turn. `plan.md` *Alternatives considered* rows 4 to 6 and 9; `frame/design.md` *Grounding*, the rows of the stages' refusals of a moved head and of #54's *Scope* items 7 and 9.
- What each state a change meets gets: `frame/design.md` *User scenarios & acceptance* rows 9 to 33, built as the paragraph above them says.
- What a change before the directory stands does: it declares the directory, but under the direct route. `plan.md` *Alternatives considered* row 7.
- Which writer writes the rows, and where #372's tables stand: #53's `withRoute`, given the rows by `chain.ts#changedInView`, with the tables kept in `chain.ts`. `plan.md` *Alternatives considered* row 8; `frame/design.md` *Grounding*, the rows of `withRoute` and of the imports between `chain.ts` and `decision-record.ts`.
- Which text of `routing.md` the change is written over: the worktree's. `plan.md` *Alternatives considered* row 13.
- Whether the batch and the view can each answer the route while the other's answer waits: neither can. `plan.md` *Alternatives considered* row 15.
- Whether the grounds are required: yes. `plan.md` *Alternatives considered* row 10.
- Where the control stands: "Route…" of the work item's menu, opening a dialog. `plan.md` *Alternatives considered* row 11.
- Whether a resting chain starts again after the change: one that rests at the end of its route does, unless its pull request merged; one that rests before the end, a stopped one and a parked one do not. `plan.md` *Alternatives considered* row 12.
- How the grounds are written so that the routing still declares the work item: on one line, after fixed words. `frame/design.md` *Grounding*, the row of the probe of `routing.py#parse`.
- Whether a route may be lowered: yes, as the person stepping in. `frame/design.md` *Scope*, *Out, and why*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Which names and which signature do #53's `withRoute` and #51's writer of the `route` block hold once they have merged? | the work | (a) as the frames named them; (b) renamed or reshaped | (a) | answered from the merged code, 2026-11-30: (b). `withRoute(text, route, day)` takes `RouteChange` `{ review, inspection, words }`, and #51's block is written by `chain.ts#routingText` and filled by `decision-record.ts#withRouteJudgment`. `frame/design.md` *Grounding*, the rows of `withRoute` and of `routingText`; *Scope* item 1 extends the unit as merged. |
| Q2 | What does the client hold that says the daemon read a directory of the work item's branch, so the dialog hides "Direct, no records"? | the work | (a) a field the merged tree already sends; (b) none, and `WorkItem` gains one | (a), and (b) where phase 3 finds no such field | answered from the merged code, 2026-11-30: no field sends it (`frame/design.md` *Grounding*, the row of `WorkItem.route`), and the hiding is #435's by the orchestrator's judgment of 2026-11-29 (`plan.md` *Judgments of the run*). The dialog offers the route as the form does, and the daemon refuses it where the directory stands (*Scope* items 3 and 7). |
