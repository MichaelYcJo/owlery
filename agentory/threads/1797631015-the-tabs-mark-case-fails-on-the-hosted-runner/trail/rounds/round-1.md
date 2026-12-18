# Review round 1: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

```aicd
target: 5b0f20251 against origin/release/v0.10.4
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `5b0f20251`.

## Findings

### 1. A failed read of the mark leaves the page's sends held, and the cases after it, the U7/U13 case among them, then fail at a wait in its place

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/unsaved-edit-kept.test.ts:400-406`, `apps/desktop/test/unsaved-edit-kept.test.ts:466-472`, `apps/desktop/test/unsaved-edit-kept.test.ts:149`, `apps/desktop/test/unsaved-edit-kept.test.ts:247`
evidence: read `apps/desktop/test/unsaved-edit-kept.test.ts:141-149`, `apps/desktop/test/unsaved-edit-kept.test.ts:400-406`, `apps/desktop/test/unsaved-edit-kept.test.ts:466-472`, `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/trail/phases/phase-1.md:27`; executed `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test`
```

Why it matters: the change puts an `expect` of the mark between `holdSends` and `releaseSends` in two cases. The U6 case holds every send of the page (`:401`) and reads the mark at `:405`. The U7/U13 case holds `readFolder` and `dropUnsavedEdit` (`:467`) and reads the mark at `:471`. Where either read fails, the case ends before `releaseSends`, and the page keeps holding its sends under the next cases. The file has no hook that releases them: it imports `afterAll`, `beforeAll`, `describe`, `expect` and `it` alone (`:20`). After a U6 failure, the next case's first act, `open("notes.txt")` at `:413`, sends a read the page holds, and its wait for the drawing runs out. Every later case that opens a file before it reloads the page fails the same way, the U7/U13 case, whose first act at `:455` is the same opening, among them. The phase record saw this happen: "the U6 case's failure leaves the page's sends held under the cases after it, the U7/U13 case among them, which then fail at a wait and not at the read of the mark" (`trail/phases/phase-1.md:27`).

This matters most for the orchestrator's run on GitHub's runner, which `frame/plan.md` *Phases* row 1 ends "failed at an `app` job in which the U7/U13 case failed". A failure of U6's new read on the runner would show the U7/U13 case failed as well, at a wait. The orchestrator would then read the run as the U7/U13 fix failing, when U7/U13's own read never ran. Before this change, the U7/U13 case held no send and its failure on the runner stayed in that one case (`frame/design.md` G1).

The class is every span of the file between a hold and its release. `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test` lists the holds at `:401`, `:415`, `:433`, `:467`, `:484`, `:500`, `:521`, `:632`, `:666`, `:684`, `:712` and `:759`, each in this file alone. Each release follows its hold in the same case, except `:712`, whose case reloads the page through a new daemon. The change made two of these spans and the rest stood before it. A release at each case's end covers the whole list, so the fix goes in the helper and one hook, not at each span.

```ts
// apps/desktop/test/unsaved-edit-kept.test.ts:20
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

// apps/desktop/test/unsaved-edit-kept.test.ts:148-149, in place of the two lines there
  /** Sends the messages the page held, in their order, and sends each later one at once. A page that held none, as one loaded since its last hold, sends nothing. */
  const releaseSends = (): Promise<unknown> => app.evaluate(`(() => { window.holdingSends = false; for (const [socket, data] of (window.heldSends ?? []).splice(0)) window.sendOf.call(socket, data); })()`);

// apps/desktop/test/unsaved-edit-kept.test.ts, after the `afterAll` that opens at :247
  // A case that ends while the page holds its sends, as at a failed read between a hold and its release, would leave them held under the cases after it, which then fail at a wait and name themselves in its place (#1581). The page sends them once each case has ended, whatever its end.
  afterEach(async () => {
    // A case that failed while the app was quit leaves no page to ask; its own failure names that cause.
    await releaseSends().catch(() => undefined);
  });
