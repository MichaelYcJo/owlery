# Review round 4: 1798075780-a-removed-folder-leaves-a-work-item-misread

```aicd
target: 0413c8c27, fixes 2630dc0f4..0413c8c27
```

## Findings

None.

## Confirmations

What matched: the place resolved by hand in `apps/desktop/src/daemon/daemon-work-items.ts`, the end of `deleteOne`, keeps both works. The request's turn is taken once the work item is out of the store, and what git left of the branch's removal is returned after it, so `deleteWorkItem` still sends it with `done`. The turn only queues a step, so it delays no answer. The docstring names both. With the turn taken out, the case of the delete failed alone (`## Probes`); the sentence returned is held by `apps/desktop/test/daemon-branch-rename.test.ts:76`.

What matched: the places git merged by itself hold too. In `archiveWorkItem` the turn stands in the way that succeeded, and #1958's lists after a refusal stand in the `catch`. An archive that removed part of the folder passes both: `removing` takes the turn, and the lists go out once more after the error.

What matched: the branch's new name, owed in `routing.md`, works with a folder that goes and comes back (probe P2). While the folder is gone nothing is owed or tried, since `readOwed` finds no directory and nothing runs in the work item. The daemon keeps the record it held, so the work item still holds its batch. Once the folder is back its routing names the new branch, the chain starts, and the name is committed.

What matched: a rename while a request waits costs no start (probe P3). A rename of a branch and a request's turn both run in the queue of changes, so no turn reads between the branch's new name in git and the row in `routing.md`. The hold's sentence takes the new title at the next pass, and the chain that rested, renamed too, started once.

What matched: #1957's read at the end of a chain's run stands beside this change. A read of the pull request that ends while a chain runs no longer moves the time of the next one, and `runChain`'s end arranges the watch before it takes the request's turn. A chain that turn starts is passed over by the watch as any that runs, and the time that was due stands for its end.

What matched: #1956 changes how a commit is read against the base, and names no work item's folder or request.

What matched: the comment of `answerBatch` in `apps/desktop/src/shared/protocol.ts:153` now says what the code does. Only a work item that takes an answer meets the refusals of its worktree (`daemon-word.ts#WordSubject.answerBatch` passes over the others). A chain whose folder is gone rests with that reason until a later turn, and a start refused otherwise leaves its chain `stopped` (`daemon-chain-start.ts#ChainStartSubject.startRequest`). This answers reason 1 of the withheld verdict.

What matched: the item "Nothing starts in the folder that is gone" of `changelog.md` and its twin in `pr.md`, sentence by sentence. This answers reasons 2 and 3.

- While another work item holds the request, the chain waits and names that one; once none does, it names the folder (P2).
- The folder is looked for at each pass, which runs while a window is connected, and at the daemon's start.
- Once the folder is back the chain starts by itself (P2), or is stopped with why, as for a file no commit holds (P4).

What matched: #1958's texts change nothing those sentences say. In `protocol.ts` it rewrites the comments of a rename and of `done`, in `protocol-work-item.ts` that of `wordOwed`, and in `docs/architecture.md` the paragraphs on a rename and on what is owed a commit. The six items of `## Rule changes` still quote the merged base and this tree.

What matched: the first pair of `case-candidates.mjs`, `daemon-branch-record.test.ts:252` and `:331`, stands. One holds the write of a single word and the other the write of a request's batch.

What matched: the second pair, `daemon-archived-record.test.ts:275` and `daemon-branch-record.test.ts:331`, stands. An archive removes the one folder and a hand the other, and each gets another refusal.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds one subject, which chain of a work item starts, when, and what holds it back, and is unchanged since round 3, at 824 lines.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch of a work item's pull request; the base's change to it is of that watch, and it stays at 994 of 1000 lines.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of that watch, and is unchanged since round 3, at 991 of 1000 lines.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a rename of the branch of a work item whose folder is gone needs an issue. The daemon takes it (P1), and nothing can write the new name into `routing.md`. Once the folder was back, its routing named the old branch, so no directory was found, the work item read as one that holds no batch, and it holds back its request again. The base's rename does the same, so it is older than this work and no finding here | `apps/desktop/src/daemon/daemon-work-items.ts`, `routeRenamed` | the orchestrator |
| Whether the order seen in P2 needs an issue of its own. The commit of a new name that a hook had refused waited for the chain, and was made after the inspector's verdict and the opened pull request. It is #1958's path and needs no folder that is gone | `apps/desktop/src/daemon/daemon-word.ts`, `commitOwed` | the orchestrator |
| The suite, the lint and the typecheck at the target, the merge's among them. The run in `trail/gate.md` is of `147a85ecb`, before this merge | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| P1, `node scripts/test-in-electron.mjs test/test_tmp_1922.test.ts` in a clone at the target, on the harness of `daemon-request-without-folder.test.ts`: the second work item's folder is gone, its branch is renamed, and the folder comes back | the rename was answered `done`. While the folder was gone the lists kept `noBatch`; once it was back they held none, and the worktree stood on the new name with nothing uncommitted |
| P2, the same file: both chains rest, the first work item holds no batch, a hook refuses commits; the second is renamed, its folder goes, the first gets its batch, then the hook goes and the folder comes back | renamed: owed, "the hook says no". Folder gone: nothing owed, and the chain waited for "Goes on"; once that one held its batch, the chain said "The work item waits: the folder of work item 2 is gone: …". Folder back: the chain ran to "Pull request #1 is open.", and the newest commit was "chore: name the renamed branch in the work item's routing", after the inspector's verdict |
| P3, the same file: the first chain rests on the second, which holds no batch; both are renamed, then the second gets its batch | the sentence named "Other name"; the first chain then ran one stage, its round 1, on the renamed branch, with the new name committed |
| P4, the same file: the second's chain rests, and its folder comes back with a file no commit holds | gone: the sentence that names the folder; back: `stopped` with "The worktree holds a change no commit holds, at loose.txt." |
| `agentic mutate apps/desktop/src/daemon/daemon-work-items.ts`, the request's turn taken out of `deleteOne`, with `daemon-request-without-folder` | red: the row of "goes on with no press once that work item, which holds no batch, is deleted" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the three files of the `One subject:` lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the two `paired` lines judged above |
