# Design: the folder's return is told whatever was composed

The tree as read at `d6e569f4f`.

## Scope

The daemon keeps, for each work item, why a person's hand act was held (the field `handHeld` of a listed work item) as its clients were last told it. Its read, every 3 s, sends every client the lists where the reason now is another. Today it keeps the reason at each composing of a work item, also where nothing is sent. This work moves the keeping from the composing to the sending.

1. **What is kept as told is what a list that was sent carried, and composing a work item keeps nothing** (S1, S2). The reason is kept where `apps/desktop/src/daemon/daemon-clients.ts` sends the lists: the `inbox` to every client, the `ready` to one, and the `inbox` that answers one client's `readLists`.
2. **A list to one client is kept beside what the others were told, and replaces nothing** (S3, S4). So a work item can have more than one reason told at once. The read sends the lists to every client where any reason told is not the reason now. A list to every client replaces all that was kept.
3. **What was told, and whether it still holds, is a module of its own**, `apps/desktop/src/daemon/held-told.ts`. The map and the comparison leave `apps/desktop/src/daemon/daemon-work-items.ts`, whose composing then only reads.

What reads the composing of a work item (`workItemOf`), and what each keeps after the work:

| Who composes | Sent to | Kept as told |
|---|---|---|
| the lists for every client | every client that was sent its `ready` | replaces what was kept |
| the lists of a `ready` and of the answer to `readLists` | one client | added to what was kept |
| the answer to a creation (`workItemCreated`) | one client | nothing: the lists go to every client right after it, in the same turn |
| the last look, at `looked` | nobody | nothing |
| the press of an inspection, of a pull request's retry and of "Open pull request" | nobody: the press reads what the work item offers | nothing |

Out, with why:

- **Making the later cases of `apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/workflow-edit.test.ts` stand without the ones before them.** It is not cheap: `frame/plan.md` *Alternatives considered* gives why.
- **The page.** It draws what the lists tell it, and is right once it is told.

## User scenarios & acceptance *(mandatory)*

"Told" means that a client is sent a list whose work item carries the reason of that moment, within one read of the daemon.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the window lost the focus | Given every client was told that a work item's folder is gone, when the folder comes back and a client sends `looked` before the daemon's next read, then every client is told that nothing is held | a case of `apps/desktop/test/daemon-reads-branches.test.ts` with two clients, red without the change |
| S2 the folder went | Given every client was told that nothing is held, when the folder goes and a client sends `looked` before the next read, then every client is told that the folder is gone | a case, red without the change |
| S3 one client alone was told that the folder is gone | Given a list that went to one client says the folder is gone and the others were told that nothing is held, when the folder comes back before the next read, then that client is told that nothing is held | a case, red where a list to one client keeps nothing |
| S4 one client alone was told of the return | Given every client was told that the folder is gone, when the folder comes back and one client is sent a list before the next read, then the other clients are told too | a case, red without the change |
| S5 nothing to tell | Given every reason told is the reason now, when the daemon reads, then it sends no list for it. A work item no list has carried yet is no change either | the cases of today that count lists, and a case of the new module |
| S6 the person's file | Given a file open in the Files tab, when the folder goes and comes back and the window loses the focus meanwhile, then the file takes typing, the tree lists and the reading of a workflow file is made again, with no press | the cases of `apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/workflow-edit.test.ts` that move the folder, and the one run `frame/plan.md` *Phases* names |

What is kept lives in memory alone, as today: a daemon that starts tells each client at its hello. No message changes, so an older window or daemon reads what it read.

## User flow

The work changes no flow a user follows.

## What the daemon could do beyond the issue

- **Tell the folder's going and return at once, by watching the folder's parent, in place of the next read.** It costs a file watch for each work item, with its own failures, to save at most 3 s. Not taken: a convenience.

## Data & interfaces

The work has no handover: it is one phase, and no message, file or setting changes.

## Rule changes

- nothing
  why: no sentence of `docs/` states how the daemon knows what its clients were told, and what a person is promised stays as it stands

## Statements of a rewritten fact

### R1 What the daemon keeps as told of why a hand act is held

*Scope* items 1 to 3 change it: from the reason at the last composing to the reasons in the lists sent.

```
git grep -n -E 'last given|in the list last|heldLastGiven|heldGiven|heldMoved' -- apps docs scripts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-reads.ts`, "Whether why a person's hand act is held in a work item reads otherwise now" | rewritten |
| `apps/desktop/src/daemon/daemon-reads.ts`, "workItems: { heldMoved:" | rewritten |
| `apps/desktop/src/daemon/daemon-reads.ts`, "held reads otherwise than in the list last given" | rewritten |
| `apps/desktop/src/daemon/daemon-reads.ts`, "const held = open.map((each) => this.workItems.heldMoved(each))" | rewritten |
| `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, "workItems: { heldMoved:" | rewritten |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "Why a person's hand act was held in each work item in the list it was last given in", and the map under it | removed, `apps/desktop/src/daemon/daemon-work-items.ts#heldLastGiven` |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "handHeld: this.heldGiven(item)" | rewritten |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "Why a person's hand act is held in the work item now", with the function under it | rewritten |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "now than in the list it was last given in", with the function under it | removed, `apps/desktop/src/daemon/daemon-work-items.ts#heldMoved` |
| `apps/desktop/test/release-settle-world.ts`, "Puts a `git` before the person's own on the `PATH`" | stands: it speaks of a stand-in for git |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the map of the reason last composed | `apps/desktop/src/daemon/daemon-work-items.ts#heldLastGiven` | `apps/desktop/src/daemon/held-told.ts`, holding what was sent |
| the comparison with it, and the comment that cites #1225 | `apps/desktop/src/daemon/daemon-work-items.ts#heldMoved` | `apps/desktop/src/daemon/held-told.ts` |

Framed 2026-12-26 by framer, before the build.
