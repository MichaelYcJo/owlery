# Phase 2: 1798182931-a-person-starts-work-that-waits

## What this phase found

**What the stop decides by, and what the step after it decides by.** Each was judged against H4, S10 and S11 in `frame/design.md`.

- The stop takes a chain by `apps/desktop/src/daemon/prerequisite-hold.ts#restsOnWork` or `apps/desktop/src/daemon/request-hold.ts#restingOnHold`, the tests the two holds' turns find their chains by. It stores neither `waits` nor `waitsFor`, so neither turn finds the chain after it.
- The stop is judged and stored in a step of the queue of the repository's changes and, inside it, in the worktree's turn. Each alone leaves a start that follows a stop. The hold's turn finds the chain at rest and then waits for a person's word in the worktree before it takes the worktree's turn, and the queue closes that. The watch's start for a merge of the base takes no step of the queue, and the worktree's turn closes that. A case of `apps/desktop/test/daemon-wait-stop.test.ts` holds each.
- A stop waits behind a step of the queue that runs long, such as the setup of a repository, as the press of "Continue chain" does.

**A session or a pane that works in the worktree refuses no stop.** The stop writes the store alone, and no session reads the chain in the worktree. A stop beside a file no commit holds is taken, which a case holds. One in a folder that is gone is too, read from the code: nothing of the stop opens the folder. A run whose rest is stored and that has not ended yet still writes the chain, so this phase refused the stop until it ends. Phase 3 has the stop wait for that end instead.

**The way on of a chain a person stopped.** `frame/plan.md` *Alternatives considered* chose that a press of "Continue chain" rests the chain on the wait again where the wait still holds.

- On the wait for other work it did so already: the run reads the hold at its step `build`.
- On the request's hold it did not. The view offered "Continue chain", the press was refused, and the chain stayed stopped, so the request's turn never started it. The press now rests the chain on that hold, whose end starts it (`apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startInspection`). The same holds for a chain that stopped for another reason while its request holds it. A chain whose own questions stand open is refused as before, with "Answer them first".
- Run after the wait ended, under the routes whole, inspection, review and direct, each with a framed plan, with no frame and a framer named, and with no frame and no framer named: the view offered "Continue chain" in each. The press ran the build, or the frame and then the build. With no frame and no framer the chain rested, and its sentence tells the person to commit a frame or to build the work. Six of the twelve stay as cases: the four routes with a plan, and the two others under the review route.

**A commit made by hand that changes the block.** The daemon already hears of a moved head at `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBranch`, and one call there asks for the hold's turn. The list is written again, and the chain starts where the commit left nothing that holds the build. That read is the interval's, which runs while a window is connected. With none connected, the list waits for the next window or the hold's next turn.

**The sentence and the notice.** The chain's sentence says "A person stopped the chain on <day>. It waited for …", with the issues of the list or with what the request's hold said, in the past. The daemon's notice of a chain that stopped says "Needs you", as the work item's line does, and none is given for the work item whose view is in front, where the person presses. Nothing was changed there in this phase. Phase 3 sends none for a chain a person stopped.

**Gaps of the frame this phase filled.**

- The cases of the stop stand in `apps/desktop/test/daemon-wait-stop.test.ts`, where the frame named `apps/desktop/test/daemon-wait-word.test.ts`, since one file would have run close to the bound of its layer. `apps/desktop/test/daemon-wait-cases.ts` holds what the two share. The rule's `check:` line and *Rule changes* name the new file.
- `## Rule changes` gained two rows in each language: the press that rests a stopped chain on its request's hold, and the new head that has the hold read again.

**Comments that say what `stopped` covers.** `Chain.state` and `Chain.waits` of `apps/desktop/src/shared/protocol-chain.ts`, and `startInspection`, `inspectionStarted` and `stopWaiting` of `apps/desktop/src/shared/protocol.ts`.

**What the next phase needs.** The client sends `{ type: "stopWaiting", requestId, workItemId }` and hears `done` or an `error` with its sentence. After a stop the place of the wait is not drawn, and "Continue chain" stands in the inspection's place. A press of that while the request still holds the chain is answered with `inspectionStarted`, and the place of the wait comes back.

**Mutations.** Each was run with `agentic mutate` in `apps/desktop`. Three survived at first: the stop outside the queue, the stop outside the worktree's turn, and the stop that asks for no run. Cases hold them now, and each was seen red.

```
agentic mutate src/daemon/daemon-wait-word.ts --replace '.queueChange({ workItem: workItemId }, async () => {' '.inWorktree("", async () => {' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-wait-stop.test.ts"
red: the cases failed against the mutation (exit 1) (45.4s)
```

The other two were red in the same way (61.1s and 60.6s). So were these: a stop of a chain that runs, of an archived work item and of a chain on neither wait, a sentence with no list, a request's sentence that opens otherwise, the call at a moved head, the press that rests on the request, and the message's handler.
