# Review round 4: 1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable

```aicd
target: db9ee984b, fixes 8de2c8566..db9ee984b
```

This is the verifying round that a merge of the base owes. The range `8de2c8566..db9ee984b` holds one commit of the branch's own, `10179c2a3`, which adds round 3's record and rewrites the *Judged against* cell of the prefix row in `frame/plan.md`. It also holds the merge `db9ee984b` of `origin/release/v0.13.0` at `c496169b6`, which brought #1656, #1661 and #1657 (#683). `git show --remerge-diff db9ee984b` shows a hand resolution in `docs/aicd.md` and `docs/aicd.ko.md` alone, in item 7 of *What holds for every workflow*. The merge changed no other file of this work's diff: `git diff --stat origin/release/v0.13.0...10179c2a3` and `git diff --stat origin/release/v0.13.0 db9ee984b`, both outside `agentory/`, list the same 30 files with the same counts. Round 3 opened no finding, so no close is answered here. This round carried only coordinates from round 3: where the head's statuses are read (`apps/desktop/src/daemon/github.ts#viewPullRequestUpdated`) and where the two merges hold (`chain/pull-request.ts#mergeOwed`, `release-close.ts#closeMergeOwed`). It read each of them again at the target. It held this work against the merged tree, and in particular #683's bring-up of a branch to its base against this work's reading of `inspected`. `<scratch>` below is this round's scratch directory, and `<clone>` the clone made in it at `db9ee984b`.

## Findings

## Confirmations

What matched: the merge's resolution keeps each side's insertion and nothing more. A word diff of `docs/aicd.md` and `docs/aicd.ko.md` from `10179c2a3` to `db9ee984b` shows exactly #683's change from `0c0d897c9` to `c496169b6`: the clause after "GitHub runs no check again when a base moves" that the daemon merges the base into a waiting work item's branch. A word diff from `c496169b6` to `db9ee984b` shows exactly this work's change from `0c0d897c9` to `10179c2a3`. That change covers the sentence on a status titled as a neutral result and the sentence that Owlery reads `inspection` by its commit status first. Each `to` of the sixteen operations of `## Rule changes` (`frame/design.md:89-170`) stands once in its file at the target, and no `from` stands except as the start of its own `to` (executed, `## Probes`). `node scripts/documents-check.mjs` passes.

What matched: #683's code reads a head as inspected the way this work now reads it. The bring-up starts only where `mergeOwed` answers a hold marked `tip: true` (`daemon-pull-request.ts:651`). That answer is reachable only after the line `if (pullRequest.checks !== "passed" || !pullRequest.inspected)` (`chain/pull-request.ts:155`), so the bring-up acts only on a head that `github.ts:487` reads inspected: the commit status `inspection` where one stands, its description read from the head's statuses, and the newest check run of that name otherwise. No file #683 added reads the rollup, `inspectionCheck` or `inspectedIn` itself (`git grep` over `base-bring-up.ts`, `daemon-bring-up.ts`, `merge-tree.ts`, `chain-turn.ts`, `daemon-chain-start.ts`, `daemon-chain-run.ts` and the wiring files, executed). The `cleared` of #683's `TurnRead` (`daemon-pull-request.ts:635`) is Owlery's own inspection record at the head (`inspectionOf`), not the check. #683's sentence in `docs/architecture.md`, "its inspection no longer reads cleared", says the same, and this work does not change that record. Where Owlery could not read the status's description, the head is not inspected and `checks` reads `passed`. `turnFreed` (`base-bring-up.ts`) then frees the turn, as the read "finds its checks passed and does not merge it". That is #683's own rule for any read that holds the merge with every check passed, so this work's failed read adds no new kind of hold to it. A break showed that #683's cases depend on this reading (`## Probes`): with `inspected` forced false at `github.ts:487`, 10 of the 19 cases of `daemon-bring-up.test.ts` failed, each timing out while waiting for a merge, a push or a hold of the base's turn.

