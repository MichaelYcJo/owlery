# Phase 1: 1797573833-usage-panel-and-korean-input-failed-under-load

## What this phase found

`<scratch>` below stands for the phase's scratch directory outside the repository. Each command ran from the repository's top, or from `apps/desktop` where it starts with `node scripts/` or `pnpm run`. In a command quoted below, a `--replace` value in angle brackets stands for literal text too long to quote, and the sentence before the block says what it held.

**The frame holds, read against the tree before the build.** The paths of `frame/plan.md` *Technical context*, G7's three usage-panel cases, `pressPoint`, `pressedStands` and the comment on `BuiltApp#rawInput` stood at `61e5f7649` as `frame/design.md` *Grounding* states them. *Judgments of the run* holds no correction row. `agentory/follow-up.md` does not stand.

### Choices taken from `left to the build` rows

- **Where `pressedStands`'s mark lives** (the row of the mark). It lives in `markPressed`, a helper of `usage-panel.test.ts` that only marks, and each case calls it after its held press has landed. A mark set before the press would stand on a removed element wherever a draw came between the mark and the press, and `pressedStands` would then fail for a reason the case does not test. After the press, the renderer's hold keeps the element (`apps/desktop/src/renderer/press.ts`). No reader outside the file reads the mark, as the row states.
- **Where the cases of H1 and H2 stand, and the page of S1** (the row of the cases). They stand in `apps/desktop/test/built-app-presses.test.ts`, which the rule's `check:` line in `docs/testing.md` *Waits* already names. S1's page holds a button that moves for twelve frames, and a cover the page draws at the moment the harness writes its note, through an accessor on `window.__builtAppPress`. So a press lands on the cover after the harness's check on every run, with no race on timing.
- **The count of slowed runs** (the row of the count, whose reader is the inspector). `test/usage-panel.test.ts` ran slowed five times, the count of G3's runs. `test/built-app-presses.test.ts` and `test/running-case.test.ts` ran slowed once each.

### Gaps of the frame filled

- **H1's refusal after a case ended had no case.** H1 says a `BuiltApp` call after the case ended fails at once. `apps/desktop/test/running-case.test.ts` case A21 lists each call of `BuiltApp`, so `press` joined that list, and the case asserts that the held press refuses under its own name. A break of that refusal turned the case red with `press: no answer within 2 s`, since `waits.ts#until` reads nothing once its case has ended, so the refusal is no double of the port's own. The reader is the round.
- **H1's default bound had no case.** H1 gives `press` the bound `STATE_MS` where the case names none. Case A5 of `built-app-presses.test.ts` now holds it as it holds the click's. The reader is the round.
- **The held press reuses the check and the note of `built-app-presses.ts` through exports.** `standingExpression`, `KEPT`, `Standing`, `notSent` and `notReached` are exported from it, and no line of their bodies or of `missedPress` changed. `frame/plan.md` *Overlap with the release* names `built-app.ts` as the file this work shares with #1516, and `built-app-presses.ts` changes too, by these exports alone. The reader is the orchestrator, for #1516's overlap.

### Departures and constraints for the next phase

- **A held press that fails at its bound names itself "the held press of <selector>".** It fails in the two forms a click fails in, `notSent` and `notReached`, with the held press as their subject. H1 says it fails "with `click`'s words". The forms are the click's, and the subject tells a reader which call failed. Judged against H1.
- **H2's words open "the last click aimed at".** The held press writes the same note a click writes, and H2 asks for the words a click's miss uses.
- **The held press sends no `buttons` field.** The usage-panel cases sent `buttons: 1` and `buttons: 0` through raw input. A mutant of the held press that sent `buttons: 0` on the press survived, and S1's case reads `event.buttons` as 1 on the press without the field. The page reads the main button held from the press to the release, which is what the renderer's hold reads. Phase 2's cases need no field either.
- **In S2's stage, the click of a release away from its press lands on the stage**, the element that holds both, and S2's case names that click.
- **`apps/desktop/test/built-app.ts` stands at 800 lines**, the guide of `scripts/file-sizes.mjs`, and not past it.
- **For phase 2:** the call is `const held = await app.press(selector)`, then `await held.release()`. A case that marks the pressed element marks it after the press. `held.at` is the point pressed.

### Seen red and mutation claims

The mutants of `apps/desktop/test/built-app-held-press.ts` ran at `d28edfcbc`, before `3889ce0bb` dropped the `buttons` field. Mutant 1 sends the press at a box's middle read once, with no wait and no note, and turned S1's case red with `expected [ +0, 1 ] to deeply equal [ 12, 1 ]`, the press arriving before the button held still. That is S1 seen red against the raw press. Mutant 2 takes the press as landed without reading the note, and S1's case went red with `expected [ 'pointerdown cover' ] to deeply equal [ 'pointerdown cover', …(2) ]`. Mutant 3 writes no note, and S1's case went red first. Mutant 4 sends no release after a press kept from the page, and mutant 5 none at `release()`. Mutant 6 sent `buttons: 0` and survived, and the field went (above). Mutant 7 always fails in the words of a press not sent, and the case of the bound went red. Mutant 8 triples the bound, and A5 ran out at its limit.

