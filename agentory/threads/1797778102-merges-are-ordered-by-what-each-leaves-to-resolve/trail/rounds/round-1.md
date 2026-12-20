# Review round 1: 1797778102-merges-are-ordered-by-what-each-leaves-to-resolve

```aicd
target: e2991d300 against origin/release/next
```

The round read `origin/release/next...e2991d300` in the work item's worktree, with the issue #684 read through `gh issue view 684`. `agentory/parity.json` is not declared, so no parity review applies. This is the first round, so no fact is carried from an earlier round.

## Findings

### 1. A candidate git cannot merge the base into is tested against no other, so the sentence understates the merges by hand of the order they were made in, and the paths a later merge conflicts at

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/merge-leaves.ts:108-129`, `apps/desktop/test/merge-leaves.test.ts:78-94`, `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/frame/design.md:67`, `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/frame/design.md:87`
evidence: read `apps/desktop/src/daemon/merge-leaves.ts:100-129`, `apps/desktop/src/daemon/daemon-merge-leaves.ts:64-71`, `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/frame/design.md:3`, `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/frame/design.md:67`, `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/frame/design.md:87`, `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/trail/phases/phase-1.md`
```

Why it matters: the person is told how many merges by hand the order the work items were made in leaves, and at which paths each merge by hand conflicts. Both are understated wherever a work item git cannot merge the base into also changes what another candidate changes.

`listingOf` puts a candidate into `withBase` when git cannot merge the base's commit into its head (`merge-leaves.ts:106`). It then tests only the candidates of `paired` against each other (`merge-leaves.ts:108-116`). So `between(W, C)` gives `[]` for any such candidate `W` (`merge-leaves.ts:120`), whatever git would answer for the two heads. Three outputs read `between`, and this list is whole because it takes apart every output of the listing:

- `madeOrderLeaves` (`merge-leaves.ts:129`) counts `C`, made after `W`, only where `C` conflicts with a candidate of `paired` made before it. Take `W` (id 1), which conflicts with the base at `z.txt` and with `C` (id 2) at `x.txt`, and `C`, into which git can merge the base. The listing gives the order `C, W`, which leaves 1 merge by hand, and `madeOrderLeaves` 1. So `listingSays` (`daemon-merge-leaves.ts:69`) drops the sentence "Merged in the order they were made, they would leave 2 merges by hand." Merged in that order, `W` is merged by hand and lands its `x.txt`, and `C` then needs a merge of the base by hand at `x.txt`: 2.
- The paths of `W` itself (`merge-leaves.ts:124-125`) are its paths with the base alone. In the order `C, W`, the merge of the base into `W` after `C` merged conflicts at `z.txt` and `x.txt`, and the sentence names only `z.txt`.
- The paths of a candidate outside the first set that stands after `W` in the order (`merge-leaves.ts:127`) leave out the paths it conflicts at with `W`.

The order itself and its count are right: every candidate outside the first set already needs a merge by hand, wherever `W` stands among them.

The ground is H1 (`frame/design.md:87`). H1 defines the count of the order they were made in as the candidates that "need a merge by hand in every order or conflict with a candidate made before them", and the frame's opening (`frame/design.md:3`) defines "conflict" by what git answers for two heads. H1 then lists the tests "for each two candidates into both of which git can merge the commit, or whose heads hold it", and A4 (`frame/design.md:67`) says such a candidate "is tested against no other candidate". The frame's test list cannot give the count its own definition states. The build took the test list and counted conflicts only with tested candidates. `trail/phases/phase-1.md` says so ("a candidate that conflicts with any tested candidate made before it"), and no correction row of `frame/plan.md` *Judgments of the run* answers it. The case of A4 (`merge-leaves.test.ts:78-94`) pins the untested pairs: its `d` conflicts with no other branch, so no case shows the count. The fix owes a correction row of A4 and of H1's test list, and the code and case below.

