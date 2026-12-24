# Review round 5: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: ff811c30d, fixes 52fa95042..ff811c30d
```

`<cut-run>` below is `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts -t PROBE` in `apps/desktop` of a clone at the target. `## Probes` describes its cases.

## Findings

### 1. Two sentences of the policy paragraph say more than the chain does: what it does with a judgment it finds, and what a failed commit takes back

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:547`, `docs/architecture.ko.md:547`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:60`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:65`
evidence: executed `<cut-run>`, the case of a framed work item at the ceiling whose fold's commit a hook refuses; read `apps/desktop/src/daemon/judgment-records.ts:67-74`, `apps/desktop/src/daemon/judgment-records.ts:134-142`, `apps/desktop/src/daemon/chain/settlement.ts:302-306`, `apps/desktop/src/daemon/daemon-chain-run.ts:943`
```

Why it matters: an agent changes the chain by this paragraph, and each of the two sentences is wrong for a case the paragraph itself names. No fix pass on a finding made either sentence, so this takes no `regression:` line.

- "A commit that fails takes back what that run wrote and leaves what it found." The paragraph now also names "a judgment that comes before" the fix pass, and those behave otherwise. The records of the fold and of the judgment of convergence hold `takesBack: false`. In the probe a cut settlement of only fixes stood, the next run asked for the fold, and a hook refused its commit. The fold's decision stayed in the worktree beside the settlement. The sentence holds for a settlement, a weighing and a ruling on an inspector's question.
- "It writes the step where the record holds none, closes the findings to the decision it found, and commits". The step is owed only where a finding goes to a follow-up issue. A rejected finding is closed `rejected`, which names no decision, and one left to fix is not closed. A ruling closes no finding and gains no step: the chain commits it as it stands.

```text
docs/architecture.md, and the `to:` of frame/design.md:

- in place of "It writes the step where the record holds none, closes the findings to the decision it found, and commits, with what the person wrote on either block.":
  For a settlement or a weighing it writes the step that files the follow-up
  issues where one is owed and the record holds none, closes each finding the
  decision does not leave to fix as the decision settles it, and commits, with
  what the person wrote on either block. A ruling closes no finding and owes no
  such step, so the chain commits it as it stands.
- in place of "A commit that fails takes back what that run wrote and leaves what it found.":
  Where the commit of a settlement, a weighing or such a ruling fails, the run
  takes back what it wrote and leaves what it found.

docs/architecture.ko.md, and the `to:` of frame/design.md:

- in place of "기록에 단계가 없으면 단계를 쓰고, 찾은 결정으로 지적을 닫고, 사람이 두 블록에 남긴 말과 함께 커밋합니다.":
  정리와 저울질이면, 후속 이슈를 올리는 단계가 필요한데 기록에 없을 때 그 단계를
  쓰고, 결정이 고치기로 하지 않은 지적을 하나하나 그 결정이 정한 대로 닫고, 사람이
  두 블록에 남긴 말과 함께 커밋합니다. 검수자의 질문에 대한 판단은 닫을 지적도, 그런
  단계도 없으므로 있는 그대로 커밋합니다.
- in place of "커밋이 실패하면 그 실행이 쓴 것은 되돌리고, 찾은 것은 그대로 둡니다.":
  정리, 저울질, 검수자의 질문에 대한 판단의 커밋이 실패하면 그 실행이 쓴 것은
  되돌리고, 찾은 것은 그대로 둡니다.
```

```aicd
verdict: fixed 098ca7457
answer: both sentences say for which judgment they hold, in both editions and in the frame.
```

## Confirmations

What matched: whether the new sentence on a judgment of only fixes holds. A cut one was followed by the fix pass on a plain work item after round 1, by the judgment of convergence after round 2, by that judgment and then the fold on a framed one after round 2, and by the fold on a framed one at the ceiling. In each the first commit that carried `decisions.md` held the decision, since each commit of a stage's record takes that file along (`apps/desktop/src/daemon/stage-commit.ts` `commitRecords`).

What matched: whether each other sentence of the paragraph holds, in both editions, by the route and past round 1. What is looked for, by which words, on which blob, the exception of only fixes, and what is asked again do not read the route. The routes differ in whether a round or an inspection runs at all: under the inspection alone only a ruling can be cut, and under the review alone only a settlement or a weighing. The code knows no route named exploring. The rows the round read are those of `apps/desktop/src/daemon/chain/routing.ts` `ROUTES` and `JUDGED_ROWS`.

What matched: whether round 4's two nits and the sentence of `changelog.md` are folded as the code behaves. They are.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named `apps/desktop/test/chain-judgments.test.ts` alone, as in round 4, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| "Where it finds no filing step for that decision, it writes one" is not so for a decision that sends no finding to a follow-up issue, nor for an answer to the inspector. Wording that holds: "Where that decision sends a finding to a follow-up issue and it finds no filing step for it, it writes one." | `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/pr.md:3` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |

## Probes

The probe is cases added to `chain-judgment-cut.test.ts` in the clone. Each cuts a judgment, starts the next run, and lists the commits that follow and the decisions the first of them carries. They stay in the round's scratch directory, and the clone is gone.

| Command | Result |
|---|---|
| `<cut-run>`: plain, a weighing of only fixes after round 1 | no orchestrator session; the commit of the fix pass's record carries it |
| `<cut-run>`: plain, the same after round 2, beside a `must` finding | the judgment of convergence runs, and its commit carries it |
| `<cut-run>`: framed, the same after round 2 | the judgment of convergence, whose commit carries it, then the fold, then the fix pass |
| `<cut-run>`: framed, a settlement of only fixes at the ceiling | the fold runs, and its commit carries it, then the fix pass |
| `<cut-run>`: the same, with a hook that refuses the fold's commit | the chain stops; the worktree holds the settlement and the fold's decision |
