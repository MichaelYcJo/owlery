# Implementation Plan: a file the daemon cannot read is kept aside

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One module that reads, judges, moves and writes for every state file (H1) | A store that bypasses it writes over its file, which A3 and A6 catch for each row of the table | chosen: the five copies differ today in what they log and what they answer, and ten stores have none |
| Settings start with what they read, and lists of entries with none | A person who changed a list by hand loses its good entries from the window until the file is repaired | chosen: a store of settings reads each key alone today, and a store of entries refuses the whole as #257 decided; what a store takes of a file stays as it is |
| The last look, the record times and the agents' memory are kept aside and said as the others are | After a downgrade the status line names a file the person has no use for | chosen: #281 names the three; Q1 offers the narrowing |
| The status line says every file through `storeNotice` (H2) | Many unread files at once make a long text in the sidebar, which wraps | chosen: a loss a person can undo is said where the first one is said, and an earlier window draws it |
| A setting whose account is not kept stays at each start and reads as none, and the next id starts above every id still named (*Scope* items 4 and 5) | A caller that takes the stored id runs a session under an account nobody keeps, which A16 catches | chosen: the clearing stood to keep a later account from taking an old setting, and an id that is never given again does that without a write |
| The ids of an unread `accounts.json` are not known, and the next one is drawn at random far above any count (H4) | An id counted on from one draw is one counted on from another, for each such pair by a chance of less than one in a hundred million million | chosen: beside that chance, an account added meanwhile does not take the id of one the kept file holds, so no session runs under a login nobody chose once the file is back |
| Above a drawn id that something still names, the next id goes on by a draw (H4) | After sixty-four such steps or more a number no longer holds the sum exactly, and the next id goes on by one | chosen: going on by one gives the id of an account that a second unread file holds beside the one still named |
| The next id after an unread `accounts.json` starts from the clock in seconds | The clock is set back, or the new file is damaged in the same second, and an id is given twice | rejected: a draw needs no clock |
| The next id after an unread `accounts.json` goes on from the `nextId` and the ids it states | The part that does not read names an id above them, and the person repairs that part | rejected: a session under the wrong login is the worst result of this work |
| A `repositories.json` or a `panes.json` is unread while `accounts.json` is lost with no kept file, or states a next id below one it gave | A setting or a pane's record of the file brought back later names an id that a new account took meanwhile | chosen: no file gives the ids then, and both documents say it |
| Ids of work items start above the edits that wait, and the next id of a work item, of a repository and of a request is drawn beside each unread list, one that states its counts among them | The ids of groups begin from 1 after such a list | chosen: going on from the stated counts gives the same ids again once the list is put back, and the edits, the panes, the comments and the times are kept under a work item's id, and a release under its repository's, with its request's beside it; a group's id is read with its repository or its work item alone |
| An unsaved edit whose work item is not listed is dropped at each start, as before | Typed text is lost for good because another file is damaged | rejected: it waits while the unread list stands, and the status line says it (A24) |
| The names of the units that answer which setting holds and which id is next, and when before the daemon listens the ids are read | None: A10 and A16 to A21 hold what is seen | left to the build: no other person or program and no later phase stands on them |
| The names and arguments of the units of `state-file.ts` | A later phase calls them by other names than phase 1 gave | left to the build: the reader is the builder of phase 2, which reads the names in `trail/phases/phase-1.md` under `## What this phase found` |
| The words of each new text of H2 | A text leaves out a part that H2 lists | left to the build: H2 states what each text says, and no program reads the words |
| Each further comment, docstring or case that says a store's file is read as none where it does not read | A comment is left false | left to the build: the reader is the proofer, which reads the list in the phase record of the phase that moves the store, under `## What this phase found` |
| The test file each new case stands in | `apps/desktop/test/repositories.test.ts` passes the guide of its lines | left to the build: the size check names it, and no reader stands on the place |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The five stores that keep an unread file aside today share one module, and the status line says each of their files. *Scope* items 1, 3 and 6 for `repositories.json`, `releases.json`, `line-comments.json`, `panes.json` and `unsaved-edits/`; H1, H2, H3; the first row of `## Rule changes` for these files; the cases that hold the log's text for the last three then hold H2's | In `apps/desktop`, `node scripts/test-in-electron.mjs <files>` on each file of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the repository's top; `node scripts/test-in-electron.mjs test/role-bundle-app.test.ts` for the layer `app`. Real path for "the person is told": the built-app case of that file, which starts the app on a damaged `repositories.json`; A8 and A15 | `c25a5f047` |
| 2 | H1, H2, H3 | The accounts, the person's settings and the daemon's own measures are kept aside and said in place of being written over. *Scope* items 2, 3 and 6; the first and second rows of `## Rule changes` | In `apps/desktop`, `node scripts/test-in-electron.mjs <files>` on each file of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the repository's top; `node scripts/test-in-electron.mjs test/role-bundle-app.test.ts` for the layer `app`. Real path for #281: that file's built-app case with both `repositories.json` and `accounts.json` damaged reads both texts in the status line and both kept files on the disk (A9, and A1 but for what it says of the settings). A2 to A7, and A11 to A14 in the stores' and the daemon's cases | `25f26332c` |
| 3 | H1, H2 | What a person set to an account stays set while the daemon cannot read its accounts, and holds again once the file is back. *Scope* items 4 and 5; the third row of `## Rule changes`; what H2's text for `accounts.json` says of the settings | In `apps/desktop`, `node scripts/test-in-electron.mjs <files>` on each file of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the repository's top. Real path: a case that starts a `Daemon` on a damaged `accounts.json` with settings that name an account, then on the new file, then with the kept file put back (A16 to A18). A10 for the ids of settings, panes and folders, and A19 to A21, in the daemon's cases | `340d35847` |

