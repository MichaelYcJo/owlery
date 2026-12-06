# Review round 2: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

```iadd
target: 731baac4eb11390e3316dcd91998c834b8e53a3a, fixes 1458f33ab1e33b8a974734121e41a2ec8831ac4f..731baac4eb11390e3316dcd91998c834b8e53a3a
```

This round reads `1458f33a..731baac4`. That range holds round 1's fix pass (`d8de0e9a`, `5b879c9f`, `6adca2c2`, `8bffcc0b`), phase 4 with the merge of #63 (`00cb71ea`), phase 3 with the merge of #65 (`d07a9038`), and the orchestrator's folds of phases 3 and 4 in `frame/plan.md` *Judgments of the run*. The branch's own commits were read with `git log --no-merges -p 8bffcc0b..731baac4 ^origin/release/v0.5.0`, and each merge's resolution with `git show --cc`, as `skills/code-review/merge-round.md` asks. The text the merges brought from #63 and #65 was not reviewed as code. This work item's diff and its records were held against the merged tree.

Carried from round 1 as coordinates, and not re-derived: where each subject stands (the offer in `apps/desktop/src/shared/new-inspection.ts`, the control in `apps/desktop/src/renderer/new-inspection.ts` with its words in `apps/desktop/src/renderer/view/new-inspection.ts`, the press in `apps/desktop/src/daemon/daemon-chain-start.ts`, the earlier inspections in `apps/desktop/src/daemon/inspection-sheet-records.ts`), and the *Grounding* rows G1 to G12 as round 1 opened them. The range changes none of `apps/desktop/src/daemon/daemon-chain-start.ts` or the H1 messages of `apps/desktop/src/shared/protocol.ts`, so H1's reading in round 1 was not taken again. Every verdict below is this round's own.

The suite is labelled `unverified` for this round. It ran the files named under `## Probes`, one at a time, and no whole suite, lint, typecheck or `test:app`; those are the orchestrator's broad run (contract rule 2).

## Findings

### 1. The commit bar's place of the way back holds a button the design document does not name, and stands where the document says it holds nothing, and no rule change writes the row

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/frame/design.md:90-230`, `docs/design.md:483`, `docs/design.ko.md:483`
evidence: read `apps/desktop/src/renderer/commit-bar.ts:105-111`, `apps/desktop/src/renderer/view/new-inspection.ts:53-56`, `apps/desktop/test/new-inspection-view.test.ts:211-220`, `docs/design.md:483`, `docs/design.ko.md:483`, `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-4.md` *Choices the frame left to the build*; executed `git grep -n -F "place of the way back" 731baac4 -- docs` and `git grep -n -F "되돌아갈 길의 자리" 731baac4 -- docs`, each printing only line 483 of its edition, and a script over the frame's `## Rule changes` that found no entry naming the row "The commit bar"
```

Why it matters: the merge of #63 wrote the row "The commit bar" into `docs/design.md` *Components and their states*. Its sentence on the place of the way back reads: "Under them stands the place of the way back, a sentence in `--state-waiting` while the work item's inspection is lapsed, "A commit after the cleared commit" with the commit in short "lapsed the inspection.", and nothing while it is not." `docs/design.ko.md:483` says the same. Phase 4 changed that form. The place now holds the button "New inspection" or "First inspection" after the sentence (`apps/desktop/src/renderer/commit-bar.ts:110`). It also stands with "First inspection" alone where no inspection is lapsed (`apps/desktop/src/renderer/view/new-inspection.ts:54-56`, `wayBackStands`). The built-app case at `apps/desktop/test/new-inspection-view.test.ts:211-220` pins that second state.

`frame/design.md` *Scope* item 9 sends the rows of the forms this work changes to the policy documents "through `## Rule changes`". The settle writes only the sections and texts that `## Rule changes` names. The frame's two entries for *Components and their states* rewrite the inspection's place at the view's foot and add the sheet's earlier inspection (`frame/design.md:172-189`). None names the commit bar's row. The frame was written before #63 merged, and the fold of phase 4 (`frame/plan.md` *Judgments of the run*, the row opening "Phase 4's leftovers") did not add the row either. So after the settle, the design document still says that the place holds nothing while the inspection is not lapsed, and it names no button there. A review that reads the shots "staging" and "staged" against *Components and their states*, as `docs/design.md` *A pull request that changes the window carries its screenshots* asks, then finds a form the document does not give.

