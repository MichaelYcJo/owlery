# Review round 4: 1795925778-a-stage-on-the-approval-line-opens-its-record

```iadd
target: 8e59f8f2, fixes 60b85f91..8e59f8f2
```

This is a verifying round. It reads what followed round 3's target `60b85f91`: the round-3 record `c69aab5c`, the rewrite `b9900ef3` of the sentence at `docs/design.md:475` and `docs/design.ko.md:475` that says when the inspector's place says "Gate passed", and `8e59f8f2`, which appends the close block to round 3's finding 1. The range holds no merge. Only `b9900ef3` touches files outside the work item's directory: one line of each edition of `docs/design.md`, and no code. The caller capped the rounds and narrowed the read to this range, so this round reports only a `must` as a finding and puts anything less in *Not judged*. The work item's records are unchanged in the range except for `trail/rounds/round-3.md` (`git diff 60b85f91 8e59f8f2 --stat -- agentory/threads/<item>/`). Round 3 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `inspection.md` whole at `60b85f91`, and this round carried that read rather than reading them whole again. It searched them for "Gate passed" at the target, and none of them states the condition the rewrite changed. `inspection.md:21` cites `docs/design.md:475` "as this branch writes them"; that is the withheld inspection's own record, and the next inspection reads the row again.

Carried from round 3 as coordinates and opened again at the target: `view.ts#approvalPlaces` (`:1018`), `#byRecords` (`:932-935`), `#byChain` and `#byPane`. The code is unchanged in the range (`git diff 60b85f91 8e59f8f2 --stat -- apps` prints nothing), and the verdict below was reached again at `8e59f8f2`.

## Findings

This round opens no finding. Round 3's finding 1 is closed `fixed b9900ef3`, and its close holds (*Confirmations*).

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the row's sentence on "Gate passed" now gives the note only where the code gives it, in both editions. The English sentence at `docs/design.md:475` reads: "The inspector's place says "Gate passed" where the gate's run is recorded, the branch's head holds no inspection, no verdict withholds or stays undecided, and none of the notes above for a wait on the person, a stage at work or a stage that failed is the place's." The Korean sentence at `docs/design.ko.md:475` states the same four conditions: "전체 검사의 실행이 기록됐고, 브랜치의 head 커밋에 검수가 없고, 보류하거나 결정하지 않은 판정이 없으며, 검수자의 자리가 위에서 사람을 기다리는 자리, 일하는 중인 자리, 단계가 실패한 자리에 정한 메모 가운데 어느 것도 갖지 않으면, 그 자리의 메모는 "Gate passed"입니다." Each condition maps to the code. "The gate's run is recorded" is `recorded.gate !== null` at `view.ts:935`. "The branch's head holds no inspection" is `view.ts:932-933`, which returns "Cleared" or "Inspection lapsed" where the head holds one. "No verdict withholds or stays undecided" is `view.ts:934-935`, where a verdict that clears in the worktree alone still gives "Gate passed", and the sentence allows it. The last condition is the order at `view.ts:1018`: the `asked` arm gives "Needs you", `byChain(…, "working")` and `byPane` give the stage's note at work ("Judging", or "Broad gate" from the `gate` row of `STAGES` at `view.ts:686`), and `byChain(…, "failed")` gives "Failed" or "Gate failed", each before `byRecords` is read. The row's list earlier in the same cell names exactly those notes for those states, so the sentence and the list now give one note for each state, which round 3 found they did not. Read.

The caller asked this round to judge the pass's departure from the paste-ready text, which named "nor has a stage at work or failed" where the pass names the row's own earlier notes. The departure holds and has one reading in each edition. Referring to the list's notes makes the sentence inherit the list's conditions, so the two cannot drift apart in this row. Round 3's text stated the conditions a second time beside the list. The one place a reader could hesitate is whether "Broad gate" and "Gate failed" count among the notes "for a stage at work" and "for a stage that failed", since the list names them in items of their own. The next sentence of the row says "The broad gate is a stage of the inspector's place" ("전체 검사는 검수자 자리의 단계이므로"). So a running broad gate is a stage at work and a failed one is a stage that failed, and both notes are among those the condition excludes. A reader who counted "Inspection lapsed", "Undecided" or the waiting mark of "Gate failed" as "a wait on the person" would reach the same note, because the second and third conditions already exclude the first two, and "Gate failed" is excluded either way. So every reading of the condition yields the code's result. The pass also argues that "a stage … failed" in round 3's text could be read as a failed stage that a later one followed, while `byChain` reads only the chain's newest stage (`view.ts:953-956`). That holds of round 3's wording. The pass's wording carries the list's own phrase instead, whose limit stands in *Not judged*. Read.

What matched: the pass's search claim holds at the target. Round 3's `git grep -n -F -e "says no verdict" -e "판정을 말하지 않는" -e "whose gate's run is recorded" -- .`, run again, prints `apps/desktop/test/view.test.ts:1705` and lines of `trail/rounds/round-3.md` that quote the old sentence, and no line of `docs/`. The comment at `view.test.ts:1705` states its own case, a work item with only a gate's run recorded, as round 3 judged. Executed.

What matched: `node scripts/documents-check.mjs` exits 0 at the target, as the pass's close says. Executed.

What matched: the commit message of `b9900ef3` describes the change the diff makes, and names round 3's finding 1. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The row's list gives "Failed" "for one whose stage failed" and does not say the chain's newest stage, while `byChain` reads only the newest (`view.ts:953-956`). Under the looser reading, an inspector's broad gate that failed and that a later stage followed would read "Gate failed" where the code gives "Gate passed". The list's wording stands as it did at the base `0ff7b99b`, outside this range, and is below `must` under the cap. | `docs/design.md:475`, `docs/design.ko.md:475` ("단계가 실패한 자리에는 "Failed"") | the orchestrator, to file or to leave |
| `view.ts:2554` says the commit mark "says "Gate passed" as the approval line's inspector place does". It is outside the range and was not read against the new condition. | `apps/desktop/src/renderer/view.ts:2554` | the orchestrator, or the inspector's next audit |
| The suite, the typecheck and the repository-wide lint at the target stay `unverified`. The range changes no code, and `trail/gate.md`'s run is followed by commits that change files outside the records. | the whole tree at `8e59f8f2` | the orchestrator's broad run, then the inspector |

This round leaves nothing open. What comes due is the orchestrator's broad run, and the inspector's spawn after it.

## Probes

| Command | Result |
|---|---|
| `git grep -n -F -e "says no verdict" -e "판정을 말하지 않는" -e "whose gate's run is recorded" -- .` | `apps/desktop/test/view.test.ts:1705` and lines 20, 24, 26, 47 and 76 of `trail/rounds/round-3.md`; no line of `docs/` |
| `node scripts/documents-check.mjs`, from the worktree's top | exit 0 |
| `git diff 60b85f91 8e59f8f2 --stat -- apps` | prints nothing: no code changed in the range |
