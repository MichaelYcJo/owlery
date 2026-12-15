# Phase 4: 1797234241-nothing-shows-at-a-glance-which-account-has-room

## What this phase found

### The frame holds, but for where the view is joined to the others

The frame was read against the tree at `b7047796a` before the build, with its correction rows first. *Scope* item 8 holds: the view `usage` stands in `VIEWS` of `apps/desktop/test/screenshots.ts`, after `accounts-added`, its steps stand in the new file `apps/desktop/test/screenshots-usage.ts`, and the `screenshots` entry of `Check inputs` in `agentory/config.json` names that file. The comments of `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots.test.ts` that item 8 re-points were re-pointed in phase 3 (`trail/phases/phase-3.md` *Decisions*).

G9 counted 978 lines in `apps/desktop/test/screenshots-views.ts` at `cafde90f`. At `b7047796a` it held 997, after the merge of the release branch that brought #919's view. The views of `screenshots-edit.ts` and `screenshots-release.ts` are joined in `screenshots-views.ts` by an import, a call and two spreads, and the same four lines would have taken the file to 1,001, past the limit of `scripts/file-sizes.mjs`. So `apps/desktop/test/screenshots.test.ts` joins the view `usage` to the others, and `show` of `screenshots-views.ts` is typed over every view but `UsageView`, which adds one line, an import of that type. The file holds 998 lines. The frame names nowhere which file joins the view; no other program reads the joining, and the next work item that adds a view reads it in `screenshots.test.ts`'s opening comment. The reader is the round.

### Decisions

- **The shots committed are the view `usage` in each theme and appearance, and the views `accounts`, `accounts-adding` and `accounts-added` in Night watch's two appearances.** `docs/design.md` *A pull request that changes the window carries its screenshots* asks for each view the change changed, in Night watch's two appearances, and in each other theme that draws the changed part differently. The panel and the meter are drawn in each theme's fonts and tokens, so `usage` is taken in all three. Phase 3 took the usage lines and "Refresh usage" out of the Accounts dialog's rows, and the three views of the dialog draw the row of the scene's account; the part changed is an absence, which no theme draws differently, so Night watch's two shots stand for it. The meter stands in the sidebar of every view, and the view `usage` shows it, so no other view's shot is committed.
- **The case of `apps/desktop/test/screenshot-command.test.ts` that lists the files of a run counts 426 shots and names the two files of `usage` in Night watch.** It compares the list whole, so the new view changes it.

### What the shots showed

Each shot listed under `screenshots/` was opened and read against `docs/design.md` *Components and their states* as the operations of `frame/design.md` `## Rule changes` state the meter's row and the panel's. The panel stands above the meter in the form of a menu, the account in front, "Work", first with "In front", its age, its two windows with the time until each resets, a track and a share, its one pane and its work item's button, and no "Refresh usage", since that pane runs under it. System default follows with the sentence of an account that handed over no value and the twenty-two panes and one headless session of the scene that run under it, each work item a button, then the rule and "Accounts…". The meter in the foot reads `42%` with its track, drawn as an icon's button that is on. In the views of the Accounts dialog, the rows hold the name, the folder and the sign-in alone, and the buttons stand without "Refresh usage"; the meter in the foot stands empty, since the account in front on the inbox is System default, which holds no value.

### Seen red, and the mutation claims

The changed case of `apps/desktop/test/screenshot-command.test.ts` was seen red at the first run of the phase's set, before its list held the view's files: `AssertionError: expected [ …(142) ] to deeply equal [ …(140) ]`, then, with the names added, `expected [ …(426) ] to have a length of 420 but got 426`. A break of the unit it holds, the view's name taken out of `VIEWS`, shows it red again:

```
agentic mutate test/screenshots.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts --bail=1" --out "<scratch>/mutants-views" --replace '"accounts-added", "usage", "machine",' '"accounts-added", "machine",'
red: the cases failed against the mutation (exit 1) (1.7s)
```

The view's steps in `apps/desktop/test/screenshots-usage.ts` add behaviour the screenshot run alone reads, so the break of their press on the meter ran under that run, of Night watch alone. The mutant's file shows the run failing at the view's wait, "the window never showed the usage panel with Work first, in front, with its two windows and its pane, and no refresh":

```
agentic mutate test/screenshots-usage.ts --timeout 600 --cwd <root>/apps/desktop --tests "env OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots-mut node scripts/test-in-electron.mjs test/screenshots.test.ts --bail=1" --out "<scratch>/mutants-usage-view" --replace '        await app.click("#usage-meter");\n' ''
red: the cases failed against the mutation (exit 1) (287.4s)
```

The change touches no seam of the row `skills/verify/SKILL.md` *The narrow command still has to be able to fail* gives: it splits no module and removes, moves or narrows no behaviour a case held. The views of `screenshots-views.ts` stand as they stood, and the type of its `show` only leaves out the view it does not hold.

`<scratch>` is the crafter's scratch directory of this phase, outside the repository.

### The suite commands

This is the plan's last phase. Its set is the cases its plan row names and the test files it changed: `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/screenshots.test.ts`. `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only b7047796a da990d36e)` also printed `apps/desktop/test/citations.test.ts` and `apps/desktop/test/records-place-config.test.ts`, which the broad run reads, and which ran here with the others since they are cheap.

The runs and the last summary line each printed, in `apps/desktop`:

- `node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/file-sizes.test.ts test/citations.test.ts test/records-place-config.test.ts` at `2ed26eeea`, exit 0: `Test Files  4 passed (4)`.
- `pnpm run typecheck` at `2ed26eeea`, exit 0.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` at `da990d36e`, exit 1: `Test Files  1 failed (1)`, with `Test timed out in 300000ms`. The case writes each shot as it is taken, and it had written 329 of the 426 shots, Night watch's and Register's whole among them, when its limit of 300 s ended it.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=desk OWLERY_SCREENSHOT_DIR=<scratch>/shots-desk pnpm run screenshots` at `da990d36e`, which takes Night watch and Desk, exit 0: `Test Files  1 passed (1)`, and `284 screenshots in <scratch>/shots-desk`, its case in 268 s.

The shots of Night watch and Register committed come from the first run, and those of Desk from the second. The real path of S16, as the *Verified by* cell names it, is those runs: the view `usage` was captured in each theme and appearance, and the meter stands in the sidebar of each view opened.

A run of every theme no longer ends within the case's limit of 300 s: the second run took 268 s for two themes, so three take about 400 s. `gaps.md` names it for the orchestrator.

`agentory/config.json` holds no `Fast checks` key, so no fast check ran at this phase's close. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: the line that changed is `VIEWS`, which the run and `screenshot-command.test.ts` read through `shots`, and which the mutation run above shows held. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` names `apps/desktop/test/screenshots-views.ts`, 998 lines against 997 at the merge base: it still holds one subject, the ways of the run's views to the front and back, and its one new line is the type import above.
