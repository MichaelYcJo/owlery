# Review round 1: 1797457426-usage-window-forecast

```iadd
target: ca742977b against origin/release/v0.10.0
```

This is the first round, so no fact was carried from an earlier round. Every verdict below was reached at `ca742977b`. The base named in the target is the release branch as the branch was cut from it, at `77ade5581`; the release branch has since gained #1398, which this round did not merge and did not read.

## Findings

### 1. In the usage panel, a window whose row shows a forecast has its name cut to "5-h…"

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:1025`, `apps/desktop/test/usage-panel.test.ts:177-182`
evidence: read `agentory/threads/1797457426-usage-window-forecast/screenshots/night-watch-dark-usage.png`, `agentory/threads/1797457426-usage-window-forecast/screenshots/night-watch-light-usage.png`, `apps/desktop/src/renderer/index.html:1024-1026`, `apps/desktop/src/renderer/usage.ts:69-80`, `docs/design.md:5`, `docs/design.md:524`; executed `grep -rn "window-name\|window-says" apps/desktop/test` at the target, which prints only the `textContent` read of `apps/desktop/test/usage-panel.test.ts:45` and the wait of `apps/desktop/test/screenshots-usage.ts:26`
```

Why it matters: the forecast is useful only when the person can tell which window it is for, and in the committed shots that window has no readable name. The row "The usage panel" of `docs/design.md` *Components and their states* (`docs/design.md:524`) lists the row's parts. Its name comes first, and the row says nothing of the name being cut. Other rows of that table say so where a part is cut with an ellipsis, as the inbox line's text and a commit's subject do. `docs/design.md:5` says that where the window and the document differ, one of them is wrong.

The cut comes from how the row is laid out. `apps/desktop/src/renderer/usage.ts:69-80` puts the name, the words and the track in one flex row. `apps/desktop/src/renderer/index.html:1025` gives `.window-name` the style `flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis`, so the name shrinks next to `.window-says`. Before this change the words were short, "resets in 2 h 58 min", and the name stood whole. The forecast clause makes the words about 80 characters long at the panel's fixed width of 340px (`--menu-width-most`). So whenever a forecast stands, the name shrinks to "5-h…" and the words wrap to three lines. In both committed shots, "Weekly limit" is whole in the row under it, which has no forecast, and "5-hour limit" is cut. A forecast with another day's date, "at 14:30 on 2026-12-18", is longer still.

Phase 2's record claimed that putting the clause in `.window-says` keeps "the row ... one line". At `apps/desktop/src/renderer/index.html:1024-1026` the row runs to three lines and its name is cut. Phase 3's record says `docs/design.md` *Components and their states* "has the row's `says` line sharing its width with the name". The row at `docs/design.md:524` names the parts and gives no rule on how they share the width. Nothing in the suite catches the cut. `apps/desktop/test/usage-panel.test.ts:45` reads each name's `textContent`, and that text is whole whatever the CSS draws.

The fix keeps the name at its own width, so the words wrap beside it. It also adds a case to the built-app test that opens Work's panel with a forecast, so the case fails while a name is drawn cut. The case belongs after the assertion of `blocks()` that holds `forecastSays`, at `apps/desktop/test/usage-panel.test.ts:182`. This fix holds no precondition at an OS boundary. The two committed shots under the work item's `screenshots/` are taken again after the fix, because they show the cut name.

```css
      #usage-panel .usage-window .window-name { flex: none; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

```ts
    // No window's name is cut: the forecast's words wrap beside it, and the name keeps its whole width (docs/design.md, the row "The usage panel").
    expect(await app.evaluate(`[...document.querySelectorAll("#usage-blocks .window-name")].filter((name) => name.scrollWidth > name.clientWidth).map((name) => name.textContent)`)).toEqual([]);
```

```iadd
verdict: fixed 018e6515e
answer: `index.html`'s `.window-name` is now `flex: none; max-width: 100%` with the ellipsis kept, as proposed, so the name takes its own width and `.window-says` (flex 1 1, min-width 0) wraps beside it; only a name longer than the row is cut. The replaced `flex: 0 1 auto; min-width: 0` handled a name longer than the row (kept by `max-width: 100%` with the ellipsis; no case holds an over-long name, and none is added since window names are the daemon's fixed words) and shrinking beside the words (the defect, dropped). New case in `test/usage-panel.test.ts` after the `blocks()` assertion: no `#usage-blocks .window-name` has `scrollWidth > clientWidth`. Seen red against the old CSS (received ["5-hour limit"]), green after; `test/usage-panel.test.ts` and `test/view-usage.test.ts` 16 passed. Shots retaken with `OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` (exit 0), the dark usage shot read: "5-hour limit" whole, words wrapped to three lines beside it. `docs/design.md` and `docs/design.ko.md` row "The usage panel" now state the name stays whole. Statements of the phase records that HEAD contradicts and that stay as written: phase 2's claim that the clause in `.window-says` keeps "the row ... one line" (the row runs to three lines at the panel's width), and phase 3's lines that the shots show the name cut to "5-h..." and that the row has the `says` line sharing its width with the name (the name now keeps its width and the words wrap beside it); the shots they describe were replaced. No `Fast checks` key stands in `agentory/config.json`, so none ran.
```

## Confirmations

What matched: whether the change does what the issue asks, for the first and the third *Done when* items of #1257. `apps/desktop/src/daemon/usage-history.ts:32-40` keeps each window's values since its last reset. They are bounded at `HISTORY_BOUND` for each window, the first of the period always kept, and `apps/desktop/src/daemon/accounts.ts:220-233` writes them into `accounts.json` beside each account's `limits`. `docs/architecture.md:188` in *Reading usage limits* states what the forecast reads and that it is as old as the newest value. Read, and the store's side executed by the breaks of `## Probes`.

