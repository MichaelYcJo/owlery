# Review round 2: 1798157577-parallel-work-does-not-fill-the-disk

```aicd
target: fcbe501e5, fixes 70f4e6d70..fcbe501e5
```

## Findings

No finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the ask for a release's number and order, and the row of a release whose number or settle waits, say `apps/desktop/src/shared/machine.ts#diskHoldSays` in the place of the sentence that says a session works. The three callers of `beginForRepository` are the proposal, the number and the settle, and the last two hand over their release. With the release taken out of both calls, each one's own case failed. The dialog is drawn again at each `machine` message (`apps/desktop/src/renderer/renderer.ts:528-536`, `:381`), and the daemon sends the session's change before the `machine` that queues it, so the words come and go with the hold and need no other message.

```aicd
confirms: round-1#2
```
What holds: at 9.96 GB free the dialog's reading and the foot both say 9.9 GB. `git grep -n "freeBytes" -- apps/desktop/src` shows no sentence on a free figure that takes another rounding: the reading, the worktrees' proposal, the form's warning, the ready worktree's hold and the foot take `freeWords`, and the daemon tells a moved figure by the same words. What is kept free and the disk's size take `diskWords`. What is kept free is a whole number, which the rounding leaves as it is.

```aicd
confirms: round-1#3
```
What holds: the row, the foot, a release's sentence, the changelog and both editions of `docs/architecture.md` say it. It is true of what round 1 read: 451.9 GB by the daemon's read and 482.4 GB by macOS's own figure for the same volume. "macOS may show more" claims no program's figure. It is short, and it is enough for a person whose Mac shows more: the sentence at the hold tells why the two differ and gives the two ways on in the same breath, and the second, a lower number, works at once whatever macOS holds.

```aicd
confirms: round-1#4
```
What holds: with each of the two lines taken out alone, the case D6 fails, at the read after a raised number for the one and at the other window's word for the other. It names the watch it keeps out and why.

What matched: the field `HeadlessInfo.begunFor` (H3) is met well by builds that differ. A window of an earlier build reads no such field and draws what it drew. A daemon of an earlier build sends neither it nor `holds`, so `stageDiskSays` gives null and the window says the sentence it said before. The field adds nothing to a session of a work item.

What matched: a release's wait shows on that release alone. The window asks for the same repository, the same release, null standing for the ask, and a session that is in the queue now. Another release, another repository, a session that works, one that ended before and one with no field each give null in the view's case. A second window with the dialog open on the same repository shows the ask's words only while it asks itself, since `proposalSays` takes them only then, and a newer ask of the repository ends the older one.

What matched: what worked before still works in what the range touches. Under the cap on agents alone the release's sentences stand as before. A closed release's row takes nothing from the hold, since no session of it waits. Each `to:` text of `## Rule changes` stands once in its document.

What matched: the tests protect the seams the range touches, by the breaks of *Probes* and by the build's claims for the two places the dialog calls.

One subject: `apps/desktop/test/role-session.test.ts` it holds what a role session is given and may do, and the range does not touch it.

The lines of `case-candidates.mjs` that round 1 judged stand as it judged them, `apps/desktop/test/machine.test.ts` with its lines moved. The one that is new, `apps/desktop/test/daemon-release-number.test.ts:107` with `apps/desktop/test/daemon-release-settle-judgment.test.ts:342`, stands: each holds another caller's hand-over of its release, and each failed with its own call broken.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a shared clone still reads the repository's objects once the launch refuses more places (#285) | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, item 2 | the orchestrator, once that work has come in by a merge of the base |
| The whole suite, the lint and the typecheck, and the built-app cases of the two dialogs, which this round read and did not run | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, items 1, 3 and 4 | the broad run |

## Probes

Each run stood in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, round 1's three probe cases with P1 asking for 9.9 GB | 3 passed: at 9.96 GB free the reading says "9.9 GB free of 494.4 GB" and the foot "9.9 GB of the worktrees' disk is free, not counting what macOS can clear by itself" |
| `node scripts/test-in-electron.mjs test/disk-hold.test.ts -t D6`, with `settleDiskReads` out of `takeCaps` | failed: the hold stayed told as true with the disk free again |
| the same, with the ask of the queue out of `readMachineNow` | failed: the other window was not told of the hold |
| `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts test/daemon-release-settle-judgment.test.ts -t D11`, with the release taken out of both calls of `beginForRepository` | both cases failed |
