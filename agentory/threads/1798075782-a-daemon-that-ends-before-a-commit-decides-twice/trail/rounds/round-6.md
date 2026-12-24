# Review round 6: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: 4e7ac5044, fixes ff811c30d..4e7ac5044
```

## Findings

### 1. The sentence on a failed commit still says too much: the close blocks the run wrote into the round's record stay in the worktree

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:547`, `docs/architecture.ko.md:547`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:60`, `agentory/threads/1798075782-a-daemon-that-ends-before-a-commit-decides-twice/frame/design.md:65`
evidence: executed `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts -t PROBE` in `apps/desktop` of a clone at the target; read `apps/desktop/src/daemon/record-judgment.ts:69-73`, `apps/desktop/src/daemon/record-judgment.ts:116-133`
reopens: round-5#1
```

Why it matters: the close does not hold because the wording round 5 proposed, which the fix took as it was, narrowed whose commit fails and kept "takes back what it wrote". The run writes two files. It takes the decision and the step it wrote out of `decisions.md`, and it does not restore the round's record. In the probe a cut settlement was found, a hook refused its commit, and the worktree's `round-1.md` then held three close blocks no commit has. A ruling writes no round record, so for a ruling the sentence holds.

The behaviour is right and stays: the next run closes the text the head holds, so the blocks left behind are taken no second time. Only the sentence needs the change. `pr.md` ("takes back only what this run wrote") and `changelog.md` claim nothing of the close blocks.

```text
docs/architecture.md, and the `to:` of frame/design.md, in place of "Where the commit of a settlement, a weighing or such a ruling fails, the run takes back what it wrote and leaves what it found.":

  Where the commit of a settlement, a weighing or such a ruling fails, the run
  takes the decision and the step it wrote out of `decisions.md` and leaves the
  ones it found. The close blocks it wrote stay in the worktree's round record,
  and the next run writes them anew into the text the head holds.

docs/architecture.ko.md, and the `to:` of frame/design.md, in place of "정리, 저울질, 검수자의 질문에 대한 판단의 커밋이 실패하면 그 실행이 쓴 것은 되돌리고, 찾은 것은 그대로 둡니다.":

  정리, 저울질, 검수자의 질문에 대한 판단의 커밋이 실패하면 그 실행은 자신이 쓴
  결정과 단계를 `decisions.md`에서 되돌리고, 찾은 것은 그대로 둡니다. 그 실행이 쓴
  닫는 블록은 워크트리의 회차 기록에 남고, 다음 실행은 head에 있는 글에 그것을 새로
  씁니다.
```

```aicd
verdict: fixed 51f785c1a
answer: the sentence speaks of `decisions.md` alone, in both editions and in the frame. The close blocks are left out, since the next run writes them anew and nobody acts on the ones left.
```

## Confirmations

What matched: whether the sentences on what the chain does with a judgment it finds hold for each kind. For a settlement and a weighing the step is written only where a finding goes to a follow-up issue and the record holds none. A deferred or `follow-up` finding is closed `deferred decision <id>`, a rejected one `rejected`, and one left to fix stays open. A ruling is committed with no write of its own. A judgment of only fixes closes nothing, as the next sentence of the paragraph says.

What matched: whether both `to:` texts are the paragraphs of the two editions, and whether `pr.md:3` holds. They are, and it does.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |

## Probes

The probe is one case added to `chain-judgment-cut.test.ts` in the clone. It cuts a settlement that defers, rejects and sends to a follow-up issue, puts the round's record back as the head holds it, and has a hook refuse the next run's commit. It stays in the round's scratch directory, and the clone is gone.

| Command | Result |
|---|---|
| the command of finding 1 | before the run the round's record matched the head; after the refused commit `decisions.md` held the two blocks found, and `round-1.md` held `deferred decision 1`, `rejected` and `deferred decision 1`, not committed |