The searches above are a sample of the statements under contract rules 12 and 19, since a statement in other words escapes them. They found the row in each edition and nothing else under `docs/`. Two other statements of the place were already rewritten by phase 4: the comment at the head of `apps/desktop/src/renderer/commit-bar.ts` and the style comment in `apps/desktop/src/renderer/index.html`.

The fix adds two entries to `## Rule changes`, after the entries for *Components and their states* and *부분과 그 상태*. Each `from:` text is the sentence of line 483 of its edition as it stands at the target.

```markdown
- change
  file: docs/design.md
  section: Components and their states
  from: Under them stands the place of the way back, a sentence in `--state-waiting` while the work item's inspection is lapsed, "A commit after the cleared commit" with the commit in short "lapsed the inspection.", and nothing while it is not.
  to: Under them stands the place of the way back while the work item's inspection is lapsed or the work item offers a new inspection or a first one, and nothing while neither holds. While the inspection is lapsed it holds a sentence in `--state-waiting`, "A commit after the cleared commit" with the commit in short "lapsed the inspection.". Where the work item offers an inspection, the button "New inspection" or "First inspection" follows that sentence on the same line where the line has room, or stands alone where no lapse is said, and the sentence of a refused press stands under the button in `--ink-muted`, as at the view's foot.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그 아래에 되돌아갈 길의 자리가 섭니다. 작업의 검수가 효력을 잃은 동안에는 `--state-waiting`으로 "A commit after the cleared commit"과 짧은 커밋과 "lapsed the inspection."을 말하고, 그렇지 않은 동안에는 아무것도 말하지 않습니다.
  to: 작업의 검수가 효력을 잃었거나 작업이 새 검수나 첫 검수를 내놓는 동안 그 아래에 되돌아갈 길의 자리가 서고, 둘 다 아니면 아무것도 서지 않습니다. 검수가 효력을 잃은 동안에는 `--state-waiting`으로 "A commit after the cleared commit"과 짧은 커밋과 "lapsed the inspection."을 말합니다. 작업이 검수를 내놓으면 줄에 자리가 있는 한 그 문장 뒤 같은 줄에, 효력을 잃었다는 말이 없으면 홀로 "New inspection"이나 "First inspection" 단추가 서고, 거절된 누름의 문장이 작업 화면 아래쪽에서처럼 단추 밑에 `--ink-muted`로 섭니다.
```

```iadd
verdict: fixed 22b297eeef34c3e9d7a165977d1661630293a061
answer: The orchestrator's fold adds the two `change` entries this finding gives to `frame/design.md` `## Rule changes`, after the entries for *Components and their states* and *부분과 그 상태*, each `from:` the sentence of line 483 of its edition at the target. The same commit reads acceptance row 13 as phase 4 built it (a press while the other hunk stands uncommitted is refused, and the press after it is committed clears) and names *Done when* 7 in `gaps.md` row 1, as the round's note asked.
location: `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/frame/design.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `inspectionOffer` refuses the review alone by its route as well as by `reviewed` (`apps/desktop/src/shared/new-inspection.ts:35`), with the sentence "The work item's route takes no inspection.", and H2's first sentence and acceptance row 7 now say so in the frame. The fix adds a guard and replaces no mechanism, and no `recurs:` line names the finding, so no list of paths is owed. The class was read from `apps/desktop/src/daemon/chain/routing.ts:372-377`: the routes that take no inspection are `review` and `direct`. A judged direct route keeps its directory and so holds `reviewed` at the head, and a direct route with no directory is left to `DIRECT_NO_INSPECTION` by row 8, so the guard covers the class. Executed: round 1's probe, written again from its `## Probes` row as `test/test_tmp_round2.test.ts`, gives `{"refused":"The work item's route takes no inspection."}` for the values that gave `{ offers: "first" }` at round 1's target; `test/new-inspection.test.ts` passed 3 of 3.

