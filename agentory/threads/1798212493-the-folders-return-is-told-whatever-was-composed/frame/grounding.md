# Grounding: the folder's return is told whatever was composed

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout* | a subject's code stands in a module of its own (*Scope* item 3) |
| `docs/testing.md` *The layers* | which layer a case of a `Daemon` and a case of a module stand in |

## Facts

- F1, what produces the symptom. It stands in this repository and is what the issue asks to change. `apps/desktop/src/daemon/daemon-work-items.ts` keeps the reason inside the composing of a work item, and `apps/desktop/src/daemon/daemon-clients.ts` composes every work item at `looked` and sends nothing. The daemon's read then compares the return with a reason nobody was told.
- F2. The orchestrator ran the case S1 describes at the base: with `looked` no client is told in 30 s, and without that line the case passes. This frame read the case and did not run it.
- F3. The window sends `looked` when it loses the focus, is hidden or closes (`apps/desktop/src/renderer/renderer.ts`).
- F4. The same fault reaches a second window today without `looked`. The answer to `readLists` composes the lists for one client after the read of git has ended, and may have waited up to 5 s for GitHub in between. A folder that comes back in that wait is told to the client that asked and to no other. The reverse, a client that alone was told that the folder is gone, is told of the return today, because the last composing is what is kept. It would be lost where only the lists to every client were kept. So the lists to one client have to be kept beside the others (*Scope* item 2).
- F5. A client between its hello and its `ready` is sent no list to every client, and its `ready` carries the lists of that moment (`apps/desktop/src/daemon/daemon-clients.ts`). So replacing what was kept at a list to every client loses nothing it was told.
- F6. The answer to a creation is followed by the lists to every client with nothing awaited in between (`apps/desktop/src/daemon/daemon-creation.ts`).
- F7. No other fact is kept as told where it was only composed. Three things were searched under `apps/desktop/src/daemon`: the maps, sets and fields named after telling, sending, giving or saying; each comparison with such a field; and what each part of the composed lists calls. What the search met:
  - the machine's count of agents is kept only where the machine is sent to every client (`daemon-machine.ts`);
  - the agent's notice is kept and sent in one step (`daemon-clients.ts`);
  - what a work item's owed words and owed change of route wait for is read before and after one act and is kept nowhere (`daemon-word.ts`, `daemon-route.ts`);
  - the readings of branches and records are kept as read, by the reads, and not by the composing (`daemon-reads.ts`);
  - the composing of the expected spend keeps what it read of two files, which is a cache of the files (`daemon-expected-spend.ts`).

  The names were searched by pattern, so the list is a sample. The parts the composed lists call were read one by one.
- F8, the hosted failure. The job's log of run 51793841100, attempt 4, speaks for this cause, by elimination, and is read and not run.
  - The first case to fail in each file is one that moves the folder away and back. Each fails at its first wait after the return, having passed the wait that shows the folder's going was told.
  - The daemon and the window were alive in the failed stretch. In `workflow-edit.test.ts` a later case draws the file from its fact while the tree stays unlisted. The one case that makes a commit without needing the tree passes, in 2.3 s, so the daemon's read ran and its lists arrived.
  - Between the return and the read, those cases' own client asks only for readings of a workflow, which compose nothing. Of what composes and does not tell the window, `looked` is all that is left.
  - The log holds no line of the window's focus, so that the window lost it there is not shown. The run `frame/plan.md` *Phases* names shows that a lost focus gives this failure. No run can show that it was so on that day.
- F9. In `file-edit.test.ts` the one case after the failed one needs the tree listed and discards the edit that case left. In `workflow-edit.test.ts` the cases after the failed one need the tree listed, and several of them also stand on commits earlier ones make, such as the round's model as `haiku`, and the workflow file among the branch's changes.
- F10. `executed`: `wc -l` gave 754 lines for `apps/desktop/src/daemon/daemon-work-items.ts`, 426 for `daemon-clients.ts`, 609 for `daemon-reads.ts` and 393 for `apps/desktop/test/daemon-reads-branches.test.ts`. The guide of `scripts/file-sizes.mjs` is 800.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the reason only at a list to every client | A window that connects while the folder is away, or asks for the lists then, is told "gone" alone. The folder comes back, the reason kept is still "nothing held", and that window stays read-only | It moves the fault to one window (S3) |
| Send every client the lists wherever one client is sent them | Each hello and each `readLists` redraws every window, though nothing changed | It pays at each hello for a case that is rare |
| Keep what each client was told, by its connection | The same result with a second store that has to follow each client's coming and going | The set of reasons told gives the same answer. Its one cost is a list sent for a client that has left since |
| Compose the last look without keeping, and leave the presses and the lists to one client as they are | S4 stays: the return is told to the window that asked and to no other | It mends one of the callers and leaves the cause |
| Compare whether the folder exists between two reads, and forget what was told | A folder that goes and returns between two reads, with a list sent meanwhile, leaves the window on "gone" | #1225's first fix answered that very case |
| Send the lists at `looked` (the fix of the symptom alone) | Every window is redrawn each time one loses the focus, and the presses still count the return as told | The daemon's code says why no list goes out there |
| Leave the map and the comparison in `daemon-work-items.ts` | The keeping is asked for by the clients' connection and read by the daemon's read, and that file composes work items | The subject is the telling, and a case of the module holds S5 without a daemon |
