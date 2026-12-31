# Review round 24: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: f3136ce66, fixes 748118c9f..f3136ce66
```

The round answers what the inspector found of two docstrings. The range changes no line of code: `f3136ce66` rewrites the two comments, and the rest is round 23's close and two answers of `frame/questions.md`. Every other axis is carried from rounds 22 and 23, since nothing in the range touches it.

## Findings

None.

## Confirmations

What matched: whether the two docstrings say what the code does. `apps/desktop/src/daemon/daemon-gate.ts:253` and `apps/desktop/src/daemon/chain-command-stages.ts:640` say that a failure names where its command ran right behind how it ended. `daemon-gate.ts:511` and `chain-command-stages.ts:768` put the words there, and so does the text of `gate-where.ts#FAILED_IN_WORKTREE`.

What matched: whether a third place still says that the sentence opens with where the command ran. None was found. The source, the tests' titles and comments, the scripts, the role bundle and the documents were searched for each way of saying that a sentence opens or begins with where something ran, with each comment read as one text, so a sentence broken over two lines is found too. Each other hit speaks of the line above a passing run's block, which does open so, or states the new order: `gate-outcome.ts:59`, `gate-stage.ts:33`, `gate-where.ts:24`, and `docs/architecture.md:586` with its Korean twin. H5 of `frame/design.md` and `changelog.md` state the new order. The search is a sample of wordings and no proof. `trail/phases/phase-6.md` holds the old order as that phase left it, and `trail/phases/phase-13.md` says so.

What matched: whether the close of round 23's finding 1 is true. It is deferred to #2220, whose first item changes what the sentence describes, and the release note and `gaps.md` name the submodule until then.

What matched: whether the two answers in `frame/questions.md` hold. Q2's status now names its option in the option's own words. Q4's push is the run at `318292637` that `gaps.md` records.

Cases that drive another program: none, the range changes no test file and no test helper.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` as round 22 states; the range rewrites one sentence of a comment there.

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
