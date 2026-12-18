# Review round 3: 1797573812-a-failed-inspection-check-shows-the-daemon-state

```iadd
target: 151c19568, fixes 210f18609..151c19568
```

This round verifies the range after round 2. The range holds four commits of the branch's own, and each changes records alone. `0614f4dba` writes round 2's record and a correction row. `452afe214` writes `trail/gate.md`. `cc344dffe` closes the real-path row of `gaps.md`. `4c42db827` names the commands of that row, adds a closed row for the gate's one failed run of `daemon-open-pull-request.test.ts`, and commits the inspector's `inspection.md`. The range also holds the merge `151c19568` of `origin/release/v0.10.3` at `846b17557`. That merge brought in #1537 (`65e311348`) and #1473 (pull request #1546) over the merge base `620808dd2`. The round first read round 2's record. It holds no finding, so no close is owed an answer.

Then the round read issue #1387 and `routing.md`. It read the merge's resolution through `git show --remerge-diff 151c19568` and `git show --cc 151c19568`. It also read both architecture documents' paragraph on the pull request stage at the merge base, at each parent and at the merge, split at each sentence's end. As `skills/code-review/merge-round.md` states, the round did not review #1473's or #1537's own text. It held this work's diff and records against the merged tree.

Facts carried from rounds 1 and 2 without a new read of GitHub: Owlery's check `inspection` is posted through GitHub's API at an address `https://<host>/<owner>/<name>/runs/<id>`, never at a job's address (`frame/design.md` G3). The workflow's one job is named `records` (`.github/workflows/owlery-inspection.yml`). This round re-derived each verdict that stands on those facts.

The spawn prompt names `apps/desktop/test/inspection-apart.test.ts` among the `check:` targets of the merged paragraph. That paragraph's `check:` line holds no target this work added. The one target this work added, `inspection-apart.test.ts`, stands on the `check:` line of *Records are committed to the repository* (`docs/architecture.md:390` and `docs/architecture.ko.md:390`), which the merge did not touch. The round ran it all the same (`## Probes`).

## Findings

## Confirmations

What matched: the change still does what the issue asks after the merge (read and executed). Git merged `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/github.ts` with no conflict. In each file, the merge's lines against the base parent equal this work's lines against the merge base, and its lines against this work's parent equal #1473's lines against the merge base (`## Probes`). The two works' hunks stand apart. At the target, in `daemon-pull-request.ts`, this work's lines are the import at `:31`, `readPullRequest` at `:455-472` and `readOutput` at `:813-840`. #1473's are the docstring of `runPullRequest` at `:211-248` and the `branchRefs` call of `followHead` at `:537`. In `github.ts`, this work changed the import, `viewPullRequestUpdated` and `isPullRequest`. #1473 changed `pushBranch` alone. `git diff origin/release/v0.10.3...HEAD -- apps` lists the same 18 files that this work changed before the merge, so the merge added no code of its own under `apps`. The eleven test files of `## Probes` passed at the target, the built-app case of S1, S6 and S10 in `pull-request-comments-view.test.ts` among them, with the app built at the target by the run's own `test/app-build.ts`.

What matched: what worked before still works, and the two works call nothing of each other (executed). This work's diff names none of `branchRefs`, `pushedAs`, `pushedTo`, `pushBranch`, `sendHead`, `followCleared` and `pushTarget`, the units #1473 changed. #1473's diff of `apps/desktop/src` names none of `inspectionCheck`, `failuresAfter`, `inspectedIn` and `checksOf`, the units this work changed or reads. `branchRefs` now takes work items in place of branch names (`pull-request-find.ts`), and no line of this work calls it. `daemon-merge-pull-request.test.ts`, which imports `merge-pull-request-cases.ts` that #1537 changed, passed at the target.

What matched: the documents hold both works (executed). In `docs/architecture.md`, the paragraph that opens "After a cleared inspection the daemon pushes" holds #1473's two new sentences on the branch the daemon pushes to, after the sentence on the push by id. It holds #1473's rewrite of the sentence on a work item whose branch was pushed. It holds this work's rewrite of the sentence on the failure's read and its two new sentences after it, where they stood before the merge. Each side's added and removed sentences, compared with the merge base, are added and removed in the merge. No sentence is lost or written twice, and each side's sentences keep their order. `docs/architecture.ko.md` holds the same, where #1473 adds four sentences and rewrites one. The two sides removed no sentence in common. The `check:` line of the paragraph is the union of both parents' lines in both editions, which adds `apps/desktop/test/pull-request-send-head.test.ts` alone. This work did not change that line. Each `to` of this work's `## Rule changes` stands once in its file at the target, and the three sentences of the `to` on the failure's read stand together in the merged paragraph (`## Probes`).

What matched: the merge's resolution touches no seam of the code, so no break is owed (read). The hand resolution changed `docs/architecture.md` and `docs/architecture.ko.md` alone. Git merged the code with no conflict, and no line of this work's units changed in the merge. Round 2 broke the two wirings in `viewPullRequestUpdated`. The merge left both as they stood at `210f18609`.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds one subject, the daemon's following of a work item's pull request (`PullRequestSubject`): the merge grew it by #1473's docstring of the push in `runPullRequest`, which stays inside that following, and this work's own growth is still the one line in `readOutput`.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of that same following of a pull request, and the range this round verifies does not change it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case is a candidate to judge.