What matched: the bring-up meets the issue's defect and this work answers it. #683's pull request stage pushes the merged head and rewrites the body (`docs/architecture.md`, #683's paragraph). That is a push followed by an edit, which starts `owlery-inspection.yml` twice with `cancel-in-progress: true`. Under this work the verdict is a commit status that the cancelled run cannot hide (`chain_check.py#post`, `.github/workflows/owlery-inspection.yml:23`).

What matched: whether what worked before still works. `mergeOwed` at the target holds both sides' changes in their order. This work's three sentences for a head not inspected (`chain/pull-request.ts:155-159`) come before the reads, and #683's tip mark (`chain/pull-request.ts:165`) comes after them. `release-close.ts#closeMergeOwed` was not changed by the merge. #683's daemon worlds give `inspection` as a check run alone (`daemon-bring-up.test.ts:501`), as the worlds of `watch-merge.test.ts` and `daemon-merge-pull-request.test.ts` do. This work reads that shape by the newest check run where no status stands (`pull-request-checks.ts#inspectionCheckIn`), so those worlds read the head inspected as before. The status shape is held by this work's own cases (`pull-request.test.ts`, `pull-request-checks.test.ts`, `daemon-pull-request.test.ts`).

What matched: the seams. The branch's own commit in the range changes records alone, and the merge's resolution changes two policy sentences, so the round's own diff touches no seam. The seam the merge put into effect is between this work's `inspected` and #683's bring-up. The round broke it once, as the paragraph above states.

What matched: whether the change does what the issue asks. Read `gh issue view 1640`: the range changes no code of this work, so the answer of rounds 1 to 3 stands at the code. The merge left every sentence this work wrote standing.

What matched: the prefix row (`frame/plan.md:74`) now names the plugin's `skills/commit-pr-convention/SKILL.md` in *Judged against*, which answers round 3's nit. The row's correction, the plan's *Overlap with the release* row for #683 ("This work merges the release branch and keeps what each `to` adds in the line"), `gaps.md` and `changelog.md` read true against the merged tree.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed no line, so no case of the change is a candidate to judge.

One subject: `apps/desktop/src/daemon/github.ts` still holds Owlery's calls of the person's `gh`, with the process that runs them and the body they send. The merge added the standard input `runProcess` hands a process (#1661), and this work added the read of the head's statuses inside the view of a pull request. Both are calls of `gh`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the full suite, the repository-wide lint and the typecheck of the merged tree, `pull-request-owed.test.ts` among them, which both sides changed and git merged alone. This round ran no suite; the suite is `unverified` here. | `apps/desktop/test/pull-request-owed.test.ts` | the orchestrator |
| Whether the check of this release clears a head that is the bring-up's merge of the base after a cleared verdict. #683 relies on it ("no round and no inspection"), and this work changed only how the check posts its verdict, not which head it clears. | `pr-check/skills/code-review/scripts/chain_check.py` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff db9ee984b` at `<root>`, saved to `<scratch>/remerge.txt` | conflicts in `docs/aicd.md` and `docs/aicd.ko.md` alone, item 7 |
| `git diff --word-diff=porcelain` of `docs/aicd.md` and `docs/aicd.ko.md`, `10179c2a3..db9ee984b` against `0c0d897c9..c496169b6`, and `c496169b6..db9ee984b` against `0c0d897c9..10179c2a3`, at `<root>` | each pair printed the same added and removed words |
| a `python3` count of each `from` and `to` of `## Rule changes` in its file at `<root>` | each `to` 1; each `from` 0, except the two whose `to` begins with the `from`, 1 |
| `git diff --stat origin/release/v0.13.0...10179c2a3 -- . ':!agentory'` and `git diff --stat origin/release/v0.13.0 db9ee984b -- . ':!agentory'` at `<root>` | the same 30 files, 620 insertions and 247 deletions |
| `git grep -n -E "inspectionCheck\|inspectedIn\|INSPECTION_CHECK\|\.inspected\b\|statusCheckRollup\|CheckRun\|StatusContext"` over the source and test files #683 added or changed, at `<root>` | one line: the stand-in rollup at `daemon-bring-up.test.ts:501` |
| break: `github.ts:487` edited in `<clone>` to `described && inspectedIn(rollup) && false`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts` from `<clone>/apps/desktop`; the edit was restored after the run | 10 failed, 9 passed of 19. The failed cases are A4, the merge in one commit, A2, A7's hook, A10, A11, the three A12 reads, and A8. Each timed out waiting for a push, a rest, a stop or the hold that names the work item ahead |
| `node scripts/documents-check.mjs` at `<root>` | exit 0; "The documents' leg passed: 8 documents, each with its Korean twin." |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; "apps/desktop/src/daemon/github.ts: 845 lines, past the guide of 800, and 825 at the merge base with origin/release/v0.13.0.", judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; printed nothing |
