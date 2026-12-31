# Phase 7: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**What counts as locked.** `apps/desktop/scripts/screen-lock.mjs#lockedIn` takes two things that `ioreg` prints of the registry's root. `IOConsoleLocked` is `Yes`, and `IOConsoleUsers` lists a session that stands on the console with its login done. The first alone would name a lock at the login window, where nobody's screen is locked. On the owner's Mac, macOS 26.6, the unlocked text holds both keys, and the system's kernel holds the names `IOConsoleLocked`, `kCGSSessionOnConsoleKey`, `kCGSessionLoginDoneKey` and `CGSSessionScreenIsLocked`. No text of a locked Mac was read there, since nothing locked it: the cases' locked text is the unlocked one with the values a lock gives. So Q1's run also shows whether the line comes.

**When it is read.** The launcher reads the lock once the run has its slots, directly before it starts vitest. A run can wait half an hour for its slots, and the state at the cases' start is the one they meet. A screen that locks later is not named, and `docs/testing.md` says so. It is judged against H3, "before Vitest starts".

**What stays silent, where H3 leaves it open:** a launcher that a case of a run starts, since the run it is part of has said the line, and a run at the login window. A reading that does not answer ends at 2 seconds, and the run goes on. The wait ends by the launcher's own timer, also where the program does not end at a kill.

**The failure of the hosted run of 2026-12-31 was the case's alone.** What sent the one ask was the page's own watch of which files stand near the screen, for a file that had just come near it. The app does not ask again for lines it was refused while nothing changed.

- **How it came.** A refusal is one or two lines, and `apps/desktop/src/renderer/diff-view.ts#showIn` takes the room of the file's lines away. So the files below move up, and one frame later the browser tells that the next one came near the screen. The page asks for its lines, as it should. The case waited until nothing waited, gave the page the list again and counted what waited then. On a slow machine the frame came between the two.
- **Forced by a run.** A copy of the case noted each ask with the call that sent it, and each time the browser told of a place. At full speed the browser told of `i.txt` directly after the last of the four second refusals, and of `k.txt` after `i.txt`'s, before the case went on. With what the browser tells held back until directly before the case's read, the case failed as on GitHub: `AssertionError: expected 1 to be +0 // Object.is equality`. The one ask was `i.txt`'s, sent by the watch, and the list sent none.
- **What a person meets:** nothing wrong. A file that comes near the screen while the folder is gone says the refusal in its place, once.

**The mend** counts the asks the page sends while it takes the list, within one call of the page, where no frame can come between. With the browser's word held back as above, the mended case passes, and the one late ask stands beside a count of none.

**Read for the same fault:** the other counts of asks in `apps/desktop/test/changes-place.test.ts`. The case A13 counts the reads of the list, which the watch never sends, and the asks for lines over files that keep their height. `apps/desktop/test/diff-view.test.ts` counts lines over a list of 2,000 files with a bound far above one screen's. They stand.

**The cases of the launcher's slots name no lock.** Run with an `ioreg` that prints the owner's registry with the lock's value turned, four cases of `apps/desktop/test/suite-turn.test.ts` failed, since the launchers they start then said the line too. On a locked Mac the broad gate would have met that. Their launchers now get an `ioreg` that prints nothing. That run also showed the line on the launcher's own path, before a run that held `changes-place.test.ts`.

**Added to the frame**, as the hand-over of this phase asked: *Scope* item 15, S16 and row 7 of *Phases*.

**Seen red.** Each break was written and restored by `agentic mutate`, one at a time.

- `apps/desktop/src/renderer/diff-view.ts` with the mended case: the read again of #2087 taken out, red at `Error: the window never showed the lines drawn once the folder is back`, and each list asking again for a refused file's lines, red at the mended count with `AssertionError: expected [ +0, 6 ] to deeply equal [ +0, +0 ]`. `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (47.9s)`
- `apps/desktop/scripts/screen-lock.mjs`, eight breaks: each of the three keys unread, another system, a failed program, no kill, no answer at the limit, another question to `ioreg`. `agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (111.4s)`
- `apps/desktop/scripts/test-in-electron.mjs`, four breaks: the line also from a launcher a case starts, without a lock, without a built-app file, and no line. `agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (25.5s)`
- `apps/desktop/scripts/suite-turn.mjs`, three breaks in the sort of a run's files by layer. `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (33.0s)`

**The suites run**, in `apps/desktop` with `OWLERY_BACKGROUND=1`, with an `ioreg` first on PATH that prints a locked screen's text but where a line says otherwise:

- `changes-place`, `screen-lock`, `suite-turn`, `suite-turn-slots`, `suite-ended-runs`, `suite-folder-runs`, `installed-electron`, `launcher-list`, `citations`, `reader-rows` and `file-sizes` at the last commit of the code: each passed, 112 cases.
- `layers`, `stand-ins`, `tests-reading`, `run-app`, `test-failures` and `suite-environment`, with `suite-turn` and `screen-lock` once more, and the Mac's own `ioreg`: `Tests  70 passed (70)`.
- `limits`, `waits-calls`, `load-rule` and `launcher-words`, with the Mac's own `ioreg`: `Tests  34 passed (34)`.
- Slowed with `OWLERY_TEST_SLOW=1`: `screen-lock` gave `Tests  4 passed (4)`. `changes-place` gave `Tests  1 failed | 13 passed (14)`, twice. The mended case passed. The one that failed is "gives the keyboard back to a line's comment control" (#958, A16 and A17), with `Error: Test timed out in 60000ms.` The file as it stood before this phase fails the same case slowed, with the same line, so the fault is older than this phase. At full speed the case takes 8.4 s of its 60. Whether it would end slowed was not measured.
- `pnpm --filter @owlery/desktop run typecheck` ended with no error, and `node scripts/documents-check.mjs` printed `The documents' leg passed: 8 documents, each with its Korean twin.`

The runs one after the other took their slots once, for one file at a time.

**The search for what the phase's change made false.** The launcher says something new before a run, and the case counts another thing.

```
git grep -nP "#496(?!\d)" -- . ':!agentory'
git grep -nE "(screen|Mac)('s screen)? (is |was )?locked|화면이 잠" -- . ':!agentory'
git grep -nE "lines refused again|once a list says that it is back|asked for once more|listsAgain" -- . ':!agentory'
```

- `docs/roadmap.md` and `docs/roadmap.ko.md`, the row of release 0.3.2: they tell of that release.
- `apps/desktop/test/menu-in-page.ts`: it says when macOS opens no menu, which holds.
- `apps/desktop/test/diff-view.test.ts`: it speaks of the finding's own two reads, which no watch sends.

Cases that drive another program:

- `apps/desktop/test/changes-place.test.ts` "reads again the lines of each file that were refused": the folder moved away stands on the asks held back, shown reached by the wait at line 490; the list given again at line 499 on every refusal drawn and a list that said the folder is gone, shown reached by the wait at line 497, and what it counts is what the page sends within that one call; the read of the refusals at line 500 on the same wait; the last read of the lists at line 507 on the lines drawn and no read on its way, shown reached by the waits at lines 505 and 506
- `apps/desktop/test/screen-lock.test.ts` "reads the text of the first": each read stands on the end of `ioreg`'s stand-in or of the reading's own limit, shown reached by the call's return; the read of the ended stand-in on its process gone, shown reached by the wait at line 79
- `apps/desktop/test/screen-lock.test.ts` "says the lock in one line" and "says nothing where": the read of what the launcher said stands on the launcher ended and its output closed, shown reached by the wait at line 104
- none in `apps/desktop/test/suite-turn.test.ts`: its helper hands the launchers one more stand-in, and no case changed
