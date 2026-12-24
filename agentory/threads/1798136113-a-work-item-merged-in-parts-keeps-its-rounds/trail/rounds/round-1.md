# Review round 1: 1798136113-a-work-item-merged-in-parts-keeps-its-rounds

```aicd
target: d6fe64ad5baa61bc3735376bdee3456fc69f7808 against origin/release/next
```

## Findings

### 1. The inspection's prompt can lose its sentence on an earlier part, and no case fails

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/prompts.ts:538`, `apps/desktop/test/merged-rounds.test.ts`
evidence: executed `git grep -n 'An earlier part of this work item merged' -- apps/desktop/test`, and the break of the first row of *Probes*
```

Why it matters: on a machine that never held the earlier branch, this sentence tells the inspector that git may name none of the commits the round's closes name, and from which commit the later part's own commits are read. The diff adds it to both prompts. The cases hold it in a round's prompt (`apps/desktop/test/merged-rounds.test.ts:99` and `:167`). For an inspection they hold only its absence, once the later part has a round of its own (`:104`). With the call taken out of `inspectionPrompt`, both new case files and `chain-prompts.test.ts` pass.

The build's break of `part: standing.rounds.at(-1)?.shared` in `stage-records.ts` is red through the other text that takes `part`, "Read from ... in place of that record's target commit". That text stands only beside a records-only finding or a commit outside the records. Where the later part changed the `item:` line of a memo row and neither stands, the sentence is the prompt's only word on the commit to compare with. The inspector's definition then names the commit of the round's `target:` (`apps/desktop/role-bundle/agents/inspector.md`, "A row named as one whose item changed"), which that machine does not hold.

The case that inspects a later part with no round of its own takes one more assertion, beside the ones on `readsFrom`, in the loop over the two histories:

```ts
      expect(prompt).toContain(`- An earlier part of this work item merged with the record of round 2, and the commits its closes name may stand on that part's branch alone: read each of its fixes in the tree. The commits after that round are the branch's own since \`${head(repo, "main")}\`, which the base holds`);
```

```aicd
verdict: fixed f82f9656a
answer: the case of `apps/desktop/test/merged-rounds.test.ts` that inspects a later part with no round of its own now holds the whole sentence, with round 2 and the shared commit, for the small part and for the one of the records alone. With `...earlierPartLine(given.rounds, given.part),` taken out of `inspectionPrompt` it fails on that assertion. The round's prompt, the other text that takes the sentence, was held already.
```

## Confirmations

What matched: the change does what the issue asks. The check takes a `fixed` close whose commit the head lacks where the commit shared with the base holds the same close (`pr-check/lib/merged_rounds.py`, wired in `chain_check.py#records`), and `docs/aicd.md` and `docs/roadmap.md` say how such a work item goes on, each with its Korean twin.

What matched: what worked before still works. Both readings are asked only where the head does not hold the commit, so a branch that holds its commits is judged as before. The histories that should stay refused stay refused: a part reverted on the base and put back, records the base no longer holds, an earlier fix taken back by the later part, large work that comes by a merge of a side branch, and a sibling part's record taken in place of the branch's own (*Probes*). In the last three the later part's own commits are all counted and owe a verifying round.

What matched: the tests protect the change, finding 1 aside. The seams are the calls into the two readers, the commit each reader of the standing takes, and the prompts' text. The build's mutation runs name every other seam of these, and the replaced texts are the seams.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` holds the words of the prompts each stage is handed, and the 14 lines it gains are one such sentence and where two prompts take it.

The two cases `case-candidates.mjs --new origin/release/next` prints as `unasserted` stand:

- `apps/desktop/test/pr-check-merged-parts.test.ts:128`, on a close edited in the later part, asserts through `refuses`, which holds the exit code, the count of refusals and each refusal's path, finding and commit.
- `apps/desktop/test/pr-check-merged-parts.test.ts:75`, on a third part and on a merge of the base, asserts through `passes`, which holds exit code 0 with the check's output, and `answer` holds the daemon's reader to the same result.

The choices the build made where a row left them open hold. The names serve their readers. `readFrom` gives H2's commit one reader for the whole daemon. Of several shared commits the daemon takes the one that holds the record, and the check the first by id; the commits after either are the same, so the two name one step. A run of a check counts only where the head holds its commit, as the check's gate arm has it.

## Nits

| What differs | Location |
|---|---|
| It says the daemon reads a gate run whose commit the head does not hold as owed again. Before this work it did not where the repository still held the commit and the gate's input was the same, as `trail/phases/phase-2.md` says; phase 2 made it so. | `agentory/threads/1798136113-a-work-item-merged-in-parts-keeps-its-rounds/frame/grounding.md` *Facts* |
| H2 gives the one commit `git merge-base` names. Where there are several, the build gives the one that holds the earlier part's record. | `agentory/threads/1798136113-a-work-item-merged-in-parts-keeps-its-rounds/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck, which `gaps.md` labels `unverified` | `agentory/threads/1798136113-a-work-item-merged-in-parts-keeps-its-rounds/gaps.md` *Not verified* | the broad run: node scripts/gate.mjs |

## Probes

| Command | Result |
|---|---|
| In a clone at the target, with `...earlierPartLine(given.rounds, given.part),` taken out of `inspectionPrompt` in `chain/prompts.ts`: `node scripts/test-in-electron.mjs test/merged-rounds.test.ts test/chain-prompts.test.ts test/pr-check-merged-parts.test.ts` | No case failed |
| `test/test_tmp_histories.test.ts` in the same clone, which prints the check's answer, held to the daemon's reader by `merged-parts.ts#answer`, for five histories over a squashed earlier part | Each exits 1. The part reverted on the base and put back on the later branch, and the records removed on the base and kept by the later branch: the three closes are refused as off the branch. The later part takes the fix of `x` back: a verifying round is owed, 82 lines. 200 lines come by a merge of a side branch: a verifying round is owed. The base's round 3 of a sibling part replaces the branch's own round 3, over 200 lines of its own: a verifying round is owed |
| Finding 1's assertion in the clone: `node scripts/test-in-electron.mjs test/merged-rounds.test.ts -t "small by count"`, with the prompt's sentence and without it | It passes with the sentence and fails without it, on the added assertion |
