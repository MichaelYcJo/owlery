# Questions for the planner: the layer `daemon`, the decision splits, and the cases left after 0.5.0 (#1020)

What the issue left open and the tree answered, so that nobody reopens it:

- What produces the panes nobody reads, and the decisions tested through effects: `frame/design.md` G2.
- Whether the guard of `process` already sees every pane a case starts: G3, and the rows of `frame/plan.md` *Alternatives considered* on the guard.
- How the members of the class of a kept case that starts a pane it does not read are found: G4, and `frame/design.md` *Scope* item 3.
- Whether a case whose creation is its fact can leave its pane out today: G2, and the rows of *Alternatives considered* on the creation.
- Which `process` and built-app files work item (5)'s phase 2 left: G6, and *Scope* item 5.
- Whether the split fits this pull request: G7, and the first rows of *Alternatives considered*.
- Where a world that several files name is built once, and how two runs at once and an interrupted run each keep their own: G12, and the rows of *Alternatives considered* on the world store.
- Which worlds take the world store: G13, and *Scope* item 9.
- How the shared build's saving is measured: G14.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Where the split's work item stands in the release's order | The owner set the order "#1020 → #1026 → #1011 6번 작업 + #1030" on 2026-12-08, when #1020 was one work item. The frame cuts #1020 into this work item and a second that splits the daemon's decisions from their effects (`frame/plan.md` *Alternatives considered*, the first row). Does #1026 wait for the second work item too? The tree cannot answer it: the order of a release's work is the owner's, and the two readings of the owner's words differ in what waits. | a person | **Both parts of #1020 first.** #1026 and #1011's work item (6) start once the split merges, as the owner's words read. They read each test file once, after every move of #1020, and wait for the split's frame and build. **#1026 between the parts.** #1026 starts once this work item merges, and the split follows #1026. #1026 sets limits and waits on daemon cases that the split then moves to calls, so part of its work on those cases is undone. **The split last.** #1026 and #1011's work item (6) with #1030 follow this work item, and the split follows them; item (6)'s whole run after the work is then measured before the split moves its cases. | **Both parts of #1020 first.** The second work item is framed once this work item's phases 3, 4, 6 and 7 have written H3. | answered 2026-12-08 by the owner: **Both parts of #1020 first.** |
