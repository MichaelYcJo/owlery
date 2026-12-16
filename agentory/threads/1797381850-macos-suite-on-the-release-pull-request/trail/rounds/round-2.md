# Review round 2: 1797381850-macos-suite-on-the-release-pull-request

```iadd
target: 8ac397650, fixes aa48b75eb..8ac397650
```

This round verifies the closes of round 1 and reads the range `aa48b75eb..8ac397650`. The range holds fix pass 1's commit `23e89548d`, which changes the `check:` lines of `docs/testing.md` and `docs/testing.ko.md`, and the orchestrator's records commits `d63e9e5c4`, `f3033dd95` and `8ac397650`. The range touches no code, no case and no workflow. So the facts round 1 established on `.github/workflows/check.yml`, the two test files and `apps/desktop/test/check-workflow-reader.ts` are carried from round 1 and not re-established: where each condition stands, which seams the build's breaks hold, and what the type `Step` is for. Round 1's finding 1 stands closed `deferred #1338`, and this round does not write it up again. The two commands `CLAUDE.md` *Review* asks of every proofer ran from the worktree's top, and their lines are judged under `## Confirmations`.

## Findings

### 1. The frame's operations on the table of *`check` on GitHub* put the new `check:` line between the row of `unit` and the row of `app`, so the settle would split the table it writes

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/design.md:104`, `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/design.md:116`
evidence: executed `python3 <scratch>/test_tmp_ops_whole.py <root>`, where `<scratch>` is the round's scratch directory; read `docs/testing.md:204-212`, `docs/testing.ko.md:204-212`, `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/design.md:96-119`, and the plugin's `skills/settle/rule-changes.md` *A rule has one shape* and `skills/settle/scripts/rule_changes.py#apply_op`
```

Why it matters: `## Rule changes` is what the settling session reads and writes into the policy documents. The plugin's `skills/settle/rule-changes.md` *A rule has one shape* says a `to` that a case holds ends with its check line. The records commit `f3033dd95` added the line `check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts` to the `to` of the two table operations. It put the line after the `to`'s first line, the row of `unit`, at `frame/design.md:104` and `frame/design.md:116`. The rows of `app`, `check` and `slowdowns` follow it. The tree holds the check line after the table's last row instead, at `docs/testing.md:212` and `docs/testing.ko.md:212`, which is where fix pass 1 put it. The probe looked for each `to` of `## Rule changes` in its file as one run of lines. For operations 3 and 4, every line of the `to` stands in its file, but not as one run. A settling session that writes this `to` (`rule_changes.py#apply_op` places the `to` whole in place of the `from`) puts a line that is no table row after the first row. A Markdown table ends at that line, so the rows of `app`, `check` and `slowdowns` would render as plain text. A settling session that compares the `to` with the document instead finds a text the document does not hold, and has to judge which one is right. The fix pass's own change to the documents holds; the defect stands only in the frame's copy. The correction row of `frame/plan.md` *Judgments of the run* that the same commit added says "the `check:` lines and the table's operations name both files". It does not say where in the `to` the line stands, so the operations' text is what the frame states.

The probe compares whole lines, so it is a sample. It also named operations 5, 6, 9 to 14 and 19 to 26, whose `to` is a part of a paragraph line and not a whole line. Round 1's probe found each of those standing in its file as a substring, and this range does not change them.

```text
frame/design.md, `## Rule changes`, the operation on the table of docs/testing.md (section `check` on GitHub)
and the operation on the table of docs/testing.ko.md (section GitHub의 `check`):