```ts
// apps/desktop/src/daemon/merge-leaves.ts, in listingOf: test each two candidates, those git cannot merge the base into among them.
// They stay outside the first set, since `firstSet` still reads `paired` alone,
// and their answers reach `madeOrderLeaves` and the paths of `byHand` through `between`.
    for (const [at, earlier] of made.entries()) {
      const tested = new Map<T, string[]>();
      clash.set(earlier, tested);
      for (const later of made.slice(at + 1)) {
        const test = await asks.merges(earlier.head, later.head);
        if (test.merges === null) return { order: null, why: test.why };
        tested.set(later, conflictPaths(test));
      }
    }
  ...
  const byHand = order.flatMap((candidate, at): ByHand<T>[] => {
    const before = order.slice(0, at).flatMap((one) => between(one, candidate));
    const base = withBase.get(candidate);
    if (base !== undefined) return [{ candidate, paths: [...new Set([...base, ...before])] }];
    if (first.has(candidate)) return [];
    return [{ candidate, paths: [...new Set(before)] }];
  });
```

```text
frame/plan.md Judgments of the run, a correction row:
Which frame statement this corrects: frame/design.md H1, "for each two candidates into both of which git can merge the commit, or whose heads hold it, the merge of one head into the other", and A4, "it is tested against no other candidate". In their place: each two candidates are tested by the merge of one head into the other. A candidate git cannot merge the commit into stays outside the first set, and its answers count toward the order they were made in and name its paths with the candidates before it in the order.

apps/desktop/test/merge-leaves.test.ts: the case of A4 expects the tests of `d` against each other head, and a case gives a candidate made first that conflicts with the base and with a later one, which expects `madeOrderLeaves` 2 and both paths of the first.
```

The comments of `listingOf` (`merge-leaves.ts:76-87`), of `ByHand` (`merge-leaves.ts:28`) and the A4 case's name (`merge-leaves.test.ts:78`) state the untested pairs, and the fix owes them too. `docs/architecture.md` and its Korean edition already say each two heads are tested, and `changelog.md` states the count as the person should read it, so neither changes.

```aicd
verdict: fixed d0bb4b9ca
answer: Built to the correction row of `frame/plan.md` *Judgments of the run* committed at `527b0cf13`, which rewrote H1 and A4. `merge-leaves.ts#listingOf` now tests each two candidates of `made`, a candidate git cannot merge the base's commit into among them, still chooses the first set among `paired` alone, and names a candidate outside the first set with its paths in conflict with the base's commit, then those with each candidate before it in the order; `madeOrderLeaves` reads the same `between`, so it now counts a later candidate that conflicts with such a candidate. The comments of `listingOf`, of `paired`, of `clash` and of `ByHand`, and the A4 case's name, say so. The fix replaces the pair loop's set, so the replaced lines' list, read from them: the tests of each two candidates git can merge the commit into, or whose heads hold it, the earlier first, kept, held by the A1 case on real git and by the asked order of the case "names each path once"; a test of two heads with no answer ending the listing, kept, held by the A6 case; the paths of a candidate git cannot merge the commit into with the base, kept and written first, held by the A4 case on real git; no paths for a member of the first set, kept, held by the A1 case; the union of the paths of each candidate before a later one outside the first set, kept, held by the case "names each path once"; and no test of a candidate git cannot merge the commit into against another, dropped, since it is the defect the finding names. The A4 case on real git now expects `d` tested against `a`, `b` and `c`, and the new case "counts and names the conflicts of a candidate git cannot merge the base's commit into with the others" holds the round's example (`madeOrderLeaves` 2 and both paths `z`, `x` of the candidate made first) and a three-candidate world in which a candidate after it in the order names the path it conflicts at with it; both were seen red with `agentic red --from 527b0cf13` on `merge-leaves.ts`, failing at `merge-leaves.test.ts:91` (the asks of `d`) and `merge-leaves.test.ts:174` (`madeOrderLeaves` 1 and the missing `x`). `agentic mutate` ran 9 mutants of the fixed `listingOf` under `test/merge-leaves.test.ts`, 9 red, 0 survived: dropping the base's paths (red at the A4 case on real git), dropping the paths before a candidate git cannot merge the commit into, putting the base's paths last, leaving such a candidate out of the paths of a later one (red at `merge-leaves.test.ts:186`, the second world alone), leaving it out of `madeOrderLeaves`, each of the two loops back to `paired`, choosing the first set among `made`, and naming the first set's members. Run after the fix: `test/merge-leaves.test.ts` under `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, 8 passed, and once slowed with `OWLERY_TEST_SLOW=1`, 8 passed; the files that read `merge-leaves.ts`, `test/daemon-merge-leaves.test.ts` among them, stay with the broad run under the open first row of `gaps.md`. Sentences of `trail/phases/phase-1.md` that the fix makes false of HEAD stand as they read: its paragraph on row 17 says the walk is over the candidates tested against each other, where HEAD tests every two and walks those git can merge the commit into or whose heads hold it; its line saying a candidate git cannot merge the commit into adds no path to a later one, where HEAD adds the paths of its test against that one; and its line counting a candidate that conflicts with any tested candidate made before it, where HEAD tests and so counts every candidate made before it.
```

## Confirmations

What matched: the change does what #684 asks. Its first *Done when* item, that the daemon lists the order of the cleared pull requests that leaves the fewest merges by hand from `git merge-tree`, is `daemon-merge-leaves.ts#MergeLeavesSubject.says` called from `daemon-bring-up.ts:114`, wired at `daemon-wiring-pull-request.ts:20`, with tests through `merge-tree.ts#testMerge`. The case at `daemon-merge-leaves.test.ts:51-85` holds the sentence on `held` with a real daemon. The order is the largest set of candidates of which no two conflict, then the rest (`merge-leaves.ts:47-74`, `:121-122`). Every order leaves an independent set of candidates with no merge by hand, so that order leaves the fewest under the pairwise test. The second item, a case where the order changes the count, takes three candidates, since two cannot change it (`frame/design.md` *Grounding* fact 3): `merge-leaves.test.ts:72-76`, on real git. Read.