```

Precondition: the hook asks the window of `app` as it stands at the case's end. A case that passes leaves nothing held, so the hook sends nothing. The cases at `:727` and `:753` quit and start the app inside their bodies, and a failure between the quit and the new start leaves no page to ask, which the `catch` lets go. A hook's call to the window reads no case mark, so the end of the case does not refuse it (`apps/desktop/test/running-case.ts`, lines 12 to 14 of its opening comment). The comments of the U6 case at `:400` and of the U7/U13 case at `:466` say why the sends are held, and they stay true after the fix.

```aicd
verdict: fixed a28aec3e5
answer: The finding holds, and the fix is in `apps/desktop/test/unsaved-edit-kept.test.ts` alone (`a1381ce72`, then `a28aec3e5`): `releaseSends` reads `(window.heldSends ?? [])`, and an `afterEach` hook after the `afterAll` sends what the page held after a failed case. The paste-ready fix was read against the code and written in the pass's own words in two places. First, the hook acts only where `task.result?.state` is `fail`, as `atRestAfterFailure` of `apps/desktop/test/built-app.ts` does in the other built-app files, so a passing case's page, such as the one the case at `:718` leaves after the daemon is killed, is not touched. Second, it asks only where `alive(app.pid)` holds, because the round's precondition that the `catch` lets a quit app go does not hold: a call to the page of an app that has quit is never answered, and the hook then runs out vitest's 10 s for a hook (mutant 4 below). The `catch` stays for a page that starts loading anew during the call, and no case opens that window. Each held span is covered: the hold-and-release list is every `holdSends(` and `releaseSends()` line `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test` prints at `a28aec3e5`, the holds at `:407`, `:421`, `:439`, `:473`, `:490`, `:506`, `:527`, `:638`, `:672`, `:690`, `:718` and `:765` and the hook's release at `:258`, and the hook runs after every case of the file, so a failure inside any span is released at its end; each printed place stands because its own release, or the hook, follows it. The fix was shown able to fail by `agentic mutate`, in two calls, `<scratch>` being this pass's scratch directory and each `<old n>`/`<new n>` a file there read with `$(cat ...)`. In the first, mutant 1 makes the U6 case's read of the mark at `:411` expect `tab: true` with the hook in place, and mutant 2 makes the same change and removes the hook. The command was `agentic mutate apps/desktop/test/unsaved-edit-kept.test.ts --replace <old 1> <new 1> --replace <old 2> <new 2> --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts -t 'hands the whole text to the daemon while|marks the tab .Files. after a reload|asks before another file opens over the kept edit|hands the same text over again|marks the tab .Files. where another client'" --timeout 900 --out <scratch>/mutants-hook`, and it ended `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (75.9s)`. Under mutant 1 the U6 case alone failed, at its read, and the case after it and the U7/U13 case passed (`Tests  1 failed | 4 passed | 14 skipped (19)`). Under mutant 2 the case after U6 and the U7/U13 case failed at `the window never showed notes.txt drawn` (`Tests  3 failed | 2 passed | 14 skipped (19)`). In the second call, mutant 3 makes the U2 case fail after the app's quit at `expect(alive(daemon)).toBe(false)` with the hook in place, and mutant 4 makes the same change and removes the `!alive(app.pid)` guard. The command was `agentic mutate apps/desktop/test/unsaved-edit-kept.test.ts --replace <old 3> <new 3> --replace <old 4> <new 4> --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts" --timeout 900 --out <scratch>/mutants-quit`, and it ended `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (490.6s)`. Under mutant 3 the U2 case failed at its own read alone (613 ms). Under mutant 4 it also failed with `Hook timed out in 10000ms.` at `:256`. In both, the complete quit's case after it timed out, since no app was started again, with or without the hook. The guard `app === undefined` of the first fix commit was taken out in `a28aec3e5`, because no case runs before `beforeAll` has started the app. The `?? []` and the `catch` were not broken in a run: without `?? []`, a page that never held makes the evaluate throw, and the `catch` takes that throw, so neither is seen apart from the other. The narrow set, at `a28aec3e5`, run in `apps/desktop`: `pnpm run typecheck` exit 0; `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/unsaved-edit-kept.test.ts` printed `apps/desktop/test/citations.test.ts`, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/unsaved-edit-kept.test.ts`, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/unsaved-edit-kept.test.ts`, `Test Files  3 passed (3)`, `Tests  43 passed (43)`, exit 0; and `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts`, `Test Files  1 passed (1)`, `Tests  19 passed (19)`, exit 0. `agentory/config.json` declares no `Fast checks` key, so no such run was made. The fix changes no run on the real path, and A5's row of `gaps.md` stays open as it stands. `changelog.md` is unchanged, since the fix changes nothing the work item ships. The sentence of `trail/phases/phase-1.md:27` that the U6 case's failure leaves the page's sends held under the cases after it describes a run at `99e75651e` and stays as it reads; at HEAD the hook sends them after the failed case.
```

## Confirmations

What matched: the change does what issue #1581 asks of the code. `apps/desktop/src/renderer/work-item-view.ts:217-219` now draws the places' tabs after `showFiles`, so `unsavedIn` reads the edit after the Files tab's drawing has let it go. The two acts that let it go inside that drawing are `drawTakenBack`'s `letGo` for a kept text the disk holds (`apps/desktop/src/renderer/file-edit.ts:211`) and `dropEdit` where `drawFile` draws another file after "Discard" (`apps/desktop/src/renderer/files-view.ts:215`, `apps/desktop/src/renderer/file-edit.ts:443-446`). Both now run before `unsavedIn` is read (`read`). Nothing after `showStrip` in `showView` changes what `unsavedIn` reads: `stageShows`, `showOffers`, `setFront`, `showSize`, `showPaneButtonTitles` and `showChainList` (`apps/desktop/src/renderer/work-item-view.ts:222-234`, `read`).

What matched: what worked before still works. `showStrip` still runs after both the panes' tabs and the places' tabs are drawn, and still before `setFront`, so `fit` and `frontIntoSight` (`apps/desktop/src/renderer/tab-strip.ts:32-64`) read the same elements in the same order relative to the strip. Only the place views are now drawn before the fit, and the fit reads no element of those views (`read`). The crafter asked about `dropFiles`, which now runs before the places' tabs are drawn. `dropFiles` calls `keepEdit` (`apps/desktop/src/renderer/file-edit.ts:449-452`), which moves an unsaved edit into `kept`. `heldFor` still finds that edit, so the mark is unchanged (`apps/desktop/src/renderer/file-edit.ts:103-111`). An edit with nothing unsaved is set to null, and the mark then reads the daemon's lists at that drawing rather than at the next one. That is the reading the old code gave one drawing later, so the earlier mark is correct and is no regression (`read`). No case reads that drawing. The diff does not move `dropFiles` itself, and the order that would undo this, places' tabs before `showFiles`, is the order both cases fail on, by the phase record's mutant 1 and its `agentic red` runs.

What matched: the tests protect the change. The seams the diff touches are the place of the places' tabs relative to `showFiles` and the place of `showStrip` after them, both in `apps/desktop/src/renderer/work-item-view.ts#showView`. The build's claim holds a break of each. Mutant 1 put the places' tabs back before `showFiles`, and the U6 case failed at `:405`. Mutant 2 took out the moved `showStrip`, and `apps/desktop/test/pane-tabs.test.ts:351` failed (`trail/phases/phase-1.md`). In each, the replaced text is the seam and the test command runs the file on the side the seam drives, so reading settles them and the round ran neither again. The two `agentic red` runs against `99e75651e` fail at the read of the mark, `:471` and `:405`, with `"tab": true` received. That is the guard each case names. By reading `showView` at `99e75651e`, that read sees the mark the lists gave whenever no held message draws the view again, which supports the claim that it fails on any machine.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, and it exited 0. `apps/desktop/test/unsaved-edit-kept.test.ts` stands at 785 lines (`executed`: `wc -l`), so it names no file to judge.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed no line and exited 0. So neither the U6 case nor the U7/U13 case, both renamed and changed by the diff, is a `gated`, `unreached`, `unasserted` or `paired` candidate, and there is no line to judge.

