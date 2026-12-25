# Review round 1: 1798182939-a-sessions-line-says-its-stage

```aicd
target: f15f4db78 against origin/release/next
```

`<scratch>` below is this round's scratch directory, and the clone it holds stood at the target.

## Findings

### 1. A press of "Show prompt" does nothing where a session's message arrives before the mouse's button is released

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/column.ts:475`, `apps/desktop/src/renderer/column.ts:481`, `apps/desktop/test/gate-line-view.test.ts:168`, `docs/architecture.md:832`, `docs/architecture.ko.md:832`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_line.test.ts -t PROBE` in the clone's `apps/desktop`; the first row of Probes says what the probe does
```

Why it matters: the button goes down on "Show prompt", the daemon sends a `headless` message, the button comes up, and the prompt does not open. The person sees no sign that the press was lost. The probe pressed the button, sent the same session with a longer answer, and released: the button still read "Show prompt". The same press with no message between read "Hide prompt".

`takeHeadless` and `dropHeadless` call `showChainList` at once, and `showChainList` replaces every line. `docs/architecture.md:832` gives the rule this breaks: a click whose press and release fall on the same button does what that button does. The window keeps it with the hold of `apps/desktop/src/renderer/draws.ts`, which `renderer.ts:320` uses for the usage panel on this same message. The list does not go through it.

The direct draw is older than this work, and "Stop" loses its press the same way. This work puts a button on every line, beside sessions that still work, and moves the prompt behind it, so the press is now the only way to the prompt. The daemon sends the message for each text block of an answer and at each start and end of a session, for any session of the work item, so a loss needs one of them to fall inside a press. A second press opens the prompt.

With the change below, the probe's first press opened the prompt, and both cases of `gate-line-view.test.ts` passed. The person's own press and the answer to "Show output" keep drawing at once.

```ts
import { draws } from "./draws";

/** Takes a headless session the daemon sent into the window's sessions, and draws the list of the daemon's chain once a press held in the window ended (./draws). */
export function takeHeadless(headless: HeadlessInfo): void {
  held.headless = withHeadless(held.headless, headless);
  draws.draw(showChainList);
}

/** Takes a headless session the daemon took off its list, as its bound keeps the sessions that ended last, out of the window's sessions, and draws the list of the daemon's chain once a press held in the window ended (./draws). */
export function dropHeadless(id: number): void {
  held.headless = withoutHeadless(held.headless, id);
  draws.draw(showChainList);
}
```

The fix also owes these:

- A case in `apps/desktop/test/gate-line-view.test.ts`: press "Show prompt" with `app.press`, send the session with a longer answer, release, and expect "Hide prompt" and the prompt under the line.
- In `docs/architecture.md:832`, "the window takes each `inbox`, `accounts` and `machine` message at once" becomes "the window takes each `inbox`, `accounts`, `machine` and `headless` message at once", and "the lines of the daemon's chain" joins the parts it lists after "the usage panel". `docs/architecture.ko.md:832` takes the same two changes.

```aicd
verdict: fixed 10beefe87
answer: `takeHeadless` and `dropHeadless` of `apps/desktop/src/renderer/column.ts` draw the list through `draws.draw`, so a press on "Show prompt", "Hide prompt" or "Stop" keeps its click. A new case of `apps/desktop/test/gate-line-view.test.ts` holds the button down while a session's message arrives, and again while another session is dropped. It is red with either draw taken out of the hold, at the read that finds the list drawn anew under the held press (`agentic mutate`: 2 mutants, 2 red). Both editions of `docs/architecture.md` say it in words other than the ones proposed, in one sentence of their own: joining `headless` to the listed messages would have said that the dialogs before a removal, an archive, a delete and the daemon's end wait too, and `renderer.ts#takeHeadlessSession` draws them at once. The `check:` line names the test file, `frame/design.md` holds the items, and `changelog.md` says it (0ad002cf8). The answer to "Show output" still draws the list at once, as the finding leaves it.
```

## Confirmations

What matched: whether the change does what the issue asks. A probe drew each pair of `ROLE_STAGES` and each kind of `STAGES`: every line names its stage or its role and stage, and none says the prompt. A session with a null role, and one with no `role` field, says its own words. A queued session's name does not depend on what holds it, and the disk's hold is the committed shot. A stage's session id cannot name a later daemon's session, because `apps/desktop/src/daemon/chain/store.ts:185` drops the ids at the daemon's start. The six committed shots were opened: the line reads "Proofer, round 1" on one row in both appearances of `disk-held` and `resume`, and the dialog covers its name in `conversations`.

What matched: whether what worked before still works. "Stop" stays on a working and a waiting session, and the answer, the error and the usage limit's words stay as they were. A prompt of markup made no element and ran nothing, one line of 300,000 characters and 6,000 lines each stayed inside the list's 40% with no sideways scroll, and each was drawn within 41 ms. The keyboard stayed on the same session's button when a newer session's line came in above it.

What matched: whether the tests protect the change, finding 1 apart. The seams are the name taken from `view/removal.ts`, the key in `data-keyboard` that `keyboard.ts` reads, the open prompts handed to `chainList`, and the style. The phase record names a break of each that a case failed on, and each replaced text is the seam, so no break was run again.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page with its style, and the two lines it grew by style the list it already styles.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over this change, which the memo labels unverified | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_line.test.ts -t PROBE`, a copy of `gate-line-view.test.ts` with one more case, which presses with `app.press`, sends a `headless` message, and releases | The press with a message between left "Show prompt". The press without one gave "Hide prompt". |
| The same run, with prompts of markup, 300,000 characters on one line, and 6,000 lines | No child element in the name or the prompt, no script ran, no sideways overflow, the list at 23%, 40% and 40% of the column, drawn in 3, 41 and 19 ms. |
| The same run, with the keyboard on the session's button and a newer session sent | The keyboard stayed on that session's button. |
| The same run, with the keyboard on "Stop" of session 1000 and another session sent under id 1000 on the same connection | The keyboard went to the other session's "Stop", and the other session's prompt was closed. |
| The same run, with the keyboard on that "Stop", the socket closed and the page loaded again by the case | The keyboard was on the page's body. The page's own `close` handler asks for the same load after one second (`apps/desktop/src/renderer/renderer.ts:862`, read). |
| `node scripts/test-in-electron.mjs test/test_tmp_line.test.ts` with finding 1's change in the clone | Both cases of the file passed, and the first press gave "Hide prompt". The probe case then stopped at its next step, which expected the first press to be lost. |
| `node scripts/test-in-electron.mjs test/test_tmp_names.test.ts`, which prints the name of a session of each role pair and each stage kind | Each name was its stage or its role and stage, and a session with no `role` field said its prompt. |