```iadd
confirms: round-1#2
```
What holds: `earlierOf` gives a block no lapse and no way back where the next later block that clears a commit the head holds cleared a commit that does not hold the lapse (`apps/desktop/src/daemon/inspection-sheet-records.ts:142-148`). The doc comments of `earlierOf` and of `EarlierInspection.lapsedBy` (`apps/desktop/src/shared/protocol-back-records.ts:58`) and H3's `lapsedBy` sentence say the same. The fix adds a guard. Each item the old lines handled stays held by the cases that stood: a commit the head does not hold, only closing records after the block, and the bound at the next later lapse. The fix's mutation run left one survivor, `.find(() => true)`, and the answer says `6adca2c2` closes it. Executed: that mutant, applied in the round's clone, failed the new case at `test/inspection-sheet-records.test.ts:456`, and `git hash-object` gave `4d48ba97` before and after. Round 1's first probe case, written again, now gives run 1 `lapsedBy: null` with no way back, and run 2 the commit by hand with a way back of three commits. `test/inspection-sheet-records.test.ts` passed 14 of 14.

What matched: phase 3's condition of the order. `stepOwed` owes the verifying round `<head>, fixes <last target>..<head>` where `Standing.batchesAfter` is not empty, beside a rejected finding and a merge's resolution, whatever the count of `Small change` (`apps/desktop/src/daemon/chain/step.ts:448-454`). The step `comments` still comes first while a comment has no close (`apps/desktop/src/daemon/chain/step.ts:428`). `batchesSince` reads the batch records that the head holds and the last round record's target does not, by path (`apps/desktop/src/daemon/chain/standing.ts:389-401`). It runs after `standingOf` refuses a target the repository does not hold (`apps/desktop/src/daemon/chain/standing.ts:250`), so a target that does not read cannot owe a round forever. The round that answers a batch takes the head as its target, and that target holds the batch, so the next standing owes no second round for it. Executed: with `batches ||` taken out of the condition in the round's clone, the step case at `test/chain.test.ts:152` and the pane's way back at `test/chain-command-comments.test.ts:218` failed, and `git hash-object` gave `b2a2a624` before and after. `test/chain.test.ts` passed 56 of 56, and `test/chain-command-comments.test.ts` 8 of 8.

What matched: phase 3's lines of the prompts. The round's prompt names each batch of `Standing.batchesAfter` after the inspection it follows (`apps/desktop/src/daemon/chain/prompts.ts:156`). Both chains give that prompt through `build-stages.ts#roundStage`. The inspection's prompt names batches only under `Review` `straight to the PR`, read from the newest verdict block that clears, or every batch where none clears or its commit is not in the repository (`apps/desktop/src/daemon/stage-records.ts:155-172`). That place differs from *Scope* item 5's `build-stages.ts`, and the fold of phase 3 reads it so. Executed: `test/chain-prompts.test.ts` passed 35 of 35.

What matched: phase 4's control in the commit bar. `newInspectionIn` makes a control for each bar, and a press of either place sends one `startInspection` and draws every control again (`apps/desktop/src/renderer/new-inspection.ts:29-96`). Read: after `edc3abae`, `drawAll` draws each control from the work item it was last drawn for. The foot's drawing and the bar's drawing then give each control the work item as the lists hold it. The built-app case that watches both places while the gate runs holds that, by phase 4's `test:app` run at `edc3abae`. This round did not run it, since `test:app` is outside its scope. Executed: `test/view-new-inspection.test.ts` passed 3 of 3.

What matched: the merges' resolutions. In each merge, each import line that the conflicts cut holds the names of both sides, less what either side removed. A script compared the merge base, both parents and the merge for `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots-app.ts` and `apps/desktop/src/daemon/build-stages.ts`, and found no difference in `00cb71ea` or in `d07a9038`. The handler table takes `chainStart`, `lineComments` and `handGit` together (`apps/desktop/src/daemon/daemon-handlers.ts`). Executed: every `from:` text of `frame/design.md` `## Rule changes` still stands in its document at the target, 24 of 24, by a script over the frame and the merged documents. #65's `## Rule changes` adds text and changes none of the sentences this work's entries change.

What matched: #65's merged code, as phase 3 builds on it. A batch is `trail/comments/batch-<N>.md` (`chain/record-names.ts`), `batchesOwed` gives the lowest batch with an open comment, and the step `comments` stands before every other step but the park, the route and the frame. `batchesSince` shares `batchRecords` with `batchesOwed`, so both read a batch's file name the same way. #65's send is refused while anything changes the work item, by its `## Rule changes`, so no batch lands inside a round's stage.

