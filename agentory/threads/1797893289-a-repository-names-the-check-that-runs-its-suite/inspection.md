# Inspection: 1797893289-a-repository-names-the-check-that-runs-its-suite

What was inspected is phases 1 to 3, the first of the two pull requests that the issue's *Merged in two pull requests* names. `<clone>` is the inspection's own clone at the audited commit, in its scratch folder. "red by" gives the case that failed under the break.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A job of an older workflow run that began late replaces nothing of a newer run; a run that has not completed is `pending`; a check nobody lists is `absent` | `trail/rounds/round-1.md` finding 1, `trail/phases/phase-1.md` *Mutations* | `agentic mutate` in `<clone>` over `apps/desktop/src/daemon/test-runner-check.ts`, three breaks, the old comparison of single jobs among them, with `test/test-runner-check.test.ts` | holds: 3 mutants, 3 red, each by the case that names the fact |
| The daemon's merge is held on every state but `passed`, and on a base git cannot read | `trail/phases/phase-1.md` *Mutations* | the same over `apps/desktop/src/daemon/chain/pull-request.ts`, two breaks, with `test/pull-request-owed.test.ts` | holds: 2 mutants, 2 red |
| The view says the sentence of a held merge once | `trail/phases/phase-2.md` *Mutations* | the same over `apps/desktop/src/renderer/view/facts.ts`, one break, with `test/view-line.test.ts` | holds: red by "leaves out why Owlery held the merge where the refused "Merge" beneath says the same sentence" |
| "Merge" stands disabled on every state but `passed` | `trail/phases/phase-2.md` *Mutations* | the same over `apps/desktop/src/shared/merge-offer.ts`, one break, with `test/merge-offer.test.ts` | holds: red, the break offers the merge at `absent` |
| A press drops the stored state of a check the base no longer names, refuses over a base it cannot read, and reads no check on a hotfix branch | `trail/rounds/round-1.md` finding 4, `trail/phases/phase-2.md` *Mutations* | the same over `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, three breaks, with `test/test-runner-press.test.ts` | holds: 3 mutants, 3 red, each by its own case |
| A press reads the base the pull request merges into beside the stored one | `trail/rounds/round-1.md` finding 2 | the same over `apps/desktop/src/daemon/test-runner.ts`, the second read taken out, with `test/test-runner-press.test.ts` | holds: red by the case of the other base, where the press merged, and by the case of the branch to fetch |
| The body the chain command writes names no check where the head stands in for the base | `trail/rounds/round-1.md` finding 3 | the same over `apps/desktop/src/daemon/chain-command-stages.ts`, the guard taken out, with `test/test-runner.test.ts` | holds: red, the body names the branch's own check |
| The two readers of the key take the same blanks and refuse the same name | `trail/phases/phase-3.md` *Mutations* | the same over `pr-check/lib/config.py`, two breaks, with `test/test-runner.test.ts` | holds: 2 mutants, 2 red |
| The pull request check reads the key at the base and never at the head, and asks for no gate record under a name | `trail/phases/phase-3.md` *Mutations* | the same over `pr-check/skills/code-review/scripts/chain_check.py`, two breaks, with `test/pr-check-test-runner.test.ts` | holds: 2 mutants, 2 red, four cases failing under each |
| The nine readings of five real pull requests | `gaps.md`, its two closed rows | `gh pr view <N> --json number,url,headRefOid,statusCheckRollup` for the five, one `gh api graphql` with the reader's query for #1750, #1705 and #1659, and a probe in `<clone>` that hands both to `readRunnerRuns` and `testRunnerCheckOf` | holds: each of the nine as the memo gives it |
| Each merge Owlery makes waits for the named check | `changelog.md:6` and `changelog.md:15` | a probe in `<clone>` that hands `apps/desktop/src/daemon/release-close.ts#closeMergeOwed` a release's pull request whose named check `suite` is absent, skipped, neutral and failed | does not hold: the merge is owed on every condition but the reads of its turn (`{"owed":"read"}`) at absent, skipped and neutral, and held at failed alone |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1, the part *Merged in two pull requests* gives the first one: a repository names the check in `Test runner` | `apps/desktop/src/daemon/test-runner.ts`, `pr-check/lib/config.py#test_runner` | holds |
| The same: each merge a person presses waits for it | `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/shared/merge-offer.ts` | holds, a hotfix branch without a cleared inspection aside, which the changelog names |
| The same: each merge Owlery makes waits for it | `apps/desktop/src/daemon/chain/pull-request.ts:161`, `apps/desktop/src/daemon/release-merge.ts`, `apps/desktop/src/daemon/release-close.ts#closeMergeOwed` | does not hold as written: the merge of a work item's pull request waits, and Owlery's merges of a release's and of a settle's pull request read no `Test runner` |
| The same: the pull request check asks for no gate record under a name | `pr-check/skills/code-review/scripts/chain_check.py#runner_at` and its call | holds |
| The same: the chain still runs the broad gate on the machine | the diff, which changes neither the order nor the gate's stage | holds |
| *Done when* 1, its other part: the check stands in place of the local run | the second pull request, by *Merged in two pull requests* | not this part's, so the pull request says `Part of #1795` |
| *Done when* 2: this repository's `agentory/config.json` keeps the local broad run | `agentory/config.json`, which the diff does not touch and which holds no `Test runner` | holds |
| *Narrowed on 2026-12-22*: the fast checks are #1796's | the diff, which adds no such key | holds |
| A repository that names no check stays as it was but for the hold the changelog names | `apps/desktop/src/daemon/test-runner.ts#baseTestRunner`, `apps/desktop/src/daemon/github.ts#viewPullRequestUpdated`, `apps/desktop/src/renderer/view/facts.ts`, `chain_check.py#runner_at` | holds: the one new hold is a base Owlery cannot read, and no call to GitHub is added |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/plan.md:34` and `frame/plan.md:40` | They call the config item the issue's third *Done when* item and the fast checks its second. The issue holds two items since it was narrowed, and the second is the config item |
| `frame/plan.md:55` | The paragraph opens with phases 1 to 3 as the first pull request, and still says that "Phases 3 to 5 then stand as a second pull request" |
| `frame/design.md` *Removes* | The invariant row it removes still stands at `apps/desktop/role-bundle/skills/core/SKILL.md:115`. The issue gives the roles' texts to the second pull request, so the removal is not owed here |

```aicd
target: d2f571881c512cfdd65b5b22ae8b567c9445c0f3 against dc924f3bf2929e609ed3817072e6ac9fcb3400c6
Verdict: withheld reason: (1) the issue's *Merged in two pull requests* says each merge Owlery makes waits for the named check, and `changelog.md:6` and `changelog.md:15` say the same of Owlery's own merge, while Owlery's merges of a release's and of a settle's pull request read no `Test runner` (`apps/desktop/src/daemon/release-merge.ts`, `apps/desktop/src/daemon/release-close.ts#closeMergeOwed`), so a release merges with the named check absent, skipped or neutral; (2) `changelog.md:9` says the body and the inspection sheet name the check instead of the gate record, and the header of `apps/desktop/src/shared/test-runner-says.ts:6` says in the place of the broad gate's line, while the sheet keeps its `Gate` row and adds `Test runner` after it (`apps/desktop/src/shared/inspection-sheet.ts:456`); (3) `changelog.md:7`, `docs/aicd.md:186`, `docs/aicd.ko.md:186` and the docstring of `apps/desktop/src/daemon/test-runner.ts#baseTestRunner` say the hold over a base the clone does not hold says which branch to fetch, while the hold over the work item's stored base names no fetch (`apps/desktop/src/daemon/test-runner.ts#testRunnerAt`, `apps/desktop/test/test-runner-press.test.ts:51`)
```
