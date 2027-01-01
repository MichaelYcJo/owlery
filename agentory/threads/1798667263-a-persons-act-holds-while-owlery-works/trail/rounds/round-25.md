# Review round 25: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: df01e52adb826714019cc7bd5fced4ecd4522e95, fixes ac02567df5c4ebd38fec8dcbb47f9ad5275d3fae..df01e52adb826714019cc7bd5fced4ecd4522e95
```

This round answers round 24's two findings and reads phase 4 joined with phase 3. The closes hold. A pane's ask for the commit of a changed route and an act that takes the work item away do not lock, and lose nothing. Nothing is open.

The reading began on a trial merge the orchestrator made before the real one. Against it the target holds f2b53a237, #2200's closing records and the third graph of `user-flow.md`, and no other change of the code. Two sentences said more than the code there. f2b53a237 repaired both before this record was written, and *Confirmations* names them.

## Findings

None.

## Confirmations

```aicd
confirms: round-24#1
```
What holds: the act's answer says that Owlery has opened no pull request for that push, which was true at the answer in a run with an archive, its restore and the end of the push. The clause is gone from both editions of `docs/architecture.md`, from `changelog.md` and from `user-flow.md`, and the two test files hold the new words. *Scope* 10 of `frame/design.md` says what an archive that was taken back does. S20 and S25 tell of an act that stands, and with that sentence they say nothing false.

```aicd
confirms: round-24#2
```
What holds: no comment of `daemon-archive.ts` or `daemon-work-items.ts` says any more that nothing holds the work item. The chain goes beside the wait up to its pull request, as the two that speak of it say.

What matched: the two sentences f2b53a237 repaired, read at the target.

- `apps/desktop/src/daemon/chain/says.ts:64` said of the waiting pull request stage "It goes on if that is refused." Where the person had also changed the route to end at the branch, the act was refused and no pull request opened. It says now "The chain goes on if that is refused.", which held in that run at the target, and S26's case pins it.
- `changelog.md` said that Owlery opens no pull request for work "whose route you just changed". One opened where the route was changed back, and one where the person's own press of "Open pull request" was pushing. It says now that Owlery's "own run follows a route you just changed", which both runs at the target agree with.

What matched: the other sentences of f2b53a237. The changelog's "to open its pull request" leaves out a push to a pull request that is open already, whose branch no answer names. `pr.md` and `routing.md` name the merge and the opening alone, which are the writes that ask for a look each time. *Scope* 10 names a push under way.

What matched: a pane's ask for the commit of a changed route beside an act, in both orders.

| The act | The pane asks while the act waits for its turn | The pane asks while the act runs |
|---|---|---|
| Delete | The change is committed. The delete is then refused: `What the delete would remove has changed. Read it again.` | The delete is carried out, and the ask is answered that no change waits. The session has ended by then |
| Archive that removes the folder | The change is committed. The archive is refused the same way | The archive is carried out, and the ask is told that the work item is archived |
| Removal that deletes | The change is committed. The removal is refused, with the work item's title | Not run, and read as the delete |
| Removal | The change is committed, and the removal carried out | Not run. Nothing of it runs in the worktree |

The refusal is the rule `docs/architecture.md` states for any commit that changes what the person read. The commit of a route is a commit in the worktree and no write on GitHub, so an act that waits does not hold it back, and nothing in either part says that it does.

What matched: the stage that meets a changed route and an act. An ask of a pane during the stage's push, and during its wait for the act, is held by the chain, so no commit falls between the stage's read of the route and its look. Where the delete is refused, or the archive was taken back, the chain commits the change first and goes on at the new route, with no failed stage and no pull request.

What matched: the press of "Open pull request" and the ask. The press holds the worktree's turn, so the commit follows it.

What matched: the direct route. A work item whose records stand refuses a change to it, so the stage never meets one.

What matched: `daemon-work-items.ts` and `daemon-route.ts` as joined. Phase 4 changes no line of `daemon-route.ts`. `runsBeside` and `worksBeside` read the chain, the sessions and the stages, and no note of `work-item-writes.ts`, which is right, since those notes hold writes on GitHub alone.

What matched: the rules of `docs/architecture.md` side by side, in both editions: the one on a route the person changes, the one on the look of the stage and a press, and the one on an act from its press on. The second gives the change of the route to the chain's next turn, which the first describes, and neither says anything else of the same moment.

What matched: the joined changelog. Its title names the four parts, its issues are the four, and each bullet holds.

What matched: whether what worked before still works. The merge of the base conflicts in the records alone, and its resolution keeps the rows of both sides. `gaps.md` numbers phase 4's rows after phase 3's. The nodes of phase 4 in the first two graphs of `user-flow.md` stand beside the third graph, which came with the base and draws the change of a route in a pane. No node of one says anything else than a node of another.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, the pair of `daemon-open-taken-away.test.ts:213` and `:295`. It stands: the first holds the note of the chain's stage, the second that of a press.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a chain, and grew by the turn it takes again after a stage that was kept back.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it holds the watch of pull requests, and grew by the note of its own merge, while what the note is stands in `work-item-writes.ts`.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` it holds the acts on a work item, and grew by the push a delete is given.

Cases that drive another program:

- `apps/desktop/test/daemon-open-taken-away.test.ts` "waits for the answer of a delete": the press stands on the held step before the opening, shown reached by `starts`; the release on the press's arrival, shown reached by the answer to the message behind it; the read of the chain's sentence on the stage taken off the chain, shown reached by the wait on the lists; the read of the refusal on the delete's answer, awaited; the last reads on the chain's rest, awaited. The span it sleeps before the sentence only grows on a slow machine
- none in `apps/desktop/test/taken-away.ts`, `apps/desktop/test/work-item-writes.test.ts`: one expected sentence each

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

Each test run is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone of the joined tree. J3 to J6 and the greps ran at the target. J1, J2 and J7 ran on the trial merge, from which no line of the code they reach differs.

| Command | Result |
|---|---|
| `test_tmp_join.test.ts`, J1: the ask while a delete, an archive that removes the folder, a removal that deletes and a removal wait behind another change of the repository | `route-committed` four times. The first three are then refused, and the removal is `done` |
| The same, J2: the ask while git removes the worktree, for the delete and the archive | Both `done`. The asks are answered `route-stands`, and `route-held` with `work item 1 is archived, restore it first` |
| The same, J3: the stage's push, a change of the route to end at the branch, asks without a pane, and a delete that is refused | Both asks `route-held` by the chain. No create. The chain rests on a new cleared inspection |
| The same, J4: as J3, with an archive and its restore before the push ends | No create, and the chain rests the same way |
| The same, J5: a press's push, the same change and a pane's ask | The press opens the pull request, and the change is committed after it |
| The same, J6: the stage's push, and the route changed and changed back | The chain commits it, inspects again and opens the pull request |
| The same, J7: the stage's push and a change to the direct route | The change is refused, since the records stand |
| The two greps of round 24's findings, for their old words | Nothing |
| `daemon-open-taken-away.test.ts -t S26` on the trial merge, with the new words of `says.ts` in the source alone | Red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | The three files *One subject* names |
