# Review round 2: 1797573833-usage-panel-and-korean-input-failed-under-load

```iadd
target: af3af1c7c, fixes fb92d828c..af3af1c7c
```

This is a verifying round. Its range holds the fix commit `ec05601aa`, the close commit `2145cc7e0` and the merge of the base `af3af1c7c`. The merge brought #1524's change: daemon code under `apps/desktop/src/daemon/` and `apps/desktop/src/shared/protocol-github.ts`, their tests, `docs/architecture.md`, `docs/design.md` and their Korean editions, and #1524's own records. `git show af3af1c7c` prints no resolution, and none of those files is a file this work changes. So the round reviewed `ec05601aa` as code and read this work's diff and records against the merged tree.

Carried from round 1 and not established again, because the fix range touches none of them: the class of raw presses that G7 lists and that the rule at `docs/testing.md:99` keeps for raw input; the reading of #1516's overlap; the build's seam breaks quoted in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: both cover helpers of `apps/desktop/test/built-app-presses.test.ts` now take the cover away at the release of the press it took, and not by a timer. `coveredAtThePress` (`:143-164`) and `coveredAtTheNote` (`:305-329`) each register one window capture listener on `pointerup`, guarded by `window.__uncoverer` so the page holds one such listener, and it acts only while `window.__uncovering` is true. `stage` sets that flag false at `:51` before a helper's script sets it true, so the listener is inert in every other case of the file. The listener is registered at the stage. The note's `heard` listener is registered later, at each try (`apps/desktop/test/built-app-presses.ts:206`, inside `notePress`). So the listener that removes the cover runs before `heard` stops a kept release. The event's target stays the cover after its removal, so `window.__landed` still reads `pointerup cover`. The two departures from round 1's paste-ready fix hold. The flag is cleared in `stage` and not in `notes`, so the A20 helper, which has no `notes`, is covered too. Every `#cover` is removed and not the first alone, so the covers that `every` draws at each try all go.

The close's `answer:` does not list what the replaced timer handled, as `skills/implement/fix-pass.md` *A fix that replaces a mechanism first lists what the replaced code handles* asks. The round made the list from the removed lines `setTimeout(() => cover.remove(), away)` and from the cases that call the helpers. Each item is kept, and a case of the tree holds each:

- After the first press lands on the cover, the cover goes, so the press sent again lands on `#aimed` (`every` false). The release of the missed press now takes the cover away: the click sends it in the same try (`apps/desktop/test/built-app-presses.ts:274`), and the held press sends it before it tries again (`apps/desktop/test/built-app-held-press.ts:53`). The A20 case at `built-app-presses.test.ts:166` and the S1 case at `:331` hold it.
- Each try's press lands on a cover, and the next try's check finds `#aimed` standing again (`every` true). The release of each try removes that try's cover, and the next note or pointer move draws a new one. The A20 case at `:180` and the S1 case at `:362` hold it.
- The cover is gone once a click has failed at its bound, so a raw press reaches `#aimed`. The last try's release now removes it, and `:187` waits for that through `BuiltApp#until`. The A20 case at `:180` holds it.
- A cover is drawn only where a press follows it in the same try, at the pointer move that `pointerFirst` sends or at the note the check writes as it settles. So no cover stays waiting for a release that never comes. Read at `apps/desktop/test/built-app-presses.ts:262-276` and `:121-158`.