What matched: what worked before still works. With a listing that says nothing, `onTip` (`daemon-bring-up.ts:112-128`) returns what it returned at the base in each case: the same early return where no commit was read, the same frees of the turn by `leaves`, the same `held` sentences, and `merges: true` only after a start. The turn and `merge-turns.ts#mergeOrder` are unchanged, which is A11. The listing runs inside the base's merge turn, because `daemon-pull-request.ts:651` calls `onTip` there, so two reads of one base list one after the other, which is A12. Nothing under `apps/desktop/src/shared` or `apps/desktop/src/renderer` changes, which is A14. Read.

What matched: the tests protect the change. The seams the diff touches are the wiring of the subject into the bring-up (`daemon-wiring-pull-request.ts:19-20`), the split of `onTip`'s early return (`daemon-bring-up.ts:113-128`), and the move of the bring-up's world into `apps/desktop/test/bring-up-world.ts` with `broughtCleared`'s new `files`. `trail/phases/phase-2.md` claims a break of each, run with `agentic mutate` or `agentic red`. Each replaced text is the seam itself, and each command runs the case that starts a `Daemon` or calls `onTip`, so both sides of the seam ran. Reading settles each claim, and the round ran no break of its own. Read.

The two commands of this repository's `CLAUDE.md` *Review* named nothing at `e2991d300`. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

Each new case was read against the others of its function. The subject's case of A7 and A2 (`daemon-merge-leaves.test.ts:230-237`) and the listing's case of fewer than two candidates (`merge-leaves.test.ts:175-180`) share the fact that one candidate asks nothing. The subject's case also holds that `says` gives null and that a listing that leaves nothing says nothing, so it covers more than its group does.

The spawn prompt claimed that phase 2 set a hook limit on one group of `daemon-bring-up.test.ts`. The limit stands on the group of A1 in `apps/desktop/test/daemon-merge-leaves.test.ts:47-49`, as `trail/phases/phase-2.md` states.

The suite stands labelled `unverified` with its answerer named: the first row of `gaps.md` `## Not verified` gives the whole suite to the broad run. That label is honest, since the phase records name only the files the build ran.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| #684's first *Done when* item on GitHub itself, with pull requests opened and cleared there | `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/gaps.md` | a person, through Q2 of `frame/questions.md`, which stands at its default |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | Exit 0. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | Exit 0, with no line. |
| Each `to:` line of `frame/design.md` `## Rule changes` searched with `grep -cF` in `docs/architecture.md` and `docs/architecture.ko.md` | Each line was found once, in the document its operation names. |
