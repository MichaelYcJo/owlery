# Implementation Plan: the built-app layer times out while the Mac's display is off with its lid closed (#496)

## Technical context

The tree as read at `f48cf93d`.

- `apps/desktop/src/main/background.ts`: what the main process decides from a start in the background. *Scope* item 2 adds to it what such a start sets so its page draws with the displays off. The setter of background throttling at each load that it describes stands in the tree (`frame/design.md` G4).
- `apps/desktop/src/main/main.ts`: reads the start in the background once at its top and creates the window. No switch of Chromium and no power save blocker stand in `apps/desktop/src` (G5).
- `apps/desktop/test/built-app.ts`: every start of the app the suite makes, with `OWLERY_BACKGROUND=1` unless the caller keeps a person's start (G6), and the wait on what the window shows, whose failure names nothing of the page's drawing (G7).
- `apps/desktop/test/background.test.ts`: the cases of the layer `logic` on `apps/desktop/src/main/background.ts`.
- `apps/desktop/scripts/test-in-electron.mjs` and `apps/desktop/test/app-build.ts`: the launcher of every run and the global setup of the `app` project, the two places phase 3 may print its line.
- The state the issue names cannot be made by an agent: the lid was open as the frame was written (G3), and a closed lid without an assertion against system sleep sleeps the Mac (G2).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A start in the background switches off Chromium's backgrounding of a hidden or occluded window's renderer (`disable-renderer-backgrounding`, `disable-backgrounding-occluded-windows`), the throttling of its timers (`disable-background-timer-throttling`), and holds the app against suspension (`powerSaveBlocker` with `prevent-app-suspension`), all at once | One of them, or none, is what dark wake needed, and the set carries a switch that changes nothing; or dark wake stops the page's frames by a cause none of them touches, such as a compositor with no display to pace it, which the run on the real path then shows through H1 | chosen: the issue's reading is that the page draws no frame with the display off, and #164's setter of throttling alone did not hold in dark wake (G4). Each candidate costs nothing in a start a person does not make, and each run that could tell them apart needs the lid closed, which comes once a night (G3), so the frame takes the whole set in one run and leaves its narrowing to an issue where the set holds |
| Find the one switch that suffices, by one run with the lid closed for each | Each run waits for a night; four candidates cost four nights before the gate can pass with the lid closed, while every overnight work item stalls at its gate | rejected |
| Also drive the page's frames with no display to pace them (`disable-gpu-vsync`, `disable-frame-rate-limit`) | With the display on, each of the three apps a run holds at once draws as fast as it can, and the load that already fails timed cases (#535) rises in every run, not only in dark wake | rejected: it stays the next step of Q3's answer `no`, weighed then against that cost |
| Put the switches on the harness's command line in `apps/desktop/test/built-app.ts` instead of in the app | The hold against suspension is a call of the main process that no switch makes; the package's verification and an agent's start (G6) would draw with the display off no more than before; and two places would decide what a start in the background is | rejected: the issue names the harness's files "such as", and the harness keeps starting every case's app as a start in the background, which now carries the change |
| Keep the display awake through the lid: the daemon's `caffeinate -d` hold, or `caffeinate -u` at each case | With the lid closed macOS turns the display off 10 s after each wake whatever an assertion asks (G1); the hold stands in the tree already and the timeouts came with it | rejected: the structure that holds the display is kept for the lid open, and its premise, that a hold keeps the display on, does not hold with the lid closed (G1) |
| Replace the waits on what the window shows with waits on state that needs no frame | A built-app case reads the window as a person sees it (`docs/testing.md` *The layers*); a case that reads the page's state with no drawn frame stops showing that a person sees it, and every built-app file would be rewritten for one machine's state | rejected |
| Draw the page offscreen in a start in the background (`webPreferences.offscreen`) | The window is no longer the one a person's start shows: no window on screen at opacity 0, input through another path, and captures of another renderer, so the cases would check another app than the one that ships | rejected |
| Skip the built-app leg while the lid is closed | A gate that passes without its built-app files lets a broken case of them reach the base, and the inspection reads a gate that ran them | rejected: the issue asks for a line before the leg where nothing draws (*Scope* item 6) |
| The reading of the page's drawing state in a module of its own, `apps/desktop/test/page-drawing.ts`, beside the harness in `apps/desktop/test/built-app.ts` | One more file a reader opens to see a wait's words | chosen: the reading is one judgment of its own, what state the page was drawing in, and its words are held by a case of the layer `logic` that starts no app (`docs/architecture.md` *Overall layout*) |
| The reading written into the harness's wait in `apps/desktop/test/built-app.ts` | The harness answers for starting and driving the app; a second subject grows it, and its words are held only by cases that start an app | rejected |
| What a start in the background sets, added to `apps/desktop/src/main/background.ts` | None: it is the file whose subject is what the main process decides from a start in the background | chosen: the same subject, so no module of its own is owed |
| The line of phase 3 printed by the launcher, `apps/desktop/scripts/test-in-electron.mjs`, or by the global setup of the `app` project, `apps/desktop/test/app-build.ts` | A run that selects no built-app file prints it in the launcher where its words are not read to select files; a reader sees it either way before the leg | left to the build: the person reads one line before the leg in the gate's output and in `pnpm run test:app` alike from either place, and no program reads it |
| The window's creation options also carry `backgroundThrottling: false` for a start in the background, beside the setter at each load | None that a reader meets: the setter at each load stays (*Scope* item 3), so the page draws from its first load either way | left to the build: no person, program or later phase reads where the option is set, while S1 reads the result |
| How the reading of a frame is bounded where the page's timers run late, and the bound's length | A page whose timers are throttled answers late; a bound kept by the harness's process holds either way | left to the build: H1 fixes the two facts and their place, and no reader reads the bound's value |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 5 (the rule on `docs/testing.md` and its Korean edition); H1 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/page-drawing.test.ts`; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app`, since every built-app file imports the harness. Run on the real path for S5: the built-app case of *Scope* item 1 starts the built app in the background with the display on, lets a wait on an expression that never holds reach a short bound, and reads its failure's words in that run | |
| 2 | H1 | *Scope* items 2, 3, 4 and 5 (the rule on `docs/architecture.md` and its Korean edition) | In `apps/desktop`: `node scripts/test-in-electron.mjs test/background.test.ts`; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app` (S2), then `pmset -g assertions` once that batch has ended (S7). Run on the real path for the issue's *Done when* 1 and 2 (S1): `caffeinate -s -i env OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` on AC power with the lid closed and the display off, its start and end read against `pmset -g log`. That run needs a state of the machine the build's machine lacks while its lid is open, and no agent can close the lid, so the orchestrator takes it as `frame/questions.md` Q1 states. A failure of it is read through H1's words, which answer Q3 | |
| 3 | H1, and Q3 answered `no` | *Scope* item 6; H2. Built only where Q3 is answered `no`; where Q3 is answered `yes`, the orchestrator writes in *Judgments of the run* that the phase is not built, citing S1's run | In `apps/desktop`: the command of the case that holds the line, `node scripts/test-in-electron.mjs test/<its file>`; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app`. Run on the real path for S8: `node scripts/gate.mjs` from the repository's top with the lid closed and the display off, whose output holds the line before the first built-app file; the same state as phase 2's run, which the orchestrator takes as Q1 states | |

