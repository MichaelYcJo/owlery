# Phase 2: 1797602919-a-skipped-framer-reads-as-no-framer

## What this phase found

In this record `<root>` is the repository's top, and `<scratch>` is the scratch directory of this phase's builder, outside the repository.

**The frame holds, as its two correction rows correct it, with two *no*s.** The correction rows of `frame/plan.md` *Judgments of the run* were read first. Neither changes what phase 2 builds. The second puts `flex: 1` on a started place's button, and the shots show it. H1 stood at `bbb23fff6` as `frame/design.md` *Data & interfaces* gives it: the class `skipped` on `li.place` and on its `.state-icon`, the note "Skipped", the mark's words "<Role>: Skipped", and no `button.press` (`apps/desktop/src/renderer/shared.ts#approvalSection`, `apps/desktop/src/renderer/view/approval-line.ts`).

- **`frame/design.md` `## Removes`, its last row, and phase 1's record name the waits of three views, and a fourth wait stood on the old places.** The wait of the view `judged-direct` in `apps/desktop/test/screenshots-views.ts` read that the line holds the crafter's place alone (`ROLES_DRAWN === "crafter"`), so it could not pass after phase 1 either. *Scope* item 5 has the waits read the four places of each route's view, so the build rewrote that wait too, judged against *Scope* item 5 and S9.
- **The run the *Verified by* cell names cannot end with exit 0.** `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` asks, at `ea78aa2c5`, for 528 shots, 88 views in two appearances of three themes, under the one case of `apps/desktop/test/screenshots.test.ts`, whose limit is 300 s. Issue #1209 holds that limit, open, with #1273 merged into it. The build took three runs, each of which wrote the shots of the eight views of *Scope* item 5 in the themes named below before it ended at that limit. The run's other checks, after its last shot, were reached by none of them. `gaps.md` `## Not verified` holds that row.

**The waits each view's shot now stands behind.** `SKIPPED_DRAWN` reads H1 for each place of the view's line and gives the roles of the places drawn skipped. `FOUR_PLACES` reads that the line holds every role's place in its order. The views `view` and `finished` now wait for the framer's place skipped. `reviewed` waits for the framer's and the inspector's. `inspection-only` and `inspection-alone` wait for the framer's and the proofer's. `judged-direct` waits for the framer's, the proofer's and the inspector's. `frame` waits for no skipped place. Each of these views' work items but `frame`'s holds a routing whose `Planning` row reads `the session`, the row `apps/desktop/src/daemon/chain/routing.ts#routingText` writes unless it is told otherwise, so its framer's place is skipped. The comments of `apps/desktop/test/screenshots.ts` and `apps/desktop/test/screenshots-scene.ts` that list these views' places now name the skipped ones. The view `build` already waited for the four places and no skipped one is asked of it; *Scope* item 5 does not name it, and its wait is unchanged.

**The operations of `## Rule changes` on *A pull request that changes the window carries its screenshots*.** Each of the two operations of each edition stands in `docs/design.md` and `docs/design.ko.md` as its `to` states, and its `from` no longer stands there.

**The suites of the phase boundary.** `node apps/desktop/scripts/tests-reading.mjs` for the five paths the phase changed, run from `<root>`, printed six files: `apps/desktop/test/citations.test.ts`, `file-sizes.test.ts`, `screenshot-command.test.ts`, `screenshots.test.ts`, `tests-reading.test.ts` and `themes.test.ts`. The plan's last phase owes the one its row names, `test/screenshot-command.test.ts`; the build ran all six in one command at `ea78aa2c5`, in `apps/desktop`. `test/screenshots.test.ts` starts no app without `OWLERY_SCREENSHOTS` and was skipped there:

```
node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/screenshot-command.test.ts test/screenshots.test.ts test/tests-reading.test.ts test/themes.test.ts
      Tests  59 passed | 1 skipped (60)
```

