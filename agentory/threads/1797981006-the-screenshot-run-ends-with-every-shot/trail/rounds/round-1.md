# Review round 1: 1797981006-the-screenshot-run-ends-with-every-shot

```aicd
target: c929c9b35 against origin/release/next
```

## Findings

### 1. Thirteen views can be captured with an empty terminal, since none waits for what its pane printed

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/screenshots-views.ts:247`, `apps/desktop/test/screenshots-views.ts:265`, `apps/desktop/test/screenshots-views.ts:432`, `apps/desktop/test/screenshots-views.ts:438`, `apps/desktop/test/screenshots-views.ts:443`, `apps/desktop/test/screenshots-views.ts:449`, `apps/desktop/test/screenshots-views.ts:455`, `apps/desktop/test/screenshots-views.ts:461`, `apps/desktop/test/screenshots-views.ts:466`, `apps/desktop/test/screenshots-views.ts:472`, `apps/desktop/test/screenshots-views.ts:476`, `apps/desktop/test/screenshots-views.ts:514`, `apps/desktop/test/screenshots-usage.ts`, `apps/desktop/test/screenshots-rest.ts`
evidence: executed `OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch` in a clone, with the edits of the first two rows of `## Probes`
```

Why it matters: S8 of `frame/design.md` promises that a view whose answer comes after its screen has opened is captured with that answer. The rule this work adds to `docs/design.md` says that each view waits for the daemon's answers. A pane that comes onto the stage takes an emptied terminal and asks the daemon for its output (`apps/desktop/src/renderer/stage.ts#take`). That output is written when it arrives. No wait of these views reads it. The view `view` waits only for the element `.xterm-scrollable-element`, which stands before the output does, and the others name no terminal at all.

The probe delayed each answer to a request, and each pane's output, by 1.2 s on its way into the window. It captured each view at rest and again 3 s later. In `view`, `parked`, `reviewed`, `inspection-only`, `inspection-alone`, `direct`, `judged-direct`, `frame`, `build`, `took`, `setup-failed`, `tabs` and `usage` the first capture shows a cursor in an empty terminal, and the second shows its eight lines. The run passes such a shot. The last case does not catch it either, since an empty terminal still gives bytes no other shot has.

Phase 2's probe could not show this. It compared a shot with one 300 ms later, and in both of its runs the output had come before the first of the two. The pause this work removes gave the output 300 ms more, so these views stand closer to the defect than before.

The list comes from the probe, which drew every view but those of `LAST_VIEWS`, in the dark appearance of Night watch. `tabs-more` and `pull-request-hotfix` also show a terminal and wait for no output. A later answer happened to cover them in the probe, so the fix pass owes them too. `resume` shows a pane that printed nothing, so this wait must not go there.

The terminal is drawn on a canvas, so its words are not in the page. Its text area follows the cursor (`_syncTextArea` of `@xterm/xterm`), and the scene's panes leave the cursor on their eighth line. With the expression below awaited, the same delay gave `view`, `parked`, `reviewed`, `build`, `setup-failed` and `tabs` their lines in the first capture, and the pairs then differed in the cursor alone.

