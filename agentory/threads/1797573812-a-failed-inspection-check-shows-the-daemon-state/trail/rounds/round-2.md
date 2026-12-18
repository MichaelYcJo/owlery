# Review round 2: 1797573812-a-failed-inspection-check-shows-the-daemon-state

```iadd
target: 210f18609, fixes c92b904a6..210f18609
```

This round verifies the range after round 1. It holds three commits of the branch's own, which change records alone: `118dea950` writes round 1's record, `95984e034` adds the correction row for round 1's nits, and `44dc046f8` adds the prefix row and `pr.md`. It also holds the merge `210f18609` of `origin/release/v0.10.3` at `620808dd2`, which brought in #1079 (pull request #1534). The round first read round 1's record, which holds no finding, so no close is owed an answer. Then it read issue #1387, `routing.md`, and the merge's resolution through `git show --remerge-diff 210f18609` and `git show 210f18609`. It also read the code the resolution calls. That code is `unplaced-checks.ts` whole; `pull-request-checks.ts#checkOf`, `checksOf`, `inspectionCheckIn` and `inspectedIn`; `check-failures.ts#failuresAfter`; `renderer/view/inspection-apart.ts#inspectionApartSays`; and the workflow `.github/workflows/owlery-inspection.yml`. As `skills/code-review/merge-round.md` states, the round did not review #1079's own text. It held this work's diff and records against the merged tree.

Facts carried from round 1 without a new read of GitHub: Owlery's check `inspection` is posted through GitHub's API at an address `https://<host>/<owner>/<name>/runs/<id>`, never at a job's address `/actions/runs/<run>/job/<id>` (`frame/design.md` G3 and round 1's `## Probes`). This round re-derived the verdicts that stand on those facts.

## Findings

## Confirmations

What matched: the change still does what the issue asks after the merge (read and executed). The resolution at `apps/desktop/src/daemon/github.ts:443-448` keeps both sides. `readUnplaced` reads the jobs no runner took and passes them to `checksOf(rollup, events, unplaced)`. `inspectionCheckIn(rollup)` reads the newest run of `inspection`, and `viewed` stores it as `inspectionCheck`. The import at `github.ts:59-60` names both modules' functions. The docstring at `github.ts:432-435` names both reads. A break of each side's wiring at the merged line fails its case (`## Probes`).

What matched: what worked before still works, and the inspection check reads the newest run where #1079 reads a cancelled job as running (read). #1079's reading changes a check's state only inside `checksOf` (`pull-request-checks.ts:122-131`). It acts on the entries that `unplaced-checks.ts#waitingForRerun` names, and only an entry whose `detailsUrl` is a job's address can be named (`unplaced-checks.ts:29-32`). `inspectionCheckIn` (`pull-request-checks.ts:152-163`) reads the rollup through `checkOf` with no unplaced jobs. So does `inspectedIn`, which reads through it. So the sentence at the foot and Owlery's delegated merge still read one pick of the newest run, as S5 asks. The check list's row of Owlery's own `inspection` reads the same state as that pick. The posted run never has a job's address, and the workflow's one job is named `records` (`.github/workflows/owlery-inspection.yml:25`). #1079's reading can reach `inspection` only where a repository names a job of its own `inspection`. There, inside the wait for a rerun, the row reads pending, and `inspectionCheck` reads the cancelled run failed as GitHub concluded it. The foot then says the check failed and that Owlery holds no title, because `failuresAfter` (`check-failures.ts:69-72`) makes no event of a pending row. That case does not reach Owlery's own check, and the sentence states what GitHub concluded, so the round opens no finding. The one record it leaves imprecise is H1, a row of `## Nits`.

What matched: the documents hold both works (read and executed). The paragraph of `docs/architecture.md` that opens "After a cleared inspection the daemon pushes" holds #1079's three sentences after the sentence on #1375 and #1383. It holds this work's three sentences on the failure's read, and #1079's phrase "the annotations GitHub gave a check run it cancelled" in the sentence of `gh`'s calls. Each side's sentences were compared with its parent's paragraph split at each sentence's end, and none was lost or written twice. `docs/architecture.ko.md` holds the same, and the paragraph's `check:` line in both editions is #1079's, with `apps/desktop/test/unplaced-checks.test.ts` added. This work did not change that line. Each `to` of this work's `## Rule changes` stands exactly once in its file and in its section. No `from` stands apart from its `to`. The two `check:` lines of *Records are committed to the repository* match their `to` as whole lines (`## Probes`).