The records were read whole at the target: the correction rows of `frame/plan.md` *Judgments of the run* first, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/phases/phase-1.md`, `trail/rounds/round-1.md` and `trail/rounds/round-2.md`. The merge changed none of them. The row of #1473 in *Overlap with the release* holds at the merge: #1473 merged first, and the merged paragraph keeps each `to`. The correction row on H1 still states the target, since the merge changed no line of `pull-request-checks.ts`. The diff of `gaps.md` in the range closes the real-path row in place and adds one closed row, and no row leaves.

Nothing of this round stays open. The orchestrator's broad run at the merge is due next, then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives.

## Nits

| What differs | Location |
|---|---|
| The closed row of `daemon-open-pull-request.test.ts` says that the body the press opens "is written by `daemon-pull-request.ts`'s opening". The press's body is written by `daemon-open-pull-request.ts#openAtRequest` through `pull-request-send.ts#clearedBody` (`apps/desktop/src/daemon/daemon-open-pull-request.ts:165`), and the case's `opened` is the body of the press's `gh pr create` (`apps/desktop/test/daemon-open-pull-request.test.ts:337`). This work changes neither file, so the row's conclusion holds, and `daemon-pull-request.ts`, which the row names, is a file this work changes. | `agentory/threads/1797573812-a-failed-inspection-check-shows-the-daemon-state/gaps.md:8` |
| The closed real-path row says "no file of `apps/desktop` changed after" `210f18609`. Since the merge `151c19568`, `daemon-pull-request.ts`, `github.ts`, `pull-request-find.ts` and `pull-request-send.ts` carry #1473's change, which reaches the watch's body rewrite the run passed through. No unit of this work changed, and neither did any read behind the run's criteria S1 and S6, so the run still stands for the promise. | `agentory/threads/1797573812-a-failed-inspection-check-shows-the-daemon-state/gaps.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the target. No agent runs these (contract rule 2), and the broad run is the orchestrator's. | the branch at 151c19568 | The orchestrator, in its broad run |
| The spawn prompt asked for every test file that reads `daemon-pull-request.ts` and `github.ts`. `node apps/desktop/scripts/tests-reading.mjs` lists 231 such files, nearly the whole daemon suite. Under contract rules 2 and 3 the round ran only the eleven that exercise the two works' units and this work's `check:` target, and left the rest to the broad run. | `apps/desktop/test/` | The orchestrator, which asked for the run, in its broad run |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff 151c19568 -- docs apps` and `git show --cc 151c19568`, from `<root>` | Conflicts resolved by hand in `docs/architecture.md` and `docs/architecture.ko.md` alone, at the paragraph that opens "After a cleared inspection the daemon pushes" and its `check:` line. No file under `apps` shows a hand resolution. |
| `python3 <scratch>/test_tmp_sentences.py`, from `<root>`, where `<scratch>` is this round's scratch directory: the paragraph of each edition at `620808dd2`, `4c42db827`, `846b17557` and `151c19568`, split at each sentence's end and compared as sets and in order | Exit 0. English edition: 38, 40, 40 and 42 sentences; this work +3 -1, #1473 +3 -1; none missing from the merge, none extra, none written twice; both sides' order kept. Korean edition: 51, 53, 55 and 57; this work +3 -1, #1473 +5 -1; the same. The `check:` line equals the union of the parents' lines in both editions, and #1473 adds `pull-request-send-head.test.ts` alone. |
| For each of `daemon-pull-request.ts` and `github.ts`: the sorted changed lines of `git diff 620808dd2 4c42db827` against those of `git diff 846b17557 151c19568`, and of `git diff 620808dd2 846b17557` against those of `git diff 4c42db827 151c19568` | Both pairs equal in both files. |
| `git diff 620808dd2 4c42db827 -- apps \| grep` on `branchRefs`, `pushedAs`, `pushedTo`, `pushBranch`, `sendHead`, `followCleared` and `pushTarget`; `git diff 620808dd2 846b17557 -- apps/desktop/src \| grep` on `inspectionCheck`, `failuresAfter`, `inspectedIn` and `checksOf` | No line of this work names a unit of #1473's, and no line of #1473's names one of this work's. |
| `python3 <scratch>/test_tmp_rule_changes.py`, from `<root>`: each `to` and `from` of `## Rule changes` counted in its file at the target | Each of the eight `to` texts stands once. The `from` of each operation on *Code runs the order, the orchestrator judges* stands nowhere, since its `to` rewrites it. Each other `from` stands once, inside its `to`. |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/github.ts`, from `<root>` | Exit 0, 231 test files. |
| `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/pull-request.test.ts test/pull-request-send-head.test.ts test/pull-request-find.test.ts test/daemon-merge-pull-request.test.ts test/chain-pull-request.test.ts test/inspection-apart.test.ts test/check-output.test.ts test/check-failures.test.ts test/pull-request-checks.test.ts test/pull-request-comments-view.test.ts`, from `<root>/apps/desktop` | Exit 0: 11 files and 241 cases passed, the built-app file against a build made at the target by `test/app-build.ts`. `git status --porcelain` printed nothing after the run. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, from `<root>` | Exit 0. It named two files: `apps/desktop/src/daemon/daemon-pull-request.ts: 876 lines, past the guide of 800, and 875 at the merge base with origin/release/v0.10.3.` and `apps/desktop/test/daemon-pull-request.test.ts: 957 lines, past the guide of 800, and 920 at the merge base with origin/release/v0.10.3.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, from `<root>` | Exit 0. It printed nothing. |