`pnpm run typecheck` in `apps/desktop` exited 0 at the same commit. `agentory/config.json` declares no `Fast checks` key, so no such run was taken. The phase changes no path the built app is built from, so it owes no batch of the built-app files.

**The runs on the real path, at `ea78aa2c5`, in `apps/desktop`.** Each wrote into a folder of `<scratch>` named by `OWLERY_SCREENSHOT_DIR`, and each exited 1 with `Error: Test timed out in 300000ms.`:

- `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` wrote 291 files: every view in Night watch's two appearances and in Register's dark, and in Register's light up to the view `reviewed`.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=register pnpm run screenshots` wrote 335 files, Register's light up to past the view `frame`.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=desk pnpm run screenshots` wrote 341 files, Desk's light up to past the view `frame`.

Every wait of the eight views passed in each theme and appearance whose shot was written. The 48 shots in `screenshots/` of the work item's directory are the eight views in two appearances of each theme: Night watch's from the first run, Register's from the second and Desk's from the third. The build read `night-watch-dark-reviewed.png`, `night-watch-light-view.png`, `register-dark-judged-direct.png` and `desk-light-inspection-alone.png`: each line holds the four places, with the skipped ones marked with the dash, or the struck box in Register, and noted "Skipped".

**Mutation claims of the waits the phase adds.** In `apps/desktop/test/screenshots-views.ts`: `SKIPPED_DRAWN` reading the class `no-agent` in place of `skipped`, its note check made "Not started", `FOUR_PLACES` made three places, and the view `reviewed`'s skipped roles made the inspector's alone. Mutants 1 to 3 failed at the view `view`'s wait, the first to read the line, and mutant 4 at the view `reviewed`'s, `the window never showed the view of Trim the log's timestamps, its approval line holding the four places after the words "Review only", the framer's and the inspector's skipped`:

```
agentic mutate apps/desktop/test/screenshots-views.ts --replace 'section.approval .place.skipped")].filter' 'section.approval .place.no-agent")].filter' --replace '?.textContent === "Skipped" && place.querySelector(".state-icon.skipped")' '?.textContent === "Not started" && place.querySelector(".state-icon.skipped")' --replace '=== "framer,crafter,proofer,inspector"`;' '=== "crafter,proofer,inspector"`;' --replace '${SKIPPED_DRAWN} === "framer,inspector"' '${SKIPPED_DRAWN} === "inspector"' --timeout 1200 --tests "env OWLERY_SCREENSHOT_DIR=<scratch>/mut-shots pnpm --filter @owlery/desktop run screenshots" --out "<scratch>/mutants-views-3"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (1278.3s)
```

**Mutation claims of the seam the waits read.** The waits read H1 as `apps/desktop/src/renderer/shared.ts#approvalSection` draws it. Both breaks failed the view `view`'s wait: a skipped place made a button in the view, which the wait's check of no `button.press` refuses, and a place drawn with no state's class, which `SKIPPED_DRAWN`'s selector does not find:

```
agentic mutate apps/desktop/src/renderer/shared.ts --replace 'if (pick === undefined || !placeStarted(place)) {' 'if (pick === undefined) {' --replace 'const element = item(`place ${place.state}`, head, note);' 'const element = item("place", head, note);' --timeout 1200 --tests "env OWLERY_SCREENSHOT_DIR=<scratch>/mut-shots pnpm --filter @owlery/desktop run screenshots" --out "<scratch>/mutants-shared-3"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (649.1s)
```

Two earlier calls of the same mutants ended with no verdict. The first wrote `OWLERY_SCREENSHOT_DIR=…` before the command, which `agentic mutate` runs with no shell. The second's baseline passed its bound of 420 s while it waited for other worktrees' runs to free the machine's slots.

`apps/desktop/test/slowed-page.test.ts`'s `ENOTEMPTY` of phase 1 did not arise: this phase ran no batch of the built-app files.
