# Review round 3: 1798136105-a-chain-asks-where-a-person-can-answer

```aicd
target: 6fdecca49, fixes af78b1923..6fdecca49
```

## Findings

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the three comments agree with the code at the target, and the range changes nothing but comments and the record of round 2.

- `Chain.state`, `apps/desktop/src/shared/protocol-chain.ts:84`. A parked chain that its record's open questions refuse stays `parked` (`chain-restart.ts#restartStopped`). One in whose work item nothing runs is stored `stopped` after the answers to the questions that park (`daemon-chain-start.ts#resumeChain`), and rests on the hold at its request's turn alone (`#startRequest`). So the close was right not to take round 2's text, which kept the wider exception. The comment gives the first exception to a parked chain alone, which is also right: a chain that rested on the hold and whose record holds an open question that parks is stored `stopped` by `request-hold.ts#turnStopped`.
- `answerQuestions`, `apps/desktop/src/shared/protocol.ts:151`, and `sendAnswers`, `apps/desktop/src/renderer/column.ts:278`. The answers cover each open question that parks, so a question of the batch is the only one of the record that can keep the chain `parked` after them. With none open, the chain runs, or is `stopped` where the start is refused.

The comment of `Chain.state` leaves one narrow state out. `chain-start-refusal.ts#whyNoStart` reads the questions last, so a parked chain is `stopped` where its batch still asks and another reason, such as a change no commit holds, refuses the start first. The comment of `restartStopped` has it exactly, and this is no finding.

The search of round 2's `evidence:` line, run again, prints the three corrected comments and the name of the case that round found to hold. A second search, over `apps/desktop/src` and `docs`, on a parked chain and on what follows the answers found no other sentence the code contradicts. Both are samples.

What matched: the change still does what #1978 and #1982 ask, since the range changes no code that runs, and the comments say what #1978's fix does.

What matched: what worked before still works, for the same reason.

What matched: the fix diff touches no seam, so no break was owed.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the loop of a chain's run and the stages it runs, and the work's added lines hand the work item's request to those stages.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds how a chain starts, starts again and is refused, and the lines the work adds are of the comment on that refusal.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is left to judge from it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over the whole work item, `unverified` | `agentory/threads/1798136105-a-chain-asks-where-a-person-can-answer/gaps.md` | the orchestrator's broad run |

## Probes

The range holds comments and a record, so reading settled each question and no probe ran.

| Command | Result |
|---|---|
| `git grep -n -E "ends the park\|could not start again after its answers" -- apps docs` | The three corrected comments, and the name of a case in `apps/desktop/test/daemon-word-questions.test.ts`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/src/daemon/daemon-chain-run.ts`, 989 lines, and 987 at the merge base; `apps/desktop/src/daemon/daemon-chain-start.ts`, 832 lines, and 830 at the merge base. |
