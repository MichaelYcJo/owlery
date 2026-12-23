# Review round 2: 1797981006-the-screenshot-run-ends-with-every-shot

```aicd
target: d474f4d12, fixes c929c9b35..d474f4d12
```

## Findings

### 1. The wait for a page at rest gives up on a page that is slow and still draws

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-rest.ts:32`, `apps/desktop/test/screenshots-rest.ts:33`, `apps/desktop/test/screenshot-command.test.ts:358`
evidence: executed `node scripts/test-in-electron.mjs test/zz-slow-frame.test.ts`, the first row of `## Probes`; read `apps/desktop/test/built-app-presses.ts:130`, `apps/desktop/test/built-app-presses.ts:270`, `docs/testing.md:106`, `docs/testing.md:129`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is `atRest`, which round 1's finding 2 named too. S8 of `frame/design.md` has the run wait for a view at rest. The fix ends that wait at the first frame that takes longer than 2 s, though the wait's own bound is 30 s. `docs/testing.md` has every wait for a state take 30 s or longer, and has a bound stand above the longest time a case that did not hang took. The defect came with the fix, and round 1 proposed that form itself.

The harness's presses hold the same 2 s beside each frame, but they read again until their 30 s end. `atRest` does not read again, so one slow frame fails the theme and skips every later case. In the probe a page whose first frame came after 2.5 s, with every other after 16 ms, got "the page drew no frame in 2 s". No run of the fix pass met this, the one at a load of 34 included. The fix pass did meet a load of 47.

The form below passed the probe, and it gave up on a page that drew no frame at all.

```ts
// apps/desktop/test/screenshots-rest.ts, in `atRest`, in place of `frame`, `undrawn` and the later `began`
  const began = performance.now();
  const drawn = () => new Promise((done) => { const timer = setTimeout(() => done(false), ${String(FRAME_MS)}); requestAnimationFrame(() => { clearTimeout(timer); done(true); }); });
  const frame = async () => { while (!(await drawn())) if (performance.now() - began >= ${String(ms)}) return false; return true; };
  const undrawn = "the page drew no frame; it was given up on after ${String(ms)} ms";

// apps/desktop/test/screenshot-command.test.ts: the clock of `page` moves with each timer that runs out, or the loop never ends,
// the case of a page that draws no frame expects the new sentence, and a new case has one late frame followed by others give "".
```

```aicd
verdict: fixed 906f4d6b0
answer: Where a frame has not come in 2 s, `atRest` reads its clock and asks for the frame again until the bound of 30 s, and then says "the page drew no more frames"; a new case has late frames before the first one, during a motion and after the last one, and it and the changed case of a page that draws no more failed against the code before.
```

### 2. A pane that has printed its lines and not yet its prompt passes the wait for its lines

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots-rest.ts:56`, `apps/desktop/test/screenshot-command.test.ts:366`
evidence: executed `OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch` over `tabs-more`, the third and fourth rows of `## Probes`
regression: round-1#1
```

Why it matters: the unit is `PANES_PRINTED`, which the fix of round 1's finding 1 added. *Scope* item 4 of `frame/design.md` has each view with a terminal wait for the lines its pane prints. The comment of the constant says that the prompt is among them. The expression reads only the cursor's row, and the seventh line's end puts the cursor on row 7 before the prompt is printed.

A pane on screen for some time is safe, since the daemon sends all it printed in one piece. `tabs-more` opens new shells right before its shot, so its front pane prints while the wait reads it. With a pause of 1 s before the prompt, the run captured the view with the cursor at the start of row 7, and the prompt stood there 2.5 s later. Without that pause the gap is the time between two prints of one shell, so only a machine under load is likely to show it, as a shot without its last line.

With the condition below, the same pause gave the shot its prompt.

```ts
// apps/desktop/test/screenshots-rest.ts, at the end of PANES_PRINTED's condition
Math.round(parseFloat(cursor.top) / parseFloat(cursor.height)) >= 7 && parseFloat(cursor.left) > 0

// apps/desktop/test/screenshot-command.test.ts: the stand-in pane's style gains `left`, and a pane on row 7 with `left` "0px" is read as not printed
```

```aicd
verdict: fixed 098cf0784
answer: `PANES_PRINTED` also asks that the cursor stand behind the prompt on its row, and the case with a pane at the start of that row failed against the code before.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: no view is captured over an empty terminal. `takenAtRest` waits for `PANES_PRINTED` before every shot (`apps/desktop/test/screenshots-rest.ts:65`), and every view passes it. A screen that goes from one pane to another does not carry the old cursor over: `giveBack` writes the terminal's reset (`apps/desktop/src/renderer/view/stage.ts:302`), and `@xterm/xterm` moves its text area at that write. The reset is drawn a moment after the pane changes, and the view's own wait and the pointer's move stand between the two. A stage with no pane passes at once, and so does a pane that offers its resume. The wait cannot last for ever: it ends after 30 s and names the view. A later view that shows a setup's pane, which prints fewer than seven lines, would fail there and has to be exempted then.