Move the line
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts
from after the `to`'s row of `unit` to after its row of `slowdowns`, the last line of the `to`, in both operations.
Each `to` then reads its four rows and then the check line, as docs/testing.md:207-212 and
docs/testing.ko.md:207-212 hold them, with the blank line at :211 between the table and the check line.
```

```iadd
verdict: fixed fe951f8fd
answer: The check line of the two table operations now ends each `to`, after the `slowdowns` row, as `docs/testing.md:212` and `docs/testing.ko.md:212` hold it, so each `to` stands in its document as one run of lines.
location: `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/design.md`
```

## Confirmations

```iadd
confirms: round-1#2
```
What holds: `docs/testing.md:212` and `docs/testing.ko.md:212` now carry `check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/check-workflow-result.test.ts` after the table of *`check` on GitHub*. The `check:` line under the paragraph that opens "A pull request into a release branch, and a pull request of documents alone" names both files, at `docs/testing.md:218` and at `docs/testing.ko.md:218`. Both files exist in the tree. The fix covers each place the round's paste named. It replaces no mechanism and fixes no race, so the close owes no list beyond those places. The `check:` line after the table follows the shape of the line after the table of *The layers*, at `docs/testing.md:198`. Read, and executed `git diff aa48b75eb 23e89548d -- docs/testing.md docs/testing.ko.md`.

What matched: whether the change since round 1 does what issue #1334 asks. The issue's second *Done when* item asks the policy to state which runs `check` makes. The fix makes a change of that rule run the case that runs the step of the job `check` as well as the case that reads the conditions. Read.

What matched: whether what worked before still works. The range changes two `check:` lines in each edition of the testing policy and the work item's records, and no code, workflow or case. Executed `git diff --stat aa48b75eb 8ac397650`.

What matched: whether the tests protect the change. The fix diff touches no seam between units: it changes the documents that name the cases, and no case reads those lines. Executed `git grep -n -E` for a reader of `check:` lines under `apps/desktop/test`, `apps/desktop/scripts` and `scripts`, which found only `apps/desktop/test/role-bundle-texts.test.ts:320`, a reader of the role bundle's texts.

What matched: row A1 on GitHub's runner at the target. Run 49692073086 of the draft #1339 into the release branch, at `8ac397650`, concluded `success`. Its `changes` and `check` succeeded. Its `unit`, `app` and `slowdowns` concluded `skipped` with no runner. Its `check` log reads `BASE: release/v0.9.0` and prints "The change into a release branch runs no suite here, its work item's broad gate ran it, and the documents' leg passed." Executed.

What matched: row A2 on GitHub's runner at the target. Run 49692072911 of the draft #1340 into `main`, at `8ac397650`, concluded `success`. Its `changes` log reads `BASE: main` and deals the shards by run 49688752811 of `check`. Its `unit (1)`, `unit (2)`, `unit (3)` and `app` ran on hosted runners and succeeded, and `slowdowns` ran after them and succeeded. Its `check` log reads `BASE: main` and prints "The change runs the suite into main, and every shard of unit and the job app succeeded." The earlier runs of the draft did not reach their end. Run 49690567292, at `aa48b75eb`, was cancelled when the next commit was pushed, because `check.yml` cancels a run in progress for the same pull request. Its `check` then failed with the line "changes: success, its decision: suite, its base: main, unit: cancelled, app: cancelled". That failure shows on GitHub's runner the part of row A4 where a cancelled `unit` or `app` into `main` fails the job. The draft's runs at `d63e9e5c4` and `f3033dd95` were cancelled the same way. Executed.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it names no file to judge. Executed.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed one line, `unreached export apps/desktop/test/check-workflow-reader.ts:16 Step`. The type `Step` stands, as round 1 judged and the range does not change: it is the type of `Job.steps` and of what `stepOf` returns at `apps/desktop/test/check-workflow-reader.ts:122`, which both test files call. Only its `export` keyword reaches no importer. No case stands or falls on it, so it calls for no removal or merge. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #1338 merges into the release branch before the release's pull request into `main` runs `check`, so that round 1's finding 1, closed `deferred #1338`, does not reach the release's hosted run. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/frame/plan.md` *Judgments of the run* | the orchestrator |
| Rows A5 and A6, which later acts first apply, as `gaps.md` names them. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/gaps.md` `## Not verified` | the orchestrator |
| The whole suite at the target: the files that read `scripts/suite-reads.mjs`. The suite's label in `gaps.md` stays honest, since the range adds no case and no code. | `agentory/threads/1797381850-macos-suite-on-the-release-pull-request/gaps.md` `## Not verified` | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/test_tmp_ops_whole.py <root>`, where `<scratch>` is the round's scratch directory: each `to` of `frame/design.md` `## Rule changes`, its check line included, looked for in its file as one run of whole lines, and each target of a check line in a `to` looked for as a file | 26 operations read. Operations 3 and 4 have every line in the file but not as one run, because the check line follows the row of `unit` (finding 1). Every check target exists. Operations 5, 6, 9 to 14 and 19 to 26 are parts of a line, which this probe does not read |
| `gh api repos/<owner>/<repo>/actions/runs/<id>` and `.../jobs` for runs 49690567292, 49690560212, 49692072911 and 49692073086, and `gh run list --workflow=check.yml --branch chore/1334-macos-suite-on-the-release-pull-request` | the two drafts' runs at `aa48b75eb`, `d63e9e5c4`, `f3033dd95` and `8ac397650`: each run into the release branch succeeded with `unit`, `app` and `slowdowns` skipped; each run into `main` before the target was cancelled by the next push; run 49692072911 at the target concluded `success`, with `unit (1)`, `unit (2)`, `unit (3)`, `app`, `slowdowns` and `check` succeeded |
| `gh api repos/<owner>/<repo>/actions/jobs/<id>/logs` for `changes` and `check` of run 49692072911, `check` of run 49692073086 and `check` of run 49690567292 | `BASE: main`, a deal by run 49688752811 and the passing line for `main`; `BASE: release/v0.9.0` and the release branch's passing line; `BASE: main` with `unit: cancelled, app: cancelled` and the failure line |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` | exit 0; no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` | exit 0; one line, `unreached export apps/desktop/test/check-workflow-reader.ts:16 Step` |
