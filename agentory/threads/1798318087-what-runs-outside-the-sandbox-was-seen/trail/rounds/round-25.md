# Review round 25: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: c8720ac3c, fixes f3136ce66..c8720ac3c
```

The round reads the repair of the three test files the broad gate failed on at `fe1c46601`, `1fcd7e6c5`. The range changes no line of `apps/desktop/src`. Carried from rounds 22 to 24: every axis of the code, since nothing in the range touches it.

## Findings

None.

## Confirmations

What matched: whether the app is right in the three, and the cases were what was old. H5 of `frame/design.md` asks for one decision with the text of the check's line where the line names a file. In two of the files the fix pass makes a `.env` that git ignores, so that decision is owed beside the mark of the pass. In `chain-start.test.ts` no session touches such a file, and S29 has the line say so.

What matched: whether "once each" of S2 still holds what it was written for: that what a cut stage did is written once, whichever of its writes was done. The case holds the whole list of decisions in order, where it held the kinds and states alone before, so a mark written twice, a line written twice or a third entry each fail it. The mark and the line are two facts about one file and no repeat of one: the mark is the cut stage's own write, and the line is the write of the gate that ran after it. The case is stronger than before.

What matched: whether the second entry is right to stand for a person. The first says that the pass made the file and that no commit carries it. The second says that the check that passed ran with that file there. A person who weighs a pass needs the second, and it names every such file of the work item, where a mark names one stage's `.env` files alone. It costs a second line about one file, it holds up no merge, and `changelog.md` says that most work leaves one.

What matched: whether a caller of `chain-roles.ts#gateRecord` that leaves `where` out can pass over a line wrongly there or missing. None can. The callers that compare what the daemon wrote are in `chain-gate.test.ts`, `chain-start.test.ts` and `stage-records.test.ts`, and each compares the whole text. Left out, the parameter stands for the short line, so a longer line fails the case, and so does a missing one. In `chain-inspection.test.ts`, `chain-standing.test.ts` and `chain-test-runner.test.ts` the text is an input the case writes, and nothing the daemon wrote is held against it.

What matched: whether the cases that pass over the line on purpose may. `chain-cut-files.test.ts`, `chain-run-files.test.ts` and `chain-run-files-live.test.ts` leave out the decision that opens with the line's own words, and `chain-handover.test.ts` counts the decisions with a `heavy:` line, which this one never has. Each is about the marks of a stage, so the line is not its subject, and each other decision still counts. That the line is there, in its words and once, is held by `chain-ignored-files.test.ts` and now by the cases of `cut-stages.ts#ENV_MADE`.

What matched: whether the two sentences of `ENV_MADE` are tied to the code where they should be. They are written out but for `RAN_IN_WORKTREE`, so a change of the daemon's words fails the cases.

What matched: whether what `gaps.md` says of the repair is true. The three files name nothing of the gate in their own text, and reach the line through the two helpers it names. That none of the files only a person runs asserts on the line was read by a search for its words, which finds none there.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: the four of round 22, and the reasons it gives for each still hold.

Cases that drive another program:

- `apps/desktop/test/chain-stage-refused.test.ts` "keeps the person's word on its step": the word stands on the signing program that holds the commit, shown reached by the wait for the held commits, and the read of the record on the chain's rest, shown reached by the wait for its end
- none in `apps/desktop/test/chain-stage-cut-worktree.test.ts` and `apps/desktop/test/chain-start.test.ts`, which change expected texts read after a chain each case waits for; none in `apps/desktop/test/chain-roles.ts` and `apps/desktop/test/cut-stages.ts`, which change a text and a parameter

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/chain-command-stages.test.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/chain-gate.test.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/chain-judgments.test.ts` as round 22 states; the range does not touch it.

One subject: `apps/desktop/test/role-bundle-review.test.ts` as round 22 states; the range does not touch it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-stage-cut-worktree.test.ts test/chain-stage-refused.test.ts test/chain-start.test.ts`, with two breaks at once: `stage-records.ts#decidesWhere` writes the decision twice, and `gate-where.ts#ignoredSays` says nothing where no file changed | 5 failed, 39 passed. S2's three cases and S16's fail on the second copy of the line, and the case of `chain-start.test.ts` on the missing sentence, each at the line the repair changed |
