# Design: a refused read tells that the folder went (#1225)

The tree as read at `060c452a2`.

## Scope

The window asks a refused read of a work item's worktree again only where the reason a hand act is held, `handHeld`, moves between two lists. The daemon tells its lists of a folder that went or came back at its read of the counts, every 3 seconds. Where a folder goes and comes back between two of those reads, no list says so, and what the window read meanwhile stays: the tree is refused, the open file takes no typing, and the reading of a workflow file is not made again, until something else of the work item changes.

1. **A read the daemon refuses because the worktree's folder is gone has the lists tell it** (S1, S2). The next read of the counts then tells the folder's return, and the window asks again. The readers are those `apps/desktop/src/daemon/daemon-diffs.ts` and `apps/desktop/src/daemon/daemon-workflow-drafts.ts` answer, and the two reads of the inspection sheet in `apps/desktop/src/daemon/daemon-reads.ts`. The window asks each of them again by one unit, `apps/desktop/src/renderer/shared.ts#asksAgain`, the lines of a file in the Changes tab and a finding's file among them (#2087, folded after round 1).
2. **A read whose folder went under it is never answered with what a git without a folder said** (S3, S4). It is refused as a read of a folder that is gone, or made again where the folder stands.
3. **The case S12 of `apps/desktop/test/workflow-edit.test.ts` ends once the list of its own commit came** (S6), so that the list does not reach the next case.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "a file open in the Files tab stays read-only" | A git that fails for another reason during the read of a file, with the folder standing | The file is read-only with git's words until the person presses "Refresh" or the work item changes | The issue's harm is a folder that went and came back; the head of the file says the reason, and "Refresh" reads it again | A second read after a git that failed, with a bound | `deferred 2026-12-27, #2006: "Refresh" stands beside the reason and reads the file again` |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a refused read tells the lists | Given a work item's folder that went and no read of the counts since, when a client asks the tree, a file, a workflow draft's reading, the list of changes, a file's lines, a finding's file or a record of the inspection sheet of it, then the client is refused with the sentence of today, and every client is sent a list that says the folder is gone | a case of the layer `daemon` for the tree, the file and the draft and for the sheet's two reads, and one of the layer `app` for the window's part of a file's lines, with the daemon's own read a minute away, red without the change |
| S2 the return is told | Given S1, when the folder is back and the daemon reads the counts, then a list says that nothing holds the work item, and the window has its refused reads again with no act of the person | the same case |
| S3 the folder goes under a read | Given a read of a file, or of a draft, that has begun, when the folder goes before a git of the read starts, then the read is refused as in S1, and no answer says that the file is read-only or that the draft could not be read | a case with a git that moves the folder away, red without the change |
| S4 the folder is back before the read ends | Given S3, when the folder stands again before the answer, then the read is made again and the answer is the one of the standing folder. Where the folder is back between the refusal and the look the lists are told by, the read is made again too, so no refusal goes out that nothing will take back | a case for each of the two orders, red without the change |
| S5 what does not change | A read of a folder that stood through it starts the processes it starts today, and a refusal for another reason tells no list | the cases that count the daemon's processes and its reads of the store |
| S6 S12 and S16 | S12 waits for the list of its commit before it ends. S16 keeps its limit and its steps | the two cases as they stand, looped |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: it is one phase, and no message, file or setting changes.

## Rule changes

| Rule | Document |
|---|---|
| A read that meets its work item's folder gone has the lists say so, and the window asks what was refused again once a list tells of the folder's return | `docs/product.md` and `docs/product.ko.md`, the item on a file edited in the Files tab, where it says what holds while the folder is gone |
| The Changes tab and the inspection sheet read again what they could not read, once the reason that holds the work item has changed since | `docs/product.md` and `docs/product.ko.md`, the item on the tab "Changes" |

## Statements of a rewritten fact

### R1 What tells the lists that a folder went or came back

*Scope* item 1 changes it.

```
git grep -n -E '#1225|heldTold|HeldTold' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| the head comment of `apps/desktop/src/daemon/held-told.ts`, "its read of the counts asks here whether a client was told another reason than the one now" | rewritten: a refused read asks too |
| each other line the search printed | stands: it says what the read of the counts does, which does not change |

## Removes

- nothing

Framed 2026-12-27 by the orchestrator, before the build.
