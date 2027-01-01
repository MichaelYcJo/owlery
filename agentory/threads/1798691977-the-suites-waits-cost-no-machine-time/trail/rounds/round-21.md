# Review round 21: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: 0b0712f71, fixes cad1952c0..0b0712f71
```

The range is the merge of the base that holds phase 4 (`2ecbaeb57`), and the memo's numbers after it. This round reads the resolution and what stands beside the base. It leaves no finding open.

## Findings

None.

## Confirmations

```aicd
confirms: round-20#1
```
What holds: `changelog.md` tells all three parts in one text, and nothing of #2221's or of phase 4's that is still true is missing. #2221's two sections are the base's, word for word. In the section on the line, two bullets of phase 4 are rewritten, as phase 3 makes them untrue. The order is no longer the same for a run that takes spare slots. A waiting run now asks whoever holds the turn, which costs about 500 connections in the scene that took 429 with phase 4 and 2,372 before both (`trail/phases/phase-3.md` has 494 and 510). Its other figures are those of the two phase records, and no sentence contradicts another.

What matched: beside the base only phase 3's own change stands. `git diff ea8d1cbcf 2ecbaeb57` names 21 files. In 19 of them the added and removed lines are those of `git diff 47665fd7f 0228873a3`. The other two are `changelog.md` and `frame/plan.md`. The commit after the merge changes `gaps.md` alone.

What matched: nothing of phases 1, 2 and 4 is lost or older. A merge that `git merge-tree` made by itself from `47665fd7f` differs from this one in `changelog.md`, `frame/plan.md` and `frame/questions.md` alone. `frame/plan.md` holds the commits of all four phases and both sides' judgments, with one title row, for this pull request. `frame/questions.md` holds phase 3's Q1 and the base's answered Q2. `gaps.md` holds the base's three closed rows with their lists, and phase 3's two open ones as 4 and 5.

What matched: both editions of `docs/testing.md` say one thing in each sentence that differs from the base, and the base's sentences stand in both.

What matched: this part works on the merged tree. The launcher's modules and their test files are those round 8 read, and `waits.ts` is the base's, with its longer rest. The three files passed three times of three.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines, both `gated`, in `apps/desktop/test/suite-turn.test.ts`. The range changes neither case, and both stand for the reasons round 8 gives. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: none in the range. The merge changes no test file of this part.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The body of this pull request: `pr.md` is still phase 4's and reads "Part of #2223.", where this one finishes #2223 | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/pr.md` | the orchestrator, as it writes the body |
| Rows 4 and 5 of the memo: the run on the machine's own ports, and the whole suite with the typecheck | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md` | the orchestrator, before the preflight, and the broad run |

## Probes

No probe of the line was run.

| Command | Result |
|---|---|
| `git merge-tree --write-tree --merge-base=47665fd7f 0228873a3 ea8d1cbcf`, then `git diff --stat <its tree> 2ecbaeb57` | Conflicts in `changelog.md`, `frame/plan.md` and `frame/questions.md` alone, and no other file differs |
| `node scripts/test-in-electron.mjs test/suite-spare.test.ts test/suite-turn-slots.test.ts test/suite-line.test.ts`, 3 times in a clone at the target, at a load of 11 to 13 | 91 passed each time |
