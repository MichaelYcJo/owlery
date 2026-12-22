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

# Second inspection, at ade0b1585

Rounds 3 and 4 were written after the block above, so this run audits the whole of phases 1 to 3 again. `<clone>` is this run's own clone at the audited commit, in its scratch folder. Each break ran with `agentic mutate`, and each case named was seen red in this run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A job of an older workflow run that began late replaces nothing of a newer run; a run that has not completed is `pending`; a check nobody lists is `absent` | `trail/rounds/round-1.md` finding 1, `trail/phases/phase-1.md` *Mutations* | three breaks of `apps/desktop/src/daemon/test-runner-check.ts` with `test/test-runner-check.test.ts` | holds: 3 red |
| The daemon's merge is held on every state but `passed`, and on a base git cannot read | `trail/phases/phase-1.md` *Mutations* | two breaks of `apps/desktop/src/daemon/chain/pull-request.ts` with `test/pull-request-owed.test.ts` | holds: 2 red |
| The view says the sentence of a held merge once | `trail/phases/phase-2.md` *Mutations* | one break of `apps/desktop/src/renderer/view/facts.ts` with `test/view-line.test.ts` | holds: red |
| "Merge" stands disabled on every state but `passed` | `trail/phases/phase-2.md` *Mutations* | one break of `apps/desktop/src/shared/merge-offer.ts` with `test/merge-offer.test.ts` | holds: red |
| A press drops the stored state of a check the base no longer names, refuses over a base it cannot read, and reads no check on a hotfix branch | `trail/rounds/round-1.md` finding 4, `trail/phases/phase-2.md` *Mutations* | three breaks of `apps/desktop/src/daemon/daemon-merge-pull-request.ts` with `test/test-runner-press.test.ts` | holds: 3 red, each by its own case |
| A press reads the base the pull request merges into beside the stored one | `trail/rounds/round-1.md` finding 2 | the second read taken out of `apps/desktop/src/daemon/test-runner.ts` with `test/test-runner-press.test.ts` | holds: red by two cases |
| The body the chain command writes names no check where the head stands in for the base | `trail/rounds/round-1.md` finding 3 | the guard taken out of `apps/desktop/src/daemon/chain-command-stages.ts` with `test/test-runner.test.ts` | holds: red |
| The two readers of the key take the same blanks and refuse the same name | `trail/phases/phase-3.md` *Mutations* | two breaks of `pr-check/lib/config.py` with `test/test-runner.test.ts` | holds: 2 red |
| The pull request check reads the key at the base and never at the head, and asks for no gate record under a name | `trail/phases/phase-3.md` *Mutations* | two breaks of `pr-check/skills/code-review/scripts/chain_check.py` with `test/pr-check-test-runner.test.ts` | holds: 2 red, four cases failing under each |
| The nine readings of five real pull requests | `gaps.md`, its two closed rows | the answers of `gh pr view` and `gh api graphql` read again, and a probe in `<clone>` that hands them to `readRunnerRuns` and `testRunnerCheckOf` | holds: each of the nine as the memo gives it |
| Owlery's merge of a release's pull request reads no named check | `changelog.md:6` | a probe in `<clone>` that hands `apps/desktop/src/daemon/release-close.ts#closeMergeOwed` a release's pull request whose named check was skipped | holds: the merge is owed on every condition but the reads of its turn |
| No code changed since `d2f571881`, only comments and a docstring | the prompt of this run | `git diff d2f571881..HEAD -- apps/desktop pr-check` | holds: three comments, in `test-runner.ts`, `test-runner-says.ts` and `chain_check.py` |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1, the part *Merged in two pull requests* gives the first one: a repository names the check in `Test runner` | `apps/desktop/src/daemon/test-runner.ts`, `pr-check/lib/config.py#test_runner` | holds |
| The same: each merge of a work item's pull request, Owlery's or a person's, waits for it | `apps/desktop/src/daemon/chain/pull-request.ts:161`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/shared/merge-offer.ts` | holds, a hotfix branch without a cleared inspection aside, which `changelog.md:6` names |
| The same: the pull request check asks for no gate record under a name | `pr-check/skills/code-review/scripts/chain_check.py#runner_at` and its call | holds |
| The same: the chain still runs the broad gate on the machine | the diff, which changes neither the order nor the gate's stage | holds |
| *Done when* 1, its other part: the check stands in place of the local run | the second pull request, by *Merged in two pull requests* | not this part's, so the pull request says `Part of #1795` |
| *Done when* 2: this repository's `agentory/config.json` keeps the local broad run | `agentory/config.json`, which the diff does not touch and which holds no `Test runner` | holds |
| *Narrowed on 2026-12-22*: the fast checks are #1796's | the diff, which adds no such key | holds |
| Reason (1) of the block above: which merges wait | `changelog.md:3`, `changelog.md:6`, `changelog.md:15`, `README.md:93`, `README.ko.md:93`, the issue's section as it now reads | settled: each limits the wait to a work item's pull request, and the changelog names the release's and the settle's merges as reading no check |
| Reason (2) of the block above: where the sheet and the body name the check | `changelog.md:9`, `apps/desktop/src/shared/test-runner-says.ts:6`, `apps/desktop/src/shared/inspection-sheet.ts:456` | settled: each says beside the gate, as the sheet draws it |
| Reason (3) of the block above: which hold says what to fetch | `changelog.md:7`, `docs/aicd.md:186`, `docs/aicd.ko.md:186`, the docstring of `apps/desktop/src/daemon/test-runner.ts#baseTestRunner` | settled: each ties the fetch to the branch the pull request merges into, as line 119 of that module does |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Removes* | The invariant row it removes still stands at `apps/desktop/role-bundle/skills/core/SKILL.md:115`. The issue gives the roles' texts to the second pull request, so the removal is not owed here |

