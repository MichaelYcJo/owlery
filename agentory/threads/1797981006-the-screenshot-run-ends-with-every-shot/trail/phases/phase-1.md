# Phase 1: 1797981006-the-screenshot-run-ends-with-every-shot

## What this phase found

In the blocks below, `<scratch>` is the builder's scratch directory, and each command without a `cd` ran in `apps/desktop`.

**A second cause made the run fail, and the frame does not name it.** The first run of all three themes, at `7cbade7f1`, drew 570 shots and failed in the case of `LAST_VIEWS`, at Register's first `release-proposal-asked`, with "the window never showed both issues picked". The dialog "Open a release" asks two things at its opening: the first milestone's issues, and the plan that says what a hand-over's work item runs. `apps/desktop/src/renderer/release-dialog.ts#takeRelease` draws every row anew at each answer. It does not go through the hold that keeps a draw back while the mouse's button is down (`apps/desktop/src/renderer/press.ts`), which `apps/desktop/src/renderer/renderer.ts` gives the daemon's lists. A box of a pick that leaves the page between the press and the release gets no click.

- A probe held the button on the first pick for 2.5 s while the plan's answer was drawn 2 s late. Each of the six openings lost the pick. With the wait below in place, the same probe lost none. That this is what the failed run met is inferred: the run's message names no lost press for the last click, and it does not say what the first click met.
- This is a gap of the frame, and the build filled it: `apps/desktop/test/screenshots-release.ts#opened` now waits for both answers before it picks. The grounds are S3 of `frame/design.md`, which needs every shot, and its *Scope* item 4, by which a view waits for what it shows. The round and phase 2's crafter read the result.
- The window's defect stays: a person's press in that dialog is lost the same way. `frame/design.md` *Scope* leaves the window out, so the build changed nothing there, and `gaps.md` *Not done* holds it.

**The run names its folder after a failure too.** `frame/design.md` *Data & interfaces* says that the line which names the folder stays as it is. Its words stay. It is now written at the end of the run's cases whenever a shot was written, and before it was written only where every shot was. The grounds are S5, where the files written before a failure stay, and H2, where a run of one theme's case alone runs no last case. A run named to one case with `-t` would otherwise write files into a folder it never names.

**Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:**

- `apps/desktop/test/screenshots-kept.ts#askedUntilKept` takes what the view asked for, in words, and a function that makes one request and gives what the window then says. The dialog clears the answer before at each press, so the view reads one press's answer and never the last one's.
- The cases share what they wrote as a list of each file's size and hash in the group's body, and no longer keep the bytes of every shot in memory.
- `apps/desktop/test/screenshots.ts#drawingCases` gives the cases with their titles and shots, and `drawingLimit` gives a case's limit, so `apps/desktop/test/screenshot-command.test.ts` holds H1 and H2 with no app.
- The skipping of S5 stands in two hooks of `apps/desktop/test/screenshots.test.ts` and not in a function, so the run with a view broken by hand holds it.
- The comments changed because they stated the one case, its limit or the two requests: the head of `apps/desktop/test/screenshots.test.ts`, the comment over its former case, the head of `apps/desktop/test/screenshot-command.test.ts`, and the two views' comments in `apps/desktop/test/screenshots-adoptions.ts`.

**H1 and `apps/desktop/scripts/derive-limits.mjs`.** The command reads a case's limit from the record of a run and not from the source, so a computed limit reads as a written one. It takes the limit most cases of a layer had in a run as that layer's own. In the record of a run of this file alone with all three themes, that is the themes' limit, so the command prints the longest theme as the layer `app`'s. The record of a run of this file alone read the same way before this phase, when its one case had 300 s. In the record of a run of the whole suite the screenshot cases are skipped and few, and their limit is not the layer's. No change was made there.

**For phase 2.** Where a measured run takes more than half of a limit, `SHOT_MS` of `apps/desktop/test/screenshots.ts` is the one constant to raise. One theme's case runs alone with `-t <the theme's name>`, and the run then names its folder.

The suite's commands, run at `b93f22d25`:

```
node scripts/test-in-electron.mjs <the files `tests-reading.mjs` lists for the phase's paths> test/limits.test.ts test/screenshots-folder.test.ts
      Tests  117 passed | 3 skipped (120)
```

```
OWLERY_SCREENSHOT_THEMES=all OWLERY_CASE_TIMES=<scratch>/all2-times.json OWLERY_SCREENSHOT_DIR=<scratch>/all2-shots pnpm run screenshots
582 screenshots in <scratch>/all2-shots
```

```
OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch>/slow-times.json OWLERY_SCREENSHOT_DIR=<scratch>/slow-shots pnpm run screenshots
194 screenshots in <scratch>/slow-shots
```

The times those two runs recorded, for `frame/questions.md` Q1 and Q2, while other agents used the machine:

| Case | All three themes, load 13.6 to 9.3 | One slowed theme, load 9.8 to 9.2 | Limit |
|---|---|---|---|
| Night watch | 180.4 s | 453.1 s | 1,000 s |
| Register | 173.9 s | not asked for | 1,000 s |
| Desk | 177.1 s | not asked for | 1,000 s |
| `LAST_VIEWS` | 17.6 s | 20.2 s | 150 s and 90 s |

S5, with the wait of the view `drafts` broken by hand, all three themes asked for, exit 1:

```
OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/broken-shots pnpm run screenshots
      Tests  1 failed | 4 skipped (5)
```

S6, a name that is no theme's, with `OWLERY_SCREENSHOTS`, exit 1, and without it, exit 0:

```
OWLERY_SCREENSHOT_THEMES=letter pnpm run screenshots
Error: OWLERY_SCREENSHOT_THEMES names letter, and the themes are night-watch, register, desk, or all
```

```
OWLERY_SCREENSHOT_THEMES=letter node scripts/test-in-electron.mjs test/screenshots.test.ts
      Tests  3 skipped (3)
```

S1 in the built app, by a probe that drew the two views alone, asked for the second appearance's search 59.4 s after GitHub's answer, and then asked once more:

```
OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch
PROBE the search of GitHub: the view asked 1: 59403 ms after the new answer: kept
PROBE the search of GitHub: one request more, 60101 ms after the new answer: new
```

The new cases of `apps/desktop/test/screenshot-command.test.ts` were seen red on four breaks of `askedUntilKept`: the first answer never taken, no second request, a refusal let through, and a second new answer let through.

```
agentic mutate test/screenshots-kept.ts --replace "if ((await answered()).kept) return;" "await answered();" --replace "if ((await answered()).kept) return;" "return void (await answered());" --replace "if (said.refused) throw" "if (false) throw" --replace "if (!second.kept) throw" "if (false) throw" --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" --out <scratch>/mut-kept
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.2s)
```

They were seen red on four breaks of `drawingCases` and `drawingLimit` too: a theme's case that also draws `LAST_VIEWS`, a limit that follows no count, a title that names no theme, and a last title that names one.

```
agentic mutate test/screenshots.ts --replace "shot.theme === theme && !last(shot)" "shot.theme === theme" --replace "CASE_MS + count * SHOT_MS" "CASE_MS + 188 * SHOT_MS" --replace "of the theme ${theme}`" "of a theme`" --replace "in each appearance of every theme it was asked for\"" "in each appearance of every theme, desk among them\"" --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts" --out <scratch>/mut-shots
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.8s)
```
