# Review round 1: 1797457417-base-config-change-fails-records

```iadd
target: 03a65f85c against origin/release/v0.10.0
```

This round carries no fact from an earlier round, since it is the first. It read the build's mutation run in `trail/phases/phase-1.md` as a claim, and it re-derived every verdict below at the target.

## Findings

This round opens no finding.

## Confirmations

What matched: whether the change does what the issue asks. The first *Done when* item of #1373 leaves the frame to decide whether a base change lapses the branch's gate, and has the check pass where it does not. The workflow's checkout step now names `ref: ${{ github.event.pull_request.head.sha }}`, in `.github/workflows/owlery-inspection.yml:32-35` and in the text the app writes, `apps/desktop/src/daemon/records-place.ts:103-106`. So HEAD in the job is the commit `chain_check.py#head_commit` posts on (`pr-check/skills/code-review/scripts/chain_check.py:3412-3428`). At that commit, the inspection arm reads the base's moves as `git diff <merge-base of the cleared commit and the base> <merge-base of HEAD and the base>` (`chain_check.py:1290-1303`). While the branch has not merged the base, both merge bases are the branch's fork point, so that diff is empty and no base change lapses the inspection. The gate arm compares the newest run's tree with HEAD's, which the base's commits do not reach. The second *Done when* item is owed only where the decision has a base change lapse the gate, and under this decision none does. The third item is the S1 case at `apps/desktop/test/pr-check-gate.test.ts:314-326`, whose base gains a change to `agentory/config.json` after the gate record. Read.

What matched: whether what worked before still works. The concurrency block and the check's script are unchanged, and the check still posts on the payload's head. A connected repository takes the new step when the app moves its workflow, since `planRecords` writes `workflowText(version)` whole over a workflow that pins an older version (`apps/desktop/src/daemon/records-place.ts:588-590`). This repository's own workflow equals the text written for 0.9.0, which the round compared by a run (*Probes*) and which `apps/desktop/test/records-place-workflow-text.test.ts:106` holds. A merge of the base that the branch commits is read as before, by the cases of `MERGES` at `apps/desktop/test/pr-check-gate.test.ts:118`. The S7 case keeps its body and now names the merge GitHub prepares rather than checks out, which is what the script still does at such a merge. A pull request from a fork is the open question Q1 (*Not judged*). The places that state which commit the job checks out were listed with `git grep -n -i -E "test merge|merge ref|refs/pull|checks out the pull request|GitHub's merge|GitHub prepares|merge commit GitHub|pull_request.head.sha|head\.sha" -- ':!agentory/threads'` and a second search on `checks out` and `checkout` in `docs/`, `README.md`, `pr-check/README.md` and `apps/desktop/role-bundle`. Each statement they printed is one the diff rewrote, or the checkout of another workflow. A search on words is a sample. Executed.

What matched: whether this change can reach the case of `apps/desktop/test/daemon-merge-pull-request.test.ts` that refuses a work item with no branch (scenario 8), which the build saw fail with a `gh pr view` it does not expect. It cannot. Between the base `f8f67a1d8` and the target, the one file of the app's code that changed is `apps/desktop/src/daemon/records-place.ts`, and only in the text of `workflowText` and its comment. `workflowText` is called only by `planRecords` and by the move of `records-migration.ts:470`. The daemon runs `planRecords` only on a client's `planRecords` message (`apps/desktop/src/daemon/daemon-repositories.ts:227-240`), and the case sends a press of Merge and no such message. Its world writes the workflow as `name: inspection\n` (`apps/desktop/test/chain-delegated.ts:49`), so no read of the case's daemon meets the new text either. The case's stand-in for `gh` and the pull request watch read nothing the diff changed. The watch's `gh pr view` lands in the count because `pressing` waits only for the watch's first `gh` call before the case takes its count (`apps/desktop/test/merge-pull-request-cases.ts:52`), so the rest of that read can fall inside the press. That race is the one #1335 records from three runs of release 0.9.0, all made before this branch existed. The listing of `tests-reading.mjs` names the file for `records-place.ts` by its imports alone. The round ran the file slowed twice at the target, and it passed 16 of 16 both times (*Probes*). Read and executed.

What matched: whether the tests protect the change. The one seam is the workflow's text between `workflowText` and the commit the job checks out. The S1 case models that checkout from the text through `checkedOut` (`apps/desktop/test/pr-check-gate.test.ts:305-312`), and the text case holds the step at `apps/desktop/test/records-place-workflow-text.test.ts:50`. The build's break of the `ref:` line, which both cases failed on, is recorded in `trail/phases/phase-1.md`. The round read that claim and did not run it again, since the break's text is the seam and its tests command runs both cases. A break of this repository's own workflow file fails the case at `apps/desktop/test/records-place-workflow-text.test.ts:106`, whose `toBe` compares the whole file. Read.

The two commands the spawn prompt names printed nothing to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` said that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line.

## Nits

| What differs | Location |
|---|---|
| The `chosen` row's failure scenario says Owlery's merge waits for the head to hold the base's tip, so Owlery merges no tree the gate did not pass. That holds for the watch's merge, which reads `readBaseTip` (`apps/desktop/src/daemon/daemon-pull-request.ts:599`). It does not hold for the person's press of Merge, which reads no base tip and leaves the base's required checks to GitHub (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:14-17`). The decision stands either way: before the change, GitHub's merge was read only by a run started after the base moved (G7). | `agentory/threads/1797457417-base-config-change-fails-records/frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the whole suite, the repository-wide lint and the typecheck. The build's label is honest. It names the two files that failed in its run of the files reading the change, `test/chain-pull-request.test.ts` and `test/daemon-merge-pull-request.test.ts`, and hands the broad gate to the orchestrator. | `node scripts/gate.mjs` | the orchestrator |
| The run on the real path of phase 1: that GitHub's runner checks out the event's head with `origin/<base>` fetched, and that the job runs the changed workflow file (`frame/design.md` G12). `gaps.md` `## Not verified` gives it to the orchestrator, as the *Verified by* cell does. | `gaps.md` `## Not verified` | the orchestrator |
| Q1 of `frame/questions.md`: whether the `records` job of a pull request from a fork fetches the head commit or fails at its checkout. No party of the run holds a second account to open one. | `frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts`, in `<root>/apps/desktop` with the session's variables stripped, run twice at the target | Both runs passed, 16 of 16 cases, the no-branch case of scenario 8 among them. The runs took 73.9 s and 66.0 s, each after a wait for the machine's slots behind other worktrees' runs. |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/records-place.ts .github/workflows/owlery-inspection.yml`, run at `<root>` | Exit 0. It printed 270 files, `apps/desktop/test/daemon-merge-pull-request.test.ts` among them. |
| The template of `workflowText` at `apps/desktop/src/daemon/records-place.ts:72-125`, unescaped with `awk` and `sed` and written with version 0.9.0 to `<scratch>/wf-from-ts.txt`, then `diff <scratch>/wf-from-ts.txt .github/workflows/owlery-inspection.yml`, where `<scratch>` is this round's scratch directory | One difference, at line 4: a backquote that the `sed` left escaped. The two texts are otherwise the same. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, run at `<root>` | Exit 0. It named no file. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, run at `<root>` | Exit 0. It printed nothing. |
