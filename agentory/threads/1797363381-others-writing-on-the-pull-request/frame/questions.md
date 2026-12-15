# Questions for the planner: what another person writes on the pull request returns to the work item (#71)

The judgments the issue left open that the tree, a probe or a document answered, so nobody reopens them:

- Whether comments by bots are told apart from comments by people: `frame/design.md` row C3 and *Grounding* G2 and G3, and `frame/plan.md` rows A5, A5r and A5r2.
- How often the daemon asks GitHub, and what it spends of the person's limit: `frame/design.md` row C12 and *Grounding* G2, G4 and G5, and `frame/plan.md` rows A1 and A2.
- Whether the person's own writing returns as an event: `frame/design.md` row C2 and `frame/plan.md` row A6.
- What "in the shape of a review finding, as one batch, by the path line comments take" holds, a review with no line among it: `frame/design.md` H4 and H5, and `frame/plan.md` rows A7 and A8.
- What "opens that line in the diff view" opens: `frame/design.md` row C7 and `frame/plan.md` row A11.
- Where the run on the real path finds writing by another login, since no pull request of Owlery's own carries any: `frame/design.md` *Grounding* G6, and `frame/plan.md` *Phases*, phase 2's *Verified by* cell.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Which writing makes the line wait | The frame makes a work item's line wait, with the row `wrote`, while its pull request holds a person's event that is no approval, whose thread GitHub does not read as resolved, and that the person has neither handed to the crafter nor set aside (`frame/design.md` H6 and row C4). The tree answers how a check's failure holds a line (row 14 of `apps/desktop/src/shared/line-state.ts`), and no document says what a colleague's writing should do to the inbox, which is what the product should be. No read of the tree and no probe answers it. | a person | **Waits on what asks**: the frame as written. A request for changes, a review's or a line's comment and a conversation comment hold the line until handed or set aside; an approval and a resolved thread hold nothing. **Waits on every event**: an approval holds the line too, so the person sets aside each approval. **Waits on a request for changes alone**: comments raise a notification and stand in the view, and only a review that requests changes holds the line. **A mark, no wait**: the line keeps its state and its second row says who wrote, until the person's next look. | **Waits on what asks**, the frame as written, so a run that builds on the default and a run that waits for the answer build the same plan. | open |