The answer names three more views. Each now waits at the window for what only the daemon was asked before. `settings` presses the refresh, whose end follows the lists it brought (`apps/desktop/src/renderer/renderer.ts:615`). `machine-hold` waits for two heavy commands before it scrolls. `release-proposal-asked` waits for the count the status line says. No `logic` case holds these three. They are steps of the screenshot run, which only a built app can take, and the run fails where such a wait does not come. The build's delayed probe opened the window of each, and its record of the repeated run shows none of them changed after its shot.

```aicd
confirms: round-1#2
```
What holds: a view that does not come to rest fails with its name first and the page's sentence after it, with no program text (`apps/desktop/test/screenshots-rest.ts:67`), and a page that draws no frame is given up on. Finding 1 is that it is given up on too early.

```aicd
confirms: round-1#3
```
What holds: the loop reaches `capture` only inside `takenAtRest` (`apps/desktop/test/screenshots.test.ts:346`), and the case of `apps/desktop/test/screenshot-command.test.ts` holds the order of the lines, the rest and the capture, and that nothing is captured where the page does not rest.

```aicd
confirms: round-1#4
```
What holds: the comment of `SHOT_MS` names the 600 s of an agent's foreground call, and 2.5 s stands in the comment, in both editions of `docs/design.md` and in *Rule changes*.

What matched: the hidden scrollbars. `Emulation.setScrollbarsHidden` is called in `apps/desktop/test/screenshots.test.ts:339` and nowhere else, on that run's own app, so no other run and no person's window is reached. The app draws no scrollbar of its own: its style only hides the one of `#tabs`, and the terminal's is an element of the page, which the switch does not touch and `atRest` waits for. Where the system lays its bars over the page, the layout is the same with and without the switch. Where the system keeps them beside the page, the switch gives their width back to the content. The probe forced that setting: with the bars shown, the sidebar, the inbox's list and the dialogs each lost that width, and with them hidden none did. So a shot has one layout on both kinds of machine, and a person whose bars always stand sees narrower lists than the shot shows. The switch takes effect at the next layout, and the first view of the probe already had none.

What matched: the failed run at `summary`. Its cause stays unknown. The run first waited for another screenshot run to let go of the scene's folder, which is most of its 510 s. The case then failed in 30 s at its first view, whose wait none of the fixes changed. The scene waits at the daemon for both inspections before it loads the page anew, and the case that failed is past that. The window chooses the summary's work items once, from the first lists after a load (`apps/desktop/src/renderer/renderer.ts:486`), and later lists add only an inspection it had not read. So a wrong first choice stays wrong, and a longer wait would not mend it. The page had opened on the summary, so it held at least one change then. What it said is not known, because the failure names what was awaited and not the sentence that stood there, and the picture the probe took is gone. A wait that adds `#summary-sentence` and the lines' marks to its failure would answer it the next time. The same view passed in the build's four other runs and in this round's two probes that drew it.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how each view is brought to the front, waited for and closed, and the fixes did not change it.

The line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` that is new:

- `unreached`, `ViewPage` of `apps/desktop/test/screenshots-rest.ts:59`: it is the type of what `takenAtRest` reads the page through, and the cases call that function with a stand-in of it.

The other three, `drawn.title`, `DrawingCase` and `SHOT_MS`, are those round 1 judged, and the fixes leave each reason standing.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Why one run of the build's probe never showed the summary | `apps/desktop/test/screenshots-views.ts:224` | the orchestrator, by the run of `frame/questions.md` Q1, and by an issue where it comes again |
| The time of each case of a run of three themes with nothing beside it | `frame/questions.md` Q1 | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck over the change | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| The two other themes under late answers | `apps/desktop/test/screenshots-views.ts` | the orchestrator, by the run of three themes, which takes them without a delay |

## Probes

`<scratch>` is the round's scratch directory. Each run was taken in a clone there at the target, in `apps/desktop`, beside other agents' runs. The clone is removed.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/zz-slow-frame.test.ts`, two cases of the layer `logic`: `atRest()` over a page whose first frame comes after 2.5 s and every other after 16 ms, and `PANES_PRINTED` over a pane with its cursor at the start of row 7 | The first gave "the page drew no frame in 2 s", and the second gave true. With both fixes in place, the first gave "" and the second false, and a third case, a page that draws no frame under a bound of 3 s, was given up on after 4 s. |
| `OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots2 node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch`, over `summary`, `settings`, `machine`, `machine-hold` and `release-number` in the dark appearance, the app started with `-AppleShowScrollBars Always`, reading each element's box with the scrollbars hidden, shown and hidden again, the page laid out anew before each read | Hidden: no element lost width to a bar. Shown: `repositories` did in every view, and `inbox-lines`, `machine-dialog`, `release-dialog` and `release-releases` where they stood, and 121 to 497 boxes moved. Hidden again: each box as at first. |
| The same run, over `tabs-more`, with `sleep 1` before the prompt in `test/fixtures/sample-pane.sh` | At the shot the cursor stood at 98 px from the top and 0 px from the left, and 2.5 s later at 84 px from the left, after the prompt. |
| The row above again, with finding 2's condition | The cursor stood at 84 px from the left at the shot. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/test/screenshots-views.ts`: 945 lines, past the guide of 800, and 930 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Four lines, judged under `## Confirmations` |
