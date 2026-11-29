# Questions for the planner: a work item's route changes from the view (#393)

The judgments the issue left open that the tree answered, each with its grounds where it stands:

- Whether a change in the view changes the person's choice that the merge reads: it does, and an edit of `routing.md` still never grants a merge. `plan.md` *Alternatives considered* rows 1 to 3; `frame/design.md` *Grounding*, the row of the sandbox's paragraph of `docs/architecture.md`.
- When the change reaches the order while a chain runs or a session works: in the store until its commit's turn, then written and committed in that turn. `plan.md` *Alternatives considered* rows 4 to 6 and 9; `frame/design.md` *Grounding*, the rows of `recordRound` and of #54's *Scope* item 7.
- What a change before the directory stands does: it declares the directory, but under the direct route. `plan.md` *Alternatives considered* row 7.
- Which writer writes the rows, and where #372's tables stand: #53's `withRoute`, with the tables moved into `decision-record.ts`. `plan.md` *Alternatives considered* row 8; `frame/design.md` *Grounding*, the row of the imports between `chain.ts` and `decision-record.ts`.
- Whether the grounds are required: yes. `plan.md` *Alternatives considered* row 10.
- Where the control stands: "Route…" of the work item's menu, opening a dialog. `plan.md` *Alternatives considered* row 11.
- Whether a resting chain starts again after the change: a `rested` one does, a stopped one does not. `plan.md` *Alternatives considered* row 12.
- How the grounds are written so that the routing still declares the work item: on one line, after fixed words. `frame/design.md` *Grounding*, the row of the probe of `routing.py#parse`.
- Whether a route may be lowered: yes, as the person stepping in. `frame/design.md` *Scope*, *Out, and why*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Which names and which signature do #53's `withRoute` and #51's writer of the `route` block hold once they have merged? The frames name them, and their merged code may differ, which no reading at framing time can see. | the work | (a) as the frames name them: phase 1 extends `withRoute` as *Data & interfaces* gives it; (b) renamed or reshaped: phase 1 extends the unit as merged, keeps one writer of the rows, and names the departure in its phase record | (a) | open |
| Q2 | What does the client hold that says the daemon read a directory of the work item's branch, so the dialog hides "Direct, no records"? `WorkItem.recorded` comes as `NOTHING_RECORDED` both where no directory stands and where one stands with nothing recorded, and #51 and #222 add fields of their own to `WorkItem.route` that phase 2 meets only once they have merged. | the work | (a) a field the merged tree already sends, read by phase 2; (b) none: `WorkItem` gains one boolean, sent where the daemon read the directory. Either way the daemon refuses the direct route where a directory stands (*Scope* item 3), so a dialog that offered it would show the refusal and change nothing | (a), and (b) where phase 2 finds no such field | open |
