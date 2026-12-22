# Design: 1797936494-a-window-case-reads-before-the-window-has-settled

The tree as read at `0aeade92a`. The work takes #1800 and #1816.

## Scope

Three cases fail on a loaded machine. Whether the window is wrong in two of them is not known: the check's line and the chain's sentence disagreed for a moment, and a press on a sidebar line was lost. The work finds by a probe what the window does, and changes the window where a person would meet it, and the case where the case reads too early.

In scope:

1. **The check's line and the chain's sentence** (#1800). A probe names what the window draws between the two changes, and from which message of the daemon. Where one state of the daemon reaches the window in two messages, the case waits for the sentence as it waits for the line. Where the window draws one message at two moments, the window draws both at once.
2. **A press on a sidebar line** (#1816, item 2). A probe names why the release landed on another element: `apps/desktop/test/inspection-sheet-view.test.ts` presses a line, the window takes a list while the button is down, and no click reached the line. Where the window drew the sidebar while the button was down, or a drawing before the press moved the line, the window is changed so that a press a person makes is kept. Where the case pressed before the window stood still, the case waits.
3. **The daemon case that reads a work item before the client holds it** (#1816, item 1), in `apps/desktop/test/daemon-open-pull-request.test.ts`, waits for the state it reads.

Out of scope:

- **The cases of the daemon** of #1755, #1815, #1753 and #1812, which another work item of the release holds.
- **A change of how the window looks.** No screenshot changes.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A check fails | Given a check of the inspector module that fails while its line and the chain's sentence stand in front, then the case waits for each, and the window never shows for longer than one message of the daemon a line that says failed beside a sentence that says running. | the probe's record of the messages and the drawings, and the case |
| S2. A press while the lists change | Given a press on a sidebar line and lists that arrive while the button is down, when the button is released on the same point, then the line's view opens. | the case as it stands, and a run of it under load with the drawings recorded |
| S3. A press right before the lists change | Given lists that arrive between the aim and the press, then the press opens the line the person pressed, or the case shows that no person's press can meet that order. | the probe, and a case where the window is changed |
| S4. A work item not yet in the lists | Given a client that has not yet taken the list with the work item, then the case waits for it. | the case, with the first list delayed |

## User flow

The work changes no flow a person follows.

## Data & interfaces

The work hands no form to another phase or party.

## What the daemon could do beyond the issue

The daemon holds each check's record, so it could name the cases that fail at a check's first run and pass at its second, run after run, with their counts. No part of it is built here.

## Rule changes

- nothing
  why: `docs/testing.md` already asks a case to wait on a state. The rule that the window holds its drawing under a press stands where it stood, and the build adds an item here where its probe shows that a document states otherwise than the window does.

## Removes

Nothing.

Framed 2026-12-22 by the orchestrator, before the build.
