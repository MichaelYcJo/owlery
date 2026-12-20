# Phase 1: 1797778102-merges-are-ordered-by-what-each-leaves-to-resolve

## What this phase found

**The frame holds for phase 1.** Its paths stand as the frame states them at `b357ea64f`: `apps/desktop/src/daemon/merge-tree.ts#testMerge` and `apps/desktop/src/daemon/merge-turns.ts#mergeOrder` exist, and `apps/desktop/src/daemon/merge-leaves.ts` and `apps/desktop/test/merge-leaves.test.ts` did not exist before this phase. H1 is built as stated. Judged against `frame/design.md` H1 and the plan's row of phase 1.

**What phase 2 calls, the names row 20 of `frame/plan.md` *Alternatives considered* leaves to the build.** `apps/desktop/src/daemon/merge-leaves.ts` gives these names:

- `listingOf(candidates, commit, asks)` gives a `Promise<Listing<T>>`. `candidates` is any array of `T extends ListingCandidate`, and `commit` is the base's commit the bring-up read.
- `ListingCandidate` is `{ id, head }`. `id` is the work item's id, and the lowest id was made first, the order `merge-turns.ts#mergeOrder` gives, which the listing calls. `head` is the branch's head. A caller may pass a wider `T`, such as one that also carries the title, and gets the same objects back in the listing.
- `ListingAsks` is `{ holds(holder, held), merges(into, commit) }`. `holds` answers whether the commit `holder` holds the commit `held`, and throws git's words where git cannot say, as `commit-reads.ts#holdsCommit` does. `merges` answers whether git can merge `commit` into `into`, as `merge-tree.ts#testMerge` does.
- `Listing<T>` takes one of two forms. `{ order, leaves, byHand, madeOrderLeaves }` is a listing with an order: `order` is the order, `leaves` the listing's count, `byHand` each candidate outside the first set as `ByHand<T>` (`{ candidate, paths }`) in the order's sequence, and `madeOrderLeaves` the count of the order they were made in. `{ order: null, why }` is a read where a test gave no answer, or where `holds` threw, and `why` is git's line.

Phase 2's subject wraps `holds` and `merges` with the answers it keeps (row 6). Each is a question about two commits with one answer for ever, so both can be kept by their two commits.

**A departure from *Scope* item 1: the listing is given two acts of git, not one.** *Scope* item 1 says the listing is given "a test of two commits". H1 names the test of the base's commit only for a candidate "whose head does not hold that commit", so the listing has to know which heads hold the commit, and the frame names no source for that. The build gives the listing `holds` beside `merges`. A read of `holds` that throws ends the listing the way a test with no answer does (A6), so the frame's one path for "no answer" covers both. The other way would have been to test the base's commit against every head. Git answers that it merges for a head that holds the commit, so the order would come out the same, but the listing would ask a test H1 does not name. Who reads this: the round, and the framer where the orchestrator writes it as a correction row. Judged against `frame/design.md` *Scope* item 1 and H1.

**Row 17, how the largest set is searched.** The listing walks the candidates that were tested against each other in the order they were made. At each one it first takes the candidate, where the candidate conflicts with none taken so far, and then leaves it out. A branch that cannot grow larger than the best set already found is cut. Only a strictly larger set replaces the best one. The walk reaches sets in H1's order of comparison, where a set holding the earlier-made candidate at the first difference comes first, so the first largest set reached is the one H1 names. The cases of A3 and A5 hold the tie, and a mutant that lets an equal set replace the best one goes red on them (below). Nobody else breaks on this choice, as row 17 says.

**Row 18, how the tests run.** They run one after the other, and the listing sets no time limit of its own: each test runs under the limit of the act it is given, `merge-tree.ts#testMerge`'s `COMMIT_LIMIT_MS` where phase 2 gives it that. Running them one at a time is what lets A6's "starts no test of the listing after it in that read" hold exactly: the first test that gives no answer ends the listing, and nothing is asked after it. The order of the asks is fixed. First come the candidates in the order they were made, each asked `holds` and then, where the head lacks the commit, `merges(head, commit)`. Then each two of the candidates tested against each other, the earlier first, as `merges(earlierHead, laterHead)`. The case "names each path once" and the case of A6 pin this order.

**Decisions made while writing the code, which phase 2 needs.**

- Fewer than two candidates ask nothing and give `{ order, leaves: 0, byHand: [], madeOrderLeaves: 0 }`. This is the listing's part of A7, and phase 2 still decides whether to call the listing at all.
- A candidate whose head holds the base's commit is asked no test of that commit. It is tested against the others, as H1 says.
- The paths of a candidate outside the first set are the union, each path once, of the paths it conflicts at with each candidate before it in the order. A candidate before it that git cannot merge the base's commit into was tested against no other candidate (A4), so it adds no path. Of three candidates that all conflict, the second names only the paths of the first, and the third names the paths of both before it.
- The count of the order they were made in counts a candidate that git cannot merge the commit into, and a candidate that conflicts with any tested candidate made before it.