What matched: the tests protect the merge's resolution (executed). The seams the resolution touches are the two wirings in `viewPullRequestUpdated`: #1079's jobs no runner took passed to `checksOf`, and this work's `inspectionCheck` stored with the read. The merge rewrote both lines, so no claim of a build holds their breaks, and the round broke each one at `210f18609`. Each break failed the case of its side (`## Probes`).

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds one subject, the daemon's following of a work item's pull request, and the range this round verifies does not change it.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of that same following of a pull request, and the range this round verifies does not change it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case is a candidate to judge.

The records were read whole at the target: the correction rows of `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/phases/phase-1.md` and `trail/rounds/round-1.md`. The correction row of 2026-12-18 opens with the correction row's words. It corrects both of round 1's nits, and the build follows each corrected statement. The row of #1079 in *Overlap with the release* still holds at the merge. A job no runner took is no run of the `inspection` that a workflow posts, and the merge changed no line of `pull-request-checks.ts` by hand.

Nothing of this round stays open. The orchestrator's run on the real path is due next, as the `gaps.md` row names it, then its broad run, and then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives.

## Nits

| What differs | Location |
|---|---|
| H1 says `state` is the newest run's state "as a check's row reads a check run". Since the merge of #1079, a check's row reads a failed job that no runner took as pending while a rerun may begin (`pull-request-checks.ts:122-131`). H1, like the reading for the delegated merge, reads it failed (`pull-request-checks.ts:152-163`). The two differ only for a job named `inspection`, which Owlery's posted check never is. | `agentory/threads/1797573812-a-failed-inspection-check-shows-the-daemon-state/frame/design.md:78` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the target, the merged tree's cases of `daemon-pull-request.test.ts` and `pull-request.test.ts` among them. No agent runs these (contract rule 2), and the broad run is the orchestrator's. | the branch at 210f18609 | The orchestrator, in its broad run |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff 210f18609` and `git show 210f18609`, from `<root>` | Conflicts resolved by hand in `apps/desktop/src/daemon/github.ts` (the import, the docstring of `viewPullRequestUpdated`, the line `viewed`), `docs/architecture.md` and `docs/architecture.ko.md` (the paragraph that opens "After a cleared inspection the daemon pushes", and its `check:` line). `pull-request-checks.ts` merged with no conflict. |
| The paragraph that opens "After a cleared inspection the daemon pushes" in `docs/architecture.md` and `docs/architecture.ko.md`, at `11e63369b`, `44dc046f8`, `620808dd2` and `210f18609`, each split at each sentence's end, then `diff` of each side against the merge base and of the merge against the merge base | The merge's changes equal the union of the two sides' changes, in both editions. Its `check:` line equals `620808dd2`'s in both editions. |
| A script in `<scratch>` that reads each operation of `## Rule changes` in `frame/design.md` and counts its `to` and its `from` in its file and in its section, where `<scratch>` is this round's scratch directory | Each of the eight `to` texts stands once in its file and once in its section. No `from` stands apart from its `to`. `grep -n -x` printed each `check:` line `to` as a whole line, at line 390 of each edition. |
| `agentic mutate src/daemon/github.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request.test.ts -t 'want of a runner'" --out <scratch>/mut-unplaced --timeout 400 --replace '...checksOf(rollup, events, unplaced),' '...checksOf(rollup, events),'` | Red, exit 1: 1 failed and 26 skipped. The failed case is "reads a job GitHub cancelled for want of a runner, and the failed checks of its run, as running, through one gh api of the cancelled job's annotations, reads them failed where that call fails, and makes no such call where no check run was cancelled (#1079, S5)", at `test/pull-request.test.ts:206`. |
| `agentic mutate src/daemon/github.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail 1 -t 'posted with no log asked'" --out <scratch>/mut-inspection --timeout 550 --replace '...(inspectionCheck === undefined ? {} : { inspectionCheck }), ' ''` | Red, exit 1: 1 failed and 42 skipped. The failed case is "reads the output of the check inspection a workflow posted with no log asked, stores it kept with its title and the newest run of the check beside the pull request, ...". `git status --porcelain` printed no tracked file after each run. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, from `<root>` | Exit 0. It named two files: `apps/desktop/src/daemon/daemon-pull-request.ts: 871 lines, past the guide of 800, and 870 at the merge base with origin/release/v0.10.3.` and `apps/desktop/test/daemon-pull-request.test.ts: 957 lines, past the guide of 800, and 920 at the merge base with origin/release/v0.10.3.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, from `<root>` | Exit 0. It printed nothing. |
