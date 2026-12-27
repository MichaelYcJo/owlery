# Review round 4: 1798349684-a-frame-not-built-reads-as-it-is

```aicd
target: 2def1d4438dc3fbf6d3d57adef1d85a8587d1e11, fixes 297bff78d..2def1d443
```

The range holds no merge of the base. It changes two comments, one row of the design in both editions, and records, and no line that runs, so the round ran no case.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `apps/desktop/src/daemon/branch-since-base.ts:235` and `apps/desktop/src/shared/protocol-work-item.ts:251` now say only what the code gives: `taken` is true where the base took a commit that counts, by a merge commit or on its own first-parent line, and false where there is no base or the count is 0 or null. The rest of each comment stands as it was, and reads on without the clause.

What matched: no other text says what the two clauses said. The files of the branch's diff under `apps` and `docs` were searched for a squash and a rebase, and each line that reads `buildTaken` was read. What is left holds: the cases of `apps/desktop/test/branch-since-base.test.ts` speak of a squash that the branch merged back, where the base's copy counts nothing, and so do `changelog.md`, `gaps.md`, S5 and the first row of *Cases left out*. The search is a sample, since a text can say it in other words. H1, H3 and the comments of `BranchReading.buildTaken`, `buildCommitsOf` and `buildReached` were read whole and do not say it.

What matched: the row "The approval line" of `docs/design.md` and `docs/design.ko.md`. The new sentence stands after the one on which commits count and before the one on the note, says one thing in both editions, and agrees with the code in the states round 3 ran: a fast-forward either way with a trailer and without one, code committed after it, and the records alone. `changelog.md` was read once more beside it, and each of its sentences holds.

What matched: the diff touches no seam and owes no break.

The chains, as `CLAUDE.md` *Review* counts them: the round has no open finding, so none stands in a chain.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| The row on the two histories that stay deferred gives one ground for both, "Git tells no commit of the work from the base's there", which holds of the fast-forward alone. After a squash merged back the count is the branch's own, and what git does not tell is that work from code taken back, as the first row of *Cases left out* in `frame/design.md` says. Text for the first sentence of the cell, up to "and before this work": "After the fast-forward git tells no commit of the work from the base's, after the squash it gives the same answer as for code that was taken back," | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the two histories may stay deferred without the owner's own answer. The orchestrator decided it under the run's delegation, with its grounds in the row, and names it in its report | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/frame/plan.md` *Judgments of the run* | the owner, from that report |
| The suite over both phases and the fixes | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git diff 297bff78d..2def1d443 -- apps docs` | four files: two comments and the row of the design in each edition |
| `node scripts/documents-check.mjs` | passed |
