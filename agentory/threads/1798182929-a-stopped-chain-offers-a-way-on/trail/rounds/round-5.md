# Review round 5: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: 0c73f7c43ce3e8d24f373154407614b228ee50db, fixes fb77372433e812dc32c89811c6880d3f8620f9c1..0c73f7c43ce3e8d24f373154407614b228ee50db
```

This round reads the fix pass over round 4, which changes records and shots alone, and the merge of the base at `e48f91638`, which brings #2008. It read in a clone at the target. It has no open finding, so no chain of findings stands at its third.

## Findings

## Confirmations

```aicd
confirms: round-4#1
```
What holds: both shots of `batch` were opened. Beside "Open pull request" each says "The head commit holds no inspection, so the pull request does not open." and names no pane, and neither shows a button that starts the chain. The row in `trail/phases/phase-2.md` says so, its counts are 21 views and 42 shots, and it names the commit the two were taken at.

What matched: the hand resolution of `scripts/suite-reads.mjs` is the union of both sides. In each of the two lines, this work adds `view-new-inspection.test.ts` and #2008 adds `role-signing.test.ts` to what stood before, neither side takes a file away, and the lists stay sorted. No other file differs from git's own merge.

What matched: git's merge of `docs/architecture.md` and `docs/architecture.ko.md` holds each sentence either side added or rewrote, brings none back that a side took away, and has none that neither side wrote. The two sides changed different paragraphs of it. They touch no source file in common.

What matched: #2008 makes no sentence of this work on a stopped chain untrue.

- Its decision on unsigned commits is no question, so it parks no chain and changes none of the values `inspectionOffer` reads. "Continue chain", "First inspection" and "New inspection" stand where they did.
- Its note that the decision comes "when you continue the chain", where the chain stopped over a repository a stage left, is the press of this work's button.
- The merge it holds back until the decision is read is one the person delegated to Owlery. The changelog of this work speaks of the "Merge" a person presses, and says only where that stands.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain and what refuses it; the range does not touch it.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds the place for work records in a repository; the range does not touch it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the head, the merge with #2008 among it, labelled `unverified` in `gaps.md` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `git merge-tree --write-tree 0c73f7c43^1 0c73f7c43^2`, and `git diff --name-only` of its tree against the target | one conflict, in `scripts/suite-reads.mjs`, and no other file differs |
| A script that compares the readers of both architecture editions in `scripts/suite-reads.mjs`, and both editions sentence by sentence, at the merge base, both parents and the target | the readers are the union, 8 and 5 files; no sentence lost, new or revived |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the two files *One subject* names, 860 and 832 lines, as in round 4 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/documents-check.mjs` | passed: 8 documents, each with its Korean twin |
