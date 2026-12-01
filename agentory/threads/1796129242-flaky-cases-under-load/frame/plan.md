# Implementation Plan: cases that fail under load (#441, #443, #444, #448)

## Technical context

The tree as read at `92536634`.

- `apps/desktop/test/daemon-restart.test.ts`, the describe of the daemon's log of how a daemon ended: the case *Scope* item 1 changes and the case *Scope* item 2 adds. The daemon it starts is the built `dist/daemon.js`, and the order of what `apps/desktop/src/daemon/main.ts` writes is `frame/design.md` G2.
- `apps/desktop/test/fixtures/signal-at-discovery.cjs`, new: the preload of *Scope* item 2, as G4 ran it.
- `apps/desktop/test/worktree-setup.test.ts`, `apps/desktop/test/daemon-word-questions.test.ts` and `apps/desktop/test/theme-controls.test.ts`: the cases of #448 (G8), which change only under *Scope* item 5.
- No file of the product changes.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1 The case of two starts (`frame/design.md` G1) waits for the second `listening on` line | A daemon that never writes the line fails the case after the wait's bound, where the old read failed at once; the case then takes the bound's time. | chosen: `docs/testing.md` *Waits* asks a case to wait on a state it can read, and the line is that state. The structure it keeps, the daemon writing `daemon.json` before its line, has no reader that needs the other order (G3), checked. Both #441's comment and #563 name this change. |
| A2 The daemon logs `listening on` before it writes `daemon.json` | Where `writeDiscovery` throws, the log says the daemon listens and its next line says it did not start, and no app can find it. The order becomes a promise of the log that no reader of the product asks for (G3), kept for one case's read. | rejected |
| A3 A case pins #452's order of the handlers, with a preload that signals the daemon as `daemon.json` lands | The preload wraps `fs.renameSync`; a daemon that wrote `daemon.json` by another call would not be signalled, and the case would pass without testing the order. | chosen: G4 told the two orders apart 10 of 10 each way. Without a case, moving the handlers back fails no case but a flaky one under load. The phase shows the case red against the old order, which also shows that the preload still reaches the write. |
| A4 Leave #452's order unpinned, as #452 did | A later edit that moves the handlers after `writeDiscovery` passes every run that does not meet the window. | rejected |
| A5 The daemon signals itself under a variable of the environment that a case sets | Product code that only a case uses, read by every start of the daemon. | rejected |
| A6 The suite's launcher sets `TMPDIR` to a folder whose name ends in `.noindex`, so no Mac's setting matters | Every case's folder moves under a longer path, and the daemon's sockets in a run folder have a limit of 104 bytes on macOS. The launcher is the suite's harness, which #535 and #491 of this release also change. | rejected: the issue asks what a Mac excludes from indexing, and this changes the harness for every case; it is named in *What the daemon could do beyond the issue* |
| A7 #448: measure before the rule (*Scope* item 3) | The worktree's indexed folder is indexed later than its files are written, and the comparison shows little; the phase confirms with `mdfind` that Spotlight indexed the folder before it reads the times. | chosen: `docs/roadmap.md` *Releases and the tracker* holds that the load is not a cause until a run shows it, and the gate of 2026-11-29 that passed after the exclusion also ran at a fifth of the load. |
| A8 #448: write the rule on the issue's reading alone | The rule names a cause no run showed; where the cause was the load, a Mac set by the rule still fails the cases. | rejected |
| A9 #448: set each case's bound from what it waits for, with no measurement | Item 2 of #448's *Done when* stays unread when one phase can answer it. | rejected, except where Q1 does not show indexing (*Scope* item 5) |
| A10 #443 and #444 close on the counts of G6, with no change | A failure of their cases after the dated read breaks the count; H1 then gives `Part of #N`. | chosen: #452 made the change their items ask (G7), and 32 broad gates ran them since with no failure reported. |
| A11 How the case of *Scope* item 2 hands the preload to the daemon it starts, by an option of the file's `startDaemon` or by a spawn of its own | | left to the build: the helper is the file's own, and no other file calls it. |
| A12 How the wait of *Scope* item 1 is bounded, by the file's `eventually` and its default or by a bound of its own | | left to the build: the bound is the case's, and nothing outside the case reads it. |
| A13 How each case of *Scope* item 5 sets its bound from what it waits for | | left to the build: each bound is its case's, and the comment the case carries names what it waits for. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 2 (#441, #563) | From `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts`, the file alone, as `docs/testing.md` *The runs of a work item* has a phase run a built-app file whose change does not reach what the app is built from; its suite is `pnpm --filter @owlery/desktop run test:app`, which the broad gate runs. `pnpm run typecheck`, and from the repository's top `node apps/desktop/scripts/tests-reading.mjs <paths>` for the paths the phase changed. The case of *Scope* item 2 is the run on the real path of S2: the built daemon, started as the app starts it, with the preload as the one stand-in for the moment of the signal; shown red with the two `process.on` lines of `src/daemon/main.ts` moved after `writeDiscovery`, then put back. S1: the file run once with a probe preload that holds the `listening on` write, against the old read and against the new wait, and once more beside a load the phase starts and stops, at most twice, as #563's second item asks; the times and the load in the phase record. | `f931c45d` |
| 2 | nothing | *Scope* item 3, and for each file of G8 *Scope* item 4 or 5 (#448) | The measurement of *Scope* item 3, from `apps/desktop`, each file with `TMPDIR` set to the indexed folder and to the `.noindex` folder in turn: `node scripts/test-in-electron.mjs test/worktree-setup.test.ts`, `node scripts/test-in-electron.mjs test/daemon-word-questions.test.ts` and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts`. These runs are the run on the real path of S3. Their suites are `pnpm --filter @owlery/desktop run test:unit` for the `process` and `pty` files and `pnpm --filter @owlery/desktop run test:app` for the `app` file, which the broad gate runs. Where *Scope* item 5 changes a case, the file runs again alone, `pnpm run typecheck` runs, and from the repository's top `node apps/desktop/scripts/tests-reading.mjs <paths>` lists what reads the paths. `git status` shows both folders gone at the phase's end. | `f51bd587` |

## Overlap with the release

Read on 2026-12-01 from each item's branch at `origin`, and from the frames committed there.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #564 `refactor/564-importers-and-comments-still-name-the-old-paths` | `apps/desktop/test/daemon-word-questions.test.ts` imports `../src/daemon/chain`, `../src/daemon/decision-record` and `../src/shared/protocol`, which #564 re-points to the declaring modules. This work changes that file only under *Scope* item 5, inside a case. | #564 | Its change reaches every importer and is under way; this work's change there, if any, is a bound inside one case, which merges over the new imports with no conflict. |
| #535 `fix/535-a-load-flake-reruns-the-whole-broad-gate` | Both add a rule at the end of `docs/testing.md` *The runs of a work item* and of `docs/testing.ko.md` *작업 하나가 거치는 실행*. #535 also changes the bullet of `docs/roadmap.md` *Releases and the tracker* that sends each failed gate run to its case's issue, which the counts of G6 read. | #441 (this work) | The smaller change merges first. Both adds append, so the settle writes them in merge order with no conflict. H1 already reads the failures that #535's notes above a run block will hold, so the counts read the same after either order. |

#570, #546, #491, #553, #529/#541 and #572 change no file this work changes and no rule or fact it reads. #496 changes what a start of the built app in the background holds and the words of the harness's wait in `apps/desktop/test/built-app.ts`, which this work does not change. The counts of G6 were read at commits before it, and its change does not undo a run that passed, so it does not meet this work either.

## Operational impact

None. No dependency, variable of the environment or format changes, and this pull request carries no version move. A Mac that runs the suite is asked by the rule of `## Rule changes`, where it stands, to keep `/private/var/folders` out of Spotlight's index; the owner's Mac held that setting on 2026-12-01 (`frame/design.md` G9).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. *Scope* 1 and 2 hold #441, A10's counts hold #443 and #444, and *Scope* 3 to 5 with Q1 hold #448; H1 gives each issue's `Closes` reading for `pr.md`. #563, which H1 names as met by *Scope* 1, is taken into release 0.3.2 and this work item, so `pr.md` carries `Closes #563` where its reading holds. | The frame at `fed5b72b`, read against `gh issue view` of 441, 443, 444, 448 and 563 on 2026-12-01 | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, of the AgenticSeal plugin 0.45.0; `docs/roadmap.md` *Releases and the tracker*, on an issue a release takes on later |
| 2026-12-02 | Phase 2's measurement shows Spotlight's indexing as the cause for none of #448's three files, so `## Rule changes` comes out of the frame, as Q1's row has it. Of #448's cases, the copyIncluded case of `worktree-setup.test.ts` takes a bound set from what it waits for (`f51bd587`). The question case of `daemon-word-questions.test.ts` failed at `acceecb3` before any bound it has, with no message recorded, and the theme-controls case has a candidate cause, the window's `blur` ending the draw hold, shown by a probe and not in the gate; neither gets a bound. Each is filed as an issue of its own, #627 and #626, in *hardening*, and `pr.md` carries `Part of #448` for #448, naming them, instead of `Closes #448`. The release's other items are not held for two causes no run has shown yet. | Phase 2's record `trail/phases/phase-2.md` at `e42f47a0`: 18 timed runs, the blur probe, and the read of the question case's waits at `acceecb3`; #448's *Done when* item 1, "The cause of each is named with a run that shows it, or the case's bound is set from what it waits for", met for one of its cases | `docs/roadmap.md` *Releases and the tracker* (a pull request closes an issue only where it meets every item of its *Done when*) and *A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause*; this frame's Q1 row and H1 |
