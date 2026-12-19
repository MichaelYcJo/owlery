# Implementation Plan: a broad gate and a screenshot run in one worktree build its app at once

## Technical context

The tree as read at `a1a602a24`.

- `apps/desktop/scripts/test-in-electron.mjs`, the launcher: it makes a folder of the run's own in the system's temporary folder and removes it when the run ends, and hands vitest its environment (G4, H1).
- `apps/desktop/vitest.config.mts` and `apps/desktop/test/app-build.ts`: the project `app`'s global setup, which vitest runs at the run's start (G2, G5).
- `apps/desktop/build.mjs`: it builds into the folder its first argument names (G3), and stays as it is.
- `apps/desktop/test/built-app.ts`: `buildInto`, `buildApp`, and `BuiltApp`'s start, which hands Electron the app's folder (G6). It stands at 785 lines (G11).
- The readers of the worktree's `dist/` that G6 lists, and `apps/desktop/test/editor-candidates.ts` (G13).
- `apps/desktop/test/reach-guard.ts` and `apps/desktop/test/reach-guard-judgment.test.ts` (G10).
- `apps/desktop/src/main/main.ts` and `apps/desktop/src/main/daemon-files.ts`, which find the app's files beside the main script and start the daemon of an app started from a checkout from `<app folder>/dist/daemon.js`. They stay as they are (G9).

The structural assumptions stand in `frame/design.md` `## Grounding`: that both runs build one folder (G2), that a run uses its build from its start to its end (G5), that a folder outside the worktree reaches the packages through a link (G8), and that the app runs from any folder that holds `package.json` and `dist/` (G9).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Each run of the launcher builds its app into a folder of its own in the system's temporary folder, as H1 states, and every app, daemon and chain command of the run runs from that folder. | A reader of the worktree's `dist/` that the list of G6 does not name still reads `apps/desktop/dist`, which no run builds any more. That reader fails where the folder is absent or reads an old build where it stands. The reach guard refuses such a read where `dist/` stands (*Scope* item 5), the search of G6 prints no line at the phase's close, and the whole built-app layer runs in the phase. | chosen: it removes the producer of G7, the one folder each run uses for its whole length, rather than ordering the runs around it. It replaces the structure "one build per worktree, shared by every run". The premise of that structure was that a run is the only user of the worktree's build, and G1 shows that premise false. Two runs of one worktree keep running at once, and the build costs each run what it costs today, once a run. |
| Turns at the build: a hold of the worktree's `dist/` around `build.mjs` alone, so a second build waits for the first. | The second build still writes `dist/` while the first run's apps load it. The screenshot run starts its apps right after its build, and a gate builds at its start (G5), so a gate that starts while a screenshot run's apps run removes and rewrites `dist/bundle` under them. A daemon of that run then misses its role bundle or loads a half-written file, and a case fails for a reason no record names. | rejected |
| Turns for the run: a hold of the worktree's `dist/` from the project `app`'s global setup to its teardown. | Vitest runs that setup at the run's start and the teardown at its end (G5), so the second run waits for the first's whole run, about 7 minutes for a whole gate (`docs/testing.md` *The runs of a work item*: 444 s on 2026-12-07). It waits after the launcher has taken its slots (G4), so the slots it holds idle also delay other worktrees' runs. | rejected |
| A folder of each run's own inside the worktree, such as a git-ignored folder under `apps/desktop`, which reaches `node_modules` by walking up. | A run killed with `SIGKILL` leaves a build of about 4 MB in the worktree (`executed`: `du -sh` of the main checkout's `apps/desktop/dist` gave 4.2M), which nothing removes. The reach guard then needs a new exemption, and the tree carries a new ignored folder. | rejected |
| The run's folder holds the built files alone, and `BuiltApp` starts Electron with the main script's path. | The app then starts in a way no person's checkout starts it, where `pnpm start` runs `electron .` from a folder with `package.json`. A case could pass on a start that no person makes. | rejected |
| The run's folder reaches the packages through a copy of `apps/desktop/node_modules`, or through `NODE_PATH`. | A copy of the install for each run costs far more disk and time than the build it serves. `NODE_PATH` is read by no start a person makes, so a module the app resolves only through it would pass in the suite and fail from a checkout. | rejected |
| Where the run's environment names no app folder, the global setup builds into `apps/desktop/dist` as before. | A run started by other means, or a launcher of an older tree, builds the worktree's one folder again, and the collision of G1 comes back with no sentence that says why. | rejected: the global setup refuses instead (*Scope* item 2, row A5). |
| The name of the variable that hands the app folder from the launcher to vitest's processes, the module's units, and the name of the folder inside the run's folder. | | left to the build: the launcher and the suite's own code read them, both written in this one phase, and no other program reads them. H1 states what another program reads, the folder's place and what it holds. |
| Whether the editors' measurement keeps its own removal of its bundles at its run's end, now that they stand in the run's folder, which the launcher removes. | | left to the build: either way the bundles are gone when the run ends, and nothing reads them after it. The comment's reason, that the packager takes every file of `dist/`, changes either way (*Scope* item 4). |
| A reader of the worktree's `dist/` outside the list of G6, found during the build. | | left to the build: the search of G6 is a sample of the spellings in view. The builder points each further reader at the run's folder and names it in `trail/phases/phase-1.md` under `## What this phase found`, where the proofer reads it. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Each run of the desktop app's suite builds the app into a folder of its own and starts its apps, daemons and chain commands from there, so two runs in one worktree, a broad gate and a screenshot run among them, no longer write one `dist/`. *Scope* items 1 to 6; H1. | **Suites.** `pnpm run typecheck` in `apps/desktop`. The files `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` prints, run with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` in `apps/desktop`, `test/reach-guard-judgment.test.ts` and the launcher's cases among them. `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, since every built-app file starts its app from the run's folder now. **Absence.** From the repository's top, `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' -- apps/desktop/test` prints no line and exits 1. At `a1a602a24` it printed the 22 lines of G6 (`executed`), each in a file *Scope* items 3 and 4 change. **Done when item 2.** The case of row A2 in `apps/desktop/test/run-app.test.ts`, seen red with `agentic mutate` on the module's choice of folder, so that the build goes into `apps/desktop/dist`. **Done when item 1, on the real path.** In the worktree's `apps/desktop`, start `OWLERY_BACKGROUND=1 pnpm run test:app` and `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` at the same moment, once, after the phase's code is committed. Both exit 0, neither output holds `ENOTEMPTY`, and `apps/desktop/dist` is not made where it stood absent before the start, or keeps its listing and modification times where it stood. The crafter takes the run: it spawns no agent and needs no other platform. Its bound is 25 minutes. Its stages are the wait for the machine's slots, 6 of the Mac's 12 for `test:app` and 1 for the screenshot run, the two builds, `test:app`'s files (104.70 s on 2026-12-08), and the screenshot file (92.5 s into that run), with the screenshot run's wait for the machine's scene folder. Its time stands within limits outside the repository: the owner's Mac's 12 cores and the other worktrees' runs that hold slots or the scene folder at the time (G12). At the bound the crafter stops both runs by their process ids and writes the run as not done in `gaps.md`. | e741da272 |

