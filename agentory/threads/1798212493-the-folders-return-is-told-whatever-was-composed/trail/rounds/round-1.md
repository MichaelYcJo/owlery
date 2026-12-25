# Review round 1: 1798212493-the-folders-return-is-told-whatever-was-composed

```aicd
target: 3762c89c6 against origin/release/next
```

## Findings

### 1. No case fails where a `ready` replaces what the other clients were told

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-clients.ts:274`, `apps/desktop/test/daemon-reads-branches.test.ts:312`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-clients.ts` with `toOne` put as `toEvery` before the `ready`, against `test/daemon-reads-branches.test.ts` and `test/held-told.test.ts`: SURVIVED
```

Why it matters: the code is right here, and no case keeps it so. The daemon sends a `ready` after at most 500 ms, also where its read of git has not ended yet. A folder that goes in that moment is told to the window that connects and to no other. The other windows learn of it because `toOne` adds the new reason beside the old one. With `toEvery` in that place the old reason is dropped, the read finds "gone" kept and "gone" now, and sends nothing. The other windows then show a folder that is no longer there as one that can be edited, until something else sends a list.

The build's break of this line removed the call. It did not turn it into the other call. The same change at the answer to `readLists` is held: the case of the client that alone was told of the return fails there.

The case that exists runs for a folder that came back. Run for a folder that stayed away too, it holds the line. The round ran the text below in its clone: it passes at the target. The run "stayed away" alone fails with `toEvery` in place of `toOne`, and the run "came back" alone fails with the call removed.

```ts
  it.each(["came back", "stayed away"])("tells every client of a work item's folder that %s, where one client's `ready` alone said that the folder was gone (#1225)", async (moved) => {
    // The body stays as it is down to the `expect` on `heldAs(late)` and `heldAs(c)`. These lines take the place of the three after it.
    if (moved === "came back") renameSync(`${worktree}.away`, worktree);
    held.release();
    const now = moved === "came back" ? null : gone;
    await late.until(() => (heldAs(late) === now && heldAs(c) === now ? true : undefined));
  });
```

```aicd
verdict: fixed 8c71b6c2f8a075d482c32b7b11af8e0f6f485a5e
answer: the case of the `ready` runs for a folder that came back and for one that stayed away, and waits until both clients are told; no source changed. `agentic mutate` over `test/daemon-reads-branches.test.ts` printed "2 mutants, 2 red, 0 SURVIVED": with `toEvery` in place of `toOne` before the `ready` the run "stayed away" alone failed, and with that call removed the run "came back" alone failed. `trail/phases/phase-1.md` quotes the case's title as it stood at f3631c146, the commit of its run, and stays as it reads.
location: `apps/desktop/test/daemon-reads-branches.test.ts`
```

## Confirmations

What matched: whether the change does what the issue asks. Both items of the reopening's *Done when* hold. What is kept is written at the three sends of the lists alone, `apps/desktop/src/daemon/daemon-clients.ts:274`, `:307` and `:375`, and composing a work item writes nothing (`apps/desktop/src/daemon/daemon-work-items.ts#handHeldNow`). The round put the fault back, with `looked` keeping what it composed, and both runs of the `looked` case failed.

What matched: whether any client can stay on a false reason. The round read each way a client is sent a work item.

- A client between its hello and its `ready` gets no list to every client. Its `ready` is composed and kept in one step, so a list that cleared what was kept before it loses nothing.
- The answer to a creation is followed by the lists to every client in the same step, with nothing awaited between (`apps/desktop/src/daemon/daemon-creation.ts:312`).
- A reason is kept just before its send, with no wait between the two. `send` throws for no socket that connected: a socket that closed drops the message, and that client reads a new `ready` when it connects again.
- Two clients told two things leave two reasons kept, and one of them always differs from the reason now, so the next read sends the lists to both.

What matched: whether the read can send lists again and again. It cannot. A list to every client replaces all that is kept with the reasons of that moment, read by the same function the comparison calls. An archived or a deleted work item leaves the lists, so its reason goes with the next list, and the read asks of no archived one. A client that left costs one list. The round counted the lists of a real daemon that read every 100 ms (*Probes*): none in each stretch of 1.5 s after things had settled.

What matched: whether what worked before still works. The lists carry the same `handHeld`, from the same function as before, and no message changed. A folder that went and came back between two reads, with a list sent meanwhile, is still told, by the case of #1225 that stood before.

What matched: whether the mechanism is as small as the fault asks. Two or more reasons kept of one work item always read as moved, so a mark "told more than one thing" in place of the set would answer alike. It would need a branch at each write where the set needs none, so it saves no code. Keeping less than that breaks a promise: without the lists to one client, S3 fails, and with such a list in place of what the others were told, S4 fails.

What matched: whether the tests protect the change. The seams are the three sends, `looked` and the read's comparison. Each case fails without what it holds, by the round's runs and by the build's in `trail/phases/phase-1.md`, but for finding 1.

No file grew past its guide: `node scripts/file-sizes-notice.mjs --grew origin/release/next` named none.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each of which stands:

- `paired`, the client that alone was told "gone" and the other clients where one alone was told of the return: they are the two directions. Without the keeping at the answer to `readLists` the first alone fails, and with that keeping replacing the others' the second alone fails.
- `paired`, the client that alone was told "gone" by its answer to `readLists` and the one told so by its `ready`: they hold two sends, and each stays green where the other's keeping is removed.
- `unasserted`, the `looked` case, for both of its runs: its last wait is what it asserts, and it ends red after 30 s where `looked` keeps what it composed.
- `unasserted`, the client that alone was told "gone": its last wait ends red where the answer to `readLists` keeps nothing.
- `unasserted`, the other clients where one alone was told of the return: its last wait ends red where that answer replaces what the others were told.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, the lint and the typecheck | `gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_repeat.test.ts`, in the round's clone: a real daemon that reads every 100 ms, with the lists one client got counted for 1.5 s after each step | passed: 0 lists with nothing moved, with the folder gone and a second client told at its `ready`, with the folder back and that client gone, with the work item archived and `looked` sent, with it restored, and with the folder gone again |
| `agentic mutate apps/desktop/src/daemon/daemon-clients.ts`, `toOne` as `toEvery` before the `inbox` that answers `readLists` | red: "tells every client that a work item's folder is back where one client alone was told so (#1225)" |
| the same, `toOne` as `toEvery` before the `ready` | SURVIVED: finding 1 |
| the same, `looked` also calling `toEvery` with what it composed | red: both runs of the `looked` case |
| the same with finding 1's case in place, `toOne` as `toEvery` before the `ready` | red: the run "stayed away" alone |
| the same with finding 1's case in place, the keeping before the `ready` removed | red: the run "came back" alone |
| the same with finding 1's case in place, the keeping before the answer to `readLists` removed | red: "tells a client that a work item's folder is back where it alone was told that the folder was gone (#1225)" |