Each phase is one crafter's spawn: phase 1 changes five stores and the way the text reaches `ready`, phase 2 nine files that hold ten stores, one act in each, and phase 3 the rule of an account's setting and its callers. Where phase 2 grows past a spawn, the cut is `accounts.json` with the five files of settings and `ready-worktrees.json` first, and the three measures after. Phase 3 is not cut into another work item: with phases 1 and 2 alone, a start that could not read `accounts.json` still clears each setting that names an account.

## Overlap with the release

Read on 2026-12-23. The frames of #1842, #1542, #1837 and #1861 stood as skeletons, so each of their rows is taken from the item's issue and is a forecast of the files.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1842 with #1859 and #1857 | `docs/architecture.md` and its Korean edition, in another rule; `apps/desktop/src/shared/protocol.ts` where it adds a message | #1842 | Its lines there are few, and this work changes one comment of that file |
| #1542 | `apps/desktop/src/daemon/last-look.ts` where it adds a word to a line's state; `apps/desktop/src/shared/protocol.ts` | #1542 | A new word of the state is one line that this work's move of the reading then carries |
| #1837 | `apps/desktop/src/daemon/releases.ts` and `apps/desktop/test/releases.test.ts` where it keeps a new fact of a close | #1837 | Phase 1 changes the start and the write of that store, and takes a new field with it |
| #283 | each state file's store, which that work writes unknown fields back from | #281 | #283 stands on H1 |

#1861 is about a terminal's output and shares no file this frame foresees. #1738 and #1706 start later. For #1842, #1542 and #1837 the order is the cheaper one and no condition: this work waits for none of them, and the item that merges later merges the base.

## Operational impact

- No migration, no new environment variable and no new dependency. Each state file keeps its form, so an app of an earlier release reads what this one writes. Such an app clears a setting whose account it does not keep, as it did.
- A daemon that finds a file it cannot read now leaves a second file in its run folder. Nothing removes it. While a kept `repositories.json` stands there, unsaved edits and keepings of what the list does not hold stay too.
- The pull request changes comments under `apps/desktop/src/shared/` and `apps/desktop/src/renderer/`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. What the window draws in the scene does not change.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | The issue reports state that a write loses, and the work stops the loss. No new act is offered to a person | #281, titled `fix:` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 2 proposals: 1 agree, 1 agree with a change, 0 reject | Read before the first commit. Agreed: #283 leaves for a work item of its own. Agreed with a change: the account settings a start clears stay, at every start and not only at the one that found `accounts.json` unread, since the next start would clear them. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
