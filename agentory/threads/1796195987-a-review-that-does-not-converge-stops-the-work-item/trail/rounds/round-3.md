# Review round 3: 1796195987-a-review-that-does-not-converge-stops-the-work-item

```iadd
target: cccd2e25 against origin/release/v0.3.3
```

This is a verifying round. Its target is what follows round 2's target and the cleared inspection at `9c642bc7`: the merge of the base `36f2b621`, the framer's fold `bb8358d8`, and the cases `5fb68c54` and `3dfcceb7` with their record. The base stands at `3be65ee7`. The round carries from rounds 1 and 2 only the coordinates, and reopens none of their findings, since the merge undid none of their fixes (`daemon-chain-run.ts`, `chain/settlement.ts` and `decision-record-text.ts` are not in the merge's resolution). The owner's rule of 2026-11-30 applies: promises are checked, record wording is not read line by line.

## Findings

### 1. The Korean `to` of the `docs/architecture.ko.md` operation still says the chain goes to the full check after a round past the ceiling, with no exception for the round a hand resolution owes

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/frame/design.md:182`
evidence: executed `git diff 36f2b621 bb8358d8 --stat -- agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/frame/design.md`; executed `sed -n 177p` and `sed -n 182p` of that file, each cut to its sentence on a round past the ceiling
```

Why it matters: `## Rule changes` is what the settle writes into the policy documents, and the fold `bb8358d8` changed one `to` of it, the English one at line 177. It now says that a round after the ceiling is settled with `defer` alone and the chain goes on to the broad gate, "unless the resolution of a merge of the base owes a verifying round, which counts toward the ceiling". The Korean `to` of the same section at line 182 holds the same sentence in Korean and was not changed: it says that after a round past the ceiling there is no round to read a fix, "체인은 전체 검사로 갑니다" with no such exception. Settled as written, `docs/architecture.ko.md` states the stop that `frame/design.md` *Scope* item 3 and row 19 no longer hold, and the code at `step.ts:359` owes the round. The English document and the Korean one would then disagree on what the chain does after a hand resolution past the ceiling. The English `to` and the Korean `to` stand in the same section as one fact in two languages, so the fold owed both. A search on the sentence's words is a sample (contract rule 19): `git grep -n -F '체인은 전체 검사로' -- agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item` prints line 182 alone, and the `docs/iadd.ko.md` row links the section and holds no copy.

```text
In frame/design.md, the `to:` of the `docs/architecture.ko.md` operation, change
"그 뒤에는 고친 것이나 거절한 것을 읽을 회차가 없기 때문이며, 체인은 전체 검사로 갑니다."
to say the same exception as the English `to`: the chain goes to the full check,
"다만 병합한 쪽의 결과를 사람이 손으로 쓴 병합이 검증 회차를 요구하면 그 회차가 먼저 돌고, 그 회차도 상한에 셉니다."
```

```iadd
verdict: fixed 58b90156
answer: The framer rewrote the Korean `to` of the `docs/architecture.ko.md` operation in `frame/design.md` `## Rule changes` to carry the English one's exception: "다만 기준 브랜치를 머지한 충돌 해결이 검증 회차를 요구하면 그 회차가 먼저 돌고, 그 회차도 상한에 셉니다." It follows the English wording rather than the fenced block's, which adds "사람이 손으로 쓴" that the English does not say. A records-only fix: `58b90156` touches `frame/design.md` and `frame/plan.md` alone; the commit body holds the search.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `round-1.md:57` and `round-1.md:94` read `verdict: fixed 45737a46`, the commit that changed `daemon-chain-run.ts`, `daemon-record.ts` and `chain/settlement.ts`, and the check prints no refusal of those two lines. Executed: `chain_check.py --worktree`.

What holds, the resolution: `git show --remerge-diff --format= 36f2b621` prints the six paths the record `trail/phases/merge-1.md` names and no other, and each hunk keeps both works' code. `prompts.ts` imports `MergeAfter` from `../round-commits` and `Carried`, `Reversal`, `Settlement` from `./step`. `standing.ts` imports the union of both lists, among them `lineSubjects`, `pathsDroppedSince`, `mergesAfter` and `owingRound`; the `unruled` block of this branch stands before the base's `sinceCleared` line, which keeps the `LapsedPath` entries and drops the `clearedCommit === inspected ? []` shortcut, and `step.ts` (merged by git) reads `sinceCleared` as `LapsedPath[]` at `step.ts:362`. The test literals of `Standing` in `chain-build`, `chain-frame`, `chain` and `pr-check` hold `resolved: []` and this branch's four fields. Read.

What holds, the fold's account of the code: `step.ts:359-360` owes a round where `answered` is false but `standing.resolved.length > 0`, so a settlement that deferred every finding still owes the verifying round for a hand resolution, and the broad gate where none stands (reading 1). The round's number is the last record's plus one, so it counts toward the ceiling, and `gateBefore` (`step.ts:449-450`) returns `settlement` for it where it is the ceiling's or past it, and `settlementWhy` offers `defer` alone past the ceiling (reading 2). `standing.ts` reads `unruled` from `lineSubjects` on the first-parent line after the commit the head and the base last shared; after a merge of the base that commit is the merged base commit, so the verdict commit stays on the line (reading 3). The settlement's and the ruling's commits change the work item's records alone (reading 4). Scope items 3 and 7 and scenario rows 19 and 20 state these as the code at HEAD does. Read.

What holds, the cases: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/chain-settlement.test.ts test/chain-inspection.test.ts` in `apps/desktop` passed, 3 files and 81 cases. Row 19 is held by the two cases of `describe("a hand resolution after a settlement ...")` in `chain.test.ts`, which assert the round and its number at the ceiling and past it for an edited path and for an unreadable merge, and the settlement owed for that round, and by the case in `chain-settlement.test.ts` for the values offered, the prompt's sentence and the refusal of `fix` and `reject`. Row 20 is held by the two daemon cases in `chain-inspection.test.ts` for a merge git made and a hand resolution after an `undecided` verdict. Each can fail: the record `merge-1-cases.md` names the four mutants run and the failing line read for each, and the guard `standing.resolved.length > 0` at `step.ts:359` is the one the `chain.test.ts` cases name; read here, with `chain.test.ts:93` also holding it, so the claim of a failure at the guard stands as read, and was not re-run. The case "a merge git made owes no round" in the first new `chain.test.ts` case is the unchanged order and holds nothing new; this is a case that holds a fact the frame states (row 19) and is no finding.

One subject: `apps/desktop/src/daemon/chain/step.ts` is the order of the chain's steps, and the merge adds #536's `resolved` and `LapsedPath` reading to the same functions, `stepOwed` and `gateBefore`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at `cccd2e25`, `unverified`: the gate record is behind the head, and the check prints that the newest gate run is behind HEAD and that the inspection lapsed at `36f2b621`. Both are what the orchestrator's gate and the inspector's run owe next | `trail/gate.md`, `inspection.md` | The orchestrator, then the inspector |
| The runs on the real path named in `gaps.md` *Not verified* | `gaps.md` *Not verified* | The orchestrator, after the last round |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/chain-settlement.test.ts test/chain-inspection.test.ts` in `apps/desktop` at `cccd2e25` | 3 files and 81 cases passed |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root . --worktree` | two notices only: the gate run behind HEAD and the lapsed inspection, both expected after a merge and later commits; no notice at a test pin or a copy in `frame/design.md` |