## Overlap with the release

Read on 2026-12-01 from each item's issue and from `git diff origin/release/v0.3.2...origin/<branch>`: the branches of #570 and #564 held their frames, and the others held their routing alone. #570, #546, #491, #553, #529 and #541, and #572 change no file this work changes and no rule, check or fact it reads. #535 changes `scripts/gate.mjs`, which this work leaves unchanged in every phase (*Scope* item 6).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #441, #443, #444, #448 (`test/441-443-444-448-flaky-cases-under-load`) | Both change `apps/desktop/test/built-app.ts`: #444 its stop path and the bound of an app's end, this work its wait's failure. #444's cause reads how much CPU the main process of an app started in the background gets (G10), which this work's hold against suspension may change. | #441, #443, #444, #448 | That item verifies and closes cases mostly fixed already, so it is likely cleared first, while this work waits for a night with the lid closed (Q1). This work merges the base before its gate and runs the built-app batch then anyway, so the textual merge of the harness and any change in #444's cases' times fall inside rounds it spends. |
| #564 (`refactor/564-importers-and-comments-still-name-the-old-paths`) | #564 adds a check that reads every citation of a unit across `apps/desktop/src` and `apps/desktop/test`, and every import's module; this work adds a module, its imports and comments that cite units. | #564 | #564 is further along and is ordered before this work in the milestone. Each import this work writes names the declaring module, so its build meets the citations' check in the rounds it runs after merging the base, which it spends anyway. |

## Operational impact

None: no migration, no new environment variable, no new dependency, and no version move. A start in the background holds one more assertion of the system for its life (S7).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
