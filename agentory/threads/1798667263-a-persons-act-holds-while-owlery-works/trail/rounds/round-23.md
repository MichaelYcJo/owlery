# Review round 23: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: e81c6b5fd1b81b8f47a4b2ab7c905762469fcc9a, fixes d57e8ee0a7d00584c055adb814514b99f1c403d9..e81c6b5fd1b81b8f47a4b2ab7c905762469fcc9a
```

The round verifies the one fix over round 22, bc1519c97. It found nothing.

## Findings

None.

## Confirmations

```aicd
confirms: round-22#1
```
What holds: the three ways of round 22 were run again at the target. Each delete is refused with `What the delete would remove has changed. Read it again.`, and the older commit stays on the work item's branch. Where nobody touches the remote's branch, the delete still goes on over an older commit there.

What matched: the rule of the two lists. The list without the push is used only where it names every commit that no ref holds at the later read, and the delete goes on only where that list is the one the person read. So what goes, as the refs stand at the later read, was always named to the person. This holds whatever changes between the two reads.

What matched: a failed read of either list. The delete answers with git's words, the worktree stands and the work item stays in the lists, at the read before the sessions end and at the one after it.

What matched: a ref that changes between the two reads. Where the remote's branch goes, the later list names the older commit and the delete is refused. Where a ref comes, the later list gets shorter, and the first is still used. That read ends in no refusal, and less is lost than the person read. In the run the next read of the same delete met the new ref and refused.

What matched: `docs/architecture.md`, its Korean twin and the new row of `gaps.md` say what the code does. Read.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the lines round 22 judged and no other.

Cases that drive another program:

- `apps/desktop/test/daemon-open-taken-away.test.ts` "refuses a delete that would lose an older commit the remote held at the press": the press and the change made before the push stand on the push held in the remote's hook, shown reached by the hook's file and the stage in the lists; the change made after it stands on the sending's end, shown reached by the wait for the stage to leave `working`; the act's turn stands on the fetch, which has ended; the last reads on the act's answer, awaited

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `test_tmp_moved.test.ts` of round 22, in `apps/desktop` through `node scripts/test-in-electron.mjs` | Three deletes refused, the older commit held by the work item's branch each time |
| `test_tmp_reads.test.ts`: a `git` before the real one fails the first or the second list, or deletes the remote's branch or makes a tag between the two, at the first or the second time the delete reads them | Four failures: an error, with the worktree and the list entry kept. The branch gone between: refused at both. The tag between: gone on at the first read, refused at the second. With nothing changed: `done` |
| `daemon-open-taken-away.test.ts` and `worktree-loss.test.ts` at the target | 2 files, 55 cases passed, the older-commit cases among them |