**The second *Done when* item of #684** is the first case of `apps/desktop/test/merge-leaves.test.ts`, "puts first the largest set of candidates of which no two conflict". It runs on a repository of real git through `merge-tree.ts#testMerge` and `commit-reads.ts#holdsCommit`, with three branches A, B and C and a base that moved on. It holds the order B, C, A, the listing's count of 1, A's paths `x.txt` and `y.txt`, and the count of 2 for the order they were made in. The case of A4 adds a fourth branch D, which git cannot merge the base's tip into.

**Seen red by `agentic mutate`.** Each case of `apps/desktop/test/merge-leaves.test.ts` is new, and each holds the unit `apps/desktop/src/daemon/merge-leaves.ts`, which this phase adds, so each was shown red against breaks of that unit. In the batch below, `<scratch>` is the crafter's scratch folder for this phase. Each mutant went red on the case named here, as its output file shows:

1. Letting an equal set replace the best one went red on A3's case.
2. Dropping the conflict check of the search went red on the case of the second *Done when* item, A1's.
3. Breaking `if (test.merges) paired.push(candidate);` alone left the `else` without its `if`, so that mutant failed to transform and measured nothing. It was run again in the batch after this one.
4. Dropping the stop after a pair's test with no answer went red on A6's case.
5. Throwing where `holds` throws went red on A6's case.
6. Never asking `holds` went red on A4's case.
7. Dropping the union of paths went red on the case "names each path once".
8. Taking the paths from every candidate of the order went red on the case "names each path once".
9. Not counting a candidate that conflicts with the base in the count of the order they were made in went red on A4's case.
10. Counting a conflict with a later candidate in that count went red on A1's case.
11. Taking the order they were made in as the order went red on A1's case.
12. Listing one candidate went red on the case of fewer than two.
13. Keeping first-set members in `byHand` went red on A1's case.
14. Not sorting the candidates by id went red on A1's case.
15. Dropping the base's paths went red on A4's case.
16. Dropping a pair's paths went red on A1's case.
17. Giving 0 as the count went red on A1's case.
18. Dropping the stop after a test of the base's commit with no answer survived. No case gave such a test.

```
agentic mutate src/daemon/merge-leaves.ts --timeout 3000 --replace <18 pairs, in the order above> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-leaves.test.ts --bail=1" --out "<scratch>/mutants-merge-leaves-2"
agentic mutate: 18 mutants, 17 red, 1 SURVIVED, 0 with no verdict (869.3s)
```

Commit `8c2caeda2` added a test of the base's commit with no answer to A6's case. A second batch then ran mutant 18 again, with mutant 3 written so that it transforms: `if (test.merges) paired.push(candidate);\n      else withBase.set(candidate, test.paths);` replaced by `paired.push(candidate);`. Mutant 3 went red on A4's case, and mutant 18 went red on A6's case.

```
agentic mutate src/daemon/merge-leaves.ts --timeout 3000 --replace <mutant 3, transforming> --replace <mutant 18> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-leaves.test.ts --bail=1" --out "<scratch>/mutants-merge-leaves-3"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (682.9s)
```

An earlier call of the same 18 pairs, without `--timeout`, ended at `timed out after 300s` on the baseline run. The baseline waited for the machine's slots, which other work items' runs held. It wrote no mutant.

**No seam is touched.** The phase adds a module and its test file and changes no existing file. `merge-turns.ts#mergeOrder` is called as it stands. By the seam row of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, no call is moved out of a split module and no behaviour a case held is removed, so no seam break is owed.

**The suite commands of the phase**, run in `apps/desktop` at `8c2caeda2`. The test files that read the phase's paths are those that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/merge-leaves.ts apps/desktop/test/merge-leaves.test.ts` printed: `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts`, `apps/desktop/test/merge-leaves.test.ts` and `apps/desktop/test/role-bundle-shared-skills.test.ts`. The first two read the tree whole.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/merge-leaves.test.ts test/role-bundle-shared-skills.test.ts
Tests  42 passed (42), in 4 files, exit 0
```

The file of the layer `process` that the phase adds, run slowed once:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-leaves.test.ts
Tests  7 passed (7), in 1 file, exit 0
```

```
pnpm run typecheck
> tsc --noEmit, exit 0
```

`agentory/config.json` declares no `Fast checks` key, so no fast check was run.