```ts
// apps/desktop/test/screenshots-views.ts, beside SHEET_HEAD
/** Whether the pane in front holds what it printed: the daemon sends that after the terminal stands, and the terminal's text area follows the cursor, which the scene's panes leave under their first line. */
const PANE_PRINTED = `parseFloat(document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea")?.style.top || "0") > 0`;

// in the wait of each view named above, `parked` covering `usage`, and in those of `tabs-more` and `pull-request-hotfix`:
//   ... && ${PANE_PRINTED}
// and in each wait's words: "with what its pane printed"
```

```aicd
verdict: fixed 4fcff630e
answer: `takenAtRest` waits for the lines of every pane on screen before any shot (`4fcff630e`), and the probe with every message to the window 1.2 s late, `inbox` lists among them, over all 194 shots of Night watch in dark and light, then found `settings` (`695039f90`), `machine-hold` and `release-proposal-asked` (`d6f39d2b8`), and the system's fading scrollbars (`64f770371`), all repaired; the repeated probe left carets, cursors and ages of a minute alone.
```

### 2. A page that never comes to rest fails the run without naming the view, and a page that stops drawing is never given up on

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-rest.ts:24`, `apps/desktop/test/screenshots.test.ts:304`, `apps/desktop/test/screenshots.ts:86`
evidence: executed `OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch` with a motion of a minute put on the page and a bound of 1 s, and `node --experimental-strip-types test_tmp_no_frame.mjs`; read `apps/desktop/test/built-app.ts:323`, `apps/desktop/test/built-app-presses.ts:128`
```

Why it matters: a theme's case draws 188 shots, and the reader of a failure has to know which one failed. S5 of `frame/design.md` says that the case names the view's wait. The failure the probe produced opens with the whole program text of `atRest`. Its sentence, "these motions still ran: a motion of nav-summary", stands inside a JSON object after that text. Nothing in the message, and no line of the stack, names the view, because every view calls `rest` from one line. The comment of `SHOT_MS` says that a view that hangs is named, which does not hold here.

The bound also needs the page to draw. `atRest` reads the clock only after a frame has come, so where the page draws no frame, the promise never settles. In the probe a page that stopped after one frame gave nothing after 3 s under a bound of 200 ms. In the run that lasts until the case's limit of 1,000 s, and Vitest's message then names no wait, since the call does not go through `apps/desktop/test/waits.ts`. The harness's own presses meet the same risk with a timer beside each frame (`FRAME_MS`).

A motion that ends cannot be missed once it runs, and one that never ends does not hold the run: both read right in the code, and the cases hold them.

```ts
// apps/desktop/test/screenshots-rest.ts
// `atRest` settles with "" at rest and with its sentence otherwise, in place of throwing, so no program text comes before the sentence:
//   const frame = () => new Promise((done) => { const timer = setTimeout(() => done(false), 2000); requestAnimationFrame(() => { clearTimeout(timer); done(true); }); });
//   each `await frame()` becomes: if (!(await frame())) return "the page drew no frame in 2 s";
//   the throw becomes: return "the page never came to rest; after ... ms these motions still ran: ...";

/** Gives what `take` captures of `view` once the page `evaluate` reads stands at rest, and fails with the view's name where it does not. */
export async function takenAtRest<T>(view: string, evaluate: (expression: string) => Promise<unknown>, take: () => Promise<T>): Promise<T> {
  const moving = await evaluate(atRest());
  if (moving !== "") throw new Error(`the view ${view} was not captured: ${String(moving)}`);
  return take();
}
```

The cases of `apps/desktop/test/screenshot-command.test.ts` that expect a rejection then read the sentence, and their page needs `setTimeout` and `clearTimeout`.

```aicd
verdict: fixed edbc9927d
answer: `atRest` settles with "" or its sentence and gives up on a page that draws no frame in 2 s, and `takenAtRest` puts the view's name before the sentence, each held by a `logic` case that a mutant turned red.
```

### 3. A run that no longer waits for the page at rest passes, and no case says so

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots.test.ts:350`, `apps/desktop/test/screenshot-command.test.ts`
evidence: executed the run of eight views with the call of `rest` taken out, the fourth row of `## Probes`; read `apps/desktop/test/screenshots.test.ts:304`
```

Why it matters: *Scope* item 3 of `frame/design.md` is the wait for a page at rest. The cases hold the expression `atRest`, and nothing holds that the run asks it before each shot. Phase 2's record says so. With the call taken out, the run's views were captured and no case failed. Only a person who compares shots by eye would find a fading scrollbar in them. A probe taken once does not protect the next change of that loop, so it is not enough.

A check inside the run would not hold it either. The probe read the page for motions right after each capture, with the call taken out, and found none in the views that were drawn, since most views meet no motion.

With finding 2's `takenAtRest`, the capture is reached only through the wait, so the call cannot be dropped without dropping the shot. A case of the layer `logic` can then hold the order.

```ts
// apps/desktop/test/screenshots.test.ts, in the loop, in place of `await rest()` and `await capture()`:
//   move the pointer away, then
//   const png = await takenAtRest(shot.view, (expression) => app.evaluate(expression), async () => { /* the check of the drawn text, then */ return capture(); });

// apps/desktop/test/screenshot-command.test.ts
it("captures a view only once the page answered that it stands at rest, and names the view where it does not", async () => {
  const order: string[] = [];
  let answer: (sentence: string) => void = () => {};
  const taken = takenAtRest("view", () => new Promise((settle) => { order.push("asked"); answer = settle; }), () => Promise.resolve(order.push("captured")));
  await Promise.resolve();
  expect(order).toEqual(["asked"]);
  answer("");
  await taken;
  expect(order).toEqual(["asked", "captured"]);
  await expect(takenAtRest("view", () => Promise.resolve("the page never came to rest"), () => Promise.resolve(0))).rejects.toThrow("the view view was not captured: the page never came to rest");
});
```

```aicd
verdict: fixed edbc9927d
answer: The loop reaches the capture only inside `takenAtRest`, and a `logic` case holds the order lines, rest, capture; the sentence of `trail/phases/phase-2.md` that no case holds the call of `atRest` no longer holds.
```

### 4. The comment of the limit says that nothing outside the repository bounds the run, and the frame names a bound the run nearly meets

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/test/screenshots.ts:87`
evidence: read `apps/desktop/test/screenshots.ts:78`, `agentory/threads/1797981006-the-screenshot-run-ends-with-every-shot/frame/grounding.md:47`, `agentory/threads/1797981006-the-screenshot-run-ends-with-every-shot/trail/phases/phase-2.md`
```

Why it matters: H1 of `frame/design.md` has the comment of the constant say what else bounds it, and points at the list under F10 of `frame/grounding.md`. That list names an agent's shell call in the foreground, which ends after 600 s. The comment says "Nothing outside the repository bounded the run on that day: a person or an agent takes it on a machine of their own". The cases of phase 2's run of three themes add up to 565 s, before the 26 s the scene takes. An agent that reads the comment and takes that run in the foreground can have it ended before its last case.

The numbers of the limit hold. The slowest measured case took 468.6 s of 1,000 s, and the cases of `LAST_VIEWS` took 23.0 s of 150 s and 22.2 s of 90 s. The slowed rate of that newest run is 2.5 s a shot and not 2.4 s, so the comment and both editions of `docs/design.md` take the newer figure with the run of `frame/questions.md` Q1.

```ts
 * its own wait, `STATE_MS`. No workflow takes the run, so no hosted runner
 * bounds it. An agent's shell call in the foreground ends after 600 s, which a
 * run of three themes comes close to, so an agent takes the run in the
 * background.
```

```aicd
verdict: fixed f1b0b3e28
answer: The comment of `SHOT_MS` says that no hosted runner bounds the run and that an agent's foreground shell call ends after 600 s, and 2.5 s stands in the comment and both editions of `docs/design.md`; `frame/design.md` *Rule changes* still says 2.4 s.
```

## Confirmations

What matched: whether the change does what the issue asks. The kept answer's second request is owed only after a new answer (`apps/desktop/test/screenshots-kept.ts:25`), over the daemon's own keeper in the cases. The limit follows the shots, each measured run stands under half of it, and three themes end by the build's record. The run alone on the machine is `frame/questions.md` Q1. Finding 1 concerns what the shots show and not whether the run ends.

What matched: whether what worked before still works. The cases draw `shots(...)` in its former order, the last case keeps each assertion of the former case, and the diff changes no file under `apps/desktop/src`. The thirteen views of finding 1 are the exception.

What matched: whether the tests protect the change, for `askedUntilKept`, `drawingCases`, `drawingLimit` and `atRest`. The build's mutation claims name each branch of them. The seam that nothing holds is finding 3's.

What matched: issue #1363. `merge-lapsed` and `merge-hotfix` wait for the merge button, the column, the sheet's head and the sheet's line of the lapse, and their ways back for all of these cleared again (`apps/desktop/test/screenshots-views.ts:59`). Both were captured whole with each answer 1.2 s late. A shot with the old seal cannot be taken, since the view's wait fails first. The diff bears out that the work finishes that issue.

What matched: issue #1540. Every view of the screenshot run presses the refresh through `pressRefresh`. A search of `apps/desktop/test` for `click("#refresh-lists")` gives the helper itself and four direct clicks: `daemon-restart.test.ts:299`, `daemon-restart.test.ts:314`, `notification-click.test.ts:276` and `pull-request-comments-view.test.ts:353`. No case lists why they stay, so the issue's second item is open, as `frame/plan.md` *Judgments of the run* says.

What matched: whether further views are captured before an answer of the daemon. Of the views the probe drew, those outside finding 1 gave the same bytes 3 s later, or differed in a caret or a cursor alone. `tabs-more` differed too. The probe caused that itself: it delayed the answer that starts a pane past the list that follows it, an order the daemon does not send.

One subject: `apps/desktop/test/screenshots-views.ts` holds how each view is brought to the front, waited for and closed, and the fifteen lines this change adds are waits of those views.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `unasserted`, `apps/desktop/test/screenshots.test.ts:343`: the case stands. It fails where a view's wait runs out, where the page names a folder of the machine and where the page does not come to rest, and the last case asserts what it wrote.
- `unreached`, `DrawingCase` of `apps/desktop/test/screenshots.ts:65`: it is the type `drawingCases` gives, and the cases of `apps/desktop/test/screenshot-command.test.ts` hold that function.
- `unreached`, `SHOT_MS` of `apps/desktop/test/screenshots.ts:91`: the cases hold its value through `drawingLimit`, whose four limits they write out, so a change of it fails them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of each case of a run of three themes with nothing beside it | `frame/questions.md` Q1 | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck over the change | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| Views captured before a list the daemon sends of its own accord, such as after its next look at git: the probe delayed answers and panes' output, and no `inbox` | `apps/desktop/test/screenshots-views.ts` | the orchestrator, who decides whether the fix pass probes it |
| The views of `LAST_VIEWS`, the light appearance and the other two themes under late answers | `apps/desktop/test/screenshots-release.ts` | the crafter of the fix pass, with the probe of the first row below |

## Probes

`<scratch>` is the round's scratch directory. Each run was taken in a clone there at the target, in `apps/desktop`, beside other agents' runs at loads of 15 to 19. The clone is removed.

| Command | Result |
|---|---|
| `OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/late-shots node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch`, with `apps/desktop/src/renderer/renderer.ts` handing on each message that has a `requestId`, each `replay` and each `output` 1.2 s late, and the loop capturing the dark views again after 3 s | The views up to `tabs-more` were drawn. An empty terminal in the first capture and eight lines in the second, about 4,060 pixels, in `view`, `parked`, `reviewed`, `inspection-only`, `inspection-alone`, `direct`, `judged-direct`, `frame`, `build`, `took`, `setup-failed` and `tabs`. A cursor or caret alone in `pull-request-hotfix`, `resume` and `conversations`. The run then failed in the way back of `tabs-more`, by the probe's own order of messages. |
| The same, for the views after `tabs-more` | Every view was drawn. `usage` alone differed, by the terminal's lines behind its panel. |
| The same, for `summary`, `view`, `parked`, `reviewed`, `direct`, `build`, `setup-failed` and `tabs`, with finding 1's expression awaited before each capture | `view` and `tabs` gave the same bytes, and `parked`, `reviewed`, `build` and `setup-failed` differed in the cursor alone. `summary`, which shows no pane, and `direct`, whose line the views left out had not scrolled into reach, were not captured, both by the probe's own making. |
| The run above, late answers and awaited expression included, with the call of `rest` taken out, reading the page for motions right after each capture | The case passed. No motion was found in the six views it captured, `view`, `parked`, `reviewed`, `build`, `setup-failed` and `tabs`. `summary` and `direct` were not captured, as in the row above. |
| `OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts -t night-watch`, with a motion of 60 s put on `#nav-summary` and `atRest(1_000)` | The case failed at its first view. The message opens with the program text of `atRest` and names "a motion of nav-summary" and no view. |
| `node --experimental-strip-types test_tmp_no_frame.mjs`, which runs `atRest(200)` over a page that draws one frame and then none | Nothing settled after 3 s. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/test/screenshots-views.ts`: 945 lines, past the guide of 800, and 930 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | The three lines judged under `## Confirmations` |