What matched: `changelog.md` now stands, and `gaps.md` row 1 gives the real-path run to the owner after the merge, as #931, which round 1's note asked of the orchestrator. Each sentence of the changelog was read against the code at the target, and none is contradicted.

One subject: `apps/desktop/src/daemon/daemon.ts` is still the root that builds the daemon's subjects and wires them, and this work adds the handler table's entry for the chain's start and two arrows (992 lines, under the limit of 1,000).

One subject: `apps/desktop/src/renderer/index.html` is still the window's one document with its styles, named among the exceptions of `scripts/file-sizes.mjs`, and phase 4 adds the style rules of the bar's place, which hold no logic.

One subject: `apps/desktop/src/renderer/renderer.ts` is still the window's root, which routes each daemon message to the module that takes it, and this work adds the routing of `inspectionStarted` and of a press's refusal.

One subject: `apps/desktop/test/chain.test.ts` still holds the order of a chain, what `chain/step.ts` owes next and what precedes a fix pass, and phase 3 adds one case of the step owed.

One subject: `apps/desktop/test/screenshots-views.ts` still holds what the screenshot run does to show each view, and this work adds the view "cleared-again" and the waits of the lapsed and staging views for the control.

A note for the orchestrator, outside the findings. The fold of phase 4 reads acceptance row 13 so that a press right after one hunk of two is refused while the other hunk stands, and the frame's row itself still says the press brings the inspection back. The issue's last *Done when* item is the same sequence, so the inspector reads it against that fold. The same fold says that the real-path run of *Done when* 7 was added to #931, while `gaps.md` row 1 names *Done when* 1 to 5 alone, and phase 4's *Verified by* cell gives that item to the built app with the fake adapter.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app cases of the range: `apps/desktop/test/new-inspection-view.test.ts`, `apps/desktop/test/hand-git-view.test.ts` and the screenshot run, read here and run by the phases' `test:app` and screenshot runs | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-3.md`, `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-4.md` | the orchestrator, by its broad run; the spawn prompt kept `test:app` out of this round |
| The eight committed shots, which this round did not open | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/screenshots/` | the inspector |
| The run on the real path of *Done when* 1 to 5, with real `claude` sessions and the check `inspection` on an open pull request | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/gaps.md` `## Not verified`, row 1 | the owner, through #931 |
| The whole suite, the lint and the typecheck at the head the inspection reads, and the three files that failed in one run of two, filed as #957, #963 and #964 | the broad gate | the orchestrator, by its broad run |
| The mutation runs phases 3 and 4 report, other than the one re-run under `## Probes` | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-3.md`, `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-4.md` | read as claims; the inspector where it weighs them |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | named `apps/desktop/src/daemon/daemon.ts` (992, 990 at the merge base), `apps/desktop/src/renderer/index.html` (1,655, 1,639), `apps/desktop/src/renderer/renderer.ts` (817, 812), `apps/desktop/test/chain.test.ts` (806, 780) and `apps/desktop/test/screenshots-views.ts` (861, 855); exit 0 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, in `apps/desktop` of the round's clone at the target | exit 0, 2 passed: round 1's two probe cases, written again, now give run 1 `lapsedBy: null` and the review alone's refusal |
| the same launcher once for each of `test/new-inspection.test.ts`, `test/inspection-sheet-records.test.ts`, `test/chain.test.ts`, `test/chain-prompts.test.ts`, `test/chain-command-comments.test.ts` and `test/view-new-inspection.test.ts`, after a check that the list of seven files was not empty | each exit 0: 3, 14, 56, 35, 8 and 3 cases passed |
| `.find((later) => later.held)` changed to `.find(() => true)` in `src/daemon/inspection-sheet-records.ts`, then `test/inspection-sheet-records.test.ts` through the same launcher | exit 1, 1 failed at `test/inspection-sheet-records.test.ts:456`, 13 passed; `git hash-object` `4d48ba97` before and after the restore with `git checkout` |
| `batches ||` taken out of the round's condition in `src/daemon/chain/step.ts`, then `test/chain.test.ts test/chain-command-comments.test.ts` through the same launcher | exit 1, 2 failed, at `test/chain.test.ts:152` and `test/chain-command-comments.test.ts:218`, 62 passed; `git hash-object` `b2a2a624` before and after the restore with `git checkout` |