What matched: whether the change does what the issue asks, for the second *Done when* item, in the words the panel gives. `apps/desktop/src/daemon/usage-forecast.ts:22-34` reads the rate between the period's first value and its newest once two values stand. `apps/desktop/src/renderer/view/usage.ts:164-169` says the time, and says nothing where that time falls at or after the reset. Read. How the panel draws those words is finding 1.

What matched: whether what worked before still works, outside the row's drawing of finding 1. `timeWords` moved from `apps/desktop/src/daemon/usage-hold.ts` to `apps/desktop/src/shared/protocol-accounts.ts:122-134` with its body unchanged, and the hold's sentence still calls it. `apps/desktop/src/daemon/accounts.ts:49-51` refuses no entry for a field it does not know, so a daemon of an earlier build reads a file this build wrote. `apps/desktop/src/daemon/accounts.ts:66` reads a file of an earlier build as one with no history. Read, and the move's seam executed in `## Probes`.

What matched: whether the tests protect the change, at the seams the diff touches. Each break of `## Probes` turned a case red on its side of the seam: the store's keeping of a value into each history, its read of System default's history from the file, its send of each account's forecasts, the panel's read of `Account.forecasts`, and the hold's call of the moved `timeWords`. Executed.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` named no file past the guide of 800 lines, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line. Executed at the worktree's top.

What matched: the new and changed cases of `apps/desktop/test/usage-panel.test.ts` and `apps/desktop/test/screenshots-usage.ts` send the built app no press or read that goes ahead of the app's state. The forecast arrives in the same `accounts` message as the limit values that the cases already wait for, and `apps/desktop/test/screenshots-usage.ts:26` waits on `app.until` for the forecast's words. Read against `skills/code-review/when-a-case-acts.md`.

## Nits

| What differs | Location |
|---|---|
| The changelog says "The line under the window's name reads" the forecast. At the target the forecast's words stand beside the name in the same row, not under it (`apps/desktop/src/renderer/usage.ts:69-80`). The sentence holds again if finding 1's fix moves the words under the name. | `agentory/threads/1797457426-usage-window-forecast/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code keeps one window's reset time the same from value to value within a period, which the period rule of `frame/plan.md` *Alternatives considered* row 9 stands on. Suppose a value arrives just after the real reset but before the reset time kept, as a clock a moment behind the service's would deliver it. That value carries the new period's reset time, and the old period's first value stays at the head of the history for the whole new period. The forecast would then read a rate across two periods. No run has read real values (`frame/design.md` G5). | `apps/desktop/src/daemon/usage-history.ts:37` | the orchestrator, by phase 1's run on the real path that `gaps.md` `## Not verified` names |
| The suite as a whole is `unverified` at the target. The round ran only the breaks of `## Probes`. | the work item's broad run | the orchestrator, by its broad run |
| The merge of the release branch after #1101, which the correction row of `frame/plan.md` *Judgments of the run* gives the build. At the target, #1101 has not merged into the release branch, and this round's prompt asked for no merge of the base. | `agentory/threads/1797457426-usage-window-forecast/frame/plan.md` *Judgments of the run* | the orchestrator |

## Probes

Each command ran in `apps/desktop` of the worktree, under the stripped environment the release's proofer instructions give. Each break was one edit through the `Edit` tool, restored before the next. `git status --porcelain` printed nothing after the last restore.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/accounts.test.ts`, with `AccountStore.setLimit`'s call of `withValue` for an account replaced by a copy of the history | 2 failed, 22 passed: the cases opening "adds each value that holds a share and a reset time" and "reads a file of a build before the history" |
| the same command, with System default's call of `withValue` in `setLimit` replaced by a copy of the history | 2 failed, 22 passed: the same two cases |
| the same command, with the constructor's `systemHistory: historyOf(value.systemHistory)` replaced by `systemHistory: []` | 1 failed, 23 passed: the case opening "adds each value that holds a share and a reset time" |
| `node scripts/test-in-electron.mjs test/accounts.test.ts test/view-usage.test.ts test/usage-hold.test.ts`, with three breaks in three modules, one for each file: `listed`'s `forecasts: forecastsOf(kept, history)` replaced by `forecasts: []`, the view's `account.forecasts ?? []` replaced by `[]`, and the hold's import of `timeWords` replaced by a function that returns "at a time" | 6 failed, 41 passed: 2 cases of `accounts.test.ts`, the cases of `view-usage.test.ts` opening "says in a window's row when it would reach its limit" and "says nothing of a forecast", and the cases of `usage-hold.test.ts` opening "gives each value that holds" and "says such an end as a failure clause" |
| `node scripts/test-in-electron.mjs test/accounts.test.ts test/daemon-accounts.test.ts`, with the first break above | no verdict: the run waited for the machine's slots, which another worktree's run held, and the round stopped it and ran the `logic` file alone, the first row |
