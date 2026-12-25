# Review round 2: 1798182939-a-sessions-line-says-its-stage

```aicd
target: 983cbc397, fixes f15f4db78..0ad002cf8
```

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `takeHeadless` and `dropHeadless` of `apps/desktop/src/renderer/column.ts` draw the list through `draws.draw`, and they are the calls through which a daemon's message about a session reaches it. The probe of round 1, run again at the target, now opens the prompt at a press with a message between. A press of "Stop" under a grown answer sends the stop once, for that session. The new case of `apps/desktop/test/gate-line-view.test.ts` reads the line while the button is down and again after the release, for a session's message and for another session's dropping. The close names a break of each draw that the case failed on, and each replaced text is the seam, so neither break was run again.

What matched: the sentence in both editions of `docs/architecture.md` in place of the one round 1 proposed. It names the lines of the daemon's chain and the usage panel, which are the parts `apps/desktop/src/renderer/renderer.ts#takeHeadlessSession` draws through the hold. The four dialogs that function draws at once are not claimed. Round 1's words would have been false for them. Both editions say one thing, and the items of the frame's `## Rule changes` give the text that stands.

What matched: whether what worked before still works. A person's own press still draws the list at once, with whatever arrived during the press, and the kept draw after it finds the same key and leaves the lines. A kept draw reads the work item in view when it runs, so a view that changed meanwhile draws its own list. Where a session ends under a press of "Stop", the press asks for a stop, and the daemon answers `done` and stops nothing (`apps/desktop/src/daemon/daemon-role-sessions.ts#stopAtRequest`).

One subject: `apps/desktop/src/renderer/index.html` is the window's one page with its style. The fix did not touch it, and round 1's line on it stands.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. Round 1's readings of the session names, the prompt's text, the shots and the replaced daemon are carried, since the fix touches none of what they rest on.

## Nits

| What differs | Location |
|---|---|
| Phase 1's row delivers "both items of `## Rule changes`", and that section now also holds the four items for the two editions of `docs/architecture.md` | `frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over this change, which the memo labels unverified | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_press.test.ts` in a clone at the target, a copy of `gate-line-view.test.ts` with one more case, which presses "Show prompt", sends the session with a longer answer, and releases | The button read "Hide prompt". The file's own cases passed beside it. |
| The same run, with "Stop" pressed, a longer answer sent, and the button released, the page's sends noted and kept from the daemon | One `stopHeadless`, for the session pressed. |
| The same run, with "Stop" pressed and the session sent as finished before the release | "Stop" stood until the release and was gone after it, and the press sent one `stopHeadless`. |