The phase is one spawn's work and does not fall into parts that merge on their own: once the global setup builds into the run's folder, every reader of `dist/` must read that folder in the same commit, and the reach guard's exemption can go only after them.

## Overlap with the release

Read on 2026-12-19 with `git diff --stat origin/release/v0.12.0...origin/<branch>`. The branches of #604, #1587, #1609 and #1601 held their `routing.md` alone on that date, so their rows read the issue. The branches of #1605 and #239 held a committed frame, which was read.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #604, each gate's temporary folder | #604 gives each gate a temporary folder of its own and finds a gate's leftovers by the folder their arguments name. This work puts each run's app folder in the system's temporary folder, under `TMPDIR` where it is set (H1), so a gate's apps, daemons and chain commands name a folder under #604's in their arguments. Both may change `apps/desktop/scripts/test-in-electron.mjs`, where the launcher makes the run's folder, and `docs/testing.md` *The runs of a work item*. | #1607 | This work is one phase and fixes a gate that fails, and its diff is likely the smaller. Once it merges, #604's search for leftovers by folder finds the run's apps with no change of its own, and #604's build takes the launcher's folder as this work leaves it by merging the base. |

#1609, #1605, #1587, #1601 and #239 meet this work nowhere: they change the settle, the records dialog and the daemon's reading of the gates' failures. The frames of #1605 and #239 run the launcher and the built-app files and change neither, and none of the five issues asks to change the launcher, the suite's built-app helpers, the reach guard or `docs/testing.md` *The layers*.

## Operational impact

No deployer is touched: the work changes the desktop app's suite alone, adds no dependency and no environment variable a person sets, and changes nothing the packaged app holds. A person who keeps an app started with `pnpm start` open in a worktree no longer has its `dist/` rewritten by a run of the suite there.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