What matched: `docs/product.md` and `docs/product.ko.md` hold the `to` text of each `## Rule changes` entry of `frame/design.md` word for word. The new sentence, that the mark leaves the tab "Files" at each act and not at the daemon's next lists, holds at each act. A save's answer calls `showView` after `letGo` (`apps/desktop/src/renderer/file-edit.ts:396-421`). "Discard edit and read again" does the same (`:433-439`). An undo does it in a microtask after `letGo` (`:258-270`). The two acts inside the Files tab's drawing are covered by the reorder above (`read`).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the U7/U13 case passes in the `app` job on GitHub's hosted macOS runner at the branch's head (row A5, and the issue's first *Done when* item). The run is the draft pull request into `main`, and its row of `gaps.md` names the orchestrator as the plan's cell does. | `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/gaps.md` *Not verified* | the orchestrator |
| Whether the screenshot run is owed. The diff changes `apps/desktop/src/renderer/work-item-view.ts`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. By reading, no view's drawing at rest differs, only the drawing at which the mark leaves. | `apps/desktop/src/renderer/work-item-view.ts:217-221` | the orchestrator |
| The broad gate: the whole suite, the repository-wide lint and the typecheck at the audited commit. The phase record claims only its narrow runs, 65 test files and the slowed built-app file, and no broad run. | `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/trail/phases/phase-1.md` | the orchestrator |

After this round, what comes due is the orchestrator's run on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn. Finding 1 stays open until a fix pass closes it.

## Probes

| Command | Result |
|---|---|

The round ran no probe and no break. The build's claims hold the breaks of both seams the diff touches, as `## Confirmations` says.