```
agentic mutate apps/desktop/test/built-app-held-press.ts --cwd apps/desktop --timeout 1200 --out <scratch>/mutants-held-press --replace 'standingExpression(selector, false, "left")' '<a box middle read once, no wait, no note>' --replace 'if (!(await evaluate<boolean>(LANDED_ELSEWHERE))) return point;' 'return point;' --replace 'standingExpression(selector, false, "left")' 'standingExpression(selector, false, undefined)' --replace 'await call("Input.dispatchMouseEvent", mainButton("mouseReleased", point));' '' --replace 'await call("Input.dispatchMouseEvent", mainButton("mouseReleased", at));' '' --replace 'buttons: type === "mousePressed" ? 1 : 0' 'buttons: 0' --replace 'landed.length === 0 ?' 'true ?' --replace '{ ms, poll: 0,' '{ ms: ms * 3, poll: 0,' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t "H1, S1|H2, S2|A5" --bail 1'
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (421.2s)
```

S2 seen red with the note removed from the failure, at `3889ce0bb`, running S2's case alone. Its failing line read `expected [Function] to throw error including 'the window never showed nothing; the …' but got 'the window never showed nothing'`. The line below the command is the verdict line, the first the call printed, since the cases' own output follows it.

```
agentic mutate apps/desktop/test/built-app-held-press.ts --cwd apps/desktop --timeout 1200 --out <scratch>/mutants-held-press-s2 --replace 'standingExpression(selector, false, "left")' 'standingExpression(selector, false, undefined)' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t "H2, S2" --bail 1'
red: the cases failed against the mutation (exit 1) (768.9s)
```

The seams this phase touches were broken at `3889ce0bb`. The call `built-app.ts#BuiltApp.press` makes of `built-app-held-press.ts#holdPress`, turned into a rejection, turned `built-app-presses.test.ts`'s case "holds a press of an element only once it holds still…" red with `Error: the held press is not wired`. Its default bound doubled turned the case "waits 30 s for a state, for a press and for the keyboard…" red at its limit. Its refusal after an ended case, taken out, turned `running-case.test.ts`'s case "fails each call of `BuiltApp` a body makes once Vitest has ended its case…" red with `expected 'press: no answer within 2 s' to match`.

```
agentic mutate apps/desktop/test/built-app.ts --cwd apps/desktop --timeout 1200 --out <scratch>/mutants-built-app --replace 'return holdPress(this.send, this.read, selector, ms);' 'return Promise.reject(new Error("the held press is not wired"));' --replace 'press(selector: string, ms = STATE_MS)' 'press(selector: string, ms = 2 * STATE_MS)' --replace 'const refused = endedCall(`BuiltApp#press of ${JSON.stringify(selector)}`);' 'const refused = undefined as Error | undefined;' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-presses.test.ts test/running-case.test.ts -t "H1, S1|H2, S2|A5|A21" --bail 1'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (673.1s)
```

The mark the change moves from `pressPoint` into `usage-panel.test.ts#markPressed` was broken at `3889ce0bb`. With the mark set on nothing, `usage-panel.test.ts`'s case "draws the open panel again at a `headless` message…" went red at its line 269 with `expected false to be true`. The line below the command is the verdict line, as above.

```
agentic mutate apps/desktop/test/usage-panel.test.ts --cwd apps/desktop --timeout 1200 --out <scratch>/mutants-usage-panel-2 --replace 'void document.querySelector(${JSON.stringify(selector)}).toggleAttribute("data-pressed-here", true)' 'void 0' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail 1'
red: the cases failed against the mutation (exit 1) (19.7s)
```

### The promise that a miss names where it landed, on the real path

A probe at `3889ce0bb` sent the release of each of G3's two cases at the window's point 1, 1, through raw input, in place of `held.release()`. Each case failed naming where its press and its release landed. The S9 case failed with `the window never showed Alpha's view, opened by the press held over the session's end; the last click aimed at #usage-blocks [data-account="0"] .usage-runs button and its press arrived on it, its release landed on div#sidebar-top, and no click reached it`. The pane-close case failed with `the window never showed Alpha's account dialog with Work chosen, opened by the press held over the pane's close; the last click aimed at #usage-blocks [data-account="1"] .usage-head and its press arrived on it, its release landed on div#sidebar-top, and no click reached it`.

```
agentic mutate apps/desktop/test/usage-panel.test.ts --cwd apps/desktop --timeout 1200 --out <scratch>/probe-usage-miss --replace '<S9 case: held.release()>' '<a raw release at 1, 1>' --replace '<pane-close case: held.release()>' '<a raw release at 1, 1>' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail 1'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (215.7s)
```

### The suites, at `3889ce0bb`

- `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app`, the whole built-app layer, twice. The first run, with load averages of 10.42 at its start and 23.84 at its end on the 1-minute reading, passed 51 files and failed one case each of `test/running-case.test.ts` and `test/draft-releases-view.test.ts`. `test/usage-panel.test.ts` passed its 6 cases in it, and `test/built-app-presses.test.ts` its 21. The second run, with 32.92 at its start and 19.77 at its end, passed 53 files, with 7 skipped. `gaps.md` holds the two failures.
- `test/running-case.test.ts` and `test/draft-releases-view.test.ts` run together twice after the first whole run, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/running-case.test.ts test/draft-releases-view.test.ts`: 7 cases passed in each run.
- Slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`: `usage-panel.test.ts` five runs, 6 cases passed in each; `built-app-presses.test.ts` one run, 21 passed; `running-case.test.ts` one run, 1 passed.
- The other layers' files that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed, 19 files of the layers `logic`, `process`, `daemon` and `pty`, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`: 224 cases passed. The listing printed 79 files, and the other 60 are the built-app layer's.
- `node scripts/documents-check.mjs`: `The documents' leg passed: 8 documents, each with its Korean twin.`, over the documents as `5e4dcfc27` holds them, which no later commit of the phase changed.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `agentory/config.json` declares no `Fast checks` key, so no such run was taken.
