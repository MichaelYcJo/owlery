# Inspection: 1798212493-the-folders-return-is-told-whatever-was-composed

`<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts -t 1225`, run in the inspector's own clone at 195048bce, where the eight runs of the #1225 cases pass. Each break is one `--replace` of `agentic mutate apps/desktop/src/daemon/daemon-clients.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The `looked` case is red without the change, for a folder that came back and for one that went, and the case where one client alone was told of the return is red too | `trail/phases/phase-1.md` *What this phase found* | `agentic red --from 27d5da525 --tests "<run>" apps/desktop/src/daemon` | holds: against the base's daemon both runs of the `looked` case and the case of the other clients timed out after 30 s with the old reason still told, and so did the run "stayed away" that round 1 added; at HEAD all pass |
| What `looked` composes is not kept as told, and the `looked` case holds it | `trail/rounds/round-1.md` *Probes* | `agentic mutate`, `looked` also calling `toEvery` with what it composed, `--tests "<run>"` | holds: red, both runs of the `looked` case alone |
| The keeping at the answer to `readLists` is held by the case of the client that alone was told "gone" | `trail/phases/phase-1.md` *What this phase found* | `agentic mutate`, `toOne` before the `inbox` removed, `--tests "<run>"` | holds: red, that case alone |
| That answer adds to what the others were told and does not replace it | `trail/rounds/round-1.md` *Probes* | `agentic mutate`, `toOne` as `toEvery` before the `inbox`, `--tests "<run>"` | holds: red, "tells every client that a work item's folder is back where one client alone was told so (#1225)" alone |
| Finding 1's close: `toEvery` in place of `toOne` before the `ready` is caught | `trail/rounds/round-1.md` finding 1, `answer:` | `agentic mutate`, that replacement, `--tests "<run>"` | holds: red, the run "stayed away" alone |
| Finding 1's close: that call removed is caught | `trail/rounds/round-1.md` finding 1, `answer:` | `agentic mutate`, that removal, `--tests "<run>"` | holds: red, the run "came back" alone |
| Finding 1's fix, first judged clause: a test holds the behaviour | `8c71b6c2f` | the two breaks above, and the case read for when it acts | holds: the fix is the test; the case holds the hello's read at git until its `ready` came, moves the folder after that, and ends on a wait for both clients |
| Finding 1's fix, second judged clause: no format another program reads is altered | `8c71b6c2f` | `git show --stat 8c71b6c2f` | holds: it touches `apps/desktop/test/daemon-reads-branches.test.ts` alone |
| The two `## Removes` rows are gone | `frame/design.md` *Removes* | `git grep -n -E 'heldLastGiven\|heldGiven\|heldMoved' -- . ':!agentory/threads'` | holds: nothing found; the comments of `daemon-reads.ts` and `held-told.ts` state what a client was told |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1 of the reopening: what the daemon keeps as told is what a list that went to its clients carried, and no other composing of a work item changes it | `apps/desktop/src/daemon/daemon-clients.ts`: `greet`, `answerReadLists` and `broadcastInbox` are the callers of `lists()`, and each keeps the list it sends in the step that sends it; `daemon-work-items.ts#handHeldNow` keeps nothing; `daemon-reads.ts#ReadsSubject.readCommits` compares through `held-told.ts#HeldTold.moved` | holds; the answer to a creation carries a work item outside a list, and the lists go to every client in the same step |
| *Done when* 2 of the reopening: a case holds it with a `looked` between the folder's return and the read, and is red without the change | `apps/desktop/test/daemon-reads-branches.test.ts`, the case "though a client sent its last look in between (#1225)" | holds: red at the base, passes at HEAD |
| The release note | `changelog.md`, against the issue's reopening, the 3 s read of `daemon-reads.ts` and the cases above | holds |

## Notes

No note.

```aicd
target: 195048bcee79e0b51ae958c629019b7816bad825 against 27d5da52536cfb8534a52c0cc1a842591f0ae885
confirms: round-1#1
Verdict: cleared
```
