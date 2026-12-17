# Questions for the planner: the release the daemon opened says that its build waits as a draft (#1261)

The ticket left these judgments open, and the tree answered them:

- Which releases say that their build waits as a draft: `frame/plan.md` rows D2 and D2a.
- Whether the daemon changes: `frame/plan.md` rows D1, D1a and D1b, on `frame/design.md` G1 to G3.
- Which draft the press opens where two name the tag: `frame/plan.md` rows D4 and D4a, on `frame/design.md` G6.
- What the dialog says where the latest read of drafts failed: `frame/plan.md` rows D3 and D3a.
- Whether the press needs a new form of `docs/design.md`: `frame/plan.md` rows D8 and D8a, on `frame/design.md` G12.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether the dialog also counts the work items merged since the last published release | The issue's opening says the dialog could say how many work items merged since the last published release, and its *Done when* asks only for the draft. Is that count part of this work? The tree cannot answer what the product should say, and no probe can. | a person | **Out, as a follow-up**: this work builds the draft's sentence and press alone, and the count waits for its own issue, which needs the drafts read to keep the published releases it now throws away (`frame/design.md` *What the daemon could do beyond the issue*). **In this work**: the daemon's read keeps the newest published release of each repository, `Repository` gains a field for it, and the dialog counts the release's merged work items against it; the work then changes the daemon and the protocol, and meets #1260's change of the same read. | **Out, as a follow-up** | open |
