# Implementation Plan: a held press is not lost

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Every answer waits by default at the window's one intake, and H2 names what does not | A kind that has to be at once and is not named waits for a release: a person sees it late, and nothing is lost | chosen: a forgotten entry costs a short delay, where today a forgotten hold costs the click. The five dialogs, the "Back" press and the next dialog have the same cause |
| The list and the intake stand in `apps/desktop/src/renderer/answers.ts`, and the hold in `apps/desktop/src/renderer/draws.ts` | none found | chosen: which messages wait is a subject of its own, which a `logic` case imports, and `draws.ts` already answers for the window's holds |
| The answers' hold ends at a drag in the Changes tab and waits for any open menu | An answer about another place is drawn while the button is still down in that drag. Such a press is on no control, so it has no click to lose | chosen: two holds, one for the tab and one for the rest, would let answers pass each other |
| What an answer puts in front goes through H3 inside the answer's handling | none found | chosen: it has to wait through a drag, which ends H1 |
| The lists' hold waits for an open menu of a field, and `frontDraws` goes into it | While a person leaves a menu open, the lists behind it stay as they were; the notifications come | chosen: a draw that changes or moves the field closes the menu under the pointer. With that wait `draws` keeps the order `frontDraws` was made for, so two holds would be one twice |
| Space held on a control is a press of the one hold, ended by the loss of the keyboard | A control that acts at Space by a listener of its own is not known to the hold; the search for the key found one in `apps/desktop/src/renderer/menu.ts`, which acts as the key goes down | chosen: the engine clicks only where the control still has the keyboard, so that loss is the end that always comes |
| `started` and `workItemCreated` are taken in two parts | Kept whole, they put back a pane or a work item that a later `inbox` dropped. Taken whole at once, they close the form under the press | chosen |
| A press's ten seconds after a loss of the focus stay as they are | An answer can come that late where the release never arrives | chosen: the number is the lists' and #1816's, and an answer needs no other |
| An act during a press works on what the person saw, and the daemon refuses what no longer holds | A person who presses "Create" in the instant the plan arrives is told that it is awaited, and presses again | chosen: the act on a plan the person did not see is the worse one, as #1538 decided for the dialog "Open a release" |
| How the intake is given the handlers, and how a two-part kind is written | none | left to the build: no person, program or later phase breaks on either way, since H1 and H2 state what a later phase reads |
| How the sign-in pane's output stays behind its `started` | none | left to the build: S11 states the result, and no later phase reads the way |
| Which test file each case stands in, and which cases that stand are widened in place of a new one | none | left to the build: no party breaks on either way |
| Each further comment that says a dialog or tab holds its own answer, which R3's search did not print | A comment outside `docs/` stays on the old fact | left to the build: the proofer and the inspector read `trail/phases/phase-N.md` under `## What this phase found` for each such place |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | every answer of the daemon waits in one place for the end of a press, so the five dialogs and the tab "Back" keep their clicks; *Scope* 1 and 3; H1, H2 but for its last sentence; R1 but for the sentence on the app's own process. S1 to S8, S10 to S16, S19 | In `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs --project logic <files>`; `node scripts/test-in-electron.mjs --project app <files>`, `test/held-answers.test.ts`, `test/dialog-headless-hold.test.ts`, `test/draft-releases-view.test.ts` and `test/keyboard-place.test.ts` among them. At the top: `node scripts/documents-check.mjs`. On the real path, for the issue's first item: the built-app cases of S1 to S4, which run the app, its daemon and a real press, with the daemon's own answer let through during it. For its second item: the case of S5 over the table the app runs | 1c34dfabb |
| 2 | H1, H2 | the lists and the other messages taken at once change nothing on the page under a press or an open menu, and Space held on a control keeps its click; *Scope* 2 and 6; H3, the last sentence of H2; R4, R5. S9, S20 to S22 | the same commands, `test/press.test.ts` and `test/keyboard-place.test.ts` among the files. On the real path: the built-app cases of S9, S20 and S22 | |
| 3 | H1 | a step of an update's download, an answer of the app itself and a wait that ran out take no click; *Scope* 4; the rest of R1. S17, S18 | the same commands. On the real path: the built-app cases of S17 | |
| 4 | H1, H2 | the dialogs' and the tabs' own holds go, so one place says what waits; *Scope* 5; R2, R3. What the person sees stays as phase 1 left it | the same commands, with the files that hold the release, settle, carry, records, settings, removal, archive and restore dialogs and the Changes and Files tabs. On the real path: the cases of those files that press while an answer arrives, unchanged | |

Phase 1 brings the five dialogs and the one place, so it can merge alone. Phases 2, 3 and 4 each stand on it and on nothing of each other, so each can become a work item of its own where the run has to be cut.

## Overlap with the release

What the other items hold was read on 2026-12-27. The frames of #2097 with #2064, #2026 with #2074, #2059 with #2079, #2076 with #1843, #2048 and #2023 were being written then, so their rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2023 | the settle's dialog in `apps/desktop/src/renderer/settle.ts`, and the handlers' table where it adds an act | #2072 | the act it adds then waits by default and needs no hold of its own. Where #2023 is cleared first, phase 4 takes its hold out with the others |
| #2097, #2064, #2074, #2048, #2059, #2079 | the handlers' table, only where one adds a kind of message | either | a new kind compiles into the table with a handler alone, and waits |
| #2076, #1843 | `apps/desktop/src/renderer/stage.ts`, where an ended pane is drawn | either | this work changes when an `inbox` takes a pane off the stage, and theirs what an ended pane says |
| #2017, #1744, #2054, #2015, #2019, #2011 | `docs/architecture.md` and `docs/architecture.ko.md`, each in other paragraphs | either | none reads or changes the paragraph on a press |

## Operational impact

None. The daemon and the messages between it and the window stay as they are.

The work changes `apps/desktop/src/renderer/`, which `agentory/config.json` names under `screenshots`. It commits no shot, and what the window draws at rest is the same.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 2, agree 2, agree with a change 0, reject 0: Space held on a control, and an open menu of a field while the lists arrive, both in phase 2 | both lose the person's act by the cause this work ends, and the framer finds that neither needs a phase of its own | `CLAUDE.md` *Framing and research*, the rule on what produces a symptom |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