No item lacks a case, and no code, test or record a later step acts on holds a defect. So the missing list is no finding (`agents/proofer.md` *Rules*, *The implementer's account is a claim*).

The defect was a race. The page's timer acted between the harness's check and its press. The fix takes the timer out, and with it the second actor, so no window is left for a case to open. The answer does not say that no case opens the window. It names a probe with a pause of 150 ms, which opens the window of the 100 ms timers but not the 300 ms one. This round opened both windows with a pause of 400 ms in both press paths (`## Probes`). With the old helpers, three of the four cover cases went red: the A20 case at `:178`, and the S1 cases at `:343` and `:359` of that commit's file. The S1 case at `:359` failed as round 1's probe showed it. With the new helpers, all five cases the filter selects passed. The claim in the answer that `git grep -n "setTimeout(() => cover.remove"` over `apps` prints nothing holds.

One case is weaker than its name. The A20 case at `:166`, which is #970's, stayed green under the old helpers with the pause, where no press ever landed on the cover. It asserts nothing that shows the cover took a press, because the document's listeners hear nothing of a kept press. Under the new helpers the cover takes the first press on every run, so the case now holds what its name says. An assertion that the cover heard a press, read by a window capture listener as `coveredAtTheNote` reads `window.__landed`, would pin it. The case is #970's, its fact is no fact of this work's frame, and the fix diff did not change its assertions, so the round names the gap here and opens no finding.

```iadd
confirms: round-1#2
```
What holds: `REFUSED_SAYS` at `apps/desktop/test/built-app-presses.ts:91` and the doc comment on `BuiltApp#cdp` at `apps/desktop/test/built-app.ts:491-497` name `press` beside `click`, `key` and `type`, with `press` holding the main button down until the case releases it. The round listed the other statements of where a press goes with `git grep -n -i -E` over `apps`, `docs`, `CLAUDE.md` and `scripts`, for "click, key and type" in its spellings and for `rawInput`. The search is a sample, because a statement in other words would escape it. It printed no statement that sends a held press to raw input. The header of `apps/desktop/test/built-app-presses.ts:1-2` names `click`, `#key` and `#type` as the calls that hand their work to that module, which holds: `press` hands its work to `built-app-held-press.ts`. `BuiltApp#rawInput`'s comment (`built-app.ts:503-512`) and `docs/testing.md:99` name the held press.

No case pins the new words. Case A4 compares the refusal with `REFUSED_SAYS(...)` itself, as it did before the fix. Contract rule 14 asks a fix that changes a message to pin it. The round weighs this as no finding. A4 holds that `cdp` throws this function's text and sends nothing. The words are a pointer to the calls, whose names a case would only copy. The orchestrator may weigh it otherwise.

What matched: whether the change still does what the issue asks, after the fixes. Yes. The fix range changes only the cases of the held press and the click, the refusal's words and a comment, and none of usage-panel's three held presses or their reads (`git diff fb92d828c af3af1c7c --stat -- apps/desktop/test/usage-panel.test.ts` prints nothing). The answers of round 1's *Confirmations* to the first question stand on code that the range did not change. Executed.

What matched: whether what worked before still works. Yes. `stage`'s new line sets a flag only the two helpers read. The listener it disables is the only reader of `window.__uncovering` (`git grep -n "__uncover" -- apps`). The cases at `:110` and `:225` lay a `#cover` of their own and remove it by their own timer or not at all, and the listener stays inert for them because `stage` cleared the flag. The merge brought no file of this work and no resolution (`git show af3af1c7c` prints no hunk; `git diff --name-only 2145cc7e0 af3af1c7c` lists the files named above). Executed and read.

What matched: whether the tests protect the fix. Yes. The seam the fix diff touches is where the cover helpers take the cover away, which decides where each press of the cover cases lands. This round broke it by restoring the old timers under a pause, which no claim of the fix pass held for the 300 ms window, and three cases failed (`## Probes`). The refusal's words and `cdp`'s comment are text that no other code reads. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed one line, `paired titles 14/20` between `apps/desktop/test/built-app-presses.test.ts:283` and `:375`. It is round 1's pair, moved by the fix diff's lines above it, and the fix range changed neither case. The case at `:375` stands. A held press's note must still listen when `release()` sends the release in a later call. A click's note hears its press and its release within one call, so the case at `:283` does not reach that. Executed and read.

One subject: `apps/desktop/test/built-app.ts` It still holds one subject, starting the built app and speaking to its window through `BuiltApp`, and the fix range grew it by one line of `cdp`'s doc comment, from 800 to 801, while the held press itself stands in `built-app-held-press.ts`.

## Nits

| What differs | Location |
|---|---|
| Round 1's nit, still standing at the target with no correction row: the row of #1516 names `apps/desktop/test/built-app.ts` as where both works change, and #1516's branch changes neither `built-app.ts` nor `built-app-presses.ts`. Either merge order merges clean. | `agentory/threads/1797573833-usage-panel-and-korean-input-failed-under-load/frame/plan.md` *Overlap with the release* |
| Round 1's nit, still standing at the target with no correction row: H1 says the held press fails "with `click`'s words", and the build fails with the click's two forms under the subject "the held press of <selector>" (`apps/desktop/test/built-app-held-press.ts:42`). No case or program parses the subject. | `agentory/threads/1797573833-usage-panel-and-korean-input-failed-under-load/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target. This round ran no broad gate and labels the suite `unverified`. With no finding open, what comes due is the orchestrator's runs on the real path, its broad run, then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives. | the whole tree at `af3af1c7c` | the orchestrator |
| Whether the first try of a cover case can take longer than its 1 s bound under load. The two cases that fail at the bound match `\(\d+ presses\)`. `notReached` writes "press" for a count of one (`apps/desktop/test/built-app-presses.ts:225-231`), and `waits.ts#until` starts no second try after the bound. A first try longer than 1 s would therefore fail the case on the plural. No run has shown a try that long: the gate's kept runs that G2 reads passed the A20 case at load averages up to 40.7. The fix range did not change these lines. | `apps/desktop/test/built-app-presses.test.ts:183`, `apps/desktop/test/built-app-presses.test.ts:368` | the orchestrator's broad run, and `check` of the release's pull request into `main` |
| Whether usage-panel's held presses hold on GitHub's runner. No run of this work took them there, and none is owed before the inspection (round 1's *Confirmations*). | `apps/desktop/test/usage-panel.test.ts` | `check` of the release's pull request into `main`, read by the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0; named `apps/desktop/test/built-app.ts`: 801 lines, past the guide of 800, and 790 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0; one `paired` line, `built-app-presses.test.ts:283` against `:375` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t "\(A20\)\|\(H1, S1\)"` in `apps/desktop` at `af3af1c7c` (the cell writes the pattern's `|` as `\|` for the table), with `await new Promise((resolve) => setTimeout(resolve, 400));` added through the `Edit` tool to `apps/desktop/test/built-app-held-press.ts` after the check's `return undefined` line and before the press, and to `apps/desktop/test/built-app-presses.ts#pressElement` after the pointer move and before the press, removed after the run. Round 1's probe paused 150 ms in the held press alone; this one pauses past both old timers, 300 ms and 100 ms, in both press paths. | 5 passed, 16 skipped; the A20 cases and the S1 cases each passed |
| The same command and the same two pauses, with `apps/desktop/test/built-app-presses.test.ts` at `fb92d828c`, the old helpers with their timers, put in place and back by contract rule 22's scratch-index forms in the worktree | exit 1; 3 failed, 2 passed, 16 skipped. The A20 case failed at `:178`: `promise resolved "{ x: 100, y: 60 }" instead of rejecting`. The first S1 case failed at `:343`: `expected [ 'pointerdown aimed' ] to deeply equal [ 'pointerdown cover', …(2) ]`. The second failed at `:359`: `promise resolved "{ at: { x: 100, y: 60 }, …(1) }" instead of rejecting`. The A20 case at `:161` passed with no press on the cover. `git status --porcelain` printed nothing after the restore from HEAD |
| `git show af3af1c7c`, `git diff --name-only 2145cc7e0 af3af1c7c` | no resolution hunk; the merge's files are #1524's daemon code, tests, two documents with their Korean editions, and #1524's records |
| `git grep -n "__uncover" -- apps`; `git grep -n "setTimeout\|LATER_MS" -- apps/desktop/test/built-app-presses.test.ts` | the flag is read only by the two helpers' listener and set by `stage` and the helpers; each remaining timer of the file changes the page for an A1 or A19 wait that the harness's check waits out |