```aicd
target: ade0b1585ea5a9645de5ff37ae6a67200e8baad4 against dc924f3bf2929e609ed3817072e6ac9fcb3400c6
Verdict: cleared
```

# Third inspection, at 3d4b49edc

This run audits the second part, phases 4 and 5 with rounds 5 to 7, against a base that holds the first part as #1804. `<clone>` is this run's own clone at the audited commit, in its scratch folder. Each break ran there with `agentic mutate`, over the cases named, which passed first.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The order owes no broad gate where the base names a check, and owes it where none is named | `trail/phases/phase-4.md` *Mutations* | two breaks of `apps/desktop/src/daemon/chain/step.ts#checkOwed`, with `test/chain-test-runner.test.ts` and `test/gate-checks-values.test.ts` | holds: 2 red |
| The key is read at round 1's base and then the stored ones, never at the head; a run of the broad gate in the record is read by no step under a name; a cleared inspection with no such run holds | `trail/phases/phase-4.md` *Mutations* | four breaks of `apps/desktop/src/daemon/chain/standing.ts`, with `test/chain-test-runner.test.ts` and `test/pr-check-gate.test.ts` | holds: 4 red |
| A name that a merge of the base brings lapses the inspection of a branch that changes a workflow | `trail/rounds/round-5.md` finding 1 | the lapse taken out of `apps/desktop/src/daemon/chain/standing.ts`, with the same two files | holds: red |
| One cleared inspection settles a merge after the inspected commit, under a name or none | `trail/rounds/round-6.md` finding 1, `trail/rounds/round-7.md` *Probes* | the merges left out of `apps/desktop/src/daemon/commit-reads.ts#newestCommitOutside`, and the closing records left out in `standing.ts` where they alone differ | holds: 2 red, the first by the two cases of row 27a that round 7 names |
| The inspection's stage hands the branch's changes of the check, and no notes of a broad gate the order does not read | `trail/phases/phase-4.md` *Mutations* | two breaks of `apps/desktop/src/daemon/stage-records.ts`, with `test/chain-test-runner.test.ts` | holds: 2 red |
| A pane's chain reads the key at its base, and `gate` says why it runs where the value does not read | `trail/phases/phase-4.md` *Mutations* | two breaks of `apps/desktop/src/daemon/chain-command-stages.ts`, with `test/chain-test-runner.test.ts` | holds: 2 red |
| The prompt names the check in place of the gate's record, says the absent run is no ground, and names workflows under a name alone | `trail/phases/phase-4.md` *Mutations* | two breaks of `apps/desktop/src/daemon/chain/test-runner-lines.ts` and one of `apps/desktop/src/daemon/chain/prompts.ts`, with `test/chain-prompts.test.ts` | holds: 3 red |
| The daemon's chain reads the stored bases, and its sentences say which value did not read | `trail/phases/phase-4.md` *Mutations* | one break of `apps/desktop/src/daemon/daemon-chain-run.ts` and two of `apps/desktop/src/daemon/daemon-gate.ts`, with `test/chain-gate.test.ts -t 1795` | holds: 3 red |
| The sheet and the body say the check stands in the place of the local run | `trail/phases/phase-4.md` *Mutations* | two breaks of `apps/desktop/src/shared/test-runner-says.ts`, with `test/inspection-sheet.test.ts` and `test/pull-request-sections.test.ts` | holds: 2 red |
| The roles' texts are pinned | `trail/phases/phase-5.md` *Mutations* | two breaks of `apps/desktop/role-bundle/agents/inspector.md` and one of `apps/desktop/role-bundle/skills/core/SKILL.md`, with `test/role-bundle-test-runner.test.ts` | holds: 3 red |
| The case of U8 fails where the window sends a second hand-over before the answer to the first | `trail/rounds/round-7.md` *Confirmations* | the wait taken out of `apps/desktop/src/renderer/view/unsaved-edits.ts`, with `test/unsaved-edit-kept.test.ts -t "hands the whole text"` | holds: red with `sent sent kept kept`. A first try with `-t U8` gave no baseline: two later cases of the file failed where the filter skipped the cases before them. The file whole passes, 19 of 19 |
| The removed invariant row and the replaced messages are gone | `frame/design.md` *Removes*, `changelog.md` | `git grep` for the row's words, for the old words of each message and for the sentences that said the chain still runs the gate under a name, a sample | holds: only the case that pins the row's absence names it |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: a repository names the check, and the daemon reads its result on the pull request's head in place of a local broad run | `apps/desktop/src/daemon/chain/step.ts#checkOwed`, `apps/desktop/src/daemon/chain/standing.ts#standingOf`, and the merge of the first part, `apps/desktop/src/daemon/chain/pull-request.ts:162` | holds |
| The same, *as the core's row states* | `apps/desktop/role-bundle/skills/core/SKILL.md:115` | holds: the row `No merge without the broad gate` states both cases |
| *Done when* 2: this repository keeps the local broad run | `agentory/config.json`, which the diff does not touch and which holds no `Test runner`; `docs/testing.md:218` gives the reason | holds |
| *Merged in two pull requests*: the second takes the local run away, writes the roles' texts and the policy documents, and closes the issue | the diff of `apps/desktop/src/daemon/`, `apps/desktop/role-bundle/` and `docs/`, both editions | holds |
| *Narrowed on 2026-12-22*: the fast checks are #1796's | the diff, which adds no such key | holds |
| *How the weighing is done*: a text's release moves only where every listed commit is weighed | `apps/desktop/role-bundle/taken.json`, unchanged | holds. What is left goes on #1469 in the closing comment, after this run |
| The same: the frame names the reading that shows the change acted | `frame/design.md:110` | holds: the entries of `ledger.jsonl` for the stages `gate` and `inspection` |
| The sentences the diff adds to the documents, the role bundle, both editions of `README.md`, the docstrings and the messages | the code at the audited commit | holds: none contradicted |
| `changelog.md` | the code at the audited commit and the issue | holds: none contradicted |
| The fix of #1752, which the issue does not ask for | `apps/desktop/test/unsaved-edit-kept.test.ts`, `frame/plan.md` *Judgments of the run* | one test case and no shipped code. Each of its reads waits on a state the page or the daemon reached |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-5.md` *Where the frame's words no longer fit* | It says that *Scope* item 10 of `frame/design.md` leaves `skills/implement/SKILL.md` unchanged. `frame/design.md:32` now says that the file changes in one line |

```aicd
target: 3d4b49edc6cc9988068ad41183aa517219f44f99 against c0f4dfc1470fa36f9f4fc61870b92e8389aadad8
Verdict: cleared
```
