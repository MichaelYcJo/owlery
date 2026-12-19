# Implementation Plan: the built-app files run only at the owner's display scale (#1445)

## Technical context

The tree as read at `05ad7b51a`.

- `apps/desktop/test/built-app.ts` *BuiltApp.start*, the one start of the built app in the suite (`frame/design.md` G4), and its size (G8).
- `apps/desktop/test/slowed-page.ts`, the precedent for a run's variable that the start reads (G9).
- `docs/testing.md` *`check` on GitHub* and its `.ko.md` edition, *GitHub의 `check`*, which take the rule (`frame/design.md` `## Rule changes`).
- The structural assumptions: the switch sets the page's scale on a display of either scale (G1), and the runner draws at one pixel to the point (G3).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Every start of the built app passes `--force-device-scale-factor` with one scale, 1 unless `OWLERY_TEST_SCALE` names another (H1), read by a module of its own (*Scope* items 1 and 2) | A case that holds only at two pixels to the point is no longer run at two by any run that sets no variable. This covers a product defect that a Retina display alone shows, such as a scroll position that lands on half a pixel. | chosen: it removes what produces the difference (G5). Each gate and the hosted run then draw the same page, and the class of case that #1416 was fails at the gate on the day it is written (G6). It adds no run. The value 1 is the runner's own scale (G3), so the hosted run's drawing, its times and the `slowdowns` job's comparison with earlier runs stay as they were. A run that reads the page at two sets the variable. |
| Keep the start as it is and change each case that reads within a device pixel to read from boxes, as #1416 did for `dialog-foot.test.ts` | The next such case passes every gate on a Mac at two and fails first on the release's hosted run, as #1377's did. Nothing bounds the class, since no run shows the case red before the release. | rejected: it fixes the symptom one case at a time, where the producer stands in the repository (G5). |
| The issue's design: keep the display's scale by default, let a variable start the app at one pixel to the point, and have `docs/testing.md` ask a phase to run its changed built-app files once more at that scale | Two gates of one tree on one Mac still disagree when the attached display changes (G1, G2). A file the phase did not change, whose read a change of the window moved by half a point, is not run at one. Each phase pays one more run of each changed built-app file, for 2 of the 7 failed hosted jobs (G6). | rejected: it keeps the difference and adds a recurring run to catch part of it. A person may still choose it (`questions.md` Q1). |
| Every start passes 2, the scale of a Retina display | The runner rasters four times the pixels on a machine whose `app` job already takes 8.5 to 11 minutes (G7), within a five-job macOS limit shared with every other run (`docs/testing.md` *`check` on GitHub*). The `slowdowns` job compares each file with earlier runs at one, so the first run at two reports files as slower. No run shows the runner's time at two before the change. | rejected: it moves the slower machine, where pinning at one moves only the Mac, whose scale already varies (G1, G2). |
| The gate runs the built-app layer twice, once at each scale | The built-app layer took 509.8 s of wall time on the runner (run 49895042758, attempt 5, `executed` from its log), and about as long again would be added to every first gate on the Mac. | rejected: it doubles the heaviest layer of every work item's first gate to cover a class that G6 counts at 2 of 7 hosted failures. |
| The scale's reading stands inside `apps/desktop/test/built-app.ts`, beside the start | The file answers for starting and driving the app (G4, G8). A run's variable read there puts a second subject in it. | rejected: a new subject stands in a module of its own (`docs/architecture.md` *Overall layout*), as `OWLERY_TEST_SLOW` does (G9). The start keeps the one call that wires the scale in. |
| The measurement runs, the screenshot run and a start with `keepBackground` take the pin too (*Scope* item 2) | A memory measurement taken without the variable reads less GPU memory than a person's Retina display costs. | chosen: a measurement then reads one scale whatever display is attached, where `measurements/diff-view.md` and `measurements/memory.md` differed by display (G2), and its row already records the scale (G10). A measurement that wants a Retina display's cost sets `OWLERY_TEST_SCALE=2`. A shot keeps the window's size in pixels at any scale (G10). |
| Add `apps/desktop/test/page-scale.ts` to the `screenshots` entry of `Check inputs` | Each later change of the module takes the screenshot run of every view in a work item that changes no view. | rejected: that entry selects what a view's drawing is made from, so that a work item that changes a view takes its shots. The scale is the same for every view, a shot keeps the window's size in pixels (G10), and this work item changes no view. |
| Where the switch stands among the start's arguments, the wording of the refusal beyond the variable and the value H1 names, how the app case gives the variable to its start, and the docstring's wording | None: no reader outside the build reads them. | left to the build: no other person, program or later phase reads any of them. The cases of H2 and the page's `devicePixelRatio` hold the result whichever way is taken. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The suite's app always draws at one pixel to the point unless a run asks for another scale, and the testing document says so. *Scope* items 1 to 4; H1 and H2; U1 to U6. | In `apps/desktop`: `pnpm run typecheck`. `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` from the repository's top, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list>)` in `apps/desktop` over the files it printed. Every built-app file, `file-sizes.test.ts` and `citations.test.ts` are among them. This is the run on the real path of U1 and U5 on the owner's Mac. `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts` once, since the phase adds a built-app case. `OWLERY_TEST_SCALE=2 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts`, the run on the real path of the issue's first *Done when* item and of U2: an existing file at another scale by the variable. The `seen red` and mutation claims of U1 and U2 as `frame/design.md` states them. The documents' leg, which reads the rule's check line, is the broad gate's. **The orchestrator's**, since it needs a platform the build's machine lacks, the hosted runner's display (G3): the run on the real path of U6, through a draft pull request into `main` from this branch, as `docs/testing.md` *`check` on GitHub* states. It reads the `app` job's result and the cases of `page-scale.test.ts` in its log. **Bound: 45 minutes** from the draft's opening. The stages are the `changes` job (about 1 minute), one attempt that no runner takes (15 minutes, G7), `rerun-unstarted.yml`'s rerun starting (up to 6 minutes, G7), and the `app` job (8.5 to 11 minutes, G7), with the rest as margin. The limits outside the repository are GitHub's acquisition of macOS runners, which on 2026-12-18 took no runner for two of four jobs, each such attempt costing 15 minutes, and the five macOS jobs at once of the repository's plan, shared with every other run. | e7f3c5e05 |

## Overlap with the release

On 2026-12-19 the branches of #1566, #1574, #1477, #1140 and #1436 each held only their `routing.md`, and no frame. The issues of #1566, #1574, #1477 and #1436 name other test files and the daemon's code, not `apps/desktop/test/built-app.ts` or `docs/testing.md`. #1140's issue names the broad gate's record, which `docs/testing.md` *The runs of a work item* describes, a section this work does not change. #139 and #1096, the release's features, name `decisions.md` and `docs/architecture.md`. None of these meets this work, as the issues read that day.

## Operational impact

A new variable of the suite alone, `OWLERY_TEST_SCALE` (`frame/design.md` H1). The app a person runs is unchanged. On a Retina display, the suite's runs, its measurement runs and its screenshot run now draw at one pixel to the point unless the variable names another scale.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
