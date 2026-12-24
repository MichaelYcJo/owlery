# Review round 4: 1798075788-a-shared-commit-lapses-a-cleared-inspection

```aicd
target: 74bb1c958, fixes af3f78918..74bb1c958
```

The range holds the comment's fix `783e1e4f5`, records, and the merge `74bb1c958` of the base with one conflict resolved by hand. The rest of the work item is carried from the earlier rounds' reading.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: the comment at `chain/standing.ts:279` claims the one read only for what takes `baseHead`, and says that a read that takes `against` gives git the base's name again. Each call below it that takes `against` does so: the count of a small change, the tree comparison in `inputSince` for the gate, a check and a failure record, the two `sharedCommit` reads, `pathsSinceCleared`, `runnerBrought` and `runnerChanges`.

What matched: the resolution keeps both sides. `git show --remerge-diff 74bb1c958` shows one conflict in `chain/standing.ts`. The kept `failureStandings` call is this work's, with `outside: baseHead`, and the kept comment is #1955's, which describes the `holdsRuling` test the merge brought into the condition below it. The lines the merge added and removed under `apps/desktop/src/daemon` are, line for line, those #1955 added and removed on the base, so the resolution dropped nothing of either.

What matched: #1955 brings no walk and no reading of the base that this work replaced. No line it adds calls `pathsOfCommits`, `mergesAfter`, `commitsOutside`, `inputSince`, `pathsSinceCleared`, `sharedCommit` or `sharedState`, or reads `Standing.base`. Its new git reads are of the branch's own head: `commit-reads.ts#blobIdAt` and `fileAt`, called in `chain/standing.ts`, `record-judgment.ts` and `daemon-chain-run.ts`. `judgment-left.ts` starts no git. The `sharedCommit` before `unruled` stood before both works, and decides whether a question is owed its ruling, not what lapses an inspection.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the typecheck and the lint pass at the target | `agentory/threads/1798075788-a-shared-commit-lapses-a-cleared-inspection/trail/gate.md` | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `diff` of the added and removed lines of `git diff a24fc3d27 cec55c4d5` and of `git diff e3b1904fd 74bb1c958`, each over `apps/desktop/src/daemon` | no difference |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` | it lists this round as owed, the missing passed gate run and the withheld inspection |
